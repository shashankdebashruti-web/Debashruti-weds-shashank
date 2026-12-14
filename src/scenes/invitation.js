import { gsap } from 'gsap'

// The invitation card, the same scene as the red-rose card site. The guest's swipe drives this timeline
// (components/drive.js), resting at every `rest` label:
// the seal comes off, the flap opens, the card slides out lying on its side, the envelope drops away,
// the card stands up, comes to the middle and grows to face you, and every page turns with the scroll.
// One page = 300 x 420 envelope units; the envelope is 640 x 430 and is fitted to the screen with --fit.

const PW = 300
const PH = 420
const clamp = (a, b, v) => Math.min(b, Math.max(a, v))

export function playInvitation(tl, root) {
  const $ = (s) => root.querySelector(s)
  const $$ = (s) => [...root.querySelectorAll(s)]
  const stage = $('.stage')
  const W = stage.clientWidth
  const H = stage.clientHeight
  const book = $('.book')
  const wide = book.classList.contains('book-wide')
  const leaves = $$('.leaf:not(.leaf-base)')
  const env = $('.env-stage')

  const fit = clamp(0.42, 1.15, Math.min((W - 32) / 640, (H * 0.5) / 430))
  env.style.setProperty('--fit', fit.toFixed(3))
  // the card's size once it is out and facing you, and how far the envelope's centre sits below the middle
  const S = wide
    ? clamp(0.5, 3, Math.min((0.8 * H) / (PH * fit), (0.86 * W) / (2 * PW * fit)))
    : clamp(0.5, 4, Math.min((0.74 * H) / (PH * fit), (0.88 * W) / (PW * fit)))
  const off = env.offsetTop + env.offsetHeight / 2 - H / 2

  tl.set(book, { rotation: -90, x: 0, y: 0, scale: 1, autoAlpha: 1, rotationX: 0 }, 0)
  // phone: no 3D at all. iPhone Safari drops 3D-turned pages (the whole card vanished, only the alpona behind it
  // showed), so on a phone a page folds flat at its spine and leaves; only the desktop spread turns in 3D
  if (wide) {
    tl.set(leaves, { rotationY: 0, autoAlpha: 1, '--sh': 0 }, 0)
    leaves.forEach((l, i) => tl.set(l, { zIndex: leaves.length - i + 1, z: (leaves.length - i) * 1 }, 0))
  } else {
    tl.set(leaves, { scaleX: 1, skewY: 0, autoAlpha: 1, '--sh': 0, force3D: false }, 0)
    leaves.forEach((l, i) => tl.set(l, { zIndex: leaves.length - i + 1 }, 0))
  }
  // Safari WebKit can flicker/bleed coplanar backface layers during 3D turns; keep both faces decoded (opacity 0.001 <-> 1)
  // separated slightly in Z and swap at edge-on midpoint without toggling visibility or will-change raster caches
  const face = (leaf, side) => leaf.querySelector(`:scope > .leaf-${side}`)
  const showFront = (leaf, at) => tl.set(face(leaf, 'front'), { opacity: 1, pointerEvents: 'auto' }, at).set(face(leaf, 'back'), { opacity: 0.001, pointerEvents: 'none' }, at)
  const showBack = (leaf, at) => tl.set(face(leaf, 'front'), { opacity: 0.001, pointerEvents: 'none' }, at).set(face(leaf, 'back'), { opacity: 1, pointerEvents: 'auto' }, at)
  if (wide) leaves.forEach((l) => showFront(l, 0))
  tl.set('.env-flap', { zIndex: 4, transformPerspective: 2000 }, 0)

  tl.to({}, { duration: 0.3 })
  tl.to('.env-seal', { scale: 0.4, autoAlpha: 0, duration: 0.6, ease: 'power2.in' }, 0.3)
    .to('.env-flap', { rotationX: 180, transformPerspective: 2000, duration: 1.1, ease: 'power2.inOut' }, 0.55)
    .set('.env-flap', { zIndex: 1 }, 1.1)
    // the card slides out lying on its side...
    .to(book, { y: -235, duration: 1.4, ease: 'power2.out' }, 1.55)
    .to('.inv-head', { autoAlpha: 0, y: -40, duration: 0.6 }, 0.45)
    .to(['.env-back', '.env-front', '.env-flap'], { y: 560, autoAlpha: 0, duration: 1.2, ease: 'power2.in' }, 2.75)
    // ...then stands up, comes to the middle and grows to face you
    .to(book, { rotation: 0, y: -off / fit, scale: S, duration: 1.5, ease: 'power2.inOut' }, 2.9)
    .addLabel('rest-out', 4.5)

  leaves.forEach((leaf, i) => {
    const t = Math.max(4.5, tl.duration())
    const turn = 1.3
    if (!wide) {
      // the page folds toward its spine, the light falls across it, and it is gone
      tl.set(leaf, { zIndex: 100 }, t)
        .to(leaf, { scaleX: 0.02, skewY: -5, duration: turn * 0.8, ease: 'power2.in', force3D: false }, t)
        .to(leaf, { '--sh': 1, duration: turn * 0.8, ease: 'power1.in' }, t)
        .set(leaf, { autoAlpha: 0, zIndex: 10 + i }, t + turn * 0.8)
        // hold until the rest, so the next page (or the fold back) starts after the guest's tap, not before it
        .set({}, {}, t + turn)
      tl.addLabel(`rest-${i}`, t + turn)
      return
    }
    tl.set(leaf, { zIndex: 100 }, t)
      .to(leaf, { rotationY: -180, duration: turn, ease: 'power1.inOut' }, t)
      // the page lifts off the stack while it turns, and the light falls across it; step settled Z monotonically for WebKit
      .to(leaf, { z: 36, '--sh': 1, duration: turn / 2, ease: 'power1.out' }, t)
      .to(leaf, { z: (i + 1) * 1, '--sh': 0, duration: turn / 2, ease: 'power1.in' }, t + turn / 2)
      .set(leaf, { zIndex: 10 + i }, t + turn)
    showBack(leaf, t + turn / 2)
    // desktop: the opening cover slides the book over, so the open spread sits in the middle
    if (wide && i === 0) tl.to(book, { x: (PW / 2) * S, duration: turn, ease: 'power1.inOut' }, t)
    tl.addLabel(`rest-${i}`, t + turn)
  })

  // after the last page tap: fold the card back shut, tuck it into the envelope and close the flap
  const tPack = tl.duration()
  const turnBack = 0.65
  const rev = [...leaves].reverse()
  rev.forEach((leaf, s) => {
    const j = leaves.length - 1 - s
    const ft = tPack + s * 0.16
    if (!wide) {
      tl.set(leaf, { zIndex: 100 + s, autoAlpha: 1 }, ft)
        .to(leaf, { scaleX: 1, skewY: 0, '--sh': 0, duration: turnBack, ease: 'power2.out', force3D: false }, ft)
        .set(leaf, { zIndex: leaves.length - j + 1 }, ft + turnBack)
      return
    }
    tl.set(leaf, { zIndex: 100 + s }, ft)
      .to(leaf, { rotationY: 0, autoAlpha: 1, duration: turnBack, ease: 'power1.inOut' }, ft)
      .to(leaf, { z: 36, '--sh': 1, duration: turnBack / 2, ease: 'power1.out' }, ft)
      .to(leaf, { z: (leaves.length - j) * 1, '--sh': 0, duration: turnBack / 2, ease: 'power1.in' }, ft + turnBack / 2)
      .set(leaf, { zIndex: leaves.length - j + 1 }, ft + turnBack)
    showFront(leaf, ft + turnBack / 2)
    if (wide && j === 0) tl.to(book, { x: 0, duration: turnBack, ease: 'power1.inOut' }, ft)
  })
  const tShut = tl.duration()
  tl.to(book, { rotation: -90, x: 0, y: -235, scale: 1, duration: 0.9, ease: 'power2.inOut' }, tShut)
    .to(['.env-back', '.env-front', '.env-flap'], { y: 0, autoAlpha: 1, duration: 0.8, ease: 'power2.out' }, tShut + 0.25)
    .to(book, { y: 0, duration: 0.85, ease: 'power2.in' }, tShut + 0.85)
    .set('.env-flap', { zIndex: 4 }, tShut + 1.7)
    .to('.env-flap', { rotationX: 0, transformPerspective: 2000, duration: 0.7, ease: 'power2.inOut' }, tShut + 1.7)
    .to('.inv-head', { autoAlpha: 1, y: 0, duration: 0.5, ease: 'power2.out' }, tShut + 1.95)
    .to('.env-seal', { scale: 1, autoAlpha: 1, duration: 0.35, ease: 'back.out(1.6)' }, tShut + 2.15)
    .addLabel('rest-done', tShut + 2.55)

  // as on the red-rose card: the white alpona behind the card blooms in as the card faces you,
  // turns with the pages, the two sides against each other, and fades as the card returns to the envelope
  const end = tl.duration()
  tl.fromTo('.iv-alpona', { autoAlpha: 0, scale: 0.7 }, { autoAlpha: 1, scale: 1, duration: 1.6, ease: 'power2.out' }, 2.4)
    .fromTo('.iv-alpona-l .iv-alpona-turn', { rotation: -40 }, { rotation: 80, duration: tShut, ease: 'none' }, 0)
    .fromTo('.iv-alpona-r .iv-alpona-turn', { rotation: 40 }, { rotation: -80, duration: tShut, ease: 'none' }, 0)
    .to('.iv-alpona', { autoAlpha: 0, scale: 0.85, duration: 0.95, ease: 'power2.in' }, tShut)
    .to({}, { duration: 0.01 }, end)
}

// while the card is on screen, as on the red-rose card: each alpona keeps turning slowly on its own,
// one full turn in two minutes, the two sides opposite ways, and the chandelier sways on its chain
export function idleInvitation(q) {
  const room = q('iv-decor')
  if (!room) return []
  const $ = (s) => [...room.querySelectorAll(s)].filter((el) => getComputedStyle(el.closest('.iv-alpona') || el).display !== 'none')
  const mandala = room.parentElement?.querySelector('.cv-mandala')
  return [
    ...$('.iv-alpona-art').map((a, i) => gsap.to(a, { rotation: i ? -360 : 360, duration: 120, ease: 'none', repeat: -1 })),
    mandala && gsap.to(mandala, { rotation: 360, duration: 80, ease: 'none', repeat: -1 }),
    gsap.fromTo(room.querySelector('.iv-chand'), { rotation: -0.8 }, { rotation: 0.8, duration: 3.5, yoyo: true, repeat: -1, ease: 'sine.inOut' }),
  ].filter(Boolean)
}
