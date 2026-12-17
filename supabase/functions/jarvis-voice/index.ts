import { createClient } from "npm:@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};

const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { ...corsHeaders, "Content-Type": "application/json" },
  });

const allowedVoices = new Set(["Charon", "Puck", "Fenrir", "Kore", "Aoede", "Zephyr"]);
const MODEL = "gemini-3.8-flash-lite-tts";

Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });
  if (req.method !== "POST") return json({ error: "Método não permitido." }, 405);

  try {
    const authorization = req.headers.get("Authorization");
    if (!authorization?.startsWith("Bearer ")) {
      return json({ error: "Sessão não autenticada." }, 401);
    }

    const supabaseUrl = Deno.env.get("SUPABASE_URL");
    const supabaseAnonKey = Deno.env.get("SUPABASE_ANON_KEY");
    const geminiApiKey = Deno.env.get("GEMINI_API_KEY");

    if (!supabaseUrl || !supabaseAnonKey) {
      return json({ error: "Autenticação do Supabase não configurada." }, 500);
    }
    if (!geminiApiKey) {
      return json({ error: "A chave GEMINI_API_KEY ainda não foi configurada no Supabase." }, 503);
    }

    const token = authorization.slice("Bearer ".length);
    const authClient = createClient(supabaseUrl, supabaseAnonKey, {
      auth: { persistSession: false, autoRefreshToken: false },
    });
    const { data: { user }, error: authError } = await authClient.auth.getUser(token);
    if (authError || !user) return json({ error: "Sessão inválida ou expirada." }, 401);

    const serviceRoleKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
    if (!serviceRoleKey) {
      console.error("SUPABASE_SERVICE_ROLE_KEY is not configured.");
      return json({ error: "O controle de uso não está configurado no servidor." }, 503);
    }
    const adminClient = createClient(supabaseUrl, serviceRoleKey, {
      auth: { persistSession: false, autoRefreshToken: false },
    });
    const { data: withinLimit, error: rateLimitError } = await adminClient.rpc("consume_jarvis_rate_limit", {
      p_user_id: user.id,
      p_scope: "voice",
      p_limit: 12,
      p_window_seconds: 60,
    });
    if (rateLimitError) {
      console.error("JARVIS rate limit check failed:", rateLimitError.message);
      return json({ error: "Não foi possível validar o limite de uso. Tente novamente." }, 503);
    }
    if (!withinLimit) {
      return json({ error: "Você atingiu o limite de gerações de voz. Aguarde um minuto e tente novamente." }, 429);
    }

    const rawBody = await req.text();
    if (new TextEncoder().encode(rawBody).byteLength > 10000) {
      return json({ error: "O corpo da solicitação excede o tamanho permitido." }, 413);
    }
    let parsedBody: unknown;
    try {
      parsedBody = JSON.parse(rawBody);
    } catch {
      return json({ error: "Corpo da solicitação inválido." }, 400);
    }
    if (!parsedBody || typeof parsedBody !== "object" || Array.isArray(parsedBody)) {
      return json({ error: "O corpo deve ser um objeto JSON válido." }, 400);
    }
    const body = parsedBody as Record<string, unknown>;

    const text = typeof body.text === "string" ? body.text.trim() : "";
    if (body.voice !== undefined && (typeof body.voice !== "string" || !allowedVoices.has(body.voice))) {
      return json({ error: "A voz solicitada não é válida." }, 400);
    }
    const voice = typeof body.voice === "string" ? body.voice : "Charon";

    if (!text) return json({ error: "Informe o texto que deve ser falado." }, 400);
    if (text.length > 3000) {
      return json({ error: "O texto deve ter no máximo 3.000 caracteres por geração." }, 413);
    }

    const response = await fetch("https://generativelanguage.googleapis.com/v1beta/interactions", {
      method: "POST",
      headers: {
        "x-goog-api-key": geminiApiKey,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: MODEL,
        input: [{
          type: "user_input",
          content: [{
            type: "text",
            text,
            annotations: [{
              type: "speech_metadata",
              style: "Speak in Brazilian Portuguese with a calm, clear, confident, natural male assistant voice. Moderate pace, precise diction.",
            }],
          }],
        }],
        response_format: { type: "audio" },
        generation_config: {
          speech_config: [{ voice }],
        },
      }),
    });

    const result = await response.json();

    if (!response.ok) {
      console.error("Gemini TTS request failed:", response.status, result);
      return json(
        { error: "O serviço de voz do Gemini não conseguiu gerar o áudio.", providerStatus: response.status },
        response.status === 429 ? 429 : 502,
      );
    }

    // The raw REST Interactions API returns audio in steps[].content[].data.
    // output_audio is an SDK convenience property and is not part of the raw REST response.
    const audioParts = Array.isArray(result?.steps)
      ? result.steps
          .filter((step: any) => step?.type === "model_output" && Array.isArray(step?.content))
          .flatMap((step: any) => step.content)
          .filter((part: any) => part?.type === "audio" && typeof part?.data === "string" && part.data.length > 0)
      : [];

    const audioPart = audioParts[audioParts.length - 1];
    if (!audioPart) {
      console.error("Gemini TTS returned no audio block.");
      return json({ error: "O Gemini não retornou dados de áudio." }, 502);
    }

    return json({
      audioBase64: audioPart.data,
      mimeType: audioPart.mime_type || "audio/wav",
      voice,
      model: MODEL,
    });
  } catch (error) {
    console.error("jarvis-voice error:", error);
    return json({ error: "Falha interna ao gerar a voz do JARVIS." }, 500);
  }
});
