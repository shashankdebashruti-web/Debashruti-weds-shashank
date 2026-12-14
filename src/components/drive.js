import { gsap } from 'gsap'

// The opening cover (#cover, Gate.jsx) scrubs continuously with the guest's scroll/swipe/wheel/keys,
// resting at every `rest` label. Once scrolled to the closed doors, a tap opens them onto #hero.
const PER_SCREEN = 2.4 // seconds per screen height of finger travel
const clamp = gsap.utils.clamp(0, 1)

// Puts the reel back at `y` once, without a fight. Setting scrollTop on every scroll event while a phone's
// momentum (or a snap, or a finger still dragging) is pushing onward makes the page jolt back and forth, which reads
// as a shake. Locking the reel's overflow ends that momentum outright, so the page settles in one move. The lock
// lasts until the finger is lifted (a drag that began on the page before would otherwise carry on the moment the
// lock ended, get caught again, and so on), then a moment more.
let fingers = 0
if (typeof window !== 'undefined') {
  window.addEventListener('touchstart', (e) => { fingers = e.touches.length }, { passive: true, capture: true })
  const up = (e) => { fingers = e.touches.length }
  window.addEventListener('touchend', up, { passive: true, capture: true })
  window.addEventListener('touchcancel', up, { passive: true, capture: true })
}
export function settleAt(sc, y) {
  sc.scrollTop = y
  if (sc.dataset.settling) return
  sc.dataset.settling = '1'
  sc.style.overflowY = 'hidden'
  const release = () => {
    if (fingers > 0) { setTimeout(release, 60); return }
    sc.style.overflowY = ''
    delete sc.dataset.settling
  }
  setTimeout(release, 160)
}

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
  const back = () => { const prev = el.previousElementSibling; if (prev) sc.scrollTo({ top: prev.offsetTop - sc.offsetTop, behavior: 'smooth' }) }
  const next = () => { const nxt = el.nextElementSibling; if (nxt) sc.scrollTo({ top: nxt.offsetTop, behavior: 'smooth' }) }

  const needLang = () => el.dataset.lockLang === '1'
  let pulsedAt = 0
  const askLang = () => {
    const now = performance.now()
    if (now - pulsedAt > 400) {
      pulsedAt = now
      el.dispatchEvent(new CustomEvent('need-lang'))
    }
  }

  let y0 = 0; let y = 0; let p0 = 0; let v = 0; let ts = 0; let mine = false
  const start = (e) => {
    mine = e.touches.length === 1 && el.classList.contains('grab')
    if (!mine) return
    gsap.killTweensOf(t)
    y0 = y = e.touches[0].clientY; ts = e.timeStamp; v = 0; p0 = t.progress()
  }
  const move = (e) => {
    if (!mine) return
    const ny = e.touches[0].clientY
    const dy = y0 - ny
    if (needLang()) {
      if (dy > 8) { e.preventDefault(); askLang() }
      return
    }
    e.preventDefault()
    v = 0.7 * v + 0.3 * ((y - ny) / Math.max(1, e.timeStamp - ts)); y = ny; ts = e.timeStamp
    if ((p0 <= 0.001 && dy < 0) || (p0 >= 0.999 && dy > 0)) return
    scrub(p0 + step(dy))
  }
  const end = () => {
    if (!mine) return
    mine = false
    const dy = y0 - y
    if (needLang()) { if (dy > 12) askLang(); return }
    if (Math.abs(dy) < 8) return
    if (p0 <= 0.001 && dy < -40) { back(); return }
    if (p0 >= 0.999 && dy > 40 && el.dataset.lock !== 'door') { next(); return }
    settle(Math.sign(dy + v * 120))
  }

  let wheel = 0; let quiet = 0; let wp0 = 0; let wAll = 0
  const onWheel = (e) => {
    if (needLang()) {
      if (aligned() && e.deltaY > 0) { e.preventDefault(); askLang() }
      return
    }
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
    if (needLang()) {
      if (dir > 0) { e.preventDefault(); askLang() }
      return
    }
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
// (closed envelope -> cover facing you -> each page turn -> last page -> tuck back into envelope).
// While the card still has unread steps, downward scroll is paused and taps advance pages;
// once returned to the envelope, scrolling releases and a tap on the envelope scrolls on to the next section.
export function driveTap(t, el) {
  const sc = el.closest('.reel')
  const dur = t.duration()
  // resting points, as progress: 0 (closed envelope), rest-out (cover open), each rest-<i> page, 1 (returned to envelope)
  const raw = [0, ...Object.entries(t.labels).filter(([k]) => k.startsWith('rest')).map(([, v]) => v / dur), 1].sort((a, b) => a - b)
  const rests = raw.filter((v, i) => i === 0 || v - raw[i - 1] > 1e-3)
  const topOf = () => el.offsetTop - sc.offsetTop
  const aligned = () => {
    const d = Math.abs(sc.scrollTop - topOf())
    return d < 40 || (el.classList.contains('is-live') && d < el.clientHeight * 0.35)
  }
  const open = () => t.progress() > 0.998 && el.dataset.lock !== 'door'
  let tw = null
  let targetP = t.progress()

  const stageOf = (p) => (p <= 0.001 ? 'closed' : p >= 0.998 ? 'done' : 'pages')
  const emit = (p = t.progress()) => {
    const done = p >= 0.998
    const canBack = p > 0.001
    const stage = stageOf(p)
    el.dataset.invStage = stage
    el.classList.toggle('grab', aligned() && !done)
    el.dispatchEvent(new CustomEvent('card-state', { detail: { done, stage, canBack }, bubbles: true }))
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

  const forward = () => {
    const next = el.nextElementSibling
    if (next) sc.scrollTo({ top: next.offsetTop - sc.offsetTop, behavior: 'smooth' })
  }

  // Advance to the next resting step on tap
  let lastAdvance = 0
  const advance = () => {
    const now = performance.now()
    if (now - lastAdvance < 320) return
    if (open()) { lastAdvance = now; forward(); return }
    lastAdvance = now
    const base = tw?.isActive() ? targetP : t.progress()
    const nextRest = rests.find((x) => x > base + 1e-4) ?? 1
    const span = Math.abs(nextRest - t.progress()) * dur
    // opening and closing envelope glides run smoothly in ~2.2s; individual page turns run in ~1.05s
    const animDur = base <= 0.001 || nextRest >= 0.998 ? Math.min(2.5, Math.max(1.2, span * 0.6)) : Math.min(1.3, Math.max(0.75, span * 0.85))
    emit(nextRest >= 0.998 ? 0.5 : Math.min(nextRest, 0.5))
    to(nextRest, animDur, 'power2.inOut')
  }

  const back = () => { const prev = el.previousElementSibling; if (prev) sc.scrollTo({ top: prev.offsetTop - sc.offsetTop, behavior: 'smooth' }) }

  const stepBack = () => {
    const now = performance.now()
    if (now - lastAdvance < 260) return
    const base = tw?.isActive() ? targetP : t.progress()
    if (base <= 0.001) { back(); return }
    lastAdvance = now
    const prevRest = [...rests].reverse().find((x) => x < base - 1e-4) ?? 0
    const span = Math.abs(base - prevRest) * dur
    const animDur = base >= 0.998 || prevRest <= 0.001 ? Math.min(2.4, Math.max(1.1, span * 0.55)) : Math.min(1.25, Math.max(0.7, span * 0.85))
    emit(prevRest)
    to(prevRest, animDur, 'power2.inOut')
  }

  // Touch handling: intercept downward scroll while unread; allow upward swipe back to Hero; treat taps as advance(); swipe right goes back a page
  let x0 = 0; let y0 = 0; let x = 0; let y = 0; let t0 = 0; let mine = false; let lastTouchTap = 0
  const start = (e) => {
    if (e.touches.length !== 1 || open() || !aligned()) return
    if (e.target.closest('a,button')) return
    mine = true
    x0 = x = e.touches[0].clientX
    y0 = y = e.touches[0].clientY
    t0 = performance.now()
  }
  const move = (e) => {
    if (!mine) return
    e.preventDefault()
    const touch = e.touches[0]
    if (touch) { x = touch.clientX; y = touch.clientY }
  }
  const end = (e) => {
    if (!mine) return
    mine = false
    const cx = e.changedTouches[0]?.clientX ?? x
    const cy = e.changedTouches[0]?.clientY ?? y
    const dx = x0 - cx
    const dy = y0 - cy
    const dist = Math.hypot(dx, dy)
    if (dist < 22 || (performance.now() - t0 < 280 && dist < 30)) {
      lastTouchTap = performance.now()
      advance()
      return
    }
    if (dx < -36 && Math.abs(dx) > Math.abs(dy)) { stepBack(); return }
    if (dy < -36 && Math.abs(dy) > Math.abs(dx)) { back(); return }
    if (dy > 24 && Math.abs(dy) > Math.abs(dx) && !open()) pulseHint()
  }

  // Desktop / returned-envelope click / tap (scrolls to next section once card has returned to the envelope)
  const onClick = (e) => {
    if (performance.now() - lastTouchTap < 600) return
    if (!aligned() || e.target.closest('a,button')) return
    if (open()) { forward(); return }
    advance()
  }

  const onPrevBtn = (e) => {
    e.stopPropagation()
    if (!aligned()) return
    stepBack()
  }

  // Wheel / trackpad: block downward skip while card isn't finished; allow scrolling UP cleanly back to Hero
  const onWheel = (e) => {
    if (!aligned() || open()) return
    if (e.deltaY > 0) {
      e.preventDefault()
      pulseHint()
    }
  }

  // Keyboard: Space / Enter / ArrowDown advances card (or scrolls next once done); ArrowLeft / PageUp steps back a page
  const onKey = (e) => {
    if (!aligned() || e.target.closest?.('button,a,input')) return
    if (['ArrowLeft', 'PageUp'].includes(e.key) && t.progress() > 0.001) {
      e.preventDefault()
      stepBack()
      return
    }
    if (e.key === 'ArrowUp' && t.progress() > 0.001 && !open()) {
      e.preventDefault()
      stepBack()
      return
    }
    if (!open() && ['ArrowDown', 'PageDown', ' ', 'Enter'].includes(e.key)) {
      e.preventDefault()
      advance()
    } else if (open() && [' ', 'Enter'].includes(e.key)) {
      e.preventDefault()
      forward()
    }
  }

  // After scrolling back above the card to Hero, reset card back to a closed envelope
  const onScroll = () => {
    if (sc.scrollTop <= topOf() - el.clientHeight + 2 && t.progress() > 0) {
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
  el.addEventListener('inv-prev', onPrevBtn)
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
      el.removeEventListener('inv-prev', onPrevBtn)
      el.removeEventListener('wheel', onWheel)
      window.removeEventListener('keydown', onKey)
      sc.removeEventListener('scroll', onScroll)
      sc.removeEventListener('scrollend', onScroll)
    },
  }
}

// Save the Date (#date) builds by itself once the page fills the screen: the families walk in, the thread is
// tied and the gold-foil date comes up, one smooth timed play. Nothing here touches the guest's swipe, wheel or
// keys, so the page scrolls like every other page (catching swipes to step the build made it stick and jump on
// iPhones). Scrolling back up past the page resets it, so it builds again when the guest returns.
export function driveDate(t, el) {
  const sc = el.closest('.reel')
  const emit = () => {
    const step2 = t.progress() >= 0.998
    el.classList.toggle('dt-ready', step2)
    el.dispatchEvent(new CustomEvent('date-state', { detail: { step2, done: el.dataset.dateDone === '1' }, bubbles: true }))
  }
  t.eventCallback('onComplete', emit)
  const live = () => el.classList.contains('is-live')
  const play = () => { if (live() && t.progress() < 0.998) t.play() }
  const topOf = () => el.offsetTop - sc.offsetTop
  // above the page (back on the previous one): start again from the empty courtyard; below it: keep it built
  const onScroll = () => {
    const above = sc.scrollTop <= topOf() - el.clientHeight * 0.9
    if (above && t.progress() > 0 && el.dataset.dateDone !== '1') { t.pause(0); emit() } else if (!live() && t.isActive()) t.pause()
  }
  sc.addEventListener('scroll', onScroll, { passive: true })

  // Until the date is scratched, a push onward does not move the page at all (letting it slide and snap back read
  // as the whole page shaking). Once the date is up the foil tiles shake instead, to point at the scratch; while
  // the families are still walking in the push just waits. Back stays free.
  const held = () => live() && el.dataset.dateDone !== '1' && Math.abs(sc.scrollTop - topOf()) < el.clientHeight * 0.5
  const nudge = () => { if (el.classList.contains('dt-ready')) el.dispatchEvent(new CustomEvent('date-shake')) }
  const onWheel = (e) => { if (e.deltaY > 0 && held()) { e.preventDefault(); nudge() } }
  let y0 = null
  const onTouchStart = (e) => { y0 = e.target.closest?.('.dt-tile:not(.open), .dt-tiles:not(.done)') ? null : e.touches[0]?.clientY ?? null }
  const onTouchMove = (e) => {
    if (y0 == null || !held()) return
    const dy = y0 - (e.touches[0]?.clientY ?? y0)
    if (dy > 0) e.preventDefault()
    if (dy > 14) { nudge(); y0 = e.touches[0].clientY }
  }
  const onKey = (e) => {
    if (e.target.closest?.('button,a,input,textarea,select')) return
    if (['ArrowDown', 'PageDown', ' ', 'End'].includes(e.key) && held()) { e.preventDefault(); nudge() }
  }
  // anything that still slips through (a dragged scrollbar) is put straight back, without a visible slide
  const hold = () => { if (held() && sc.scrollTop > topOf() + 1) settleAt(sc, topOf()) }
  sc.addEventListener('wheel', onWheel, { passive: false })
  sc.addEventListener('touchstart', onTouchStart, { passive: true })
  sc.addEventListener('touchmove', onTouchMove, { passive: false })
  sc.addEventListener('scroll', hold, { passive: true })
  window.addEventListener('keydown', onKey)
  emit()

  return {
    sync: () => { play(); emit() },
    run(done) {
      if (t.progress() >= 0.998) { done(); return () => {} }
      t.eventCallback('onComplete', () => { emit(); done() })
      t.play()
      return () => t.eventCallback('onComplete', emit)
    },
    off() {
      t.pause()
      t.eventCallback('onComplete', null)
      el.classList.remove('dt-ready')
      sc.removeEventListener('scroll', onScroll)
      sc.removeEventListener('wheel', onWheel)
      sc.removeEventListener('touchstart', onTouchStart)
      sc.removeEventListener('touchmove', onTouchMove)
      sc.removeEventListener('scroll', hold)
      window.removeEventListener('keydown', onKey)
    },
  }
}
