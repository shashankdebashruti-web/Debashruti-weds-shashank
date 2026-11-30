import { useEffect, useRef, useState } from 'react'
import { gsap } from 'gsap'
import { shower } from './components/petals.js'
import Scene from './components/Scene.jsx'
import Gate from './components/Gate.jsx'
import { settleAt } from './components/drive.js'
import { Events, Timeline, FRAMED } from './components/Schedule.jsx'
import { Hero, Family, DatePage, EventWords, Closing } from './components/Words.jsx'
import { SCENES } from './scenes/scenes.js'
import { artUrl } from './art/index.js'
import en from './content/en.js'
import hi from './content/hi.js'
import bn from './content/bn.js'

const TEXT = { en, hi, bn }
// the three ceremonies at home live inside the schedule's arched frames instead of on screens of their own
const REEL = SCENES.filter((s) => !FRAMED.includes(s.id))
const LANGS = ['en', 'bn', 'hi']
// every language is named in its own script, whichever language the card is in
const NATIVE = { en: 'English', bn: 'বাংলা', hi: 'हिन्दी' }
const SONGS = Object.fromEntries(
  Object.entries(import.meta.glob('./audio/*.mp3', { eager: true, query: '?url', import: 'default' }))
    .map(([path, url]) => [path.match(/\/([^/]+)\.mp3$/)?.[1], url])
)

function fadeIn(a) {
  gsap.killTweensOf(a)
  try { a.volume = 0 } catch { /* read-only on some mobile browsers */ }
  return a.play().then(() => {
    gsap.to(a, { volume: 1, duration: 1.5, ease: 'power1.out', overwrite: true })
  })
}

function firstLang() {
  const asked = new URLSearchParams(window.location.search).get('lang')
  return TEXT[asked] ? asked : null
}

const words = (id, c, lang) => {
  if (id === 'hero') return <Hero c={c} lang={lang} />
  if (id === 'family') return <Family c={c} lang={lang} />
  if (id === 'date') return <DatePage c={c} lang={lang} />
  if (id === 'closing') return <Closing c={c} lang={lang} />
  return <EventWords c={c} id={id} lang={lang} />
}

export default function App() {
  const [picked, setPicked] = useState(firstLang)
  const hasLang = !!picked
  const lang = picked || 'en'
  // the cover is the first page of the scroll, so the invitation is open from the start
  const open = true
  const [started, setStarted] = useState(false)
  const [at, setAt] = useState(0)
  const [onCover, setOnCover] = useState(true)
  const [cardDone, setCardDone] = useState(() => window.matchMedia('(prefers-reduced-motion: reduce)').matches)
  const [dateStep2, setDateStep2] = useState(() => window.matchMedia('(prefers-reduced-motion: reduce)').matches)
  const [dateDone, setDateDone] = useState(false)
  const [sceneDone, setSceneDone] = useState(true)
  const scroller = useRef(null)
  const scenes = useRef([])
  const audio = useRef(null)
  const c = TEXT[lang]
  const song = picked ? (SONGS[picked] ?? Object.values(SONGS)[0]) : null
  const prevSong = useRef(song)

  useEffect(() => {
    document.documentElement.lang = lang
    document.title = TEXT[lang].title
  }, [lang])

  // Start the song right inside the user's language tap so mobile & desktop browsers allow playback immediately.
  const pickLang = (l) => {
    const nextSong = SONGS[l] ?? Object.values(SONGS)[0]
    const a = audio.current
    setPicked(l)
    if (a && nextSong) {
      const changed = prevSong.current !== nextSong || !a.getAttribute('src')
      if (changed) {
        a.src = nextSong
        a.load()
        prevSong.current = nextSong
      }
      if (a.paused || changed) {
        trying.current = true
        fadeIn(a).then(() => setStarted(true), () => { }).finally(() => { trying.current = false })
      } else {
        setStarted(true)
      }
    }
  }

  // whichever scene fills the screen plays; the others rest
  useEffect(() => {
    if (!open) return
    const io = new IntersectionObserver((es) => es.forEach((e) => {
      const i = scenes.current.findIndex((s) => s.el === e.target)
      // a pinned page is taller than the screen, so it can never be 55% visible: it counts once it fills the screen
      const need = Math.min(0.55, (scroller.current.clientHeight / e.target.offsetHeight) * 0.8)
      if (e.isIntersecting && e.intersectionRatio >= need) { scenes.current[i].enter(); setAt(i) } else scenes.current[i].exit()
    }), { root: scroller.current, threshold: [0.3, 0.55] })
    scenes.current.forEach((s) => io.observe(s.el))
    return () => io.disconnect()
  }, [open])

  // multi-plane scroll depth parallax on #hero when scrolling from Hero down toward Family (1 rAF write, GPU translate only)
  useEffect(() => {
    const sc = scroller.current
    const heroEl = document.getElementById('hero')
    if (!sc || !heroEl || !open) return
    let raf = 0
    const sync = () => {
      raf = 0
      const top = heroEl.offsetTop - sc.offsetTop
      const h = heroEl.clientHeight || 1
      const p = Math.min(1, Math.max(0, (sc.scrollTop - top) / h))
      heroEl.style.setProperty('--hp', p.toFixed(4))
    }
    const queue = () => { if (!raf) raf = requestAnimationFrame(sync) }
    sync()
    sc.addEventListener('scroll', queue, { passive: true })
    return () => { cancelAnimationFrame(raf); sc.removeEventListener('scroll', queue) }
  }, [open])

  // #ceremonies/#before keep soft `is-free` proximity snap while scrolling the tall schedule sections
  useEffect(() => {
    const sc = scroller.current
    if (!sc || !open) return
    const startEl = document.getElementById('ceremonies')
    const endEl = document.getElementById('before')
    if (!startEl || !endEl) return
    const sync = () => {
      const y = sc.scrollTop
      const top = startEl.offsetTop - sc.offsetTop - 12
      const end = endEl.offsetTop - sc.offsetTop + endEl.offsetHeight - sc.clientHeight + sc.clientHeight * 0.35
      sc.classList.toggle('is-free', y >= top && y <= end)
    }
    sync()
    sc.addEventListener('scroll', sync, { passive: true })
    window.addEventListener('resize', sync, { passive: true })
    return () => {
      sc.classList.remove('is-free')
      sc.removeEventListener('scroll', sync)
      window.removeEventListener('resize', sync)
    }
  }, [open])

  // preload and decode artwork for upcoming scenes ahead of scroll so fast swiping never catches blank pages
  useEffect(() => {
    const cache = window.__preloadedArt || (window.__preloadedArt = new Set())
    const warm = (url) => {
      if (!url || cache.has(url)) return
      cache.add(url)
      const img = new Image()
      img.src = url
      img.decode?.().catch(() => { })
    }
    const wide = window.innerWidth >= window.innerHeight
    const order = [REEL[at], REEL[at + 1], REEL[at - 1], REEL[at + 2]].filter(Boolean)
    const dateArt = ['date-toran', 'date-kalash', 'date-bride-family', 'date-groom-family', 'gate-thali', 'date-shagun-thali', 'date-corner', wide ? 'wedding-drape-w' : 'wedding-drape-t']
    let dead = false
    const run = () => {
      if (dead) return
      for (const s of order) {
        if (s.stars) warm(artUrl('sky-sparkle-tile'))
        if (s.id === 'date') dateArt.forEach((id) => warm(artUrl(id)))
        for (const l of s.layers || []) {
          if (wide ? l.id.endsWith('-t') : (l.id.endsWith('-w') || l.id === 'sangeet-music')) continue
          const name = l.art || l.id
          warm(artUrl(name))
          if (l.kind === 'person') ['', 2, 3, 4].forEach((n) => warm(artUrl(`${name}-blink${n}`)))
        }
      }
    }
    const id = window.requestIdleCallback ? requestIdleCallback(run, { timeout: 600 }) : setTimeout(run, 120)
    return () => { dead = true; window.cancelIdleCallback ? cancelIdleCallback(id) : clearTimeout(id) }
  }, [at])

  // while the cover fills the screen, the scroll word wears the cover's maroon instead of white
  useEffect(() => {
    const io = new IntersectionObserver(([e]) => setOnCover(e.isIntersecting), { root: scroller.current, threshold: 0.55 })
    io.observe(document.getElementById('cover'))
    return () => io.disconnect()
  }, [])

  // sync tap-based invitation card state, 2-step date state, and per-section entrance completion state
  useEffect(() => {
    const sc = scroller.current
    if (!sc) return
    const onCard = (e) => setCardDone(!!e.detail?.done)
    const onDate = (e) => {
      setDateStep2(!!e.detail?.step2)
      if (e.detail?.done) setDateDone(true)
    }
    const onScene = (e) => {
      if (e.detail?.id === REEL[at]?.id) setSceneDone(!!e.detail?.done)
    }
    sc.addEventListener('card-state', onCard)
    sc.addEventListener('date-state', onDate)
    sc.addEventListener('scene-state', onScene)
    return () => {
      sc.removeEventListener('card-state', onCard)
      sc.removeEventListener('date-state', onDate)
      sc.removeEventListener('scene-state', onScene)
    }
  }, [at])

  // keep sceneDone accurate whenever active scene changes
  useEffect(() => {
    const cur = REEL[at]
    if (!cur || cur.scroll || cur.pin || at >= REEL.length - 1) {
      setSceneDone(true)
      return
    }
    setSceneDone((scenes.current[at]?.progress?.() ?? 0) >= 0.99)
  }, [at])

  // Hold forward scroll on every full-screen timed Scene page until its entrance animation has finished (a tap
  // skips it anytime). One guard watches all pages at once, not only the active one: the active page is only known
  // after it fills the screen, and a hard fling used to run past the next page before then. Rules:
  //  - once an unfinished page is half on screen, wheel / swipe / keys downward are swallowed (nothing moves)
  //  - if momentum still carries past its top, the page is set back onto it once (settleAt, which also stops the
  //    momentum) instead of being pulled back on every scroll event, which made the whole page shake
  useEffect(() => {
    const sc = scroller.current
    if (!sc || !open || onCover) return
    const timed = (i) => { const s = REEL[i]; return !!s && !s.scroll && !s.pin && i < REEL.length - 1 }
    // the unfinished page whose top is nearest the current position, within reach of `below`..`above` screens
    const gate = (below, above) => {
      const y = sc.scrollTop
      const h = sc.clientHeight
      for (let i = 0; i < REEL.length; i++) {
        const s = scenes.current[i]
        if (!timed(i) || !s?.el || s.isDone?.() !== false) continue
        if (s.el.offsetHeight > h * 1.2) continue // tall pages scroll on their own
        const ly = Math.max(0, s.el.offsetTop - sc.offsetTop)
        if (y >= ly - h * below && y <= ly + h * above) return ly
      }
      return -1
    }
    const clampScroll = () => {
      const ly = gate(0, 0.9)
      if (ly >= 0 && sc.scrollTop > ly + 1) settleAt(sc, ly)
    }
    const blocked = () => gate(0.5, 0.9) >= 0
    const onWheel = (e) => { if (e.deltaY > 0 && blocked()) e.preventDefault() }
    let y0 = null
    const onTouchStart = (e) => { y0 = e.touches[0]?.clientY ?? null }
    const onTouchMove = (e) => {
      if (y0 == null) return
      const dy = y0 - (e.touches[0]?.clientY ?? y0)
      if (dy > 0 && blocked()) e.preventDefault()
    }
    const onKey = (e) => {
      if (e.target.closest?.('button,a,input')) return
      if (['ArrowDown', 'PageDown', ' ', 'End'].includes(e.key) && blocked()) e.preventDefault()
    }
    sc.addEventListener('scroll', clampScroll, { passive: true })
    sc.addEventListener('wheel', onWheel, { passive: false })
    sc.addEventListener('touchstart', onTouchStart, { passive: true })
    sc.addEventListener('touchmove', onTouchMove, { passive: false })
    window.addEventListener('keydown', onKey)
    return () => {
      sc.removeEventListener('scroll', clampScroll)
      sc.removeEventListener('wheel', onWheel)
      sc.removeEventListener('touchstart', onTouchStart)
      sc.removeEventListener('touchmove', onTouchMove)
      window.removeEventListener('keydown', onKey)
    }
  }, [open, onCover])

  // Wiggle unscratched foil tiles when guest tries to scroll past #date Step 2 before revealing the date
  useEffect(() => {
    const sc = scroller.current
    const dateEl = document.getElementById('date')
    if (!sc || !dateEl || !open || dateDone) return
    let lastShake = 0
    const shakeScratch = () => {
      const now = performance.now()
      if (now - lastShake < 460) return
      lastShake = now
      const h = dateEl.querySelector('.dt-hint')
      if (h) gsap.fromTo(h, { scale: 1 }, { scale: 1.09, duration: 0.18, yoyo: true, repeat: 1, ease: 'power1.out', overwrite: 'auto' })
      const tiles = [...dateEl.querySelectorAll('.dt-tile:not(.open)')]
      if (tiles.length) {
        gsap.fromTo(
          tiles,
          { x: 0, rotation: 0 },
          {
            keyframes: [
              { x: -7, rotation: -1.8, duration: 0.06 },
              { x: 7, rotation: 1.8, duration: 0.07 },
              { x: -5, rotation: -1.2, duration: 0.06 },
              { x: 5, rotation: 1.2, duration: 0.06 },
              { x: -2, rotation: -0.5, duration: 0.05 },
              { x: 0, rotation: 0, duration: 0.06 },
            ],
            stagger: 0.04,
            ease: 'power1.inOut',
            overwrite: 'auto',
            clearProps: 'transform',
          },
        )
      }
    }
    const onScratched = (e) => {
      if (!e.target.closest?.('#date')) return
      dateEl.dataset.dateDone = '1'
      setDateDone(true)
    }
    dateEl.addEventListener('date-shake', shakeScratch)
    sc.addEventListener('scratched', onScratched)
    return () => {
      const els = dateEl.querySelectorAll('.dt-tile, .dt-hint')
      gsap.killTweensOf(els)
      gsap.set(els, { clearProps: 'transform' })
      dateEl.removeEventListener('date-shake', shakeScratch)
      sc.removeEventListener('scratched', onScratched)
    }
  }, [open, dateDone])

  // nothing moves on by itself: the guest scrolls through every page; the keys scroll it too
  useEffect(() => {
    if (open) scroller.current.focus({ preventScroll: true })
  }, [open])

  // The song starts when the guest starts scrolling, not on a tap. A phone allows it as the finger lifts at the
  // end of the first swipe (on the cover the swipe turns the page instead of scrolling it, so it counts).
  // Scroll keys count everywhere. A mouse wheel starts it only where the browser allows that; where it does not,
  // the first click after the guest has begun scrolling starts it. A refusal never turns the sound off.
  const trying = useRef(false)
  const scrolled = useRef(false)
  useEffect(() => {
    const a = audio.current
    if (!a || !song) return
    if (!a.getAttribute('src') || prevSong.current !== song) {
      a.src = song
      a.load()
      prevSong.current = song
    }
  }, [song])

  useEffect(() => {
    if (started || !hasLang) return
    const tryPlay = () => {
      const a = audio.current
      if (!a || !song) { setStarted(true); return }
      if (trying.current) return
      trying.current = true
      if (!a.getAttribute('src') || prevSong.current !== song) {
        a.src = song
        a.load()
        prevSong.current = song
      }
      fadeIn(a).then(() => setStarted(true), () => { }).finally(() => { trying.current = false })
    }
    const go = () => { scrolled.current = true; tryPlay() }
    let y0 = null
    const onTouchStart = (e) => { y0 = e.touches[0]?.clientY ?? null }
    const onTouchEnd = (e) => {
      const y = e.changedTouches[0]?.clientY
      if (y0 != null && y != null && Math.abs(y - y0) > 10) go()
      else if (scrolled.current) tryPlay()
    }
    const onKey = (e) => { if (['ArrowDown', 'ArrowUp', 'PageDown', 'PageUp', ' ', 'End', 'Home'].includes(e.key)) go() }
    const onDown = (e) => { if (e.pointerType === 'mouse' && scrolled.current) tryPlay() }
    const onScroll = () => { scrolled.current = true }
    const sc = scroller.current
    const on = [['touchstart', onTouchStart], ['touchend', onTouchEnd], ['wheel', go], ['keydown', onKey], ['pointerdown', onDown]]
    on.forEach(([ev, f]) => window.addEventListener(ev, f, { passive: true }))
    sc?.addEventListener('scroll', onScroll, { passive: true })
    return () => { on.forEach(([ev, f]) => window.removeEventListener(ev, f)); sc?.removeEventListener('scroll', onScroll) }
  }) // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    const a = audio.current
    if (!a || !started || !song) return
    const changed = prevSong.current !== song
    prevSong.current = song
    if (changed) a.load()
    if (a.paused || changed) fadeIn(a).catch(() => { })
    const hide = () => {
      if (document.hidden) a.pause()
      else {
        try { a.volume = 1 } catch { /* read-only on some mobile browsers */ }
        a.play().catch(() => { })
      }
    }
    document.addEventListener('visibilitychange', hide)
    return () => document.removeEventListener('visibilitychange', hide)
  }, [started, song])

  if (import.meta.env.DEV) window.__inv = { scenes: scenes.current, scroller }

  // a tap anywhere finishes the scene's entrance, and a few petals float up from the finger and drift slowly down
  // only a real tap: a swipe that the hold swallowed can still end in a click, and must not skip the animation
  const touch = useRef(null)
  const onTouchStart = (e) => { const t = e.touches[0]; touch.current = t ? { x: t.clientX, y: t.clientY, moved: false } : null }
  const onTouchMove = (e) => {
    const t = e.touches[0]
    const s = touch.current
    if (t && s && Math.hypot(t.clientX - s.x, t.clientY - s.y) > 12) s.moved = true
  }
  const skip = (e) => {
    if (e.target.closest('a,button,.scratch')) return
    const swiped = touch.current?.moved
    touch.current = null
    if (swiped) return
    scenes.current[at]?.finish()
    shower(e.clientX, e.clientY, 12)
  }

  return (
    <>
      <main className={`reel${hasLang ? '' : ' lock-lang'}`} ref={scroller} tabIndex={-1} onClick={skip} onTouchStart={onTouchStart} onTouchMove={onTouchMove}>
        <Gate c={c} lang={lang} selected={picked} setLang={pickLang} langs={LANGS.map((l) => [l, NATIVE[l]])}
          names={[c.hero.bride, c.hero.and, c.hero.groom]} />
        {REEL.map((s, i) => [
          <Scene key={s.id} scene={s} lang={lang} ref={(r) => { if (r) scenes.current[i] = r }}>
            {words(s.id, c, lang)}
          </Scene>,
          s.id === 'date' && [<Events key="events" c={c} lang={lang} />, <Timeline key="timeline" c={c} lang={lang} />],
        ])}
      </main>

      {/* a faint word at the foot of every page, so the guest knows there is more below; hidden until language/card/date/entrance finishes */}
      {open && (() => {
        const cur = REEL[at]
        const timedScene = cur && !cur.scroll && !cur.pin && at < REEL.length - 1
        const sceneLocked = !onCover && timedScene && !sceneDone
        const locked = (onCover && !hasLang) || at === REEL.length - 1 || (cur?.scroll && !cardDone) || (cur?.pin && dateStep2 && !dateDone) || sceneLocked
        const pop = (onCover && hasLang) || (cur?.scroll && cardDone) || (cur?.pin && dateDone) || (!onCover && timedScene && sceneDone)
        return (
          <div className={`scroll-mark${locked ? ' off' : ''}${pop ? ' pop' : ''}${onCover ? ' on-cover' : ''}`} lang={lang} aria-hidden="true">
            <span>{c.hero.scroll}</span><i />
          </div>
        )
      })()}
      <audio ref={audio} loop preload="auto" />
    </>
  )
}
