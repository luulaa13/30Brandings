import { useEffect, useRef, useState } from 'react'
import Tupper from './Tupper.jsx'
import Abuela from './Abuela.jsx'
import Logo from './Logo.jsx'
import Ventanilla from './Ventanilla.jsx'
import { PhoneIcon, HangIcon, SpeakerIcon, MicIcon, PinIcon, ClockIcon, Arrow, Bursts, CloseIcon } from './Icons.jsx'

// ——— Contenido de ejemplo: cambiar por los datos reales de 13:00 ———
const TODAY = {
  dish: 'Canelones de la abuela',
  short: 'unos canelones',
  desc: 'Rellenos de carne, con bechamel casera y gratinados como toda la vida.',
  price: '8,50 €',
  rations: 80,
  ingredients: 'Pasta, carne de ternera y cerdo, cebolla, tomate, leche, mantequilla, harina, queso.',
  allergens: 'Gluten, lácteos, huevo.',
}
const TOMORROW_HINT = 'Mañana… algo con chorizo. No te digo más.'
const RECIPES = [
  { n: '001', name: 'Lentejas caseras', img: '/lentejas.png', tip: 'Con su chorizo y su laurel. Mejor al día siguiente, pero no esperes tanto.' },
  { n: '002', name: 'Tortilla de patatas', img: '/tortilla.png', tip: 'Con cebolla. Aquí no se debate.' },
  { n: '003', name: 'Albóndigas', img: '/albondigas.png', tip: 'En salsa y con pan para mojar, que si no, no vale.' },
  { n: '004', name: 'Croquetas', img: '/croquetas.png', tip: 'De cocido. Seis por ración. Ni una más.' },
]
const SCRIPT = [
  { from: 'abuela', text: '¡Hombre, cariño! ¿Has comido ya?' },
  { from: 'tu', text: 'Todavía no, abuela.' },
  { from: 'abuela', text: `Pues menos mal que me llamas, porque hoy te he preparado ${TODAY.short} de escándalo.` },
  { from: 'tu', text: '¿Y no hay otra cosa?' },
  { from: 'abuela', text: 'No te he preguntado qué quieres comer. Hoy toca lo que toca.' },
  { from: 'abuela', text: 'Corre, que es hasta que se acabe.', cta: true },
]

const fmt = (s) => `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`
const TODAY_LABEL = (() => {
  const s = new Date().toLocaleDateString('es-ES', { weekday: 'long', day: 'numeric', month: 'long' })
  return s.charAt(0).toUpperCase() + s.slice(1).replace(',', '')
})()
const Checker = () => <div className="checker" aria-hidden="true" />

function useInView(ref, threshold = 0.35) {
  const [seen, setSeen] = useState(false)
  useEffect(() => {
    const io = new IntersectionObserver(([e]) => e.isIntersecting && setSeen(true), { threshold })
    if (ref.current) io.observe(ref.current)
    return () => io.disconnect()
  }, [ref, threshold])
  return seen
}

function Call({ status, onStart, onHang, onRedial }) {
  const ref = useRef(null)
  const inView = useInView(ref)
  const [shown, setShown] = useState(0)
  const [typing, setTyping] = useState(false)
  const [secs, setSecs] = useState(0)
  const [speaker, setSpeaker] = useState(true)
  const [mic, setMic] = useState(true)

  // si llegas haciendo scroll sin descolgar, la abuela "descuelga" igual
  useEffect(() => { if (inView && status === 'idle') onStart() }, [inView, status, onStart])

  // guion: escribiendo… → mensaje
  useEffect(() => {
    if (status !== 'active' || shown >= SCRIPT.length) return
    const isAbuela = SCRIPT[shown].from === 'abuela'
    setTyping(isAbuela)
    const t = setTimeout(() => { setTyping(false); setShown((n) => n + 1) }, isAbuela ? 1500 : 1000)
    return () => clearTimeout(t)
  }, [status, shown])

  useEffect(() => {
    if (status !== 'active') return
    const id = setInterval(() => setSecs((s) => s + 1), 1000)
    return () => clearInterval(id)
  }, [status])

  const redial = () => { setShown(0); setSecs(0); onRedial() }

  return (
    <section className="call" id="llamada" ref={ref}>
      <div className="call-head">
        <span className="call-dot"><PhoneIcon size={16} /></span>
        <span>{status === 'ended' ? 'Llamada finalizada' : 'Llamada en curso'} · Abuela</span>
      </div>
      <div className={`wave ${status === 'active' && speaker ? 'is-live' : ''}`}>
        <div className="wave-bars" aria-hidden="true">
          {Array.from({ length: 38 }, (_, i) => <i key={i} style={{ '--d': `${(i * 37) % 11 / 10}s`, '--h': `${30 + ((i * 53) % 70)}%` }} />)}
        </div>
        <span className="timer">{fmt(secs)}</span>
      </div>

      <div className="call-body">
        <div className="avatar">
          <Bursts className="avatar-bursts" />
          <div className="avatar-circle"><img src="/grandmas.png" alt="La abuela al teléfono" /></div>
        </div>
        <ol className="chat" aria-live="polite">
          {SCRIPT.slice(0, shown).map((m, i) => (
            <li key={i} className={`msg from-${m.from}`}>
              {m.text}
              {m.cta && <a href="#hoy" className="msg-cta">Ver el plato de hoy <Arrow size={16} /></a>}
            </li>
          ))}
          {typing && <li className="msg from-abuela typing" aria-label="La abuela está escribiendo"><i /><i /><i /></li>}
          {status === 'ended' && <li className="msg system">Has colgado. La abuela dice que luego no te quejes.</li>}
        </ol>
      </div>

      <div className="controls">
        <button className={`ctrl ${speaker ? '' : 'is-off'}`} onClick={() => setSpeaker((v) => !v)} aria-pressed={!speaker} aria-label="Altavoz">
          <SpeakerIcon off={!speaker} />
        </button>
        {status === 'ended'
          ? <button className="ctrl ctrl-call" onClick={redial} aria-label="Volver a llamar"><PhoneIcon size={28} /></button>
          : <button className="ctrl ctrl-hang" onClick={onHang} aria-label="Colgar"><HangIcon size={30} /></button>}
        <button className={`ctrl ${mic ? '' : 'is-off'}`} onClick={() => setMic((v) => !v)} aria-pressed={!mic} aria-label="Micrófono">
          <MicIcon off={!mic} />
        </button>
      </div>
      <Checker />
    </section>
  )
}

function useRations(start) {
  const [n, setN] = useState(start)
  useEffect(() => {
    const id = setInterval(() => setN((v) => (v > 0 && Math.random() < 0.35 ? v - 1 : v)), 2600)
    return () => clearInterval(id)
  }, [])
  return n
}

function Agotada({ notified, onNotify }) {
  const ref = useRef(null)
  const shutter = useRef(null)
  useEffect(() => {
    const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches
    let raf
    const tick = () => {
      const r = shutter.current.getBoundingClientRect()
      // la persiana baja (se descubre de arriba a abajo) a medida que su marco entra en pantalla
      const p = reduce ? 1 : Math.min(1, Math.max(0, (innerHeight - r.top) / innerHeight))
      shutter.current.style.clipPath = `inset(0 0 ${(1 - p) * 100}% 0)`
      raf = requestAnimationFrame(tick)
    }
    raf = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf)
  }, [])
  return (
    <section className="agotada" ref={ref} aria-label="Cuando se acaba, se acaba">
      <div className="shutter-frame">
        <img src="/VCerrada.png" alt="Persiana de 13:00 bajada: he hecho de más, pero tampoco milagros" className="shutter" ref={shutter} />
      </div>
      <p className="agotada-sub">Mañana te hago más.</p>
      <div className="teaser">
        <p className="teaser-eyebrow">El plato de mañana</p>
        <p className="teaser-hint">“{TOMORROW_HINT}”</p>
        <button className="btn" onClick={onNotify} disabled={notified}>
          {notified ? 'Te aviso en cuanto lo tenga' : 'Avísame cuándo esté'}
        </button>
      </div>
      <Checker />
    </section>
  )
}

function CookieBanner() {
  const [choice, setChoice] = useState(() => localStorage.getItem('trece-cookies'))
  if (choice) return null
  const choose = (value) => { localStorage.setItem('trece-cookies', value); setChoice(value) }
  return (
    <div className="cookies" role="dialog" aria-label="Aviso de cookies">
      <p>Usamos cookies para que la web funcione y para saber cuánta gente tiene hambre a las 13:00.</p>
      <div className="cookies-actions">
        <button className="btn-reject" onClick={() => choose('rejected')}>Rechazar</button>
        <button className="btn-accept" onClick={() => choose('accepted')}>Aceptar</button>
      </div>
    </div>
  )
}

function ReservaModal({
  title = '¿Te guardo una ración?',
  subtitle = 'Dime tu nombre y tu correo y te la aparto hasta las 14:00.',
  confirmLabel = 'Guardarme la ración',
  onClose, onConfirm,
}) {
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [error, setError] = useState('')
  const firstRef = useRef(null)

  useEffect(() => {
    firstRef.current?.focus()
    const onKey = (e) => { if (e.key === 'Escape') onClose() }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [onClose])

  const submit = (e) => {
    e.preventDefault()
    if (!name.trim()) return setError('Dime cómo te llamas.')
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return setError('Pon un correo válido.')
    onConfirm({ name: name.trim(), email: email.trim() })
  }

  return (
    <div className="modal-backdrop" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <div className="modal" role="dialog" aria-modal="true" aria-label={title}>
        <button className="modal-close" onClick={onClose} aria-label="Cerrar"><CloseIcon size={20} /></button>
        <h3 className="modal-title">{title}</h3>
        <p className="modal-sub">{subtitle}</p>
        <form onSubmit={submit} className="modal-form" noValidate>
          <label>
            Nombre
            <input ref={firstRef} value={name} onChange={(e) => setName(e.target.value)} type="text" placeholder="Tu nombre" autoComplete="name" />
          </label>
          <label>
            Correo
            <input value={email} onChange={(e) => setEmail(e.target.value)} type="email" placeholder="tucorreo@ejemplo.com" autoComplete="email" />
          </label>
          {error && <p className="modal-error" role="alert">{error}</p>}
          <button className="btn" type="submit">{confirmLabel}</button>
        </form>
      </div>
    </div>
  )
}

export default function App() {
  const [status, setStatus] = useState('idle') // idle · declined · active · ended
  const left = useRations(23)
  const [openRecipe, setOpenRecipe] = useState(null)
  const [saved, setSaved] = useState(false)
  const [reserva, setReserva] = useState(null)
  const [modalOpen, setModalOpen] = useState(false)
  const [notified, setNotified] = useState(false)
  const [notifyOpen, setNotifyOpen] = useState(false)

  const start = () => { setStatus('active') }
  const pickUp = () => { start(); document.getElementById('llamada')?.scrollIntoView({ behavior: 'smooth' }) }
  const decline = () => { setStatus('declined') }
  const hang = () => { setStatus('ended') }

  return (
    <div className="page">
      <header className="nav">
        <a href="#top" aria-label="13:00, inicio"><Logo /></a>
        <nav>
          <a href="#hoy">Hoy se come</a>
          <a href="#recetario">El recetario</a>
          <a href="#ventanilla">La ventanilla</a>
        </nav>
        <button className="pill" onClick={pickUp}><PhoneIcon size={16} /> Te llama la abuela</button>
      </header>

      {/* LLAMADA ENTRANTE */}
      <section className="hero" id="top">
        <div className="hero-copy">
          <p className="incoming"><span className="bell" aria-hidden="true" />
            {status === 'declined' ? 'Llamada perdida · Abuela' : status === 'idle' ? 'Llamada entrante' : 'En llamada'}
          </p>
          <h1 className="hero-title">Te llama <em>la abuela.</em></h1>
          <p className="hero-lede">
            {status === 'declined'
              ? 'Vale, pero luego no te quejes si se acaba.'
              : 'Descuelga y descubre qué hay hoy en la cocina.'}
          </p>
          <div className="answer">
            <button className="round round-no" onClick={decline} aria-label="Ahora no">
              <HangIcon size={30} /><span>Ahora no</span>
            </button>
            <button className={`round round-yes ${status === 'idle' || status === 'declined' ? 'is-ringing' : ''}`} onClick={pickUp} aria-label="Descolgar">
              <PhoneIcon size={30} /><span>Descolgar</span>
            </button>
          </div>
        </div>
        <div className="hero-phone">
          <Bursts className="phone-bursts" />
          <img
            src="/telefono.png"
            alt="Teléfono de rueda rosa sonando"
            className={`phone-img ${status === 'idle' || status === 'declined' ? 'is-ringing' : ''}`}
          />
        </div>
        <ul className="infobar">
          <li><Abuela className="mini-abuela" /><span>Comida de abuela.<br />Ritmo de ciudad.</span></li>
          <li><PinIcon size={30} /><span>Madrid<br /><small>Pásate por la ventanilla.</small></span></li>
          <li><ClockIcon size={30} /><span>13:00 — hasta<br />agotar existencias.</span></li>
        </ul>
        <Checker />
      </section>

      <Call status={status} onStart={start} onHang={hang} onRedial={start} />

      {/* HOY SE COME */}
      <section className="hoy" id="hoy">
        <div className="hoy-top">
          <div className="hoy-intro">
            <h2 className="hoy-title">Hoy se come <em>lo que hay.</em></h2>
            <p>Un único plato al día. Sin carta, sin dudas, sin “¿y qué me pido?”. Cuando se acaba, se acaba.</p>
          </div>
          <div className="hoy-photo">
            <Tupper />
            <div className="postit"><span>Hasta que se acabe.</span></div>
          </div>
        </div>
        <div className="hoy-bottom">
          <div>
            <p className="dish-date">{TODAY_LABEL}</p>
            <h3 className="dish">{TODAY.dish}.</h3>
            <p className="dish-desc">{TODAY.desc}</p>
            <div className="rations" aria-live="polite">
              <span className="num">{String(left).padStart(2, '0')}</span>
              <span>raciones quedan de {TODAY.rations}</span>
              <div className="meter"><i style={{ width: `${(left / TODAY.rations) * 100}%` }} /></div>
            </div>
          </div>
          <div className="buy">
            <p className="price">{TODAY.price}</p>
            <button className={`btn ${saved ? 'is-done' : ''}`} onClick={() => setModalOpen(true)} disabled={saved || left === 0}>
              {left === 0 ? 'Agotado por hoy' : saved ? `Apuntado${reserva?.name ? ', ' + reserva.name : ''}, te la guardo hasta las 14:00` : '¿Me guardas una?'}
            </button>
            <details className="allergens">
              <summary>Ingredientes y alérgenos <Arrow size={16} /></summary>
              <p><b>Ingredientes:</b> {TODAY.ingredients}</p>
              <p><b>Alérgenos:</b> {TODAY.allergens}</p>
            </details>
          </div>
        </div>
        <Checker />
      </section>

      {/* RECETARIO */}
      <section className="recetario" id="recetario">
        <div className="rec-head">
          <h2 className="rec-title">El recetario <em>de la abuela.</em></h2>
          <p>Un recopilatorio de las recetas de toda la vida. Platos caseros que van rotando cada día en la ventanilla.</p>
        </div>
        <ul className="rec-grid">
          {RECIPES.map((r) => {
            const open = openRecipe === r.n
            return (
              <li key={r.n}>
                <button className={`rec-card ${open ? 'is-open' : ''}`} onClick={() => setOpenRecipe(open ? null : r.n)} aria-expanded={open}>
                  <span className="rec-img"><img src={r.img} alt={r.name} /></span>
                  <span className="rec-meta">
                    <span className="rec-n">Receta nº {r.n}</span>
                    <span className="rec-name">{r.name} <Arrow size={18} /></span>
                    {open && <span className="rec-tip">“{r.tip}”</span>}
                  </span>
                </button>
              </li>
            )
          })}
        </ul>
      </section>

      {left === 0 && <Agotada notified={notified} onNotify={() => setNotifyOpen(true)} />}

      {/* VENTANILLA */}
      <section className="ventanilla" id="ventanilla">
        <h2 className="vent-title">La ventanilla</h2>
        <div className="vent-grid">
          <div className="vent-img"><Ventanilla /></div>
          <div className="vent-copy">
            <p className="vent-lede">Aquí es donde pasa la magia. Ven, pide tu tupper y llévate comida de la abuela, recién hecha.</p>
            <dl>
              <div><PinIcon size={28} /><dt>Madrid</dt><dd>C/ de la Abuela, 13</dd></div>
              <div><ClockIcon size={28} /><dt>Horario</dt><dd>De 13:00 a hasta agotar existencias</dd></div>
            </dl>
            <p className="small">Dirección de ejemplo</p>
            <a className="btn btn-big" href="https://maps.google.com" target="_blank" rel="noreferrer">Cómo llegar <Arrow size={18} /></a>
          </div>
        </div>
        <footer className="foot">
          <Logo />
          <span>Comida de abuela, ritmo de ciudad.</span>
        </footer>
        <Checker />
      </section>

      {modalOpen && (
        <ReservaModal
          onClose={() => setModalOpen(false)}
          onConfirm={(data) => { setReserva(data); setSaved(true); setModalOpen(false) }}
        />
      )}
      {notifyOpen && (
        <ReservaModal
          title="¿Te aviso del plato de mañana?"
          subtitle="Dime tu nombre y tu correo y te cuento qué toca en cuanto lo decida."
          confirmLabel="Avísame"
          onClose={() => setNotifyOpen(false)}
          onConfirm={() => { setNotified(true); setNotifyOpen(false) }}
        />
      )}
      <CookieBanner />
    </div>
  )
}
