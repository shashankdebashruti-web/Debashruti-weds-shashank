import { forwardRef, useEffect, useImperativeHandle, useLayoutEffect, useRef, useState } from 'react'
import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import Layer from './Layer.jsx'
import { artUrl } from '../art/index.js'
import { makeQ } from '../scenes/motion.js'
import { driveTap } from './drive.js'

// every few seconds each person shuts their eyes for a moment (the closed lids are drawn over the figure),
// each on their own beat, now and then twice in a row
const blinks = (root) => [...root.querySelectorAll('.blink')].map((el, i) => {
  const t = gsap.timeline({ repeat: -1, repeatDelay: 2.4 + (i % 3) * 1.1, delay: 0.8 + i * 1.3 })
  t.set(el, { visibility: 'visible' }).set(el, { visibility: 'hidden' }, 0.13)
  if (i % 2) t.set(el, { visibility: 'visible' }, 0.4).set(el, { visibility: 'hidden' }, 0.52)
  return t
})

gsap.registerPlugin(ScrollTrigger)

const still = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches

// Holds one scene's timeline and idle loops. App decides which scene is on screen.
// `mini`: the scene drawn small inside one of the schedule's arched frames (components/Schedule.jsx),
// its picture, entrance, idle motion and blinks, without its words
export default forwardRef(function Scene({ scene, lang, children, mini }, ref) {
  const root = useRef(null)
  const tl = useRef(null)
  const idles = useRef([])
  const live = useRef(false)
  const [size, setSize] = useState(0)
  const driver = useRef(null)
  // `pin`: the page stays on screen for a few screens of scroll and its timeline follows the scroll both ways
  const follows = scene.scroll || scene.pin

  // the card is laid out for the screen: build it again when the screen really changes size
  // (not for the few pixels a phone's address bar takes)
  useEffect(() => {
    if (!scene.scroll) return
    let t
    let was = [window.innerWidth, window.innerHeight]
    const on = () => {
      clearTimeout(t)
      t = setTimeout(() => {
        const now = [window.innerWidth, window.innerHeight]
        if (now[0] === was[0] && Math.abs(now[1] - was[1]) < was[1] * 0.15) return
        was = now
        setSize((n) => n + 1)
      }, 200)
    }
    window.addEventListener('resize', on)
    return () => { clearTimeout(t); window.removeEventListener('resize', on) }
  }, [scene])

  useLayoutEffect(() => {
    const progress = tl.current?.progress() || 0
    const emit = (done) => {
      if (mini || !root.current) return
      root.current.dispatchEvent(new CustomEvent('scene-state', { bubbles: true, detail: { id: scene.id, done: !!done } }))
    }
    const ctx = gsap.context(() => {
      const t = gsap.timeline({ paused: true })
      scene.play(t, makeQ(root.current), root.current)
      t.progress(still() ? 1 : progress)
      if (!follows && !mini) t.eventCallback('onComplete', () => emit(true))
      if (live.current && progress < 1 && !follows) t.play()
      tl.current = t
      emit(follows || still() || t.progress() >= 0.99)
      if (scene.pin && !mini && !still()) {
        ScrollTrigger.create({ trigger: root.current, scroller: root.current.closest('.reel') || undefined, start: 'top top', end: 'bottom bottom', scrub: 0.12, animation: t })
      }
      idles.current = still() ? [] : [...scene.idle(makeQ(root.current)).filter(Boolean), ...blinks(root.current)]
      if (!live.current) idles.current.forEach((i) => i.pause())
    }, root)
    // the invitation card (#family) turns one step per tap (components/drive.js driveTap)
    let off = () => { }
    if (scene.scroll && !still()) { const d = driveTap(tl.current, root.current); driver.current = d; off = () => { d.off(); driver.current = null } }
    const onDoorReveal = () => {
      if (live.current && !follows) {
        tl.current?.restart()
        emit(still() || (tl.current?.progress() ?? 0) >= 0.99)
      }
    }
    const el = root.current
    el?.addEventListener('door-reveal', onDoorReveal)
    return () => { el?.removeEventListener('door-reveal', onDoorReveal); off(); ctx.revert() }
  }, [scene, lang, size]) // a new language swaps the words, so the text tweens are rebuilt

  useImperativeHandle(ref, () => {
    const emit = () => {
      if (mini || !root.current) return
      const done = follows || still() || (tl.current?.progress() ?? 0) >= 0.99
      root.current.dispatchEvent(new CustomEvent('scene-state', { bubbles: true, detail: { id: scene.id, done } }))
    }
    return {
      el: root.current,
      leave: scene.leave,
      hold: scene.hold || 4,
      enter(restart) {
        live.current = true
        root.current.classList.add('is-live')
        driver.current?.sync?.()
        idles.current.forEach((i) => i.play())
        if (follows) { emit(); return }
        if (root.current.dataset.holdEnter === '1') { tl.current.pause(0); emit(); return }
        if (restart) tl.current.restart()
        else if (tl.current.progress() < 1) tl.current.play()
        emit()
      },
      exit() {
        live.current = false
        root.current.classList.remove('is-live')
        idles.current.forEach((i) => i.pause())
        if (!follows) tl.current.pause()
      },
      reset() { if (!still()) { gsap.killTweensOf(tl.current); tl.current.pause(0); emit() } },
      finish() { if (root.current) delete root.current.dataset.holdEnter; if (!follows) tl.current.progress(1); emit() },
      scroll: !!scene.scroll,
      // autoplay through the card; returns a function that stops it
      run: (done) => (driver.current ? driver.current.run(done) : (done(), () => { })),
      progress: () => tl.current.progress(),
      done: (cb) => { tl.current.eventCallback('onComplete', cb) },
    }
  }, [scene, follows, mini])

  return (
    <section ref={root} id={scene.id} className={`scene${mini ? ' mini' : ''}${scene.scroll ? ' swipe' : ''}${scene.pin && !mini ? ' pin' : ''} tone-${scene.tone}${scene.card === 'right' ? ' card-right' : ''}`} style={{ background: scene.sky }}>
      <div className="stage">
        <div className="world">
          {scene.stars && <div className="stars" />}
          {scene.stars && artUrl('sky-sparkle-tile') && <div className="sparkle" style={{ backgroundImage: `url(${artUrl('sky-sparkle-tile')})` }} />}
          {scene.moon && <div className="moon" style={{ left: `calc(50% + ${scene.moon.x} * var(--u) + var(--dx))`, bottom: `calc(${scene.moon.y} * var(--u))`, width: `calc(${scene.moon.s} * var(--u))` }} />}
          {scene.layers.map((l) => <Layer key={l.id} {...l} eager={mini} />)}
          {mini ? null : scene.own ? children : <div className="words" style={{ '--top': scene.text.top }}><i className="card" data-t="-0.4" />{children}</div>}
        </div>
      </div>
    </section>
  )
})
