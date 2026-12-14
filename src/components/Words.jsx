import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { gsap } from 'gsap'
import { shower } from './petals.js'
import { EVENTS, MAP_URLS, venueGroups, WEDDING_AT } from '../content/events.js'
import { SHLOKAS } from '../content/shlokas.js'
import { artUrl } from '../art/index.js'
import alpona from '../opening/alpona-white.webp'
import alponaRing from '../opening/alpona-ring.webp'
import alponaGold from '../opening/alpona-gold.webp'
import marigoldToranTile from '../opening/marigold-toran-tile.webp'
import chandelier from '../opening/chandelier.webp'
import petal1 from '../opening/petal-1.webp'
import petal3 from '../opening/petal-3.webp'
import petal5 from '../opening/petal-5.webp'
import petal7 from '../opening/petal-7.webp'

// every number in the reader's own digits
const DIGITS = { bn: '০১২৩৪৫৬৭৮৯', hi: '०१२३४५६७८९' }
const digits = (s, lang) => (DIGITS[lang] ? s.replace(/[0-9]/g, (d) => DIGITS[lang][d]) : s)

const Shloka = ({ id, t, lang }) => SHLOKAS[lang]?.[id]
  ? <p className="shloka" lang={lang} data-t={t}>{SHLOKAS[lang][id].map((l) => <span key={l}>{l}</span>)}</p>
  : null

export function Hero({ c, lang }) {
  return <>
    <p className="invocation" data-t="0">{c.hero.invocation}</p>
    <Shloka id="hero" t="0.9" lang={lang} />
    <h1 className="name" data-t="2">{c.hero.bride}</h1>
    <p className="amp" data-t="3.4">{c.hero.and}</p>
    <h1 className="name" data-t="4">{c.hero.groom}</h1>
  </>
}


// The invitation card, as in a real one (the same scene as the red-rose card site): the section pins
// while the guest scrolls; the seal comes off, the flap opens, the card slides out lying on its side,
// stands up and comes to face you, and every page turns with the scroll. Motion: scenes/invitation.js.
const isWide = () => window.innerWidth >= window.innerHeight

function useWide() {
  const [wide, setWide] = useState(isWide)
  useEffect(() => { const on = () => setWide(isWide()); window.addEventListener('resize', on); return () => window.removeEventListener('resize', on) }, [])
  return wide
}

export function Family({ c, lang }) {
  const f = c.family
  const wide = useWide()
  const inv = useRef(null)
  const [stage, setStage] = useState('closed')
  // the couple's picture inside the card arch, once art/raw/couple-photo.png has been through `npm run art`
  const photo = artUrl('couple-photo')

  useEffect(() => {
    const sc = inv.current?.closest('.scene')
    if (!sc) return
    const sync = (e) => setStage(e.detail?.stage || sc.dataset.invStage || 'closed')
    if (sc.dataset.invStage) setStage(sc.dataset.invStage)
    sc.addEventListener('card-state', sync)
    return () => sc.removeEventListener('card-state', sync)
  }, [])

  const frame = <><i className="cp-frame" /><i className="cp-c cp-c-tl" /><i className="cp-c cp-c-tr" /><i className="cp-c cp-c-bl" /><i className="cp-c cp-c-br" /></>
  const kin = (lines) => lines?.map(([k, v]) => (
    <p className="kin" key={k}>
      {k && <em>{k}</em>}
      <span>{v}</span>
    </p>
  ))
  const pages = {
    cover: (
      <div className="cp cp-cover">
        <div className="cp-in">
          {artUrl('ganesh-gold') && <img className="cv-ganesh" src={artUrl('ganesh-gold')} alt="" draggable="false" />}
          <p className="cv-inv">{c.hero.invocation}</p>
          <div className="cv-mono">
            <img className="cv-mandala" src={alponaGold} alt="" aria-hidden="true" draggable="false" />
            <Mono />
          </div>
          <h2 className="cv-title">{c.gate.seal.join(' ')}</h2>
          <p className="cv-names"><span>{c.hero.bride}</span><small>{c.hero.and}</small><span>{c.hero.groom}</span></p>
        </div>
        {frame}
      </div>
    ),
    arch: (
      <div className="cp">
        <div className="cp-in">
          <p className="cp-word">{f.archLine}</p>
          <div className="arch">
            {photo
              ? <img className="arch-photo" src={photo} alt={`${c.hero.bride} ${c.hero.and} ${c.hero.groom}`} />
              : <><img className="arch-g" src={artUrl('hero-groom')} alt="" /><img className="arch-b" src={artUrl('hero-bride')} alt="" /></>}
          </div>
          <p className="cp-pair">{c.hero.bride} <i>{c.hero.and}</i> {c.hero.groom}</p>
        </div>
        {frame}
      </div>
    ),
    request: (
      <div className="cp cp-request">
        <div className="cp-in">
          <Shloka id="family" lang={lang} />
          <i className="cp-orn" />
          <p className="req">{f.request.map((l) => <span key={l}>{l}</span>)}</p>
          <h3 className="nm">{f.bride}</h3>
          {kin(f.brideLines)}
          <p className="amp2">{f.and}</p>
          <h3 className="nm">{f.groom}</h3>
          {kin(f.groomLines)}
          <i className="cp-orn" />
        </div>
        {frame}
      </div>
    ),
    seal: (
      <div className="cp">
        <div className="cp-in">
          <i className="cp-orn" />
          <span className="cp-crest"><Mono /></span>
          <p className="cp-word">{c.hero.invocation}</p>
          <i className="cp-orn" />
        </div>
        {frame}
      </div>
    ),
    invite: (
      <div className="cp">
        <div className="cp-in">
          <i className="cp-orn" />
          <div className="inv-note">
            {f.invite.map((line) => <p key={line}>{line}</p>)}
          </div>
          <i className="cp-orn" />
        </div>
        {frame}
      </div>
    ),
  }
  // desktop: a leaf carries a right page on its front and the next left page on its back;
  // phone: one page per leaf with plain card on its back, so every page gets the whole screen
  const order = wide ? [['cover', 'arch'], ['request', 'seal']] : [['cover'], ['arch'], ['request']]
  // the room of the red-rose card, as it is there: a maroon damask wall inside a thin gold frame, velvet drapes
  // tied back at the two sides, a chandelier, and a white alpona turning slowly behind the card on each side,
  // with the couple's monogram at its heart (one large alpona behind the card on a phone)
  return (
    <div className="inv" ref={inv}>
      <div className="inv-decor" data-l="iv-decor" aria-hidden="true">
        <i className="iv-damask" />
        {['l', 'r'].map((s) => (
          <div key={s} className={`iv-alpona iv-alpona-${s}`}>
            <i className="iv-alpona-turn"><img className="iv-alpona-art" src={alpona} alt="" /></i>
            <Mono />
          </div>
        ))}
        <i className="iv-edge" />
        {['l', 'r'].map((s) => (
          <div key={s} className={`iv-drape iv-drape-${s}`}>
            <i className="iv-fab" />
            <svg className="iv-tassel" viewBox="0 0 40 120">
              <defs>
                <linearGradient id={`tv-${s}`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#f8e7b0" /><stop offset=".5" stopColor="#d8b064" /><stop offset="1" stopColor="#8a6326" /></linearGradient>
                <linearGradient id={`tb-${s}`} x1="0" y1="0" x2="1" y2="0"><stop offset="0" stopColor="#5e4013" /><stop offset=".22" stopColor="#f6e3a8" /><stop offset=".45" stopColor="#d8b064" /><stop offset=".72" stopColor="#a87c34" /><stop offset="1" stopColor="#4a3410" /></linearGradient>
              </defs>
              <path d="M20 0C8 14 6 30 20 40C34 30 32 14 20 0Z" fill="none" stroke={`url(#tv-${s})`} strokeWidth="3" />
              <circle cx="20" cy="44" r="6.5" fill={`url(#tv-${s})`} stroke="#5e4013" strokeWidth=".6" />
              <path d="M13 50h14l2 8H11z" fill={`url(#tb-${s})`} stroke="#5e4013" strokeWidth=".5" />
              <path d="M11 58q9 3 18 0l3 52q-12 6-24 0z" fill={`url(#tb-${s})`} />
              <path d="M13 62v46M16 62v48M19 62v48M22 62v48M25 62v48M28 62v46" stroke="#6e4d19" strokeWidth=".7" opacity=".7" />
              <path d="M10 110q10 6 20 0" fill="none" stroke="#5e4013" strokeWidth=".8" />
            </svg>
          </div>
        ))}
        <img className="iv-chand" src={chandelier} alt="" />
      </div>
      <h2 className="inv-head">{f.title}</h2>
      <div className="env-stage">
        <div className="env">
          <div className="env-back" />
          <div className={`book${wide ? ' book-wide' : ''}`}>
            <div className="leaves">
              {order.map(([front, back], i) => (
                <div className="leaf" key={front} style={{ zIndex: order.length - i + 1 }}>
                  <div className="leaf-face leaf-front">{pages[front]}</div>
                  <div className="leaf-face leaf-back">{back ? pages[back] : <div className="cp cp-blank">{frame}</div>}</div>
                </div>
              ))}
              <div className="leaf leaf-base" style={{ zIndex: 0 }}><div className="leaf-face leaf-front">{pages.invite}</div></div>
            </div>
          </div>
          <div className="env-front"><span className="env-edge" /></div>
          <div className="env-flap"><div className="env-flap-face" /><div className="env-flap-back" /></div>
          <div className="env-seal"><Mono /></div>
        </div>
      </div>
      <p className={`inv-hint${stage === 'done' ? ' is-done' : ''}`} aria-live="polite">
        <i /><span>{stage === 'closed' ? f.tapOpen : f.tapNext}</span><i />
      </p>
    </div>
  )
}

// D & S in a double gold ring: on the wax seal and at the heart of each alpona
function Mono() {
  return (
    <svg className="mono" viewBox="0 0 120 120" aria-hidden="true">
      <circle cx="60" cy="60" r="57" fill="none" stroke="currentColor" strokeWidth="1.3" />
      <circle cx="60" cy="60" r="51" fill="none" stroke="currentColor" strokeWidth=".6" opacity=".7" />
      <text x="37" y="75" textAnchor="middle" fontSize="42" fill="currentColor" style={{ fontFamily: "'Yeseva One', serif" }}>D</text>
      <text x="60" y="70" textAnchor="middle" fontSize="20" fontStyle="italic" fill="currentColor" style={{ fontFamily: "'EB Garamond', serif" }}>&amp;</text>
      <text x="83" y="75" textAnchor="middle" fontSize="42" fill="currentColor" style={{ fontFamily: "'Yeseva One', serif" }}>S</text>
      <path d="M60 27v11M60 79v14" stroke="currentColor" strokeWidth=".8" opacity=".7" />
    </svg>
  )
}

export function MapPin() {
  return (
    <svg className="map-pin" viewBox="0 0 16 16" aria-hidden="true">
      <path fill="currentColor" d="M8 1.2a4.6 4.6 0 0 0-4.6 4.6c0 3.3 4.6 9 4.6 9s4.6-5.7 4.6-9A4.6 4.6 0 0 0 8 1.2Zm0 6.3a1.7 1.7 0 1 1 0-3.4 1.7 1.7 0 0 1 0 3.4Z" />
    </svg>
  )
}

export function EventWords({ c, id, lang }) {
  const e = c.events[id]
  const meta = EVENTS.find((x) => x.id === id)
  const groups = venueGroups(id, e.venue)
  return <>
    {meta.side && <p className="side" data-t="0">{c.side[meta.side]}</p>}
    <h2 className="title" data-t="0.2">{e.title}</h2>
    <p className="tag" data-t="1.4">{e.tag}</p>
    <div className="when">
      <p data-t="2.6">{e.day}</p>
      <p className="date" data-t="3.2">{e.date}</p>
      {e.time && <p data-t="3.8">{e.time}</p>}
    </div>
    {groups.length > 0 && (
      <p className="venue" data-t="4.6">
        {groups.map(({ href, lines }, gi) => {
          const inner = lines.map((v, li) => (
            <span key={li}>{li === 0 && href && <MapPin />}{v}</span>
          ))
          return href
            ? <a key={gi} className="venue-link" href={href} target="_blank" rel="noopener noreferrer" onClick={(ev) => ev.stopPropagation()}>{inner}</a>
            : <span key={gi} className="venue-group">{inner}</span>
        })}
      </p>
    )}
    <Shloka id={id} t="6" lang={lang} />
  </>
}

// The wedding date on its own page, right after the card (the client's reference): the day, the month
// and the year each under gold foil, as on a scratch card. One stroke rubs every tile it crosses; a tile
// that is half cleared drops its foil, and once all three are open January opens with the day ringed,
// with buttons that put the wedding in the guest's own calendar, a reminder the day before included.
// Motion: scenes/date.js. The scene's autoplay waits for the 'scratched' event (see App).
const LOCALE = { bn: 'bn-IN', hi: 'hi-IN', en: 'en-IN' }
const AT = ['20270127T120000Z', '20270127T180000Z'] // 5:30 to 11:30 in the evening, Indian time

// gold foil with fine glitter, an inner line and a small star in the middle, the same every time
const foilDpr = () => Math.min(window.devicePixelRatio || 1, 1.5)

function rrect(g, x, y, w, h, r) {
  if (g.roundRect) { g.beginPath(); g.roundRect(x, y, w, h, r); return }
  const c = Math.min(r, w / 2, h / 2)
  g.beginPath()
  g.moveTo(x + c, y)
  g.arcTo(x + w, y, x + w, y + h, c)
  g.arcTo(x + w, y + h, x, y + h, c)
  g.arcTo(x, y + h, x, y, c)
  g.arcTo(x, y, x + w, y, c)
  g.closePath()
}

function foil(cv) {
  const r = cv.getBoundingClientRect()
  const d = foilDpr()
  const W = Math.round(r.width * d)
  const H = Math.round(r.height * d)
  if (!W || !H) return
  cv.width = W
  cv.height = H
  const g = cv.getContext('2d', { willReadFrequently: true })
  const m = Math.min(W, H)
  g.globalCompositeOperation = 'source-over'
  const f = g.createLinearGradient(0, 0, W, H)
  f.addColorStop(0, '#b4822c'); f.addColorStop(0.3, '#f5d98c'); f.addColorStop(0.5, '#c8963a'); f.addColorStop(0.72, '#f7df9c'); f.addColorStop(1, '#a8761f')
  g.fillStyle = f
  rrect(g, 0, 0, W, H, m * 0.14); g.fill()
  for (let i = 0; i < 150; i++) {
    g.fillStyle = i % 3 ? '#fff6d455' : '#7a4f1240'
    g.fillRect(((i * 97) % 1000) / 1000 * W, ((i * 61 + 17) % 1000) / 1000 * H, d * 1.4, d * 1.4)
  }
  g.strokeStyle = '#fff3cf99'; g.lineWidth = d * 1.5
  rrect(g, d * 5, d * 5, W - d * 10, H - d * 10, m * 0.1); g.stroke()
  const x = W / 2
  const y = H / 2
  const k = m * 0.12
  g.fillStyle = '#fffbe8d9'
  g.beginPath(); g.moveTo(x, y - k)
  g.quadraticCurveTo(x, y, x + k, y); g.quadraticCurveTo(x, y, x, y + k); g.quadraticCurveTo(x, y, x - k, y); g.quadraticCurveTo(x, y, x, y - k)
  g.fill()
}

// a few petals drifting down out of the middle of a box on the screen (only ever after a tap)
const burst = (r, n) => shower(r.left + r.width / 2, r.top + r.height / 2, n)

// the wedding for Google Calendar, Apple Calendar (an .ics file, which Outlook on a computer opens too)
// and Outlook on the web, in the reader's own language
function calendars(c) {
  const e = c.events.wedding
  const title = `${e.title} · ${c.hero.bride} ${c.hero.and} ${c.hero.groom}`
  const about = [e.time, ...e.venue.flat(), MAP_URLS.telco].join('\n')
  const place = c.date.place
  const q = (o) => new URLSearchParams(o).toString()
  const iso = (t) => t.replace(/(\d{4})(\d\d)(\d\d)T(\d\d)(\d\d)(\d\d)Z/, '$1-$2-$3T$4:$5:$6Z')
  const esc = (t) => t.replace(/[\\;,]/g, (m) => '\\' + m).replace(/\n/g, '\\n')
  // a calendar file's lines are folded at 75 bytes
  const fold = (line) => {
    const out = []
    let cur = ''
    let n = 0
    for (const ch of line) {
      const b = new TextEncoder().encode(ch).length
      if (n + b > 74) { out.push(cur); cur = ' '; n = 1 }
      cur += ch
      n += b
    }
    return [...out, cur].join('\r\n')
  }
  const ics = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Debashruti and Shashank//Invitation//EN', 'CALSCALE:GREGORIAN', 'METHOD:PUBLISH',
    'BEGIN:VEVENT', 'UID:shashank-debashruti-wedding-20270127', 'DTSTAMP:20261127T000000Z', `DTSTART:${AT[0]}`, `DTEND:${AT[1]}`,
    `SUMMARY:${esc(title)}`, `DESCRIPTION:${esc(about)}`, `LOCATION:${esc(place)}`,
    'BEGIN:VALARM', 'TRIGGER:-P1D', 'ACTION:DISPLAY', `DESCRIPTION:${esc(title)}`, 'END:VALARM', 'END:VEVENT', 'END:VCALENDAR'].map(fold).join('\r\n')
  return [
    [`https://calendar.google.com/calendar/render?${q({ action: 'TEMPLATE', text: title, dates: AT.join('/'), details: about, location: place })}`],
    [ics, 'shashank-debashruti-wedding.ics'],
    [`https://outlook.live.com/calendar/0/deeplink/compose?${q({ path: '/calendar/action/compose', rru: 'addevent', subject: title, startdt: iso(AT[0]), enddt: iso(AT[1]), body: about, location: place })}`],
  ]
}

function downloadIcs(ics, file) {
  const url = URL.createObjectURL(new Blob([ics], { type: 'text/calendar;charset=utf-8' }))
  const a = document.createElement('a')
  a.href = url
  a.download = file
  document.body.appendChild(a)
  a.click()
  a.remove()
  setTimeout(() => URL.revokeObjectURL(url), 1000)
}

export function DatePage({ c, lang }) {
  const d = c.date
  const e = c.events.wedding
  const wide = useWide()
  const row = useRef(null)
  const cal = useRef(null)
  const page = useRef(null)
  const stage = useRef(null)
  // the red-and-gold thread that ties one family to the other: hand to hand, sagging a little, knotted in the middle
  const [line, setLine] = useState(null)
  useLayoutEffect(() => {
    const root = stage.current
    const at = (el) => {
      let x = el.offsetWidth / 2
      let y = el.offsetHeight / 2
      for (let n = el; n && n !== root; n = n.offsetParent) { x += n.offsetLeft; y += n.offsetTop }
      return { x, y }
    }
    const measure = () => {
      const [a, b] = [...root.querySelectorAll('[data-hand]')].map(at)
      if (!a || !b) return
      const d = b.x - a.x
      const sag = d * 0.16
      setLine({ d: `M${a.x} ${a.y} C${a.x + d / 3} ${a.y + sag}, ${b.x - d / 3} ${b.y + sag}, ${b.x} ${b.y}`, mid: { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 + sag * 0.75 } })
    }
    measure()
    document.fonts?.ready.then(measure)
    const ro = new ResizeObserver(measure)
    ro.observe(root)
    return () => ro.disconnect()
  }, [wide])
  // `rubbed`: tiles the guest has rubbed open (the scratching stops on them); `shown`: tiles whose foil has
  // already dropped. Two lists on purpose: when they were one, a tile marked rubbed counted as already shown,
  // so its foil never dropped and the guest was left with a half-scratched tile that would not rub any more
  const rubbed = useRef([false, false, false])
  const dirty = useRef([false, false, false])
  const shown = useRef([false, false, false])
  const revealed = useRef(false)
  const revealTl = useRef(null)
  const [open, setOpen] = useState([false, false, false])
  const all = open.every(Boolean)

  // the foil on every tile still closed (painted again when its size changes, preserving existing scratches);
  // direct touch/pointer tracking keeps Safari scroll/pointercancel from interrupting strokes across tiles
  useEffect(() => {
    const el = row.current
    const cvs = [...el.querySelectorAll('canvas')]
    const gone = rubbed.current
    const touched = dirty.current
    const stillMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const isReady = () => stillMotion() || !!el.closest('#date.dt-ready')
    let last = null
    let start = null
    let activeId = null
    let moved = false
    let touchLock = false
    const lastCheck = [0, 0, 0]
    const paint = () => cvs.forEach((cv, i) => {
      const r = cv.getBoundingClientRect()
      if (!r.width || !r.height || gone[i]) return
      const d = foilDpr()
      const w = Math.round(r.width * d)
      const h = Math.round(r.height * d)
      if (!cv.width || !cv.height) { foil(cv); return }
      if (Math.abs(cv.width - w) <= 2 && Math.abs(cv.height - h) <= 2) return
      if (!touched[i]) { foil(cv); return }
      const tmp = document.createElement('canvas')
      tmp.width = cv.width
      tmp.height = cv.height
      tmp.getContext('2d')?.drawImage(cv, 0, 0)
      cv.width = w
      cv.height = h
      cv.getContext('2d', { willReadFrequently: true })?.drawImage(tmp, 0, 0, w, h)
    })
    const clearTile = (i) => {
      if (gone[i]) return
      gone[i] = true
      setOpen((o) => o.map((v, x) => v || x === i))
    }
    const checkDone = (cv, i) => {
      if (gone[i] || !cv.width || !cv.height) return
      const px = cv.getContext('2d', { willReadFrequently: true }).getImageData(0, 0, cv.width, cv.height).data
      let clear = 0
      let n = 0
      for (let j = 3; j < px.length; j += 4 * 17) { n++; if (px[j] < 40) clear++ }
      if (n && clear / n > 0.25) clearTile(i)
    }
    const rub = (ev) => {
      if (!start) return
      if (activeId != null && ev.pointerId != null && ev.pointerId !== activeId) return
      if (ev.pointerType === 'mouse' && ev.buttons === 0 && ev.type !== 'pointerdown') return
      const p = [ev.clientX, ev.clientY]
      if (Math.hypot(p[0] - start[0], p[1] - start[1]) > 8) moved = true
      const a = last || p
      const now = performance.now()
      const minX = Math.min(a[0], p[0])
      const maxX = Math.max(a[0], p[0])
      const minY = Math.min(a[1], p[1])
      const maxY = Math.max(a[1], p[1])
      cvs.forEach((cv, i) => {
        if (gone[i] || !cv.width || !cv.height) return
        const r = cv.getBoundingClientRect()
        if (!r.width || !r.height) return
        const k = cv.width / r.width
        const w = Math.min(cv.width, cv.height) * 0.42
        const pad = w / k
        if (maxX < r.left - pad || minX > r.right + pad || maxY < r.top - pad || minY > r.bottom + pad) return
        const g = cv.getContext('2d', { willReadFrequently: true })
        g.globalCompositeOperation = 'destination-out'
        g.lineCap = 'round'; g.lineJoin = 'round'; g.lineWidth = w
        g.beginPath(); g.moveTo((a[0] - r.left) * k, (a[1] - r.top) * k); g.lineTo((p[0] - r.left) * k, (p[1] - r.top) * k); g.stroke()
        touched[i] = true
        if (now - lastCheck[i] >= 70) {
          lastCheck[i] = now
          checkDone(cv, i)
        }
      })
      last = p
    }
    const endStroke = () => {
      touchLock = false
      window.removeEventListener('pointermove', rub)
      window.removeEventListener('pointerup', up)
      window.removeEventListener('pointercancel', up)
    }
    const down = (ev) => {
      if (!isReady() || !ev.target.closest?.('.dt-tile:not(.open), .dt-tiles:not(.done)')) return
      if (ev.pointerType === 'mouse' && ev.button !== 0) return
      last = null
      start = [ev.clientX, ev.clientY]
      activeId = ev.pointerId ?? null
      moved = false
      touchLock = ev.pointerType === 'touch'
      try { el.setPointerCapture?.(ev.pointerId) } catch { /* Safari may reject capture on transient pointers */ }
      window.addEventListener('pointermove', rub)
      window.addEventListener('pointerup', up)
      window.addEventListener('pointercancel', up)
      rub(ev)
    }
    function up(ev) {
      if (!start) return
      if (activeId != null && ev.pointerId != null && ev.pointerId !== activeId) return
      try { if (activeId != null) el.releasePointerCapture?.(activeId) } catch { /* ignore */ }
      cvs.forEach((cv, i) => { if (touched[i]) checkDone(cv, i) })
      if (ev.type === 'pointerup' && !moved) {
        const idx = cvs.findIndex((cv) => {
          const r = cv.getBoundingClientRect()
          return ev.clientX >= r.left - 6 && ev.clientX <= r.right + 6 && ev.clientY >= r.top - 6 && ev.clientY <= r.bottom + 6
        })
        if (idx >= 0) clearTile(idx)
      }
      last = null
      start = null
      activeId = null
      endStroke()
    }
    const tStart = (ev) => {
      if (!isReady() || ev.touches.length !== 1) return
      if (ev.target.closest?.('.dt-tile:not(.open), .dt-tiles:not(.done)')) touchLock = true
    }
    const tMove = (ev) => { if (touchLock && ev.cancelable) ev.preventDefault() }
    const tEnd = () => { touchLock = false }
    paint()
    const ro = new ResizeObserver(paint)
    ro.observe(el)
    el.addEventListener('pointerdown', down)
    el.addEventListener('touchstart', tStart, { passive: true })
    el.addEventListener('touchmove', tMove, { passive: false })
    el.addEventListener('touchend', tEnd, { passive: true })
    el.addEventListener('touchcancel', tEnd, { passive: true })
    return () => {
      ro.disconnect()
      endStroke()
      el.removeEventListener('pointerdown', down)
      el.removeEventListener('touchstart', tStart)
      el.removeEventListener('touchmove', tMove)
      el.removeEventListener('touchend', tEnd)
      el.removeEventListener('touchcancel', tEnd)
    }
  }, [])

  // a tile drops its foil in petals; when all three are open, January opens beside or under them
  useEffect(() => () => revealTl.current?.kill(), [])
  useLayoutEffect(() => {
    const el = row.current
    open.forEach((o, i) => {
      if (!o || shown.current[i]) return
      shown.current[i] = true
      const tile = el.children[i].firstElementChild
      burst(tile.getBoundingClientRect(), 8)
      gsap.to(tile.querySelector('canvas'), { autoAlpha: 0, duration: 0.45 })
      gsap.fromTo(tile.querySelector('.dt-v'), { scale: 0.82 }, { scale: 1, duration: 0.6, ease: 'back.out(2.2)' })
    })
    if (!all || revealed.current) return
    revealed.current = true
    burst(el.getBoundingClientRect(), 14)
    const box = cal.current
    const inner = box.firstElementChild
    const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    if (still) {
      gsap.set(box, { autoAlpha: 1, clearProps: 'width,height' })
      gsap.set(box.querySelector('ellipse'), { strokeDashoffset: 0 })
      gsap.set(box.querySelectorAll('.dt-when, .dt-add > *'), { autoAlpha: 1, y: 0 })
    } else {
      revealTl.current = gsap.timeline({ delay: 0.3 })
        .fromTo(box, { width: 0, autoAlpha: 0 },
          { width: wide ? inner.offsetLeft + inner.offsetWidth : Math.round(box.parentElement.clientWidth * 0.62), autoAlpha: 1, duration: 0.85, ease: 'power2.inOut', clearProps: 'width' })
        .fromTo(box.querySelector('ellipse'), { strokeDashoffset: 1 }, { strokeDashoffset: 0, duration: 0.7, ease: 'power1.inOut' }, 0.75)
        .fromTo(box.querySelectorAll('.dt-when, .dt-add > *'), { autoAlpha: 0, y: 10 }, { autoAlpha: 1, y: 0, duration: 0.5, stagger: 0.08 }, 0.95)
    }
    el.closest('#date')?.setAttribute('data-date-done', '1')
    el.dispatchEvent(new CustomEvent('scratched', { bubbles: true }))
  }, [open, all, wide])

  // gently drifting ambient petals around the Two Families stage (compositor-safe transform + opacity loops)
  const driftPetals = [
    { src: petal1, left: '12%', delay: '0s', dur: '11s', size: 18 },
    { src: petal3, left: '28%', delay: '-3.4s', dur: '13s', size: 15 },
    { src: petal5, left: '46%', delay: '-7.1s', dur: '12s', size: 17 },
    { src: petal7, left: '64%', delay: '-1.8s', dur: '14s', size: 16 },
    { src: petal1, left: '79%', delay: '-5.5s', dur: '11.5s', size: 14 },
    { src: petal3, left: '90%', delay: '-8.2s', dur: '13.5s', size: 18 },
  ]
  const familySide = (cls, art, role, sideLbl, name, parents, address, href) => (
      <div className={`dt-side ${cls}`}>
        <div className="dt-fam-art">
          <span className="dt-fam-wall-box" aria-hidden="true"><img className="dt-fam-wall" src={alponaGold} alt="" draggable="false" /></span>
          <span className="dt-fam-ground"><img src={alponaRing} alt="" draggable="false" /></span>
          <img className="dt-fam-photo" src={artUrl(art)} alt={name} draggable="false" />
          <span className="dt-hand" data-hand="" />
        </div>
        <div className="dt-fam-info">
          <span className="dt-side-tag">{sideLbl}</span>
          <p className="dt-role">{role}</p>
          <h3 className="dt-who">{name}</h3>
          <div className="dt-parents">
            {parents.map(([lbl, val]) => <p key={lbl}><em>{lbl}</em><span>{val}</span></p>)}
          </div>
          {address && (
            <a className="dt-addr" href={href} target="_blank" rel="noopener noreferrer" onClick={(ev) => ev.stopPropagation()}>
              <MapPin />{address}
            </a>
          )}
        </div>
      </div>
    )
  // টুনি lights strung across the wall in swags; the bulbs are round spans so the stretched wire never squashes them
  const swags = wide ? 4 : 2
  const per = wide ? 11 : 9
  const sag = 30
  const wires = Array.from({ length: swags }, (_, i) => {
      const x0 = (i * 100) / swags
      const x1 = ((i + 1) * 100) / swags
      return `M${x0} 4 Q${(x0 + x1) / 2} ${4 + sag * 2} ${x1} 4`
    })
  const fairyBulbs = wires.flatMap((_, i) => Array.from({ length: per }, (_, j) => {
      const t = (j + 0.5) / per
      return { x: ((i + t) * 100) / swags, y: 4 + 4 * sag * t * (1 - t), c: ['#ffd98a', '#fff1c4', '#ffb35c', '#ffe7a0'][(i * per + j) % 4] }
    }))
  // the month of the wedding, Sunday first, in the reader's own words and digits
  const [day, month, year] = e.date.split(' ')
  const first = new Date(2027, 0, 1).getDay()
  const names = Array.from({ length: 7 }, (_, i) => new Intl.DateTimeFormat(LOCALE[lang], { weekday: 'narrow' }).format(new Date(2027, 0, 3 + i)))
  const cells = [...Array(first).fill(''), ...Array.from({ length: 31 }, (_, i) => String(i + 1))]
  const links = calendars(c)
  const drapeArt = artUrl(wide ? 'wedding-drape-w' : 'wedding-drape-t')
  return (
    <div className={`dt${all ? ' is-open' : ''}`} ref={page}>
      <div className="dt-decor" data-l="dt-decor" aria-hidden="true">
        <i className="dt-wall" />
        <i className="dt-floor" />
        <i className="dt-horizon" />
        <img className="dt-aura" src={alponaGold} alt="" draggable="false" />
        <div className="dt-fairy">
          <svg viewBox="0 0 100 100" preserveAspectRatio="none">
            {wires.map((d) => <path key={d} d={d} vectorEffect="non-scaling-stroke" />)}
          </svg>
          {fairyBulbs.map((b, i) => <i key={i} className="dt-bulb" style={{ left: `${b.x}%`, top: `${b.y}%`, '--c': b.c, '--bi': i % 5 }} />)}
        </div>
        <div className="dt-petals">
          {driftPetals.map((p, i) => (
            <img key={i} className="dt-petal" src={p.src} alt="" draggable="false"
              style={{ left: p.left, width: `calc(${p.size} * var(--k))`, '--pd': p.dur, '--pl': p.delay }} />
          ))}
        </div>
        <div className="dt-toran-strip" style={{ backgroundImage: `url(${marigoldToranTile})` }} />
        <img className="dt-toran" src={artUrl('date-toran')} alt="" draggable="false" />
        <img className="dt-drape dt-drape-l" src={drapeArt} alt="" draggable="false" />
        <img className="dt-drape dt-drape-r" src={drapeArt} alt="" draggable="false" />
        <img className="dt-thali dt-thali-l" src={artUrl('gate-thali')} alt="" draggable="false" />
        <img className="dt-thali dt-thali-r" src={artUrl('date-shagun-thali')} alt="" draggable="false" />
      </div>
      <div className="dt-body">
        <header className="dt-head">
          <h2 className="dt-title">{d.title}</h2>
          <p className="dt-sub">{d.sub}</p>
        </header>
        <div className="dt-stage" ref={stage}>
          {familySide('dt-side-b', 'date-bride-family', d.brideRole, d.brideSide, d.brideName, d.brideParents, d.brideAddress, MAP_URLS.bride)}
          <div className="dt-kalash-wrap">
            <i className="dt-kalash-halo" />
            <img className="dt-kalash" src={artUrl('date-kalash')} alt="" draggable="false" />
          </div>
          {familySide('dt-side-g', 'date-groom-family', d.groomRole, d.groomSide, d.groomName, d.groomParents, d.groomAddress, MAP_URLS.groom)}
          <svg className="dt-thread" aria-hidden="true">
            <path className="dt-cord" d={line?.d || 'M0 0'} />
            <path className="dt-cord-twist" d={line?.d || 'M0 0'} />
          </svg>
          <span className="dt-knot" style={line ? { left: line.mid.x, top: line.mid.y } : undefined} aria-hidden="true">
            <svg viewBox="0 0 40 30">
              <path d="M20 15 C 4 1, -1 27, 20 15 C 36 1, 41 27, 20 15" fill="#F2C14E" stroke="#B3121B" strokeWidth="1.6" />
              <path d="M20 15 L 12 28 M20 15 L 27 28" stroke="#F2C14E" strokeWidth="3" strokeLinecap="round" />
              <circle cx="20" cy="15" r="4.4" fill="#B3121B" />
            </svg>
          </span>
        </div>
        <div className="dt-save">
          <div className="dt-main scratch">
            <p className="dt-save-kicker">{d.save}</p>
            <p className="dt-hint"><i />{c.ui.scratch}<i /></p>
            <div className={`dt-tiles scratch${all ? ' done' : ''}`} ref={row}>
              {[day, month, year].map((v, i) => (
                <div className="dt-col" key={i}>
                  <div className={`dt-tile${['', ' dt-month', ' dt-year'][i]}${open[i] ? ' open' : ''}`}>
                    <span className="dt-v">{v}</span>
                    <canvas aria-label={`${c.ui.scratch}: ${d.parts[i]}`} />
                  </div>
                  <span className="dt-part">{d.parts[i]}</span>
                </div>
              ))}
            </div>
          </div>
          <div className="dt-cal" ref={cal} aria-hidden={!all}>
            <div className="dt-cal-in">
              {['tl', 'tr', 'bl', 'br'].map((p) => <img key={p} className={`dt-cn dt-cn-${p}`} src={artUrl('date-corner')} alt="" draggable="false" />)}
              <p className="dt-mh">{month} {year}</p>
              <div className="dt-g">
                {names.map((n, i) => <b key={'h' + i}>{n}</b>)}
                {cells.map((x, i) => x ? <i key={i} className={x === '27' ? 'on' : undefined}>{digits(x, lang)}{x === '27' && <svg viewBox="0 0 40 30"><ellipse cx="20" cy="15" rx="18" ry="13" pathLength="1" /></svg>}</i> : <i key={i} />)}
              </div>
              <p className="dt-when">{e.day} · {e.time}</p>
              <div className="dt-add">
                <p>{d.add}</p>
                <div>{links.map(([href, file], i) => (
                  file
                    ? <button key={d.apps[i]} type="button" onClick={() => downloadIcs(href, file)}>{d.apps[i]}</button>
                    : <a key={d.apps[i]} href={href} target="_blank" rel="noopener noreferrer">{d.apps[i]}</a>
                ))}</div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

// days, hours, minutes and seconds left; while the lamp is being lit they roll up imperatively without re-rendering Closing
const NUM_FMT = {
  en: new Intl.NumberFormat('en-IN', { minimumIntegerDigits: 2 }),
  bn: new Intl.NumberFormat('bn-IN-u-nu-beng', { minimumIntegerDigits: 2 }),
  hi: new Intl.NumberFormat('hi-IN-u-nu-deva', { minimumIntegerDigits: 2 }),
}
const splitTime = (left) => [left / 864e5, (left / 36e5) % 24, (left / 6e4) % 60, (left / 1e3) % 60].map(Math.floor)

function Countdown({ c, lang, lit }) {
  const [now, setNow] = useState(Date.now)
  const box = useRef(null)
  const kRef = useRef(0)
  const was = useRef(null)
  const fmt = NUM_FMT[lang] || NUM_FMT.en
  const left = Math.max(0, WEDDING_AT - now)
  const target = splitTime(left)

  useEffect(() => {
    if (!lit) return
    setNow(Date.now())
    const i = setInterval(() => setNow(Date.now()), 1000)
    return () => clearInterval(i)
  }, [lit])

  useEffect(() => {
    if (!lit || !box.current) { kRef.current = 0; return }
    const cells = [...box.current.querySelectorAll('b')]
    const obj = { k: 0 }
    const tw = gsap.to(obj, {
      k: 1,
      delay: 1.35,
      duration: 1.3,
      ease: 'power2.out',
      onUpdate() {
        kRef.current = obj.k
        const cur = splitTime(Math.max(0, WEDDING_AT - Date.now()))
        cells.forEach((b, i) => { b.textContent = fmt.format(Math.floor(cur[i] * obj.k)) })
      },
      onComplete() {
        kRef.current = 1
        const cur = splitTime(Math.max(0, WEDDING_AT - Date.now()))
        was.current = cur
        cells.forEach((b, i) => { b.textContent = fmt.format(cur[i]) })
      },
    })
    return () => tw.kill()
  }, [lit, fmt])

  // a number that changes drops into its tile after roll-up finishes
  useLayoutEffect(() => {
    if (!lit || kRef.current < 1 || !box.current) { was.current = target; return }
    box.current.querySelectorAll('b').forEach((b, i) => {
      if (was.current && was.current[i] !== target[i]) {
        gsap.fromTo(b, { yPercent: -35, opacity: 0.25 }, { yPercent: 0, opacity: 1, duration: 0.35, ease: 'back.out(1.6)', overwrite: true })
      }
    })
    was.current = target
  })

  if (!left) return null
  const shown = target.map((v) => Math.floor(v * kRef.current))
  return (
    <div className="cl-count" data-r ref={box}>
      {shown.map((v, i) => <p key={i}><span className="cl-tile"><b>{fmt.format(v)}</b></span><span className="cl-unit">{c.closing.units[i]}</span></p>)}
    </div>
  )
}

// The last page, after the client's reference film (saath.studio): a carved arch in the blue of the night and an
// unlit brass lamp on a marble ledge. A tap lights the lamp: the light spreads from the flame over the arch,
// which turns warm, the small lamps on its pillars come on one by one, and the words come in: the line,
// the countdown to the minute and second, and who awaits you. Lighting happens only on tap.
// glints on the carving (per cent of the arch), as in the reference
const GLINTS = [[6, 30, 0.7], [94, 22, 0.8], [8, 58, 0.6], [92, 64, 0.7], [5, 86, 0.6], [95, 92, 0.5], [30, 6, 0.6], [70, 7, 0.7], [50, 2.5, 0.5], [16, 12, 0.5], [84, 13, 0.6]]
// the little lamps up the two pillars: how far down the straight run of the pillar (0 to 1), which side
const NICHES = [441, 576, 713, 848, 985, 1120, 1256, 1391, 1528].flatMap((y) => [[0, (y - 380) / 1360], [1, (y - 380) / 1360]])

// 9-slice perimeter cells of the arch picture (1064 x 1800, cut at 380 top, 140 sides, 60 bottom)
const ARCH_SLICES = ['tl', 'tc', 'tr', 'ml', 'mr', 'bl', 'bc', 'br']

function ArchFace({ name, kind }) {
  const src = artUrl(name)
  return (
    <div className={`cl-face cl-${kind}`}>
      {ARCH_SLICES.map((s) => (
        <span key={s} className={`cl-s cl-s-${s}`}>
          <img src={src} alt="" draggable="false" decoding="sync" />
        </span>
      ))}
    </div>
  )
}

export function Closing({ c, lang }) {
  const k = c.closing
  const wide = useWide()
  const [lit, setLit] = useState(false)
  const root = useRef(null)
  const light = () => setLit(true)
  // a tap on the lamp (or anywhere on the unlit arch) lights it, and petals float up from the flame
  const tap = (e) => {
    e?.stopPropagation()
    if (lit) return
    const r = root.current.querySelector('.cl-lamp').getBoundingClientRect()
    shower(r.left + r.width / 2, r.top + r.height * 0.3, 14)
    light()
  }

  // both arch pictures decoded up front, so lighting never waits on one
  useEffect(() => {
    ['closing-arch-night', 'closing-arch-warm'].forEach((n) => { const i = new Image(); i.src = artUrl(n); i.decode?.().catch(() => { }) })
  }, [])

  useLayoutEffect(() => {
    if (!lit) return
    const el = root.current
    const $ = (s) => el.querySelector(s)
    const $$ = (s) => [...el.querySelectorAll(s)]
    const tl = gsap.timeline()
      .to($('.cl-hint'), { autoAlpha: 0, duration: 0.28 }, 0)
      .fromTo($$('.cl-flame'), { scale: 0, autoAlpha: 0 }, { scale: 1, autoAlpha: 1, duration: 0.65, ease: 'back.out(2.4)', stagger: 0.12 }, 0)
      .fromTo($('.cl-glow'), { autoAlpha: 0, scale: 0.3 }, { autoAlpha: 1, scale: 1, duration: 1.4, ease: 'power2.out' }, 0.1)
      // the warm arch fades in over the night one using GPU opacity only
      .fromTo($$('.cl-warm'), { opacity: 0.001 }, { opacity: 1, duration: 1.5, ease: 'power1.inOut' }, 0.2)
      .fromTo($$('.cl-niche'), { autoAlpha: 0, scale: 0.2 }, { autoAlpha: 1, scale: 1, duration: 0.45, ease: 'back.out(2)', stagger: { each: 0.055, from: 'end' } }, 0.4)
      .fromTo($$('.cl-lantern'), { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.7 }, 1.35)
      // transform + opacity only (no filter: blur() so mobile Safari & Android Chrome stay smooth)
      .fromTo($$('.cl-body [data-r]'), { autoAlpha: 0, y: 12 },
        { autoAlpha: 1, y: 0, duration: 0.7, ease: 'power2.out', stagger: 0.16, clearProps: 'transform,opacity,visibility' }, 0.95)
      .add(() => el.dispatchEvent(new CustomEvent('scratched', { bubbles: true })), 2.0)
    return () => { tl.kill() }
  }, [lit])

  const kin = (
    <div className="cl-kin" data-r>
      <p className="cl-head"><i />{k.awaiting}<i /></p>
      <div className="cl-names">
        {k.names.slice(0, -1).reduce((rows, n, i) => (i % 2 ? rows[rows.length - 1].push(n) : rows.push([n]), rows), [])
          .map((row) => <span key={row[0]} className="cl-pair">{row.map((n, i) => [i > 0 && <i key="d" />, <b key={n}>{n}</b>])}</span>)}
        <span className="cl-last">{k.names[k.names.length - 1]}</span>
      </div>
    </div>
  )
  // the carved arch in its two lights, with its lanterns, the lamps on its pillars and the glints on its carving
  const face = <>
    <ArchFace name="closing-arch-night" kind="night" />
    <ArchFace name="closing-arch-warm" kind="warm" />
    {['l', 'r'].map((x) => <i key={x} className={`cl-lantern is-${x}`} />)}
    {NICHES.map(([x, y], i) => <i key={`${x}-${y}`} className="cl-niche" style={{ '--nx': x, '--ny': y.toFixed(4), '--nd': `${((i * 0.19) % 0.9).toFixed(2)}s`, '--nt': `${(1.1 + (i % 5) * 0.22).toFixed(2)}s` }} />)}
    <div className="iv-sparks">{GLINTS.map(([x, y, sz]) => <i key={`${x}-${y}`} className="iv-spark" style={{ left: `${x}%`, top: `${y}%`, '--s': sz }} />)}</div>
  </>
  return (
    <div className={`cl${lit ? ' is-lit' : ''}`} ref={root} onClick={(e) => { if (!lit && !e.target.closest('a,button')) tap(e) }}>
      {/* on a wide screen the arch is one of a row, like a palace colonnade */}
      <i className="cl-floor" />
      {wide && [-2, -1, 1, 2].map((o) => <div key={o} className="cl-wing" style={{ '--o': o }} aria-hidden="true">{face}</div>)}
      <div className="cl-arch" data-l="cl-arch">
        <i className="cl-glow" />
        {face}
        <div className="cl-ledge"><p className="cl-motto">{k.motto.map((l) => <span key={l}>{l}</span>)}</p></div>
        <button type="button" className={`cl-lamp scratch${lit ? ' done' : ''}`} onClick={tap} aria-label={c.ui.light} disabled={lit}>
          {/* a simple clay pradeep, its one flame on the wick at the spout */}
          <img className="cl-lamp-art" src={artUrl('closing-diya')} alt="" draggable="false" />
          <span className="cl-flame"><img src={artUrl('closing-flame-c')} alt="" draggable="false" /></span>
        </button>
        <p className="cl-hint"><span className="cl-hint-in"><i /><span className="cl-hint-text">{c.ui.light}</span><i /></span></p>
      </div>
      <div className="cl-body" aria-hidden={!lit}>
        <p className="cl-line" data-r>{k.lines.map((l) => <span key={l}>{l}</span>)}</p>
        <Countdown c={c} lang={lang} lit={lit} />
        <p className="cl-until" data-r>{k.until}</p>
        {kin}
      </div>
    </div>
  )
}
