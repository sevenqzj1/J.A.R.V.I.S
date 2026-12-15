import { useEffect, useMemo, useRef, useState } from 'react'
import { createClient } from '@supabase/supabase-js'
import {
  Activity, Bot, BrainCircuit, CalendarDays, Check, ChevronDown, CircleHelp, Cloud,
  Code2, Command, Cpu, Database, Github, Globe2, LayoutDashboard, LockKeyhole,
  Mail, Menu, MessageSquare, Mic, Monitor, Network, Play, Plus, Search, Send, Volume2, VolumeX,
  Settings, ShieldCheck, Sparkles, Terminal, Unplug, Workflow, X, Zap, Bell,
  FolderGit2, ExternalLink, LogOut, KeyRound, Radio, Clock3, ListTodo, Eye
} from 'lucide-react'

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL as string | undefined
const supabaseKey = (import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY || import.meta.env.VITE_SUPABASE_ANON_KEY) as string | undefined
const supabase = supabaseUrl && supabaseKey ? createClient(supabaseUrl, supabaseKey) : null

type Integration = { name: string; detail: string; icon: typeof Github; color: string; status: string; action?: string }
const integrations: Integration[] = [
  { name: 'GitHub', detail: 'Repositórios, commits e pull requests', icon: Github, color: 'white', status: 'Aguardando conexão', action: 'github' },
  { name: 'VS Code', detail: 'Editor e projetos locais do Windows', icon: Code2, color: 'blue', status: 'Agente local necessário' },
  { name: 'Gmail', detail: 'E-mails, pesquisa e organização', icon: Mail, color: 'red', status: 'Aguardando conexão', action: 'google' },
  { name: 'Google Calendar', detail: 'Agenda e compromissos', icon: CalendarDays, color: 'green', status: 'Aguardando conexão', action: 'google' },
  { name: 'Notion', detail: 'Páginas, notas e tarefas', icon: BrainCircuit, color: 'white', status: 'Aguardando conexão' },
  { name: 'Terminal', detail: 'Comandos autorizados no computador', icon: Terminal, color: 'cyan', status: 'Agente local necessário' },
  { name: 'Google Drive', detail: 'Arquivos e documentos', icon: Cloud, color: 'yellow', status: 'Aguardando conexão', action: 'google' },
  { name: 'Render', detail: 'Serviços e deploys', icon: Globe2, color: 'purple', status: 'Aguardando conexão' },
]
const navItems = [
  ['Command Center', LayoutDashboard], ['AI Core', BrainCircuit], ['Agents', Bot],
  ['Tasks', ListTodo], ['Calendar', CalendarDays], ['Memory', Database],
  ['Conversations', MessageSquare], ['Integrations', Network], ['Tools & Skills', Workflow], ['Settings', Settings]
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
      width = rect.width; height = rect.height
      canvas.width = width * dpr; canvas.height = height * dpr
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
    }
    const draw = () => {
      frame += 0.006
      ctx.clearRect(0, 0, width, height)
      const cx = width / 2 + pointer.current.x * 12
      const cy = height / 2 + pointer.current.y * 8
      const radius = Math.min(width * .22, height * .38, 112)
      const pulse = 1 + Math.sin(frame * (busy ? 4 : listening ? 3 : 1.4)) * (busy ? .055 : .025)
      const glow = ctx.createRadialGradient(cx, cy, radius * .12, cx, cy, radius * 1.9)
      glow.addColorStop(0, 'rgba(13,204,238,.17)')
      glow.addColorStop(.55, 'rgba(8,123,181,.07)')
      glow.addColorStop(1, 'rgba(4,20,38,0)')
      ctx.fillStyle = glow; ctx.fillRect(0, 0, width, height)
      ctx.save(); ctx.translate(cx, cy); ctx.scale(pulse, pulse)
      for (let ring = 0; ring < 3; ring++) {
        ctx.beginPath()
        ctx.ellipse(0, 0, radius * (1.03 + ring * .16), radius * (.35 + ring * .055), -.16 + ring * .12 + frame * .12, 0, Math.PI * 2)
        ctx.strokeStyle = `rgba(35,207,239,${.25 - ring * .055})`; ctx.lineWidth = 1; ctx.stroke()
      }
      const points = 230
      for (let i = 0; i < points; i++) {
        const y = 1 - (i / (points - 1)) * 2
        const rr = Math.sqrt(1 - y * y)
        const theta = Math.PI * (3 - Math.sqrt(5)) * i + frame * .7
        const x = Math.cos(theta) * rr
        const z = Math.sin(theta) * rr
        const rot = frame * .23
        const px = x * Math.cos(rot) - z * Math.sin(rot)
        const pz = x * Math.sin(rot) + z * Math.cos(rot)
        const perspective = 1 / (1.6 - pz * .45)
        const sx = px * radius * perspective
        const sy = y * radius * perspective
        const alpha = .24 + (pz + 1) * .25
        ctx.beginPath(); ctx.arc(sx, sy, pz > .3 ? 1.35 : .8, 0, Math.PI * 2)
        ctx.fillStyle = `rgba(91,226,255,${alpha})`; ctx.fill()
      }
      for (let j = 0; j < 7; j++) {
        const a = frame * (.55 + j * .035) + j * Math.PI * 2 / 7
        const ex = Math.cos(a) * radius * 1.35
        const ey = Math.sin(a) * radius * .46
        ctx.beginPath(); ctx.arc(ex, ey, 2 + Math.sin(frame * 2 + j) * .8, 0, Math.PI * 2)
        ctx.fillStyle = '#75edff'; ctx.shadowColor = '#25dfff'; ctx.shadowBlur = 13; ctx.fill(); ctx.shadowBlur = 0
      }
      ctx.restore()
      raf = requestAnimationFrame(draw)
    }
    resize(); window.addEventListener('resize', resize); raf = requestAnimationFrame(draw)
    return () => { cancelAnimationFrame(raf); window.removeEventListener('resize', resize) }
  }, [listening, busy])
  return <canvas ref={canvasRef} className="orb-canvas" onMouseMove={e => { const r = e.currentTarget.getBoundingClientRect(); pointer.current = { x: (e.clientX-r.left)/r.width-.5, y: (e.clientY-r.top)/r.height-.5 } }} onMouseLeave={() => { pointer.current = { x: 0, y: 0 } }} />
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
      const { error } = await supabase.auth.signInWithOAuth({
        provider: 'google',
        options: { redirectTo: window.location.origin }
      })
      if (error) {
        setError('Não foi possível iniciar o acesso com Google. Tente novamente.')
        setLoading(false)
      }
    } catch {
      setError('Falha de comunicação com o serviço de autenticação. Tente novamente.')
      setLoading(false)
    }
  }

  return <main className="login-screen"><div className="login-grid" /><div className="login-card">
    <div className="brand-mark large"><Radio size={28}/></div><div className="eyebrow">PERSONAL INTELLIGENCE SYSTEM</div>
    <h1>JARVIS<span>.</span></h1><p className="login-sub">Seu centro de comando inteligente</p>
    <div className="login-divider"><span>ACESSO SEGURO</span></div>
    <button className="primary full" onClick={signInWithGoogle} disabled={loading}>
      {loading ? 'CONECTANDO AO GOOGLE...' : 'CONTINUAR COM GOOGLE'} <Globe2 size={17}/>
    </button>
    {error && <div className="login-error" role="alert">{error}</div>}
    <div className="login-foot"><ShieldCheck size={14}/> Autenticação gerenciada pelo Supabase</div>
  </div><div className="login-corner">J.A.R.V.I.S // COMMAND CENTER v1.0</div></main>
}
export default function App() {
  const [session, setSession] = useState<boolean>(false)
  const [page, setPage] = useState('Command Center')
  const [listening, setListening] = useState(false)
  const [speaking, setSpeaking] = useState(false)
  const [voiceName, setVoiceName] = useState(() => localStorage.getItem('jarvis.voice') || 'Charon')
  const voiceAudioRef = useRef<HTMLAudioElement | null>(null)
  const voiceUrlRef = useRef<string | null>(null)
  const recognitionRef = useRef<any>(null)
  const [busy, setBusy] = useState(false)
  const [query, setQuery] = useState('')
  const [message, setMessage] = useState('')
  const [messages, setMessages] = useState<string[]>(() => { try { return JSON.parse(localStorage.getItem('jarvis.messages') || '[]') as string[] } catch { return [] } })
  const [notice, setNotice] = useState('')
  const [mobileNav, setMobileNav] = useState(false)
  const [tasks, setTasks] = useState<string[]>(() => { try { const saved = localStorage.getItem('jarvis.tasks'); return saved ? JSON.parse(saved) as string[] : ['Revisar projetos no GitHub', 'Organizar agenda da semana', 'Finalizar interface JARVIS'] } catch { return ['Revisar projetos no GitHub', 'Organizar agenda da semana', 'Finalizar interface JARVIS'] } })
  const [completedTasks, setCompletedTasks] = useState<string[]>(() => { try { return JSON.parse(localStorage.getItem('jarvis.completedTasks') || '[]') as string[] } catch { return [] } })
  const [taskFilter, setTaskFilter] = useState<'all' | 'open' | 'done'>('all')
  const [newTask, setNewTask] = useState('')
  const searchRef = useRef<HTMLInputElement>(null)
  const [clock, setClock] = useState(new Date())
  useEffect(() => {
    if (!supabase) return
    supabase.auth.getSession().then(({ data }) => setSession(!!data.session))
    const { data } = supabase.auth.onAuthStateChange((_event, current) => setSession(!!current))
    return () => data.subscription.unsubscribe()
  }, [])
  useEffect(() => { const t = setInterval(() => setClock(new Date()), 1000); return () => clearInterval(t) }, [])
  useEffect(() => { try { localStorage.setItem('jarvis.tasks', JSON.stringify(tasks)) } catch { setNotice('Não foi possível salvar as tarefas neste navegador.') } }, [tasks])
  useEffect(() => { try { localStorage.setItem('jarvis.completedTasks', JSON.stringify(completedTasks)) } catch { setNotice('Não foi possível salvar o estado das tarefas.') } }, [completedTasks])
  useEffect(() => { try { localStorage.setItem('jarvis.messages', JSON.stringify(messages)) } catch { setNotice('O histórico não pôde ser salvo neste navegador.') } }, [messages])
  useEffect(() => { localStorage.setItem('jarvis.voice', voiceName) }, [voiceName])
  useEffect(() => () => { voiceAudioRef.current?.pause(); if (voiceUrlRef.current) URL.revokeObjectURL(voiceUrlRef.current); recognitionRef.current?.stop() }, [])
  useEffect(() => { const onKey = (event: KeyboardEvent) => { if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'k') { event.preventDefault(); searchRef.current?.focus() } if (event.key === 'Escape') setMobileNav(false) }; window.addEventListener('keydown', onKey); return () => window.removeEventListener('keydown', onKey) }, [])
  const date = useMemo(() => new Intl.DateTimeFormat('pt-BR', { weekday:'long', day:'2-digit', month:'long', year:'numeric' }).format(clock), [clock])
  const send = () => { if (!message.trim()) return; setMessages(m=>[...m, message.trim()]); setMessage(''); setNotice('Mensagem registrada. Conecte um provedor de IA para ativar respostas inteligentes.'); setTimeout(()=>setNotice(''), 5000) }
  const startVoice = () => {
    if (listening) { recognitionRef.current?.stop(); setListening(false); return }
    const Speech = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition
    if (!Speech) { setNotice('Reconhecimento de voz não disponível neste navegador. Use Chrome ou Edge atualizado.'); return }
    const recognition = new Speech()
    recognition.lang = 'pt-BR'; recognition.interimResults = false; recognition.continuous = false
    recognitionRef.current = recognition
    recognition.onstart = () => setListening(true)
    recognition.onend = () => { setListening(false); recognitionRef.current = null }
    recognition.onresult = (e: any) => { const spoken = e.results?.[0]?.[0]?.transcript || ''; if (spoken) { setMessage(spoken); setNotice('Voz reconhecida. Revise o comando antes de enviar.') } }
    recognition.onerror = (e: any) => { setListening(false); recognitionRef.current = null; setNotice(e.error === 'not-allowed' ? 'Permita o acesso ao microfone nas configurações do navegador.' : 'Não foi possível reconhecer a fala. Tente novamente.') }
    try { recognition.start() } catch { setListening(false); setNotice('O microfone já está em uso. Tente novamente.') }
  }
  const stopSpeaking = () => {
    voiceAudioRef.current?.pause()
    voiceAudioRef.current = null
    if (voiceUrlRef.current) URL.revokeObjectURL(voiceUrlRef.current)
    voiceUrlRef.current = null
    setSpeaking(false)
  }
  const speakText = async (text: string) => {
    if (!supabase) { setNotice('Conexão com o Supabase indisponível.'); return }
    if (speaking) { stopSpeaking(); return }
    const cleanText = text.trim()
    if (!cleanText) return
    setBusy(true)
    setNotice('Gerando áudio com Gemini TTS...')
    try {
      const { data, error } = await supabase.functions.invoke('jarvis-voice', { body: { text: cleanText, voice: voiceName } })
      if (error) throw error
      if (!data?.audioBase64) throw new Error(data?.error || 'O serviço não retornou áudio.')
      const binary = atob(data.audioBase64)
      const bytes = new Uint8Array(binary.length)
      for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i)
      const blob = new Blob([bytes], { type: data.mimeType || 'audio/wav' })
      const url = URL.createObjectURL(blob)
      voiceUrlRef.current = url
      const audio = new Audio(url)
      voiceAudioRef.current = audio
      audio.onended = () => { if (voiceUrlRef.current === url) { URL.revokeObjectURL(url); voiceUrlRef.current = null; voiceAudioRef.current = null; setSpeaking(false) } }
      audio.onerror = () => { setSpeaking(false); setNotice('Não foi possível reproduzir o áudio gerado.') }
      await audio.play()
      setSpeaking(true)
      setNotice('JARVIS falando.')
    } catch (error: any) {
      setNotice(error?.message?.includes('GEMINI_API_KEY') ? 'Configure GEMINI_API_KEY nos Secrets do Supabase para ativar a voz.' : (error?.message || 'Falha ao gerar a voz do JARVIS.'))
    } finally { setBusy(false) }
  }
  const addTask = () => { const value = newTask.trim(); if (!value) return; if (tasks.some(task => task.toLocaleLowerCase() === value.toLocaleLowerCase())) { setNotice('Essa tarefa já existe na lista.'); return } setTasks(t=>[value,...t]); setNewTask(''); setTaskFilter('all'); setNotice('Tarefa salva neste dispositivo.') }
  const toggleTask = (task: string) => setCompletedTasks(current => current.includes(task) ? current.filter(item => item !== task) : [...current, task])
  const removeTask = (task: string) => { setTasks(current => current.filter(item => item !== task)); setCompletedTasks(current => current.filter(item => item !== task)) }
  const visibleTasks = tasks.filter(task => task.toLocaleLowerCase().includes(query.toLocaleLowerCase()) && (taskFilter === 'all' || (taskFilter === 'done' ? completedTasks.includes(task) : !completedTasks.includes(task))))
  const connect = (name: string) => setNotice(`Integração ${name}: configure as credenciais e permissões para habilitar esta conexão.`)
  if (!session) return <Login />
  return <div className="app-shell">
    <aside className={`sidebar ${mobileNav?'open':''}`}>
      <div className="brand"><div className="brand-mark"><Radio size={22}/></div><div><b>JARVIS</b><small>COMMAND CENTER</small></div><button className="mobile-close" onClick={()=>setMobileNav(false)}><X size={18}/></button></div>
      <div className="nav-caption">WORKSPACE</div>
      <nav>{navItems.map(([label,Icon])=><button key={label} className={page===label?'nav-active':''} onClick={()=>{setPage(label);setMobileNav(false)}}><Icon size={17}/><span>{label}</span>{label==='Tasks'&&<i>{tasks.length}</i>}</button>)}</nav>
      <div className="sidebar-bottom"><div className="voice-mini"><div className="voice-line"><span/><span/><span/><span/><span/><span/><span/><span/><span/><span/><span/><span/></div><b>VOICE STATUS</b><small>{listening?'Listening...':'Standby'}</small><button onClick={startVoice}><Mic size={17}/></button></div><div className="user-chip"><div className="avatar">T</div><div><b>Operator</b><small>Administrator</small></div><button onClick={async()=>{await supabase?.auth.signOut();setSession(false)}} title="Sair"><LogOut size={16}/></button></div></div>
    </aside>
    <main className="main">
      <header className="topbar"><button className="mobile-menu" onClick={()=>setMobileNav(true)}><Menu/></button><div className="system-pill"><span className="pulse-dot"/> SYSTEM STATUS <b>OPTIMAL</b></div><div className="top-clock"><small>{date}</small><strong>{clock.toLocaleTimeString('pt-BR')}</strong></div><div className="top-actions"><div className="searchbox"><Search size={15}/><input ref={searchRef} value={query} onChange={e=>setQuery(e.target.value)} placeholder="Buscar tarefas..." aria-label="Buscar tarefas"/><kbd>Ctrl K</kbd></div><button><Bell size={17}/></button><button onClick={()=>setPage('Settings')}><Settings size={17}/></button><div className="operator">OPERATOR <span className="avatar">T</span></div></div></header>
      <div className="content">
        <div className="page-heading"><div><div className="eyebrow">PERSONAL INTELLIGENCE SYSTEM</div><h2>{page}</h2><p>Visão geral do seu ambiente digital e ferramentas conectadas.</p></div><button className="outline" onClick={()=>setNotice('Relatório executivo ainda depende da conexão com o núcleo de IA.')}><Activity size={15}/> Executive briefing</button></div>
        {page==='Command Center' ? <>
          <section className="hero-grid">
            <div className="panel core-panel"><div className="panel-title">AI CORE OVERVIEW <span className="live-tag">● LIVE</span></div>{[['AI Core','Online','cyan'],['Memory','Local session','purple'],['Voice',listening?'Listening':'Standby','green'],['Agents','3 available','blue'],['System','Optimal','green']].map(([a,b,c])=><div className="core-row" key={a}><span className={`mini-icon ${c}`}><Cpu size={15}/></span><div><b>{a}</b><small>{b}</small></div><span className="status-dot"/></div>)}</div>
            <div className="panel orb-panel"><div className="orb-label"><span>J.A.R.V.I.S</span><small>ARTIFICIAL INTELLIGENCE CORE</small><em>v1.0.0 // ONLINE</em></div><Orb listening={listening} busy={busy}/><div className="orb-bottom"><span className="pulse-dot"/> {busy?'PROCESSING REQUEST':listening?'LISTENING FOR INPUT':'CORE SYSTEM READY'}</div></div>
            <div className="panel intelligence"><div className="panel-title">LIVE INTELLIGENCE FEED <span className="live-tag">● LIVE</span></div><div className="feed-item"><span className="feed-icon cyan"><Code2/></span><div><b>Workspace initialized</b><small>JARVIS Command Center online</small></div><em>INFO</em></div><div className="feed-item"><span className="feed-icon yellow"><ShieldCheck/></span><div><b>Security layer active</b><small>Awaiting integrations setup</small></div><em>SAFE</em></div><div className="feed-item"><span className="feed-icon purple"><BrainCircuit/></span><div><b>Memory module ready</b><small>Session context available</small></div><em>CORE</em></div><div className="feed-item"><span className="feed-icon green"><Activity/></span><div><b>System monitor ready</b><small>Browser environment detected</small></div><em>LIVE</em></div><button className="text-link" onClick={()=>setPage('Conversations')}>View activity log <ExternalLink size={13}/></button></div>
          </section>
          <section className="middle-grid">
            <div className="panel agents-panel"><div className="panel-title">ACTIVE AGENTS <button className="text-link" onClick={()=>setPage('Agents')}>View all →</button></div><div className="agent-grid">{[['Coding Agent',Code2,'cyan','Ready'],['Research Agent',Search,'blue','Ready'],['Memory Agent',Database,'purple','Standby'],['Browser Agent',Globe2,'yellow','Standby'],['Task Agent',ListTodo,'blue','Ready'],['System Agent',Cpu,'green','Standby']].map(([name,Icon,color,status]:any)=><div className="agent-card" key={name}><span className={`agent-icon ${color}`}><Icon size={18}/></span><div><b>{name}</b><small>{status}</small></div><span className="agent-indicator"/></div>)}</div></div>
            <div className="panel timeline"><div className="panel-title">MISSION TIMELINE <span className="muted">TODAY⌄</span></div>{[['09:30','Daily Standup','Done'],['12:00','Finalize dashboard layout','Pending'],['14:00','Deep-work block: JARVIS','Planned'],['16:30','Review integrations','Planned']].map(([time,title,status])=><div className="timeline-row" key={title}><small>{time}</small><span className="timeline-dot"/><b>{title}</b><em>{status}</em></div>)}<button className="text-link" onClick={()=>setPage('Calendar')}>Open calendar →</button></div>
            <div className="panel quick-panel"><div className="panel-title">QUICK COMMANDS</div><button onClick={()=>setPage('Tasks')}><Plus/> Create new task</button><button onClick={()=>setPage('Calendar')}><CalendarDays/> Open calendar</button><button onClick={startVoice}><Mic/> Start voice input</button><button onClick={()=>setPage('Integrations')}><Workflow/> Manage integrations</button></div>
          </section>
          <section className="bottom-grid">
            <div className="panel monitor"><div className="panel-title">SYSTEM MONITOR <span className="muted">BROWSER</span></div><div className="metric-row">{[['CPU','—'],['RAM','—'],['DISK','—']].map(([n,v])=><div className="metric" key={n}><div className="metric-ring"><span>{v}</span></div><b>{n}</b><small>Unavailable</small></div>)}</div><p className="hint">Métricas do Windows disponíveis após instalar o agente local.</p></div>
            <div className="panel memory"><div className="panel-title">MEMORY INSIGHTS</div><div className="memory-graphic"><div className="wave"><svg viewBox="0 0 260 90"><polyline points="0,53 24,38 45,48 68,20 91,35 112,29 133,57 155,45 178,60 199,34 222,41 244,24 260,30"/></svg></div><div><b>Session memory</b><strong>{messages.length + 1}</strong><small>Interactions</small><b>Tasks</b><strong>{tasks.length}</strong></div></div><button className="text-link" onClick={()=>setPage('Memory')}>Explore memory →</button></div>
            <div className="panel providers"><div className="panel-title">CONNECTED PLATFORMS <span className="muted">0 CONNECTED</span></div><div className="provider-grid">{integrations.slice(0,6).map(p=><button key={p.name} onClick={()=>setPage('Integrations')}><p.icon size={17}/><span>{p.name}</span><small>Not linked</small></button>)}</div><button className="text-link" onClick={()=>setPage('Integrations')}>Manage providers →</button></div>
          </section>
        </> : page==='Integrations' ? <section className="panel page-panel"><div className="panel-title">INTEGRATION HUB <span className="muted">8 AVAILABLE</span></div><p className="section-desc">Conecte serviços com OAuth e permissões específicas. Integrações locais exigem o agente JARVIS instalado no Windows.</p><div className="integration-grid">{integrations.map(item=><article className="integration-card" key={item.name}><div className="integration-head"><span className={`integration-icon ${item.color}`}><item.icon size={22}/></span><span className="tag">{item.status}</span></div><h3>{item.name}</h3><p>{item.detail}</p><button className="outline small" onClick={()=>connect(item.name)}>Configurar <ExternalLink size={13}/></button></article>)}</div></section> : page==='Tasks' ? <section className="panel page-panel"><div className="panel-title">TASK MANAGER <span className="muted">{tasks.length} TAREFAS · {completedTasks.filter(task=>tasks.includes(task)).length} CONCLUÍDAS</span></div><div className="task-add"><input value={newTask} onChange={e=>setNewTask(e.target.value)} onKeyDown={e=>e.key==='Enter'&&addTask()} placeholder="Descreva uma nova tarefa..." aria-label="Nova tarefa"/><button className="primary" onClick={addTask}><Plus size={16}/> Adicionar</button></div><div className="task-filters" role="group" aria-label="Filtrar tarefas">{(['all','open','done'] as const).map(filter=><button key={filter} className={taskFilter===filter?'active':''} onClick={()=>setTaskFilter(filter)}>{filter==='all'?'Todas':filter==='open'?'Pendentes':'Concluídas'}</button>)}</div><div className="task-list">{visibleTasks.map(task=><div className={`task-row ${completedTasks.includes(task)?'is-done':''}`} key={task}><button className="task-check" aria-label={completedTasks.includes(task)?'Reabrir tarefa':'Concluir tarefa'} onClick={()=>toggleTask(task)}>{completedTasks.includes(task)?<Check size={14}/>:<span/>}</button><span>{task}</span><button className="task-delete" aria-label={`Excluir ${task}`} onClick={()=>removeTask(task)}><X size={15}/></button></div>)}{visibleTasks.length===0&&<div className="task-empty">{tasks.length===0?'Nenhuma tarefa cadastrada. Adicione sua primeira tarefa.':'Nenhuma tarefa encontrada neste filtro.'}</div>}</div><p className="task-footnote">As tarefas são salvas neste navegador. A sincronização entre dispositivos será adicionada com o backend do JARVIS.</p></section> : page==='Conversations' ? <section className="panel page-panel chat-panel"><div className="panel-title">CONVERSATION CONSOLE <span className="muted">LOCAL SESSION</span></div><div className="voice-toolbar"><label htmlFor="jarvis-voice">VOZ DO JARVIS</label><select id="jarvis-voice" value={voiceName} onChange={e=>setVoiceName(e.target.value)}><option value="Charon">Charon · grave</option><option value="Fenrir">Fenrir · firme</option><option value="Puck">Puck · natural</option><option value="Kore">Kore · suave</option><option value="Aoede">Aoede · expressiva</option><option value="Zephyr">Zephyr · leve</option></select><button className="outline small" onClick={()=>speaking?stopSpeaking():speakText("Olá. Eu sou o JARVIS, seu assistente pessoal. Sistemas operacionais e aguardando suas instruções.")} disabled={busy}>{speaking?<VolumeX size={14}/>:<Volume2 size={14}/>} {speaking?"Parar voz":"Testar voz"}</button></div><div className="chat-log"><div className="chat-message jarvis"><span>J</span><p>JARVIS online. O núcleo visual está ativo. Conecte um provedor de IA para habilitar conversas inteligentes.</p><button className="chat-speak" aria-label="Ouvir mensagem do JARVIS" onClick={()=>speakText("JARVIS online. O núcleo visual está ativo. Conecte um provedor de IA para habilitar conversas inteligentes.")}><Volume2 size={15}/></button></div>{messages.map((m,i)=><div className="chat-message user" key={`${i}-${m}`}><span>T</span><p>{m}</p></div>)}</div><div className="chat-input"><input value={message} onChange={e=>setMessage(e.target.value)} onKeyDown={e=>e.key==='Enter'&&send()} placeholder="Digite um comando para o JARVIS..."/><button onClick={send}><Send size={17}/></button><button onClick={startVoice} aria-label={listening?"Parar microfone":"Falar com JARVIS"} className={listening?"mic-active":""}><Mic size={17}/></button></div></section> : <section className="panel page-panel"><div className="panel-title">{page.toUpperCase()} <span className="muted">MODULE</span></div><div className="empty-state"><div className="empty-icon"><Sparkles size={28}/></div><h3>{page} module</h3><p>Esta área está preparada na interface. A funcionalidade completa será ativada conforme as integrações e os serviços de backend forem configurados.</p><button className="outline" onClick={()=>setPage('Integrations')}>Ver integrações disponíveis</button></div></section>}
      </div>
      <footer className="command-dock"><div className="dock-meta"><span><Monitor size={14}/> WEB CONSOLE</span><span><ShieldCheck size={14}/> SECURE SESSION</span></div><button className={`talk-button ${listening?'listening':''}`} onClick={startVoice}><span className="sound-bars">▂▅▇▃▆</span><span><b>TALK TO JARVIS</b><small>{listening?'I AM LISTENING...':'CLICK TO SPEAK'}</small></span><span className="sound-bars">▆▃▇▅▂</span></button><button className="briefing" onClick={()=>setNotice('Briefing indisponível até conectar o núcleo de IA.')}><Play size={14}/> Briefing</button></footer>
    </main>
    {notice && <div className="toast"><CircleHelp size={17}/>{notice}<button onClick={()=>setNotice('')}><X size={15}/></button></div>}
  </div>
}
