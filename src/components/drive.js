import { gsap } from 'gsap'

// The opening cover (#cover, Gate.jsx) scrubs continuously with the guest's scroll/swipe/wheel/keys,
// resting at every `rest` label. Once scrolled to the closed doors, a tap opens them onto #hero.
const PER_SCREEN = 2.4 // seconds per screen height of finger travel
const clamp = gsap.utils.clamp(0, 1)

export function drive(t, el) {
  const sc = el.closest('.reel')
  const dur = t.duration()
  const rests = [...new Set([0, ...Object.entries(t.labels).filter(([k]) => k.startsWith('rest')).map(([, v]) => v / dur), 1])].sort((a, b) => a - b)
  const aligned = () => Math.abs(sc.scrollTop - el.offsetTop) < 10
  const open = () => t.progress() > 0.999 && el.dataset.lock !== 'door'
  const grab = () => el.classList.toggle('grab', aligned())
  let tw = null

  const to = (p, duration, ease) => {
    el.dataset.back = p < t.progress() ? '1' : '0'
    tw = gsap.to(t, { progress: p, duration, ease, overwrite: true, onComplete: grab })
    return tw
  }
  const scrub = (p) => to(clamp(p), 0.28, 'power3.out')
  const settle = (dir, speed = 1.8) => {
    const p = t.progress()
    const r = dir > 0 ? rests.find((x) => x > p + 1e-4) ?? 1
      : dir < 0 ? [...rests].reverse().find((x) => x < p - 1e-4) ?? 0
        : rests.reduce((a, b) => (Math.abs(b - p) < Math.abs(a - p) ? b : a))
    return to(r, gsap.utils.clamp(0.35, 2.4, (Math.abs(r - p) * dur) / speed), 'power2.out')
  }
  const step = (dy) => (dy / el.clientHeight) * PER_SCREEN / dur
  const back = () => { const prev = el.previousElementSibling; if (prev) sc.scrollTo({ top: prev.offsetTop, behavior: 'smooth' }) }
  const next = () => { const nxt = el.nextElementSibling; if (nxt) sc.scrollTo({ top: nxt.offsetTop, behavior: 'smooth' }) }

  let y0 = 0; let y = 0; let p0 = 0; let v = 0; let ts = 0; let mine = false
  const start = (e) => {
    mine = e.touches.length === 1 && el.classList.contains('grab')
    if (!mine) return
    gsap.killTweensOf(t)
    y0 = y = e.touches[0].clientY; ts = e.timeStamp; v = 0; p0 = t.progress()
  }
  const move = (e) => {
    if (!mine) return
    e.preventDefault()
    const ny = e.touches[0].clientY
    v = 0.7 * v + 0.3 * ((y - ny) / Math.max(1, e.timeStamp - ts)); y = ny; ts = e.timeStamp
    const dy = y0 - y
    if ((p0 <= 0.001 && dy < 0) || (p0 >= 0.999 && dy > 0)) return
    scrub(p0 + step(dy))
  }
  const end = () => {
    if (!mine) return
    mine = false
    const dy = y0 - y
    if (Math.abs(dy) < 8) return
    if (p0 <= 0.001 && dy < -40) { back(); return }
    if (p0 >= 0.999 && dy > 40 && el.dataset.lock !== 'door') { next(); return }
    settle(Math.sign(dy + v * 120))
  }

  let wheel = 0; let quiet = 0; let wp0 = 0; let wAll = 0
  const onWheel = (e) => {
    const fresh = e.timeStamp - wheel > 200
    wheel = e.timeStamp
    if (fresh) { wp0 = t.progress(); wAll = 0 }
    if (!aligned() || (wp0 >= 0.999 && e.deltaY > 0 && wAll >= 0 && el.dataset.lock !== 'door') || (wp0 <= 0.001 && e.deltaY < 0 && wAll <= 0)) return
    e.preventDefault()
    const d = e.deltaY * (e.deltaMode === 1 ? 32 : e.deltaMode === 2 ? el.clientHeight : 1)
    wAll += d
    scrub(t.progress() + step(d))
    clearTimeout(quiet)
    quiet = setTimeout(() => settle(Math.sign(wAll)), 160)
  }

  const onKey = (e) => {
    if (!aligned() || e.target.closest?.('button,a,input')) return
    const dir = ['ArrowDown', 'PageDown', ' '].includes(e.key) ? 1 : ['ArrowUp', 'PageUp'].includes(e.key) ? -1 : 0
    if (!dir || (dir > 0 && open()) || (dir < 0 && t.progress() <= 0.001)) return
    e.preventDefault()
    settle(dir)
  }

  const onScroll = () => {
    if (sc.scrollTop <= el.offsetTop - el.clientHeight + 2 && t.progress() > 0) { gsap.killTweensOf(t); t.progress(0) }
    grab()
  }

  el.addEventListener('touchstart', start, { passive: true })
  el.addEventListener('touchmove', move, { passive: false })
  el.addEventListener('touchend', end)
  el.addEventListener('touchcancel', end)
  el.addEventListener('wheel', onWheel, { passive: false })
  window.addEventListener('keydown', onKey)
  sc.addEventListener('scroll', onScroll, { passive: true })
  sc.addEventListener('scrollend', onScroll, { passive: true })
  grab()

  return {
    run(done) {
      let wait = null
      const nextStep = () => {
        if (open()) { done(); return }
        const p = t.progress()
        const r = rests.find((x) => x > p + 1e-4) ?? 1
        to(r, (r - p) * dur, 'none').eventCallback('onComplete', () => { grab(); wait = gsap.delayedCall(r < 1 ? 1.1 : 0, nextStep) })
      }
      wait = gsap.delayedCall(0.6, nextStep)
      return () => { wait?.kill(); if (tw?.vars.ease === 'none') tw.kill() }
    },
    off() {
      clearTimeout(quiet)
      gsap.killTweensOf(t)
      el.classList.remove('grab')
      el.removeEventListener('touchstart', start)
      el.removeEventListener('touchmove', move)
      el.removeEventListener('touchend', end)
      el.removeEventListener('touchcancel', end)
      el.removeEventListener('wheel', onWheel)
      window.removeEventListener('keydown', onKey)
      sc.removeEventListener('scroll', onScroll)
      sc.removeEventListener('scrollend', onScroll)
    },
  }
}

// Tap-driven invitation card (#family ONLY): each tap advances cleanly to the next resting point
// (closed envelope -> cover facing you -> each page turn -> final page).
// While the card still has unread pages, downward scroll is paused and the "Tap" prompt guides the guest;
// once the final page rests open, the card releases scroll and the bottom "SCROLL" watermark pops up.
export function driveTap(t, el) {
  const sc = el.closest('.reel')
  const dur = t.duration()
  // resting points, as progress: 0 (closed envelope), rest-out (cover open), each rest-<i> page, 1 (final page)
  const rests = [...new Set([0, ...Object.entries(t.labels).filter(([k]) => k.startsWith('rest')).map(([, v]) => v / dur), 1])].sort((a, b) => a - b)
  const aligned = () => Math.abs(sc.scrollTop - el.offsetTop) < 30 || (el.classList.contains('is-live') && Math.abs(sc.scrollTop - el.offsetTop) < el.clientHeight * 0.35)
  const open = () => t.progress() > 0.999 && el.dataset.lock !== 'door'
  let tw = null
  let targetP = t.progress()

  const stageOf = (p) => (p <= 0.001 ? 'closed' : p >= 0.999 ? 'done' : 'pages')
  const emit = (p = t.progress()) => {
    const done = p >= 0.999
    const stage = stageOf(p)
    el.dataset.invStage = stage
    el.classList.toggle('grab', aligned() && !done)
    el.dispatchEvent(new CustomEvent('card-state', { detail: { done, stage }, bubbles: true }))
  }
  const pulseHint = () => {
    const h = el.querySelector('.inv-hint')
    if (!h || open()) return
    gsap.fromTo(h, { scale: 1 }, { scale: 1.09, duration: 0.18, yoyo: true, repeat: 1, ease: 'power1.out' })
  }

  const to = (p, duration, ease) => {
    targetP = p
    el.dataset.back = p < t.progress() ? '1' : '0'
    tw = gsap.to(t, {
      progress: p,
      duration,
      ease,
      overwrite: true,
      onComplete: () => emit(p),
    })
    return tw
  }

  // Advance to the next resting step on tap
  let lastAdvance = 0
  const advance = () => {
    const now = performance.now()
    if (now - lastAdvance < 320) return
    if (open()) return
    lastAdvance = now
    const base = tw?.isActive() ? targetP : t.progress()
    const nextRest = rests.find((x) => x > base + 1e-4) ?? 1
    const span = Math.abs(nextRest - t.progress()) * dur
    // first opening glide (~4.5s timeline span) runs crisply in ~2.4s; individual page turns run in ~1.05s
    const animDur = base <= 0.001 ? Math.min(2.6, Math.max(1.2, span * 0.6)) : Math.min(1.3, Math.max(0.75, span * 0.85))
    emit(Math.min(nextRest, 0.5)) // immediately switch closed -> "Tap for next page" once tap starts opening
    to(nextRest, animDur, 'power2.inOut')
  }

  const back = () => { const prev = el.previousElementSibling; if (prev) sc.scrollTo({ top: prev.offsetTop, behavior: 'smooth' }) }

  // Touch handling: intercept downward scroll while unread; allow upward swipe back to Hero; treat taps as advance()
  let x0 = 0; let y0 = 0; let y = 0; let mine = false; let lastTouchTap = 0
  const start = (e) => {
    if (e.touches.length !== 1 || open() || !aligned()) return
    if (e.target.closest('a,button,.bar')) return
    mine = true
    x0 = e.touches[0].clientX
    y0 = y = e.touches[0].clientY
  }
  const move = (e) => {
    if (!mine) return
    e.preventDefault()
    y = e.touches[0].clientY
  }
  const end = (e) => {
    if (!mine) return
    mine = false
    const dy = y0 - (e.changedTouches[0]?.clientY ?? y)
    const dx = x0 - (e.changedTouches[0]?.clientX ?? x0)
    if (Math.abs(dy) < 12 && Math.abs(dx) < 12) {
      lastTouchTap = performance.now()
      advance()
      return
    }
    if (dy < -36) { back(); return }
    if (dy > 24 && !open()) pulseHint()
  }

  // Desktop click / tap
  const onClick = (e) => {
    if (performance.now() - lastTouchTap < 480) return
    if (!aligned() || open() || e.target.closest('a,button,.bar')) return
    advance()
  }

  // Wheel / trackpad: block downward skip while card isn't finished; allow scrolling UP cleanly back to Hero
  const onWheel = (e) => {
    if (!aligned() || open()) return
    if (e.deltaY > 0) {
      e.preventDefault()
      pulseHint()
    }
  }

  // Keyboard: Space / Enter / ArrowDown advances card step; ArrowUp / PageUp at start scrolls up cleanly
  const onKey = (e) => {
    if (!aligned() || e.target.closest?.('button,a,input')) return
    if (!open() && ['ArrowDown', 'PageDown', ' ', 'Enter'].includes(e.key)) {
      e.preventDefault()
      advance()
    }
  }

  // After scrolling back above the card to Hero, reset card back to a closed envelope
  const onScroll = () => {
    if (sc.scrollTop <= el.offsetTop - el.clientHeight + 2 && t.progress() > 0) {
      gsap.killTweensOf(t)
      t.progress(0)
      targetP = 0
    }
    emit()
  }

  el.addEventListener('touchstart', start, { passive: true })
  el.addEventListener('touchmove', move, { passive: false })
  el.addEventListener('touchend', end)
  el.addEventListener('touchcancel', end)
  el.addEventListener('click', onClick)
  el.addEventListener('wheel', onWheel, { passive: false })
  window.addEventListener('keydown', onKey)
  sc.addEventListener('scroll', onScroll, { passive: true })
  sc.addEventListener('scrollend', onScroll, { passive: true })
  emit()

  return {
    sync: () => emit(),
    // autoplay: walks through envelope open -> every page turn cleanly, then calls `done`
    run(done) {
      let wait = null
      const next = () => {
        if (open()) { emit(1); done(); return }
        const p = t.progress()
        const r = rests.find((x) => x > p + 1e-4) ?? 1
        to(r, (r - p) * dur, 'none').eventCallback('onComplete', () => { emit(r); wait = gsap.delayedCall(r < 1 ? 1.1 : 0, next) })
      }
      wait = gsap.delayedCall(0.6, next)
      return () => { wait?.kill(); if (tw?.vars.ease === 'none') tw.kill() }
    },
    off() {
      gsap.killTweensOf(t)
      el.classList.remove('grab')
      el.removeEventListener('touchstart', start)
      el.removeEventListener('touchmove', move)
      el.removeEventListener('touchend', end)
      el.removeEventListener('touchcancel', end)
      el.removeEventListener('click', onClick)
      el.removeEventListener('wheel', onWheel)
      window.removeEventListener('keydown', onKey)
      sc.removeEventListener('scroll', onScroll)
      sc.removeEventListener('scrollend', onScroll)
    },
  }
}
