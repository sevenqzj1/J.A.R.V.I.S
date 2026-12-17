import "jsr:@supabase/functions-js/edge-runtime.d.ts";
import { createClient } from "npm:@supabase/supabase-js@2";

const cors = {
  "Access-Control-Allow-Origin": Deno.env.get("JARVIS_APP_URL") ?? "https://jarvis-command-center-dl3u.onrender.com",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
  "Vary": "Origin",
};
const json = (data: unknown, status = 200) => new Response(JSON.stringify(data), {
  status, headers: { ...cors, "Content-Type": "application/json" },
});
const redirect = (url: string) => new Response(null, { status: 302, headers: { ...cors, Location: url } });
const enc = (bytes: Uint8Array) => btoa(String.fromCharCode(...bytes)).replace(/\+/g,"-").replace(/\//g,"_").replace(/=+$/,"");
const dec = (value: string) => Uint8Array.from(atob(value.replace(/-/g,"+").replace(/_/g,"/")), c => c.charCodeAt(0));
const sha256 = async (value: string) => enc(new Uint8Array(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(value))));
const admin = () => {
  const url = Deno.env.get("SUPABASE_URL")!;
  const secret = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? JSON.parse(Deno.env.get("SUPABASE_SECRET_KEYS") ?? "{}").default;
  if (!secret) throw new Error("Supabase secret key ausente.");
  return createClient(url, secret, { auth: { persistSession: false, autoRefreshToken: false } });
};
const userFromRequest = async (req: Request) => {
  const auth = req.headers.get("Authorization");
  if (!auth) throw new Error("Sessão ausente. Entre novamente no JARVIS.");
  const client = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_ANON_KEY")!, {
    global: { headers: { Authorization: auth } },
    auth: { persistSession: false, autoRefreshToken: false },
  });
  const { data, error } = await client.auth.getUser();
  if (error || !data.user) throw new Error("Sessão inválida. Entre novamente no JARVIS.");
  return data.user;
};
const cryptoKey = async () => {
  const raw = Deno.env.get("JARVIS_TOKEN_ENCRYPTION_KEY");
  if (!raw) throw new Error("Configure JARVIS_TOKEN_ENCRYPTION_KEY nos secrets do Supabase.");
  const bytes = dec(raw);
  if (bytes.length !== 32) throw new Error("JARVIS_TOKEN_ENCRYPTION_KEY deve ser base64 de 32 bytes.");
  return crypto.subtle.importKey("raw", bytes, "AES-GCM", false, ["encrypt","decrypt"]);
};
const encrypt = async (plain: string) => {
  const iv = crypto.getRandomValues(new Uint8Array(12));
  const cipher = await crypto.subtle.encrypt({ name:"AES-GCM", iv }, await cryptoKey(), new TextEncoder().encode(plain));
  return enc(iv) + "." + enc(new Uint8Array(cipher));
};
const decrypt = async (value: string) => {
  const [iv, data] = value.split(".");
  const plain = await crypto.subtle.decrypt({ name:"AES-GCM", iv:dec(iv) }, await cryptoKey(), dec(data));
  return new TextDecoder().decode(plain);
};
const appUrl = () => (Deno.env.get("JARVIS_APP_URL") ?? "https://jarvis-command-center-dl3u.onrender.com").replace(/\/$/,"");
const clientId = () => Deno.env.get("GOOGLE_CALENDAR_CLIENT_ID")!;
const clientSecret = () => Deno.env.get("GOOGLE_CALENDAR_CLIENT_SECRET")!;
const callbackUrl = () => Deno.env.get("GOOGLE_CALENDAR_REDIRECT_URI") ?? Deno.env.get("SUPABASE_URL") + "/functions/v1/jarvis-google-calendar";
const scopes = ["openid","email","https://www.googleapis.com/auth/calendar.events","https://www.googleapis.com/auth/calendar.readonly"].join(" ");

async function start(req: Request) {
  const user = await userFromRequest(req);
  if (!clientId() || !clientSecret()) throw new Error("Credenciais OAuth do Google ainda não configuradas.");
  const state = enc(crypto.getRandomValues(new Uint8Array(32)));
  const db = admin();
  const { error } = await db.from("jarvis_google_oauth_states").insert({
    state_hash: await sha256(state), user_id: user.id,
    expires_at: new Date(Date.now() + 10 * 60 * 1000).toISOString(),
  });
  if (error) throw error;
  const url = new URL("https://accounts.google.com/o/oauth2/v2/auth");
  url.search = new URLSearchParams({
    client_id: clientId(), redirect_uri: callbackUrl(), response_type: "code",
    scope: scopes, access_type: "offline", prompt: "consent", include_granted_scopes: "true", state,
  }).toString();
  return json({ url: url.toString() });
}

async function callback(req: Request) {
  const url = new URL(req.url);
  const code = url.searchParams.get("code");
  const state = url.searchParams.get("state");
  const app = appUrl();
  if (!code || !state) return redirect(app + "/?calendar=error");
  const db = admin();
  const hash = await sha256(state);
  // Consume o state com DELETE ... RETURNING em uma única operação para impedir replay/race.
  const { data: pending, error: consumeError } = await db.from("jarvis_google_oauth_states")
    .delete()
    .eq("state_hash", hash)
    .gt("expires_at", new Date().toISOString())
    .select("user_id,expires_at")
    .maybeSingle();
  if (consumeError || !pending) {
    return redirect(app + "/?calendar=invalid_state");
  }
  const tokenResponse = await fetch("https://oauth2.googleapis.com/token", {
    method: "POST", headers: { "Content-Type":"application/x-www-form-urlencoded" },
    body: new URLSearchParams({
      code, client_id: clientId(), client_secret: clientSecret(),
      redirect_uri: callbackUrl(), grant_type: "authorization_code",
    }),
  });
  const tokens = await tokenResponse.json();
  if (!tokenResponse.ok || !tokens.refresh_token) {
    console.error("Google OAuth token exchange failed", tokens.error ?? tokenResponse.status);
    return redirect(app + "/?calendar=token_error");
  }
  const profileResponse = await fetch("https://www.googleapis.com/oauth2/v2/userinfo", {
    headers: { Authorization: "Bearer " + tokens.access_token },
  });
  const profile = profileResponse.ok ? await profileResponse.json() : {};
  const { error: saveError } = await db.from("jarvis_google_calendar_tokens").upsert({
    user_id: pending.user_id,
    refresh_token_ciphertext: await encrypt(tokens.refresh_token),
    access_token_ciphertext: await encrypt(tokens.access_token),
    access_token_expires_at: new Date(Date.now() + Number(tokens.expires_in ?? 3600) * 1000).toISOString(),
    google_email: profile.email ?? null, scope: tokens.scope ?? scopes, updated_at: new Date().toISOString(),
  });
  if (saveError) {
    console.error("Calendar token save failed", saveError.message);
    return redirect(app + "/?calendar=save_error");
  }
  return redirect(app + "/?calendar=connected");
}

async function api(req: Request) {
  const user = await userFromRequest(req);
  const body = await req.json().catch(() => ({}));
  const action = body.action ?? "status";
  const db = admin();
  if (action === "disconnect") {
    const { error } = await db.from("jarvis_google_calendar_tokens").delete().eq("user_id", user.id);
    if (error) throw error;
    return json({ connected:false });
  }
  const { data: stored, error } = await db.from("jarvis_google_calendar_tokens")
    .select("*").eq("user_id", user.id).maybeSingle();
  if (error) throw error;
  if (action === "status") return json({ connected:!!stored, email:stored?.google_email ?? null });
  if (!stored) return json({ error:"Google Calendar não conectado." }, 409);
  let accessToken = stored.access_token_ciphertext && stored.access_token_expires_at &&
    new Date(stored.access_token_expires_at).getTime() > Date.now() + 60000
      ? await decrypt(stored.access_token_ciphertext) : "";
  if (!accessToken) {
    const refreshToken = await decrypt(stored.refresh_token_ciphertext);
    const refreshed = await fetch("https://oauth2.googleapis.com/token", {
      method:"POST", headers:{"Content-Type":"application/x-www-form-urlencoded"},
      body:new URLSearchParams({client_id:clientId(),client_secret:clientSecret(),refresh_token:refreshToken,grant_type:"refresh_token"}),
    });
    const tokenData = await refreshed.json();
    if (!refreshed.ok || !tokenData.access_token) {
      console.error("Google token refresh failed", tokenData.error ?? refreshed.status);
      return json({error:"A autorização do Google expirou. Desconecte e conecte novamente."}, 401);
    }
    accessToken = tokenData.access_token;
    await db.from("jarvis_google_calendar_tokens").update({
      access_token_ciphertext: await encrypt(accessToken),
      access_token_expires_at:new Date(Date.now()+Number(tokenData.expires_in ?? 3600)*1000).toISOString(),
      updated_at:new Date().toISOString(),
    }).eq("user_id",user.id);
  }
  if (action === "events") {
    const timeMin = body.timeMin ?? new Date().toISOString();
    const timeMax = body.timeMax ?? new Date(Date.now()+14*86400000).toISOString();
    const params = new URLSearchParams({timeMin,timeMax,singleEvents:"true",orderBy:"startTime",maxResults:"50"});
    const response = await fetch("https://www.googleapis.com/calendar/v3/calendars/primary/events?"+params,{
      headers:{Authorization:"Bearer "+accessToken},
    });
    const data = await response.json();
    if (!response.ok) return json({error:data.error?.message ?? "Falha ao consultar agenda."},response.status);
    return json({events:(data.items ?? []).map((e:any)=>({id:e.id,summary:e.summary ?? "(Sem título)",description:e.description ?? "",start:e.start?.dateTime ?? e.start?.date,end:e.end?.dateTime ?? e.end?.date,htmlLink:e.htmlLink ?? "",location:e.location ?? ""}))});
  }
  if (action === "create") {
    const {title,start,end,description="",timezone="America/Sao_Paulo"} = body;
    if (!title || !start || !end || new Date(end).getTime() <= new Date(start).getTime()) {
      return json({error:"Informe título, início e fim válidos."},400);
    }
    const response = await fetch("https://www.googleapis.com/calendar/v3/calendars/primary/events",{
      method:"POST",headers:{Authorization:"Bearer "+accessToken,"Content-Type":"application/json"},
      body:JSON.stringify({summary:title,description,start:{dateTime:start,timeZone:timezone},end:{dateTime:end,timeZone:timezone}}),
    });
    const data=await response.json();
    if(!response.ok) return json({error:data.error?.message ?? "Não foi possível criar o evento."},response.status);
    return json({event:{id:data.id,summary:data.summary,start:data.start?.dateTime,end:data.end?.dateTime,htmlLink:data.htmlLink}});
  }
  return json({error:"Ação não reconhecida."},400);
}

Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") return new Response("ok",{headers:cors});
  try {
    if (req.method === "GET" && new URL(req.url).searchParams.has("state")) return await callback(req);
    if (req.method !== "POST") return json({error:"Método não permitido."},405);
    const body = await req.clone().json().catch(()=>({}));
    if (body.action === "start") return await start(req);
    return await api(req);
  } catch (error) {
    const message = error instanceof Error ? error.message : "Erro interno.";
    console.error("JARVIS Google Calendar:",message);
    return json({error:message},400);
  }
});
