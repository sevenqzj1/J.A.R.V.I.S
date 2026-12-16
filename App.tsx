import { useEffect, useMemo, useRef, useState } from 'react'
import { createClient } from '@supabase/supabase-js'
import {
  Activity, Bot, BrainCircuit, CalendarDays, Check, ChevronRight, CircleHelp, Cloud,
  Code2, Cpu, Github, Globe2, LayoutDashboard, LockKeyhole, Mail, Menu, MessageSquare,
  Mic, Monitor, Network, Plus, Search, Send, Settings, ShieldCheck, Sparkles, Terminal,
  Volume2, Workflow, X, Zap, Bell, ExternalLink, LogOut, Radio, ListTodo, Trash2, CheckCheck,
  Sun, Moon, Clock3, Database, FileText, CalendarPlus, SlidersHorizontal, Download, Youtube
} from 'lucide-react'

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL as string | undefined
const supabaseKey = (import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY || import.meta.env.VITE_SUPABASE_ANON_KEY) as string | undefined
const supabase = supabaseUrl && supabaseKey ? createClient(supabaseUrl, supabaseKey) : null

type Task = { id: string; title: string; createdAt: string; completed: boolean }
type ChatMessage = { id: string; role: 'user' | 'assistant'; text: string; createdAt: string }
type Integration = {
  name: string
  detail: string
  icon: typeof Github
  color: string
  status: string
  url?: string
}

const TASKS_KEY = 'jarvis.web.tasks.v2'
const MESSAGES_KEY = 'jarvis.web.messages.v2'
const THEME_KEY = 'jarvis.web.theme.v1'

function readLocal<T>(key: string, fallback: T): T {
  try {
    const value = localStorage.getItem(key)
    return value ? (JSON.parse(value) as T) : fallback
  } catch {
    return fallback
  }
}

function localDateValue() {
  const date = new Date()
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  return year + '-' + month + '-' + day
}

function googleDate(date: Date) {
  return date.toISOString().replace(/[-:]/g, '').replace(/\.\d{3}Z$/, 'Z')
}

const integrations: Integration[] = [
  { name: 'GitHub', detail: 'Repositórios, commits e pull requests', icon: Github, color: 'white', status: 'Abrir serviço oficial', url: 'https://github.com' },
  { name: 'VS Code', detail: 'Editor e projetos de desenvolvimento', icon: Code2, color: 'blue', status: 'Web ou aplicativo local', url: 'https://vscode.dev' },
  { name: 'Gmail', detail: 'E-mails e organização', icon: Mail, color: 'red', status: 'Abrir serviço oficial', url: 'https://mail.google.com' },
  { name: 'Google Calendar', detail: 'Agenda e compromissos', icon: CalendarDays, color: 'green', status: 'Criar evento no Google', url: 'https://calendar.google.com/calendar/u/0/r' },
  { name: 'Notion', detail: 'Páginas, notas e conhecimento', icon: BrainCircuit, color: 'white', status: 'Abrir serviço oficial', url: 'https://www.notion.so' },
  { name: 'Terminal', detail: 'Comandos autorizados no Windows', icon: Terminal, color: 'cyan', status: 'Agente desktop necessário' },
  { name: 'Google Drive', detail: 'Arquivos e documentos', icon: Cloud, color: 'yellow', status: 'Abrir serviço oficial', url: 'https://drive.google.com' },
  { name: 'Render', detail: 'Serviços e deploys', icon: Globe2, color: 'purple', status: 'Abrir painel oficial', url: 'https://dashboard.render.com' },
  { name: 'YouTube', detail: 'Vídeos e conteúdo', icon: Youtube, color: 'red', status: 'Abrir serviço oficial', url: 'https://www.youtube.com' },
]

const navItems = [
  ['Command Center', LayoutDashboard], ['AI Core', BrainCircuit], ['Agents', Bot],
  ['Tasks', ListTodo], ['Calendar', CalendarDays], ['Memory', Database],
  ['Conversations', MessageSquare], ['Integrations', Network], ['Tools & Skills', Workflow],
  ['Settings', Settings]
] as const

function Orb({ listening, busy }: { listening: boolean; busy: boolean }) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const pointer = useRef({ x: 0, y: 0 })

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return
    let frame = 0
    let raf = 0
    let width = 0
    let height = 0

    const resize = () => {
      const rect = canvas.getBoundingClientRect()
      const dpr = Math.min(window.devicePixelRatio || 1, 2)
      width = rect.width
      height = rect.height
      canvas.width = width * dpr
      canvas.height = height * dpr
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
    }

    const draw = () => {
      frame += 0.006
      ctx.clearRect(0, 0, width, height)
      const cx = width / 2 + pointer.current.x * 12
      const cy = height / 2 + pointer.current.y * 8
      const radius = Math.min(width * 0.22, height * 0.38, 112)
      const pulse = 1 + Math.sin(frame * (busy ? 4 : listening ? 3 : 1.4)) * (busy ? 0.055 : 0.025)
      const glow = ctx.createRadialGradient(cx, cy, radius * 0.12, cx, cy, radius * 1.9)
      glow.addColorStop(0, 'rgba(13,204,238,.17)')
      glow.addColorStop(0.55, 'rgba(8,123,181,.07)')
      glow.addColorStop(1, 'rgba(4,20,38,0)')
      ctx.fillStyle = glow
      ctx.fillRect(0, 0, width, height)
      ctx.save()
      ctx.translate(cx, cy)
      ctx.scale(pulse, pulse)

      for (let ring = 0; ring < 3; ring++) {
        ctx.beginPath()
        ctx.ellipse(0, 0, radius * (1.03 + ring * 0.16), radius * (0.35 + ring * 0.055), -0.16 + ring * 0.12 + frame * 0.12, 0, Math.PI * 2)
        ctx.strokeStyle = 'rgba(35,207,239,' + (0.25 - ring * 0.055) + ')'
        ctx.lineWidth = 1
        ctx.stroke()
      }

      const points = 230
      for (let i = 0; i < points; i++) {
        const y = 1 - (i / (points - 1)) * 2
        const rr = Math.sqrt(1 - y * y)
        const theta = Math.PI * (3 - Math.sqrt(5)) * i + frame * 0.7
        const x = Math.cos(theta) * rr
        const z = Math.sin(theta) * rr
        const rot = frame * 0.23
        const px = x * Math.cos(rot) - z * Math.sin(rot)
        const pz = x * Math.sin(rot) + z * Math.cos(rot)
        const perspective = 1 / (1.6 - pz * 0.45)
        const sx = px * radius * perspective
        const sy = y * radius * perspective
        const alpha = 0.24 + (pz + 1) * 0.25
        ctx.beginPath()
        ctx.arc(sx, sy, pz > 0.3 ? 1.35 : 0.8, 0, Math.PI * 2)
        ctx.fillStyle = 'rgba(91,226,255,' + alpha + ')'
        ctx.fill()
      }

      for (let j = 0; j < 7; j++) {
        const angle = frame * (0.55 + j * 0.035) + j * Math.PI * 2 / 7
        const ex = Math.cos(angle) * radius * 1.35
        const ey = Math.sin(angle) * radius * 0.46
        ctx.beginPath()
        ctx.arc(ex, ey, 2 + Math.sin(frame * 2 + j) * 0.8, 0, Math.PI * 2)
        ctx.fillStyle = '#75edff'
        ctx.shadowColor = '#25dfff'
        ctx.shadowBlur = 13
        ctx.fill()
        ctx.shadowBlur = 0
      }

      ctx.restore()
      raf = requestAnimationFrame(draw)
    }

    resize()
    window.addEventListener('resize', resize)
    raf = requestAnimationFrame(draw)
    return () => {
      cancelAnimationFrame(raf)
      window.removeEventListener('resize', resize)
    }
  }, [listening, busy])

  return <canvas
    ref={canvasRef}
    className="orb"
    onMouseMove={event => {
      const rect = event.currentTarget.getBoundingClientRect()
      pointer.current = { x: (event.clientX - rect.left) / rect.width - 0.5, y: (event.clientY - rect.top) / rect.height - 0.5 }
    }}
    onMouseLeave={() => { pointer.current = { x: 0, y: 0 } }}
    aria-label="Núcleo visual do JARVIS"
  />
}

function Login() {
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const signInWithGoogle = async () => {
    setError('')
    if (!supabase) {
      setError('A conexão segura com o Supabase não está configurada. Verifique as variáveis do Render.')
      return
    }

    setLoading(true)
    try {
      const { error: authError } = await supabase.auth.signInWithOAuth({
        provider: 'google',
        options: { redirectTo: window.location.origin }
      })
      if (authError) {
        setError('Não foi possível iniciar o acesso com Google. Tente novamente.')
        setLoading(false)
      }
    } catch {
      setError('Falha de comunicação com o serviço de autenticação. Tente novamente.')
      setLoading(false)
    }
  }

  return <main className="login-screen">
    <div className="login-grid" />
    <div className="login-card">
      <div className="brand-mark large"><Radio size={28} /></div>
      <div className="eyebrow">PERSONAL INTELLIGENCE SYSTEM</div>
      <h1>JARVIS<span>.</span></h1>
      <p className="login-sub">Seu centro de comando inteligente</p>
      <div className="login-divider"><span>ACESSO SEGURO</span></div>
      <button className="primary full" onClick={signInWithGoogle} disabled={loading}>
        {loading ? 'CONECTANDO AO GOOGLE...' : 'CONTINUAR COM GOOGLE'} <Globe2 size={17} />
      </button>
      {error && <div className="login-error" role="alert">{error}</div>}
      <div className="login-foot"><ShieldCheck size={14} /> Autenticação gerenciada pelo Supabase</div>
    </div>
    <div className="login-corner">J.A.R.V.I.S // COMMAND CENTER</div>
  </main>
}

export default function App() {
  const [session, setSession] = useState(false)
  const [authLoading, setAuthLoading] = useState(true)
  const [userEmail, setUserEmail] = useState('')
  const [page, setPage] = useState('Command Center')
  const [listening, setListening] = useState(false)
  const [speaking, setSpeaking] = useState(false)
  const [voiceName, setVoiceName] = useState(() => localStorage.getItem('jarvis.voice') || 'Charon')
  const [busy, setBusy] = useState(false)
  const [query, setQuery] = useState('')
  const [searchOpen, setSearchOpen] = useState(false)
  const [message, setMessage] = useState('')
  const [isSending, setIsSending] = useState(false)
  const [streamingReply, setStreamingReply] = useState('')
  const [messages, setMessages] = useState<ChatMessage[]>(() => readLocal<ChatMessage[]>(MESSAGES_KEY, []))
  const [notice, setNotice] = useState('')
  const [mobileNav, setMobileNav] = useState(false)
  const [tasks, setTasks] = useState<Task[]>(() => readLocal<Task[]>(TASKS_KEY, []))
  const [newTask, setNewTask] = useState('')
  const [clock, setClock] = useState(new Date())
  const [theme, setTheme] = useState<'dark' | 'light'>(() => readLocal<'dark' | 'light'>(THEME_KEY, 'dark'))
  const [eventTitle, setEventTitle] = useState('')
  const [eventDate, setEventDate] = useState(localDateValue())
  const [eventTime, setEventTime] = useState('09:00')
  const [eventDuration, setEventDuration] = useState('60')
  const [eventDetails, setEventDetails] = useState('')
  const [recognitionSupported, setRecognitionSupported] = useState(true)
  const searchRef = useRef<HTMLInputElement>(null)
  const recognitionRef = useRef<any>(null)
  const audioRef = useRef<HTMLAudioElement | null>(null)
  const audioUrlRef = useRef<string | null>(null)
  const noticeTimer = useRef<ReturnType<typeof setTimeout> | null>(null)

  useEffect(() => {
    if (!supabase) {
      setAuthLoading(false)
      return
    }
    let mounted = true
    supabase.auth.getSession().then(({ data }) => {
      if (!mounted) return
      setSession(!!data.session)
      setUserEmail(data.session?.user.email || '')
      setAuthLoading(false)
    }).catch(() => {
      if (mounted) setAuthLoading(false)
    })
    const { data } = supabase.auth.onAuthStateChange((_event, current) => {
      setSession(!!current)
      setUserEmail(current?.user.email || '')
      setAuthLoading(false)
    })
    return () => {
      mounted = false
      data.subscription.unsubscribe()
    }
  }, [])

  useEffect(() => {
    localStorage.setItem(TASKS_KEY, JSON.stringify(tasks))
  }, [tasks])

  useEffect(() => {
    localStorage.setItem(MESSAGES_KEY, JSON.stringify(messages))
  }, [messages])

  useEffect(() => {
    localStorage.setItem('jarvis.voice', voiceName)
  }, [voiceName])

  useEffect(() => {
    localStorage.setItem(THEME_KEY, JSON.stringify(theme))
    document.documentElement.dataset.theme = theme
  }, [theme])

  useEffect(() => {
    const timer = setInterval(() => setClock(new Date()), 1000)
    return () => clearInterval(timer)
  }, [])

  useEffect(() => {
    const Speech = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition
    setRecognitionSupported(!!Speech)
    const handleShortcut = (event: KeyboardEvent) => {
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault()
        setSearchOpen(true)
        searchRef.current?.focus()
      }
      if (event.key === 'Escape') setSearchOpen(false)
    }
    window.addEventListener('keydown', handleShortcut)
    return () => window.removeEventListener('keydown', handleShortcut)
  }, [])

  useEffect(() => () => {
    recognitionRef.current?.stop()
    audioRef.current?.pause()
    if (audioUrlRef.current) URL.revokeObjectURL(audioUrlRef.current)
    if (noticeTimer.current) clearTimeout(noticeTimer.current)
  }, [])

  const date = useMemo(() => new Intl.DateTimeFormat('pt-BR', {
    weekday: 'long', day: '2-digit', month: 'long', year: 'numeric'
  }).format(clock), [clock])

  const activeTasks = tasks.filter(task => !task.completed)
  const completedTasks = tasks.filter(task => task.completed)
  const userInitial = (userEmail.split('@')[0] || 'O').slice(0, 1).toUpperCase()

  const searchResults = useMemo(() => {
    const term = query.trim().toLocaleLowerCase('pt-BR')
    const pages = navItems.map(([label]) => ({ label, detail: 'Abrir seção', page: label }))
    if (!term) return pages.slice(0, 5)
    const pageResults = pages.filter(item => item.label.toLocaleLowerCase('pt-BR').includes(term))
    const taskResults = tasks
      .filter(task => task.title.toLocaleLowerCase('pt-BR').includes(term))
      .slice(0, 4)
      .map(task => ({ label: task.title, detail: task.completed ? 'Tarefa concluída' : 'Tarefa pendente', page: 'Tasks' }))
    const integrationResults = integrations
      .filter(item => item.name.toLocaleLowerCase('pt-BR').includes(term))
      .map(item => ({ label: item.name, detail: 'Abrir integrações', page: 'Integrations' }))
    return [...pageResults, ...taskResults, ...integrationResults].slice(0, 7)
  }, [query, tasks])

  const notify = (text: string) => {
    setNotice(text)
    if (noticeTimer.current) clearTimeout(noticeTimer.current)
    noticeTimer.current = setTimeout(() => setNotice(''), 4500)
  }

  const stopVoicePlayback = () => {
    audioRef.current?.pause()
    audioRef.current = null
    if (audioUrlRef.current) URL.revokeObjectURL(audioUrlRef.current)
    audioUrlRef.current = null
    setSpeaking(false)
  }

  const speakText = async (text: string) => {
    if (!supabase) {
      notify('Conexão com o Supabase indisponível.')
      return
    }
    if (speaking) {
      stopVoicePlayback()
      return
    }
    if (!text.trim()) return
    notify('Gerando áudio com Gemini TTS...')
    try {
      const { data, error } = await supabase.functions.invoke('jarvis-voice', {
        body: { text: text.trim(), voice: voiceName }
      })
      if (error) {
        let detail = ''
        try {
          const payload = await (error as any).context?.json()
          detail = payload?.error || ''
        } catch { /* Mantém a mensagem original do serviço. */ }
        throw new Error(detail || error.message)
      }
      if (!data?.audioBase64) throw new Error(data?.error || 'O serviço não retornou áudio.')
      const binary = atob(data.audioBase64)
      const bytes = new Uint8Array(binary.length)
      for (let index = 0; index < binary.length; index++) bytes[index] = binary.charCodeAt(index)
      const blob = new Blob([bytes], { type: data.mimeType || 'audio/wav' })
      const url = URL.createObjectURL(blob)
      const audio = new Audio(url)
      audioUrlRef.current = url
      audioRef.current = audio
      audio.onended = () => {
        if (audioUrlRef.current === url) {
          URL.revokeObjectURL(url)
          audioUrlRef.current = null
          audioRef.current = null
          setSpeaking(false)
        }
      }
      audio.onerror = () => {
        setSpeaking(false)
        notify('Não foi possível reproduzir o áudio gerado.')
      }
      await audio.play()
      setSpeaking(true)
      notify('JARVIS falando.')
    } catch (error: any) {
      notify(error?.message || 'Falha ao gerar a voz do JARVIS.')
    }
  }

  const navigate = (nextPage: string) => {
    setPage(nextPage)
    setMobileNav(false)
    setSearchOpen(false)
    setQuery('')
  }

  const send = async (messageOverride?: string) => {
    const text = (messageOverride ?? message).trim()
    if (!text || isSending) return

    const userMessage: ChatMessage = {
      id: crypto.randomUUID(),
      role: 'user',
      text,
      createdAt: new Date().toISOString()
    }
    const assistantMessage = (reply: string): ChatMessage => ({
      id: crypto.randomUUID(),
      role: 'assistant',
      text: reply,
      createdAt: new Date().toISOString()
    })
    const addLocalReply = (reply: string) => {
      setMessages(current => [...current, userMessage, assistantMessage(reply)])
      setMessage('')
    }

    // Comandos de tarefas são resolvidos localmente, sem esperar a API do Gemini.
    const addMatch = text.match(/^(?:jarvis[, ]*)?(?:adiciona(?:r)?|cria(?:r)?|registra(?:r)?|anota(?:r)?|inclui(?:r)?)\s+(?:uma\s+)?(?:nova\s+)?(?:tarefa|miss[aã]o|lembrete)(?:\s+(?:para|de))?\s*:?\s*(.+)$/i)
      || text.match(/^(?:jarvis[, ]*)?me\s+lembra(?:r)?\s+de\s+(.+)$/i)
    const listIntent = /\b(minhas\s+(?:tarefas|miss[oõ]es)|(?:lista|mostra|verifica|confere|consulta|quais|quantas)\b.*\b(?:tarefas|miss[oõ]es)|\b(?:tarefas|miss[oõ]es)\b.*\b(?:pendentes|em aberto|conclu[ií]das|status)\b)/i.test(text)
    const completeMatch = text.match(/^(?:jarvis[, ]*)?(?:conclu[ií](?:r)?|finalizei|terminei|marca(?:r)?\s+como\s+conclu[ií]da)\s+(?:a\s+)?(?:tarefa\s+)?(.+)$/i)
    const reopenMatch = text.match(/^(?:jarvis[, ]*)?(?:reabre(?:r)?|reativa(?:r)?)\s+(?:a\s+)?(?:tarefa\s+)?(.+)$/i)

    if (addMatch) {
      const title = (addMatch[1] || '').trim().replace(/[.!?]+$/, '')
      if (title.length < 2) {
        addLocalReply('Diga o nome da tarefa. Exemplo: “adiciona tarefa estudar JavaScript”.')
        return
      }
      const task: Task = { id: crypto.randomUUID(), title, createdAt: new Date().toISOString(), completed: false }
      setTasks(current => [task, ...current])
      addLocalReply('Tarefa adicionada: “' + title + '”. Ela já aparece na seção Tasks.')
      return
    }

    if (listIntent) {
      const pending = tasks.filter(task => !task.completed)
      const done = tasks.filter(task => task.completed)
      const pendingText = pending.length
        ? pending.map((task, index) => (index + 1) + '. ' + task.title).join('\n')
        : 'Nenhuma tarefa pendente.'
      const doneText = done.length
        ? done.map(task => '• ' + task.title).join('\n')
        : 'Nenhuma tarefa concluída.'
      addLocalReply('Status das suas tarefas\n\nPendentes (' + pending.length + '):\n' + pendingText + '\n\nConcluídas (' + done.length + '):\n' + doneText)
      return
    }

    if (completeMatch || reopenMatch) {
      const target = (completeMatch?.[1] || reopenMatch?.[1] || '').trim().replace(/[.!?]+$/, '')
      const match = tasks.find(task => task.title.toLocaleLowerCase('pt-BR') === target.toLocaleLowerCase('pt-BR'))
        || tasks.find(task => task.title.toLocaleLowerCase('pt-BR').includes(target.toLocaleLowerCase('pt-BR')))
      if (!match) {
        addLocalReply('Não encontrei uma tarefa com esse nome. Peça para eu listar suas tarefas e confira o título.')
        return
      }
      const completed = !!completeMatch
      setTasks(current => current.map(task => task.id === match.id ? { ...task, completed } : task))
      addLocalReply(completed ? 'Tarefa marcada como concluída: “' + match.title + '”.' : 'Tarefa reaberta: “' + match.title + '”.')
      return
    }

    if (!supabase) {
      notify('A conexão com o Supabase não está configurada neste site.')
      return
    }

    const conversationContext = [
      ...messages.slice(-6).map(item => ({ role: item.role, text: item.text.slice(0, 1800) })),
      { role: 'user' as const, text }
    ]

    setIsSending(true)
    setStreamingReply('')
    setMessage('')
    try {
      const { data: sessionData, error: sessionError } = await supabase.auth.getSession()
      const accessToken = sessionData.session?.access_token
      if (sessionError || !accessToken || !supabaseUrl || !supabaseKey) {
        throw new Error('Sua sessão expirou. Entre novamente no JARVIS.')
      }

      const response = await fetch(supabaseUrl + '/functions/v1/jarvis-chat', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'apikey': supabaseKey,
          'Authorization': 'Bearer ' + accessToken
        },
        body: JSON.stringify({ message: text, history: conversationContext })
      })

      if (!response.ok) {
        const payload = await response.json().catch(() => ({}))
        throw new Error(payload?.error || 'Não foi possível conectar ao Gemini. Tente novamente.')
      }
      if (!response.body) throw new Error('O navegador não conseguiu iniciar a resposta em tempo real.')

      const reader = response.body.getReader()
      const decoder = new TextDecoder()
      let buffer = ''
      let reply = ''

      while (true) {
        const { value, done } = await reader.read()
        if (done) break
        buffer = (buffer + decoder.decode(value, { stream: true })).replace(/\\r\\n/g, '\\n')

        let boundary = buffer.indexOf('\\n\\n')
        while (boundary !== -1) {
          const block = buffer.slice(0, boundary)
          buffer = buffer.slice(boundary + 2)
          const dataLine = block.split('\\n').find(line => line.startsWith('data:'))
          if (dataLine) {
            const raw = dataLine.slice(5).trim()
            if (raw) {
              const payload = JSON.parse(raw)
              if (payload.error) throw new Error(payload.error)
              if (typeof payload.delta === 'string') {
                reply += payload.delta
                setStreamingReply(reply)
              }
            }
          }
          boundary = buffer.indexOf('\\n\\n')
        }
      }

      if (!reply.trim()) throw new Error('O Gemini encerrou a conexão sem retornar uma resposta.')
      setMessages(current => [...current, userMessage, assistantMessage(reply.trim())])
      setStreamingReply('')
    } catch (error: any) {
      setMessage(text)
      setStreamingReply('')
      notify(error?.message || 'Falha ao conversar com o JARVIS. Tente novamente.')
    } finally {
      setIsSending(false)
    }
  }

  const startVoice = () => {
    if (listening) {
      recognitionRef.current?.stop()
      setListening(false)
      return
    }
    const Speech = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition
    if (!Speech) {
      notify('Reconhecimento de voz não disponível neste navegador. Use uma versão atualizada do Chrome ou Edge.')
      return
    }
    const recognition = new Speech()
    recognition.lang = 'pt-BR'
    recognition.interimResults = false
    recognition.continuous = false
    recognitionRef.current = recognition
    recognition.onstart = () => setListening(true)
    recognition.onend = () => {
      setListening(false)
      recognitionRef.current = null
    }
    recognition.onresult = (event: any) => {
      const recognizedText = event.results?.[0]?.[0]?.transcript || ''
      if (recognizedText) {
        navigate('Conversations')
        void send(recognizedText)
      }
    }
    recognition.onerror = (event: any) => {
      setListening(false)
      recognitionRef.current = null
      notify(event.error === 'not-allowed'
        ? 'Permita o acesso ao microfone nas configurações do navegador.'
        : 'Não foi possível reconhecer a fala. Tente novamente.')
    }
    try {
      recognition.start()
    } catch {
      setListening(false)
      notify('O microfone já está em uso. Tente novamente.')
    }
  }

  const addTask = () => {
    const title = newTask.trim()
    if (!title) return
    setTasks(current => [{ id: crypto.randomUUID(), title, createdAt: new Date().toISOString(), completed: false }, ...current])
    setNewTask('')
    notify('Tarefa adicionada e salva neste navegador.')
  }

  const toggleTask = (id: string) => {
    setTasks(current => current.map(task => task.id === id ? { ...task, completed: !task.completed } : task))
  }

  const deleteTask = (id: string) => {
    setTasks(current => current.filter(task => task.id !== id))
  }

  const openIntegration = (item: Integration) => {
    if (!item.url) {
      notify(item.name + ' depende do agente JARVIS Desktop instalado e em execução no Windows.')
      return
    }
    window.open(item.url, '_blank', 'noopener,noreferrer')
  }

  const createCalendarEvent = () => {
    if (!eventTitle.trim()) {
      notify('Informe o título do compromisso.')
      return
    }
    const start = new Date(eventDate + 'T' + eventTime + ':00')
    const duration = Number(eventDuration)
    if (Number.isNaN(start.getTime()) || !Number.isFinite(duration) || duration < 5 || duration > 720) {
      notify('Confira a data, o horário e a duração do evento (de 5 a 720 minutos).')
      return
    }
    const end = new Date(start.getTime() + duration * 60000)
    const params = new URLSearchParams({
      action: 'TEMPLATE',
      text: eventTitle.trim(),
      dates: googleDate(start) + '/' + googleDate(end),
      details: eventDetails.trim()
    })
    window.open('https://calendar.google.com/calendar/render?' + params.toString(), '_blank', 'noopener,noreferrer')
    notify('O formulário do Google Calendar foi aberto. Revise e salve o evento no Google.')
  }

  const clearMessages = () => {
    if (!window.confirm('Apagar todo o histórico local de conversas deste navegador?')) return
    setMessages([])
    notify('Histórico local apagado.')
  }

  const exportBackup = () => {
    const backup = {
      exportedAt: new Date().toISOString(),
      tasks,
      messages,
      preferences: { theme, voiceName }
    }
    const blob = new Blob([JSON.stringify(backup, null, 2)], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = url
    link.download = 'jarvis-backup-' + localDateValue() + '.json'
    link.click()
    window.setTimeout(() => URL.revokeObjectURL(url), 1000)
    notify('Backup local exportado em arquivo JSON.')
  }

  const clearCompletedTasks = () => {
    if (!completedTasks.length) return
    setTasks(current => current.filter(task => !task.completed))
    notify('Tarefas concluídas removidas.')
  }

  if (authLoading) {
    return <main className="login-screen"><div className="login-card"><div className="brand-mark large"><Radio size={28} /></div><div className="eyebrow">J.A.R.V.I.S</div><p className="login-sub">Verificando sessão segura...</p></div></main>
  }
  if (!session) return <Login />

  return <div className={'app-shell' + (theme === 'light' ? ' light-theme' : '')}>
    <aside className={'sidebar' + (mobileNav ? ' open' : '')}>
      <div className="brand">
        <div className="brand-mark"><Radio size={22} /></div>
        <div><b>JARVIS</b><small>COMMAND CENTER</small></div>
        <button className="mobile-close" onClick={() => setMobileNav(false)} aria-label="Fechar menu"><X size={18} /></button>
      </div>
      <div className="nav-caption">WORKSPACE</div>
      <nav>
        {navItems.map(([label, Icon]) => <button key={label} className={page === label ? 'nav-active' : ''} onClick={() => navigate(label)}>
          <Icon size={17} /><span>{label}</span>
          {label === 'Tasks' && <i>{activeTasks.length}</i>}
        </button>)}
      </nav>
      <div className="sidebar-bottom">
        <div className="voice-mini">
          <div className="voice-line"><span /><span /><span /><span /><span /><span /><span /><span /><span /><span /><span /><span /></div>
          <b>VOICE STATUS</b>
          <small>{listening ? 'Listening...' : recognitionSupported ? 'Standby' : 'Not supported'}</small>
          <button onClick={startVoice} aria-label="Ativar reconhecimento de voz"><Mic size={17} /></button>
        </div>
        <div className="user-chip">
          <div className="avatar">{userInitial}</div>
          <div className="user-details"><b>Operator</b><small>{userEmail || 'Sessão autenticada'}</small></div>
          <button onClick={async () => { await supabase?.auth.signOut(); setSession(false) }} title="Sair" aria-label="Sair"><LogOut size={16} /></button>
        </div>
      </div>
    </aside>

    <main className="main">
      <header className="topbar">
        <button className="mobile-menu" onClick={() => setMobileNav(true)} aria-label="Abrir menu"><Menu /></button>
        <div className="system-pill"><span className="pulse-dot" /> WEB SESSION <b>SECURE</b></div>
        <div className="top-clock"><small>{date}</small><strong>{clock.toLocaleTimeString('pt-BR')}</strong></div>
        <div className="top-actions">
          <div className="searchbox search-container" onClick={() => searchRef.current?.focus()}>
            <Search size={15} />
            <input
              ref={searchRef}
              value={query}
              onFocus={() => setSearchOpen(true)}
              onChange={event => { setQuery(event.target.value); setSearchOpen(true) }}
              onKeyDown={event => {
                if (event.key === 'Enter' && searchResults[0]) navigate(searchResults[0].page)
                if (event.key === 'Escape') setSearchOpen(false)
              }}
              placeholder="Buscar no JARVIS..."
              aria-label="Buscar páginas, tarefas e integrações"
            />
            <kbd>Ctrl K</kbd>
            {searchOpen && <div className="search-results">
              <div className="search-results-label">{query.trim() ? 'RESULTADOS' : 'ACESSO RÁPIDO'}</div>
              {searchResults.length ? searchResults.map((result, index) => <button key={result.label + index} onMouseDown={event => event.preventDefault()} onClick={() => navigate(result.page)}>
                <span><Search size={13} /></span><b>{result.label}</b><small>{result.detail}</small><ChevronRight size={13} />
              </button>) : <p>Nenhum resultado encontrado.</p>}
            </div>}
          </div>
          <button onClick={() => notify(messages.length + ' mensagem(ns) no histórico local e ' + activeTasks.length + ' tarefa(s) pendente(s).')} aria-label="Notificações"><Bell size={17} /></button>
          <button onClick={() => navigate('Settings')} aria-label="Configurações"><Settings size={17} /></button>
          <div className="operator">OPERATOR <span className="avatar">{userInitial}</span></div>
        </div>
      </header>

      <div className="content">
        <div className="page-heading">
          <div><div className="eyebrow">PERSONAL INTELLIGENCE SYSTEM</div><h2>{page}</h2><p>Seu ambiente de trabalho, tarefas e ferramentas em um só lugar.</p></div>
          <button className="outline" onClick={() => navigate('AI Core')}><Activity size={15} /> Estado do sistema</button>
        </div>

        {page === 'Command Center' && <>
          <section className="hero-grid">
            <div className="panel core-panel">
              <div className="panel-title">CORE STATUS <span className="live-tag">● LIVE</span></div>
              {[
                ['AI Core', 'Gemini 3.8 Flash · backend', 'cyan'],
                ['Memory', 'Armazenamento local', 'purple'],
                ['Voice', listening ? 'Listening' : 'Standby', 'green'],
                ['Tasks', activeTasks.length + ' pendente(s)', 'blue'],
                ['Session', 'Authenticated', 'green']
              ].map(([name, status, color]) => <div className="core-row" key={name}>
                <span className={'mini-icon ' + color}><Cpu size={15} /></span>
                <div><b>{name}</b><small>{status}</small></div><span className="status-dot" />
              </div>)}
            </div>

            <div className="panel orb-panel">
              <div className="orb-label"><span>J.A.R.V.I.S</span><small>PERSONAL COMMAND CENTER</small><em>WEB CONSOLE // ONLINE</em></div>
              <Orb listening={listening} busy={busy} />
              <div className="orb-bottom"><span className="pulse-dot" /> {busy ? 'PROCESSING REQUEST' : listening ? 'LISTENING FOR INPUT' : 'CORE SYSTEM READY'}</div>
            </div>

            <div className="panel intelligence">
              <div className="panel-title">ACTIVITY FEED <span className="live-tag">● LOCAL</span></div>
              <div className="feed-item"><span className="feed-icon cyan"><ShieldCheck /></span><div><b>Secure session</b><small>Login gerenciado pelo Supabase</small></div><em>SAFE</em></div>
              <div className="feed-item"><span className="feed-icon purple"><Database /></span><div><b>Local memory</b><small>{messages.length} conversa(s) salva(s)</small></div><em>LOCAL</em></div>
              <div className="feed-item"><span className="feed-icon green"><ListTodo /></span><div><b>Task manager</b><small>{activeTasks.length} pendente(s), {completedTasks.length} concluída(s)</small></div><em>SYNC</em></div>
              <div className="feed-item"><span className="feed-icon yellow"><Network /></span><div><b>Integrations</b><small>Atalhos oficiais disponíveis</small></div><em>READY</em></div>
              <button className="text-link" onClick={() => navigate('Memory')}>Ver memória e atividade <ExternalLink size={13} /></button>
            </div>
          </section>

          <section className="middle-grid">
            <div className="panel agents-panel">
              <div className="panel-title">JARVIS MODULES <button className="text-link" onClick={() => navigate('Agents')}>Ver módulos →</button></div>
              <div className="agent-grid">
                {[
                  ['Task Manager', ListTodo, 'cyan', 'Ativo'],
                  ['Voice Input', Mic, 'blue', recognitionSupported ? 'Disponível' : 'Indisponível'],
                  ['Local Memory', Database, 'purple', 'Ativo'],
                  ['Calendar Links', CalendarDays, 'yellow', 'Atalho'],
                  ['Integrations', Network, 'blue', 'Atalhos'],
                  ['AI Provider', BrainCircuit, 'green', 'Ativo']
                ].map(([name, Icon, color, status]: any) => <div className="agent-card" key={name}>
                  <span className={'agent-icon ' + color}><Icon size={18} /></span><div><b>{name}</b><small>{status}</small></div><span className="agent-indicator" />
                </div>)}
              </div>
            </div>

            <div className="panel timeline">
              <div className="panel-title">TASK OVERVIEW <span className="muted">TODAY</span></div>
              {tasks.slice(0, 4).map(task => <div className="timeline-row" key={task.id}>
                <small>{new Date(task.createdAt).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })}</small>
                <span className="timeline-dot" />
                <b className={task.completed ? 'task-complete-text' : ''}>{task.title}</b>
                <em>{task.completed ? 'Done' : 'Open'}</em>
              </div>)}
              {!tasks.length && <p className="section-desc">Nenhuma tarefa cadastrada.</p>}
              <button className="text-link" onClick={() => navigate('Tasks')}>Abrir gerenciador de tarefas →</button>
            </div>

            <div className="panel quick-panel">
              <div className="panel-title">QUICK COMMANDS</div>
              <button onClick={() => navigate('Tasks')}><Plus /> Criar tarefa</button>
              <button onClick={() => navigate('Calendar')}><CalendarDays /> Criar compromisso</button>
              <button onClick={startVoice}><Mic /> Entrada por voz</button>
              <button onClick={() => navigate('Integrations')}><Workflow /> Abrir integrações</button>
            </div>
          </section>

          <section className="bottom-grid">
            <div className="panel monitor">
              <div className="panel-title">BROWSER SESSION <span className="muted">WEB</span></div>
              <div className="metric-row">
                <div className="metric"><div className="metric-ring"><span>{activeTasks.length}</span></div><b>PENDENTES</b><small>Tarefas abertas</small></div>
                <div className="metric"><div className="metric-ring"><span>{completedTasks.length}</span></div><b>CONCLUÍDAS</b><small>Tarefas finalizadas</small></div>
                <div className="metric"><div className="metric-ring"><span>{messages.length}</span></div><b>HISTÓRICO</b><small>Mensagens salvas</small></div>
              </div>
              <p className="hint">Métricas reais do armazenamento local deste navegador.</p>
            </div>

            <div className="panel memory">
              <div className="panel-title">MEMORY INSIGHTS</div>
              <div className="memory-graphic">
                <div className="wave"><svg viewBox="0 0 260 90" role="presentation"><polyline points="0,53 24,38 45,48 68,20 91,35 112,29 133,57 155,45 178,60 199,34 222,41 244,24 260,30" /></svg></div>
                <div><b>Conversations</b><strong>{messages.length}</strong><small>Mensagens</small><b>Tasks</b><strong>{tasks.length}</strong><small>Registros</small></div>
              </div>
              <button className="text-link" onClick={() => navigate('Memory')}>Abrir memória →</button>
            </div>

            <div className="panel providers">
              <div className="panel-title">SERVICE SHORTCUTS <span className="muted">8 AVAILABLE</span></div>
              <div className="provider-grid">
                {integrations.slice(0, 6).map(item => <button key={item.name} onClick={() => openIntegration(item)}>
                  <item.icon size={17} /><span>{item.name}</span><small>{item.url ? 'Abrir' : 'Desktop'}</small>
                </button>)}
              </div>
              <button className="text-link" onClick={() => navigate('Integrations')}>Gerenciar serviços →</button>
            </div>
          </section>
        </>}

        {page === 'Tasks' && <section className="panel page-panel">
          <div className="panel-title">TASK MANAGER <span className="muted">{activeTasks.length} PENDENTE(S) · {completedTasks.length} CONCLUÍDA(S)</span></div>
          <p className="section-desc">As tarefas ficam salvas neste navegador e continuam disponíveis após atualizar a página.</p>
          <div className="task-add">
            <input value={newTask} onChange={event => setNewTask(event.target.value)} onKeyDown={event => event.key === 'Enter' && addTask()} placeholder="Descreva uma nova tarefa..." aria-label="Nova tarefa" />
            <button className="primary" onClick={addTask}><Plus size={16} /> Adicionar</button>
          </div>
          <div className="task-toolbar"><span>{tasks.length} registro(s)</span><button className="text-link" onClick={clearCompletedTasks} disabled={!completedTasks.length}><Trash2 size={13} /> Limpar concluídas</button></div>
          {tasks.length ? tasks.map(task => <div className={'task-row' + (task.completed ? ' completed' : '')} key={task.id}>
            <button className="task-toggle" onClick={() => toggleTask(task.id)} aria-label={task.completed ? 'Reabrir tarefa' : 'Concluir tarefa'}>
              {task.completed ? <CheckCheck size={15} /> : <span />}
            </button>
            <span className="task-title">{task.title}<small>{new Date(task.createdAt).toLocaleString('pt-BR')}</small></span>
            <button className="task-delete" onClick={() => deleteTask(task.id)} aria-label="Excluir tarefa"><Trash2 size={15} /></button>
          </div>) : <div className="empty-state compact"><div className="empty-icon"><ListTodo size={26} /></div><h3>Nenhuma tarefa por enquanto</h3><p>Adicione uma tarefa acima para começar a organizar suas atividades.</p></div>}
        </section>}

        {page === 'Calendar' && <section className="panel page-panel">
          <div className="panel-title">CALENDAR ASSISTANT <span className="muted">GOOGLE CALENDAR</span></div>
          <p className="section-desc">Prepare um compromisso e abra o formulário oficial do Google Calendar já preenchido. O evento só será salvo depois que você confirmar no Google.</p>
          <div className="calendar-layout">
            <div className="calendar-form">
              <label>TÍTULO DO COMPROMISSO<input value={eventTitle} onChange={event => setEventTitle(event.target.value)} placeholder="Ex.: Reunião de projeto" /></label>
              <div className="calendar-fields">
                <label>DATA<input type="date" value={eventDate} onChange={event => setEventDate(event.target.value)} /></label>
                <label>HORÁRIO<input type="time" value={eventTime} onChange={event => setEventTime(event.target.value)} /></label>
                <label>DURAÇÃO<select value={eventDuration} onChange={event => setEventDuration(event.target.value)}><option value="30">30 minutos</option><option value="60">1 hora</option><option value="90">1h30</option><option value="120">2 horas</option><option value="180">3 horas</option></select></label>
              </div>
              <label>DETALHES (OPCIONAL)<textarea value={eventDetails} onChange={event => setEventDetails(event.target.value)} placeholder="Local, pauta ou observações..." rows={3} /></label>
              <button className="primary" onClick={createCalendarEvent}><CalendarPlus size={16} /> Continuar no Google Calendar</button>
            </div>
            <aside className="calendar-info">
              <span className="calendar-info-icon"><CalendarDays size={25} /></span>
              <h3>Agenda conectada por atalho</h3>
              <p>Esta versão não lê nem altera sua agenda automaticamente. Ela prepara o evento e abre o Google para você revisar e salvar com sua conta.</p>
              <a className="outline" href="https://calendar.google.com/calendar/u/0/r" target="_blank" rel="noreferrer">Abrir minha agenda <ExternalLink size={13} /></a>
            </aside>
          </div>
        </section>}

        {page === 'Conversations' && <section className="panel page-panel chat-panel">
          <div className="panel-title">CONVERSATION CONSOLE <span className="muted">HISTÓRICO LOCAL</span></div>
          <div className="chat-status"><span className="status-dot" /> Gemini conectado ao backend <span className="chat-status-note">Gemini 3.8 Flash · chave protegida no Supabase</span></div>
          <div className="voice-toolbar">
            <label htmlFor="jarvis-voice">VOZ DO JARVIS</label>
            <select id="jarvis-voice" value={voiceName} onChange={event => setVoiceName(event.target.value)}>
              <option value="Charon">Charon · grave</option>
              <option value="Fenrir">Fenrir · firme</option>
              <option value="Puck">Puck · natural</option>
              <option value="Kore">Kore · suave</option>
              <option value="Aoede">Aoede · expressiva</option>
              <option value="Zephyr">Zephyr · leve</option>
            </select>
            <button className="outline small" onClick={() => speaking ? stopVoicePlayback() : speakText('Olá. Eu sou o JARVIS, seu assistente pessoal. Sistemas operacionais e aguardando suas instruções.')}>
              <Volume2 size={14} /> {speaking ? 'Parar voz' : 'Testar voz'}
            </button>
          </div>
          <div className="chat-log" aria-live="polite">
            <div className="chat-message jarvis"><span>J</span><p>JARVIS online. Sou seu assistente pessoal. Posso ajudar com programação, estudos, organização e tecnologia. O que vamos fazer?</p></div>
            {messages.map(item => <div className={'chat-message ' + (item.role === 'assistant' ? 'jarvis' : 'user')} key={item.id}>
              <span>{item.role === 'assistant' ? 'J' : userInitial}</span>
              <p>{item.text}<small>{new Date(item.createdAt).toLocaleString('pt-BR')}</small></p>
            </div>)}
            {isSending && <div className="chat-message jarvis"><span>J</span>{streamingReply ? <p>{streamingReply}<small>Resposta em tempo real...</small></p> : <p className="typing-indicator"><i /><i /><i /> <small>Conectando ao Gemini...</small></p>}</div>}
          </div>
          <div className="chat-input">
            <input value={message} onChange={event => setMessage(event.target.value)} onKeyDown={event => event.key === 'Enter' && !event.shiftKey && (event.preventDefault(), send())} placeholder="Converse com o JARVIS..." aria-label="Mensagem para JARVIS" disabled={isSending} />
            <button onClick={() => send()} aria-label="Enviar mensagem" disabled={isSending || !message.trim()}><Send size={17} /></button>
            <button onClick={startVoice} aria-label="Ditado por voz" disabled={isSending}><Mic size={17} /></button>
          </div>
          <div className="chat-footer"><span>{messages.length} mensagem(ns) no histórico local</span><button className="text-link" onClick={clearMessages} disabled={!messages.length || isSending}><Trash2 size={13} /> Limpar histórico</button></div>
        </section>}

        {page === 'Integrations' && <section className="panel page-panel">
          <div className="panel-title">INTEGRATION HUB <span className="muted">9 SERVICES</span></div>
          <p className="section-desc">Atalhos abrem os sites oficiais. Integrações via API/OAuth e controle de aplicativos locais exigem configuração adicional; nenhum serviço é apresentado como conectado sem validação.</p>
          <div className="integration-grid">
            {integrations.map(item => <article className="integration-card" key={item.name}>
              <div className="integration-head"><span className={'integration-icon ' + item.color}><item.icon size={22} /></span><span className="tag">{item.status}</span></div>
              <h3>{item.name}</h3><p>{item.detail}</p>
              <button className="outline small" onClick={() => openIntegration(item)}>{item.url ? 'Abrir serviço' : 'Ver requisito'} <ExternalLink size={13} /></button>
            </article>)}
          </div>
        </section>}

        {page === 'Memory' && <section className="panel page-panel">
          <div className="panel-title">LOCAL MEMORY <span className="muted">THIS BROWSER</span></div>
          <p className="section-desc">A memória desta versão guarda tarefas, conversas e preferências no armazenamento local do navegador. Ela não é sincronizada entre dispositivos.</p>
          <div className="memory-stats">
            <div><Database size={19} /><b>{tasks.length}</b><small>Tarefas</small></div>
            <div><MessageSquare size={19} /><b>{messages.length}</b><small>Mensagens</small></div>
            <div><CheckCheck size={19} /><b>{completedTasks.length}</b><small>Concluídas</small></div>
          </div>
          <div className="memory-sections">
            <div className="memory-section"><div className="panel-title">ÚLTIMAS TAREFAS</div>
              {tasks.slice(0, 6).length ? tasks.slice(0, 6).map(task => <div className="memory-entry" key={task.id}><span className={task.completed ? 'memory-dot done' : 'memory-dot'} /><div><b>{task.title}</b><small>{task.completed ? 'Concluída' : 'Pendente'} · {new Date(task.createdAt).toLocaleString('pt-BR')}</small></div></div>) : <p className="section-desc">Ainda não existem tarefas salvas.</p>}
            </div>
            <div className="memory-section"><div className="panel-title">ÚLTIMAS CONVERSAS</div>
              {messages.slice(-6).reverse().length ? messages.slice(-6).reverse().map(item => <div className="memory-entry" key={item.id}><span className="memory-dot" /><div><b>{item.text}</b><small>{new Date(item.createdAt).toLocaleString('pt-BR')}</small></div></div>) : <p className="section-desc">Ainda não existem mensagens salvas.</p>}
            </div>
          </div>
        </section>}

        {page === 'AI Core' && <section className="panel page-panel">
          <div className="panel-title">AI CORE <span className="muted">CONFIGURATION STATUS</span></div>
          <div className="module-hero"><span className="module-icon"><BrainCircuit size={30} /></span><div><h3>Núcleo de inteligência</h3><p>O chat já envia mensagens ao Gemini 3.8 Flash por uma Edge Function autenticada do Supabase. A chave de API permanece no servidor.</p></div></div>
          <div className="status-list">
            <div><span>Autenticação</span><b className="positive">Supabase ativo</b></div>
            <div><span>Histórico de conversas</span><b className="positive">Armazenamento local ativo</b></div>
            <div><span>Reconhecimento de voz</span><b>{recognitionSupported ? 'Disponível neste navegador' : 'Não suportado'}</b></div>
            <div><span>Modelo de IA</span><b className="positive">Gemini 3.8 Flash · backend ativo</b></div>
            <div><span>Memória entre dispositivos</span><b className="pending">Backend necessário</b></div>
          </div>
          <div className="notice-panel"><ShieldCheck size={17} /><p>A chave Gemini é lida pelo secret GEMINI_API_KEY dentro do Supabase e não é enviada ao navegador. O histórico desta versão continua armazenado apenas neste navegador.</p></div>
          <button className="outline" onClick={() => navigate('Integrations')}>Ver integrações disponíveis <ChevronRight size={14} /></button>
        </section>}

        {page === 'Agents' && <section className="panel page-panel">
          <div className="panel-title">AGENT WORKSPACE <span className="muted">MODULES</span></div>
          <p className="section-desc">Módulos da interface e seu estado real nesta versão web. Ações que dependem do Windows ou de serviços externos são sinalizadas.</p>
          <div className="module-grid">
            {[
              ['Task Agent', 'Gerencia tarefas locais, conclusão e exclusão.', 'Ativo', ListTodo, true],
              ['Memory Agent', 'Mantém tarefas e histórico neste navegador.', 'Ativo', Database, true],
              ['Voice Agent', 'Converte fala em texto para revisar e enviar.', recognitionSupported ? 'Disponível' : 'Indisponível', Mic, recognitionSupported],
              ['Calendar Agent', 'Preenche um evento e encaminha ao Google Calendar.', 'Atalho', CalendarDays, true],
              ['Browser Agent', 'Abre serviços oficiais em novas abas.', 'Atalho', Globe2, true],
              ['Coding Agent', 'Editar repositórios requer uma integração segura com GitHub.', 'Pendente', Code2, false]
            ].map(([name, detail, status, Icon, enabled]: any) => <article className="module-card" key={name}><span className="agent-icon cyan"><Icon size={19} /></span><div><h3>{name}</h3><p>{detail}</p><small className={enabled ? 'positive' : 'pending'}>{status}</small></div></article>)}
          </div>
        </section>}

        {page === 'Tools & Skills' && <section className="panel page-panel">
          <div className="panel-title">TOOLS & SKILLS <span className="muted">QUICK ACCESS</span></div>
          <p className="section-desc">Acesse ferramentas usadas no fluxo de trabalho. Os atalhos web abrem os sites oficiais; executar ações no computador depende do JARVIS Desktop.</p>
          <div className="tool-grid">
            {[
              ['GitHub', 'Repositórios e controle de versão', Github, 'https://github.com'],
              ['VS Code Web', 'Editor de código no navegador', Code2, 'https://vscode.dev'],
              ['Google Drive', 'Documentos e arquivos', Cloud, 'https://drive.google.com'],
              ['Gmail', 'Caixa de entrada', Mail, 'https://mail.google.com'],
              ['Google Calendar', 'Agenda e eventos', CalendarDays, 'https://calendar.google.com/calendar/u/0/r'],
              ['Render', 'Hospedagem e deploy', Globe2, 'https://dashboard.render.com'],
              ['YouTube', 'Vídeos e conteúdo', Youtube, 'https://www.youtube.com'],
              ['Notion', 'Notas e documentação', FileText, 'https://www.notion.so'],
              ['Terminal Windows', 'Requer agente desktop', Terminal, '']
            ].map(([name, detail, Icon, url]: any) => <button className="tool-card" key={name} onClick={() => url ? window.open(url, '_blank', 'noopener,noreferrer') : notify('Abra o Terminal pelo aplicativo JARVIS Desktop no Windows.')}><Icon size={20} /><span><b>{name}</b><small>{detail}</small></span><ExternalLink size={14} /></button>)}
          </div>
        </section>}

        {page === 'Settings' && <section className="panel page-panel">
          <div className="panel-title">SYSTEM SETTINGS <span className="muted">PREFERENCES</span></div>
          <div className="settings-group">
            <div className="settings-heading"><SlidersHorizontal size={17} /><div><b>Aparência</b><small>Personalize o tema do painel.</small></div></div>
            <div className="settings-actions">
              <button className={theme === 'dark' ? 'setting-choice selected' : 'setting-choice'} onClick={() => setTheme('dark')}><Moon size={17} /> Tema escuro</button>
              <button className={theme === 'light' ? 'setting-choice selected' : 'setting-choice'} onClick={() => setTheme('light')}><Sun size={17} /> Tema claro</button>
            </div>
          </div>
          <div className="settings-group">
            <div className="settings-heading"><LockKeyhole size={17} /><div><b>Conta e sessão</b><small>{userEmail || 'Conta autenticada pelo Supabase'}</small></div></div>
            <button className="outline" onClick={async () => { await supabase?.auth.signOut(); setSession(false); setUserEmail('') }}><LogOut size={15} /> Encerrar sessão</button>
          </div>
          <div className="settings-group">
            <div className="settings-heading"><Database size={17} /><div><b>Dados locais</b><small>Tarefas e conversas ficam neste navegador, não na nuvem.</small></div></div>
            <div className="settings-actions">
              <button className="outline" onClick={clearMessages}><Trash2 size={15} /> Apagar conversas</button>
              <button className="outline danger" onClick={() => {
                if (!window.confirm('Apagar todas as tarefas salvas neste navegador?')) return
                setTasks([])
                notify('Todas as tarefas foram removidas.')
              }}><Trash2 size={15} /> Apagar tarefas</button>
              <button className="outline" onClick={exportBackup}><Download size={15} /> Exportar backup JSON</button>
            </div>
          </div>
          <div className="settings-group">
            <div className="settings-heading"><Volume2 size={17} /><div><b>Entrada por voz</b><small>{recognitionSupported ? 'O navegador oferece reconhecimento de voz.' : 'Este navegador não oferece reconhecimento de voz.'}</small></div></div>
            <button className="outline" onClick={startVoice} disabled={!recognitionSupported}><Mic size={15} /> Testar microfone</button>
          </div>
        </section>}
      </div>

      <footer className="command-dock">
        <div className="dock-meta"><span><Monitor size={14} /> WEB CONSOLE</span><span><ShieldCheck size={14} /> SECURE SESSION</span></div>
        <button className={'talk-button' + (listening ? ' listening' : '')} onClick={startVoice}>
          <span className="sound-bars">▂▅▇▃▆</span><span><b>TALK TO JARVIS</b><small>{listening ? 'I AM LISTENING...' : 'CLICK TO SPEAK'}</small></span><span className="sound-bars">▆▃▇▅▂</span>
        </button>
        <button className="briefing" onClick={() => navigate('AI Core')}><Zap size={14} /> AI Core</button>
      </footer>
    </main>

    {notice && <div className="toast" role="status"><CircleHelp size={17} />{notice}<button onClick={() => setNotice('')} aria-label="Fechar aviso"><X size={15} /></button></div>}
  </div>
}
