import { useEffect, useLayoutEffect, useRef } from 'react'
import { createPortal } from 'react-dom'
import { gsap } from 'gsap'
import { artUrl } from '../art/index.js'
import ring from '../opening/ring.webp'
import sindoor from '../opening/sindoor.webp'
import paper from '../opening/paper.webp'
import alpona from '../opening/alpona-gold.webp'
import wideFrame from '../opening/door-wide-frame.webp'
import wideLeafL from '../opening/door-wide-leaf-l.webp'
import wideLeafR from '../opening/door-wide-leaf-r.webp'
import tallFrame from '../opening/door-tall-frame.webp'
import tallLeafL from '../opening/door-tall-leaf-l.webp'
import tallLeafR from '../opening/door-tall-leaf-r.webp'

// the golden temple door, drawn twice: wide for a computer screen, tall for a phone (scripts/cut-door.py)
const DOORS = [['wide', wideFrame, wideLeafL, wideLeafR], ['tall', tallFrame, tallLeafL, tallLeafR]]
import { drive } from './drive.js'

const still = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches

// The cover: a sindoor seal on cream paper, the first page of the scroll. Nothing to tap: the guest's own
// scroll (swipe, wheel or keys, components/drive.js) spreads the sindoor over the screen; scrolling on, the red
// page lifts away on a pair of carved doors, which then swing open on the invitation.
// The doors live outside the reel (a portal), so they can open over the next page.
export default function Gate({ c, lang, selected, langs, names, setLang }) {
  const root = useRef(null)
  const way = useRef(null)
  const hasLang = !!selected
  const q = (s) => root.current.querySelector(s)

  useEffect(() => {
    const el = root.current
    if (!el) return
    el.dataset.lockLang = hasLang ? '' : '1'
    if (hasLang) return
    const pulse = () => {
      const box = el.querySelector('.g-lang-box')
      if (box) gsap.fromTo(box, { scale: 1 }, { scale: 1.06, duration: 0.16, yoyo: true, repeat: 1, ease: 'power1.out', overwrite: 'auto' })
    }
    el.addEventListener('need-lang', pulse)
    return () => el.removeEventListener('need-lang', pulse)
  }, [hasLang])

  useLayoutEffect(() => {
    if (still()) return
    const idles = []
    const ctx = gsap.context(() => {
      const tl = gsap.timeline({ delay: 0.15 })
      tl.from('.g-garland', { yPercent: -100, duration: 1, ease: 'power3.out' }, 0)
      tl.from('.g-mala', { yPercent: -100, duration: 1.2, ease: 'power3.out', stagger: 0.1 }, 0.3)
      tl.from('.g-pais', { autoAlpha: 0, duration: 1.4 }, 0.4)
      if (q('.g-motif')) tl.from('.g-motif', { autoAlpha: 0, duration: 1.4 }, 0.5)
      tl.from('.g-flowers', { yPercent: 100, duration: 1, ease: 'power3.out' }, 1)
      tl.from('.g-disc', { scale: 0.25, autoAlpha: 0, duration: 0.8, ease: 'back.out(1.6)' }, 0.3)
      tl.from('.g-ring', { scale: 0.7, autoAlpha: 0, duration: 1.3, ease: 'power3.out' }, 0.75)
      tl.from('.g-title span', { y: 14, autoAlpha: 0, duration: 0.7, stagger: 0.18, ease: 'power2.out' }, 1.1)
      tl.from('.g-bed-l', { xPercent: -110, duration: 1.3, ease: 'power3.out' }, 1.1)
      tl.from('.g-bed-r', { xPercent: 110, duration: 1.3, ease: 'power3.out' }, 1.25)
      tl.from(['.g-ganesh', '.g-inv', '.g-names', '.g-date'], { y: 14, autoAlpha: 0, duration: 0.8, stagger: 0.15, ease: 'power2.out' }, 1.4)
      tl.from('.g-lang-box', { autoAlpha: 0, duration: 0.8 }, 2)
      tl.from('.g-alp', { autoAlpha: 0, duration: 1.6 }, 0.8)
      idles.push(
        gsap.to('.g-mala', { rotation: 1.2, duration: 2.6, yoyo: true, repeat: -1, ease: 'sine.inOut', delay: 1.6, stagger: 0.7 }),
        gsap.to('.g-alp img', { rotation: 360, duration: 80, ease: 'none', repeat: -1 }),
        gsap.to('.g-ring', { rotation: 360, duration: 120, ease: 'none', repeat: -1 }),
      )
    }, root)
    // pause the spinning rings/alponas and swaying malas once #cover scrolls off screen
    const io = new IntersectionObserver(([e]) => idles.forEach((tw) => (e.isIntersecting ? tw.play() : tw.pause())), {
      root: root.current?.closest('.reel') || null, threshold: 0.05,
    })
    if (root.current) io.observe(root.current)
    return () => { io.disconnect(); ctx.revert() }
  }, [])

  // the opening, scrubbed by the guest's scroll: the sindoor spreads (a resting point once the screen is red),
  // then the red page lifts and shows the closed doors. At the end the reel moves on to the next page under
  // the doors, and they swing open on it by themselves.
  useLayoutEffect(() => {
    if (still()) return
    const el = root.current
    const doors = way.current
    const $ = (s) => el.querySelector(s)
    const $$ = (s) => [...el.querySelectorAll(s)]
    const flood = $('.g-flood')
    const cover = () => {
      const s = $('.g-seal').getBoundingClientRect()
      const cx = s.left + s.width / 2
      const cy = s.top + s.height / 2
      const far = Math.max(Math.hypot(cx, cy), Math.hypot(innerWidth - cx, cy), Math.hypot(cx, innerHeight - cy), Math.hypot(innerWidth - cx, innerHeight - cy))
      return (far * 2.15) / flood.offsetWidth
    }
    const t = gsap.timeline({ paused: true })
      .to($('.g-lang-box'), { autoAlpha: 0, duration: 0.3 }, 0)
      .fromTo(flood, { scale: 1 }, { scale: cover, duration: 1.6, ease: 'power1.in', immediateRender: false }, 0.1)
      .to($('.g-garland'), { yPercent: -110, duration: 1, ease: 'power2.in' }, 0.2)
      .to($$('.g-mala'), { yPercent: -110, duration: 1, ease: 'power2.in' }, 0.2)
      .to($('.g-bed-l'), { xPercent: -120, duration: 1, ease: 'power2.in' }, 0.25)
      .to($('.g-bed-r'), { xPercent: 120, duration: 1, ease: 'power2.in' }, 0.25)
      .to($('.g-flowers'), { yPercent: 110, duration: 1, ease: 'power2.in' }, 0.25)
      .to($$('.g-alp'), { autoAlpha: 0, duration: 0.8 }, 0.2)
      .to($$('.g-names, .g-weds'), { color: '#f1cf7c', duration: 0.5 }, 0.8)
      .to($$('.g-inv, .g-date'), { color: '#fff1d6', duration: 0.5 }, 0.8)
      // the maroon Ganesh mark snaps to gold once flooded instead of scrubbing a 3-stage CSS filter per frame
      .set($('.g-ganesh'), { filter: 'brightness(2.6) sepia(1) saturate(1.6)' }, 1.1)
      .to($('.g-seal'), { scale: 1.08, duration: 1.6, ease: 'power1.inOut' }, 0.2)
      .addLabel('rest-red', 1.9)
      // the red page lifts away; the doors show from below as it goes
      .set(doors, { autoAlpha: 1 }, 2)
      .fromTo($('.g-page'), { yPercent: 0 }, { yPercent: -100, duration: 1.15, ease: 'power2.inOut', immediateRender: false }, 2)
      .fromTo(doors, { clipPath: 'inset(100% 0% 0% 0%)' }, { clipPath: 'inset(0% 0% 0% 0%)', duration: 1.15, ease: 'power2.inOut', immediateRender: false }, 2)
      .to({}, { duration: 0.1 })
    gsap.set(doors, { autoAlpha: 0 })

    let ready = false
    let stage = ''
    let opening = null
    let unpin = null
    const sc = el.closest('.reel')
    const setReady = (on) => {
      ready = on
      el.dataset.lock = on ? 'door' : ''
      doors.classList.toggle('is-ready', on)
    }
    const setStage = (next) => {
      if (next === stage) return
      stage = next
      if (next) document.body.dataset.coverStage = next
      else delete document.body.dataset.coverStage
    }
    const floodCovered = () => {
      if (t.time() >= 1.85) return true
      const r = flood.getBoundingClientRect()
      if (!r.width) return false
      const cx = r.left + r.width / 2
      const cy = r.top + r.height / 2
      return r.width * 0.45 >= Math.hypot(innerWidth / 2 - cx, innerHeight - 28 - cy)
    }
    const open = () => {
      if (!ready || opening) return
      setReady(false)
      // The reel steps onto #hero behind the closed doors and its evening scene starts rising at once, so the
      // sun, the skyline and the couple come up behind the doors as they part: the guest looks through the
      // doorway into the scene, then the door frame fades away around it. (If the page is not live yet, its own
      // entrance plays it the moment it is, since the hold is already lifted.)
      const next = el.nextElementSibling
      if (next) {
        next.dataset.holdEnter = '1'
        sc.scrollTo({ top: next.offsetTop, behavior: 'instant' })
      }
      // the drawing on screen (wide or tall); the other one is not displayed
      const stage = [...doors.querySelectorAll('.g-door-stage')].find((s) => s.offsetWidth) || doors.querySelector('.g-door-stage')
      // until the doors have finished opening the guest stays on this first page: the door layer keeps catching
      // every swipe, wheel and key (a swipe right after the tap used to carry the page straight past it)
      doors.dataset.opening = '1' // a data flag, not a class: React rewrites the class when the page changes under it
      const pin = () => { if (next && Math.abs(sc.scrollTop - next.offsetTop) > 1) sc.scrollTop = next.offsetTop }
      sc.addEventListener('scroll', pin, { passive: true })
      const done = () => { sc.removeEventListener('scroll', pin); delete doors.dataset.opening; unpin = null }
      unpin = done
      opening = gsap.timeline({ onComplete: () => { gsap.set(doors, { autoAlpha: 0 }); gsap.set(doors.querySelectorAll('.g-door'), { rotationY: 0 }); t.progress(0); setStage(''); opening = null; done() } })
        .add(() => {
          if (!next) return
          delete next.dataset.holdEnter
          next.dispatchEvent(new CustomEvent('door-reveal'))
        }, 0.02)
        .to(stage.querySelector('.g-door-l'), { rotationY: -100, duration: 1.7, ease: 'power2.inOut' }, 0.1)
        .to(stage.querySelector('.g-door-r'), { rotationY: 100, duration: 1.7, ease: 'power2.inOut' }, 0.1)
        // a beam of warm light pours out of the seam as the doors part, then clears onto the scene behind them,
        // and a soft glow blooms over the doorway and fades away with the frame
        .fromTo(stage.querySelector('.g-light'), { autoAlpha: 0, scaleX: 0.06 }, { autoAlpha: 1, scaleX: 1, duration: 0.75, ease: 'power2.out' }, 0.1)
        .to(stage.querySelector('.g-light'), { autoAlpha: 0, duration: 0.85, ease: 'power1.inOut' }, 0.85)
        .fromTo(stage.querySelector('.g-beam'), { autoAlpha: 0, scale: 0.7 }, { autoAlpha: 0.85, scale: 1, duration: 0.9, ease: 'power2.out' }, 0.2)
        .to(stage.querySelector('.g-beam'), { autoAlpha: 0, duration: 1.1, ease: 'power1.inOut' }, 1.3)
        .to(doors, { autoAlpha: 0, duration: 0.7, ease: 'power1.inOut' }, 1.75)
        .set([stage.querySelector('.g-light'), stage.querySelector('.g-beam')], { clearProps: 'all' })
    }
    const closeBack = () => {
      if (!ready || opening) return
      setReady(false)
      gsap.to(t, { progress: 1.9 / t.duration(), duration: 0.85, ease: 'power2.out', overwrite: true })
    }
    t.eventCallback('onUpdate', () => {
      if (opening) return
      setStage(t.time() >= 1.98 ? 'doors' : floodCovered() ? 'flood' : '')
      const done = t.progress() > 0.998
      if (done !== ready) setReady(done)
    })
    let doorY0 = null
    const onDoorTouchStart = (e) => { doorY0 = e.touches[0]?.clientY ?? null }
    // the closed doors open on a tap ("Tap to enter"), and also on a swipe up, the wheel or a key;
    // a swipe down or the wheel back closes the way again
    const onDoorTouchMove = (e) => { if (ready || opening) e.preventDefault() }
    const onDoorTouchEnd = (e) => {
      const y = e.changedTouches[0]?.clientY
      if (doorY0 != null && y != null && y - doorY0 > 35) closeBack()
      else if (doorY0 != null && y != null && doorY0 - y > 30) open()
      doorY0 = null
    }
    const onDoorWheel = (e) => {
      if (opening) { e.preventDefault(); return }
      if (!ready) return
      if (e.deltaY < -10) { e.preventDefault(); closeBack() } else if (e.deltaY > 10) { e.preventDefault(); open() }
    }
    const onDoorClick = () => open()
    const onDoorKey = (e) => {
      if (opening && ['ArrowDown', 'ArrowUp', 'PageDown', 'PageUp', ' ', 'End', 'Home'].includes(e.key)) { e.preventDefault(); return }
      if (ready && ['Enter', ' ', 'ArrowDown', 'PageDown'].includes(e.key)) { e.preventDefault(); open() }
    }
    doors.addEventListener('click', onDoorClick)
    doors.addEventListener('touchstart', onDoorTouchStart, { passive: true })
    doors.addEventListener('touchmove', onDoorTouchMove, { passive: false })
    doors.addEventListener('touchend', onDoorTouchEnd, { passive: true })
    doors.addEventListener('wheel', onDoorWheel, { passive: false })
    window.addEventListener('keydown', onDoorKey)
    const d = drive(t, el)
    return () => {
      d.off()
      setStage('')
      doors.classList.remove('is-ready')
      el.dataset.lock = ''
      doors.removeEventListener('click', onDoorClick)
      doors.removeEventListener('touchstart', onDoorTouchStart)
      doors.removeEventListener('touchmove', onDoorTouchMove)
      doors.removeEventListener('touchend', onDoorTouchEnd)
      doors.removeEventListener('wheel', onDoorWheel)
      window.removeEventListener('keydown', onDoorKey)
      opening?.kill()
      unpin?.()
      t.kill()
      gsap.set(doors, { clearProps: 'all' })
    }
  }, [])

  return (
    <section className="gate" id="cover" ref={root}>
      {createPortal(
        <div className="g-doorway" ref={way} role="button" tabIndex={0} aria-label={c.gate.tap}>
          {/* a carved golden temple door under marigold garlands (scripts/cut-door.py): the whole picture is the
              frame, its two leaves swing open on their hinges and the next page shows through the doorway */}
          <div className="g-doors">
            {DOORS.map(([kind, frame, leafL, leafR]) => (
              <div className={`g-door-stage is-${kind}`} key={kind}>
                <img className="g-door-frame" src={frame} alt="" draggable="false" />
                <div className="g-light" />
                <div className="g-beam" />
                <img className="g-door g-door-l" src={leafL} alt="" draggable="false" />
                <img className="g-door g-door-r" src={leafR} alt="" draggable="false" />
              </div>
            ))}
          </div>
          <p className="g-door-tap" lang={lang}><span>{c.gate.tap}</span></p>
        </div>,
        document.body,
      )}

      <div className="g-page" style={{ backgroundImage: `url(${paper})` }}>
        <img className="g-pais g-pais-l" src={artUrl('gate-paisley')} alt="" />
        <img className="g-pais g-pais-r" src={artUrl('gate-paisley')} alt="" />
        {artUrl('gate-motif-low') && <>
          <img className="g-motif g-motif-l" src={artUrl('gate-motif-low')} alt="" />
          <img className="g-motif g-motif-r" src={artUrl('gate-motif-low')} alt="" />
        </>}
        {/* a strand as long as it needs to be: repeating marigolds down to the last flowers and the bell */}
        {['l', 'r'].flatMap((s) => [1, 2, 3, 4, 5, 6].map((n) => <span key={s + n} className={`g-mala g-mala-${s} g-m${n}`}><i style={{ backgroundImage: `url(${artUrl('gate-mala-beads')})` }} /><img src={artUrl('gate-mala-end')} alt="" /></span>))}
        <div className="g-garland" style={{ backgroundImage: `url(${artUrl('gate-toran')})` }} />
        <div className="g-flowers" style={{ backgroundImage: `url(${artUrl('gate-flowers')})` }} />
        <img className="g-bed g-bed-l" src={artUrl('gate-elephant')} alt="" />
        <img className="g-bed g-bed-r" src={artUrl('gate-thali')} alt="" />
        {/* half an alpona peeping in from each side, turning slowly */}
        <div className="g-alp g-alp-l" aria-hidden="true"><img src={alpona} alt="" /></div>
        <div className="g-alp g-alp-r" aria-hidden="true"><img src={alpona} alt="" /></div>

        <div className="g-inner">
          {/* the Ganesh mark of a wedding card, above the blessing line */}
          {artUrl('gate-ganesh-logo') && <img className="g-ganesh" src={artUrl('gate-ganesh-logo')} alt="" />}
          <p className="g-inv">{c.hero.invocation}</p>
          <div className="g-seal">
            <span className="g-flood" />
            <img className="g-ring" src={ring} alt="" />
            <img className="g-disc" src={sindoor} alt="" />
            <span className="g-title" lang={lang}>{c.gate.seal.map((w) => <span key={w}>{w}</span>)}</span>
          </div>
          <h1 className="g-names">{names.map((n, i) => <span key={i} className={i === 1 ? 'g-weds' : undefined}>{n}</span>)}</h1>
          <p className="g-date">{c.gate.date}</p>
          <div className={`g-lang-box${hasLang ? ' is-chosen' : ''}`}>
            <p className="g-choose">{c.gate.choose}</p>
            <div className="g-langs" role="group" aria-label={c.gate.choose}>
              {langs.map(([l, label]) => <button key={l} type="button" lang={l} aria-pressed={l === selected} onClick={() => setLang(l)}>{label}</button>)}
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
