import { gsap } from 'gsap'
import { shower } from '../components/petals.js'

// Save the Date (components/Words.jsx DatePage): a wedding-house courtyard that the guest's own scroll builds.
// The page is pinned for a few screens (scene `pin`, components/Scene.jsx) and this timeline is scrubbed by the
// scroll, so every step plays back when the guest scrolls up. Positions are fractions of that scroll (0 to 1):
// the toran drops, the lights come on and the title is written; the bride's family walks in from the left and the
// groom's from the right in a few happy hops; an alpona opens out and spins under each family's feet; their names
// come up; the mangal ghot rises between them; the thalis settle; the gold-foil date comes last. The alponas keep
// turning with the scroll to the end of the page.
export function playDate(tl, root) {
  const $ = (s) => root.querySelector(s)
  const $$ = (s) => [...root.querySelectorAll(s)]
  let tied = false

  tl.set({}, {}, 1) // 3 smooth scrolls across 205svh (~0..0.33 sky/walk, ~0.33..0.66 alpona/kalash/thread, ~0.66..1.0 date cards)
    .fromTo($$('.dt-toran-strip, .dt-toran'), { yPercent: -28, autoAlpha: 0 }, { yPercent: 0, autoAlpha: 1, duration: 0.14, ease: 'power2.out', force3D: true }, 0)
    .fromTo($('.dt-drape-l'), { xPercent: -32 }, { xPercent: 0, duration: 0.14, ease: 'power2.out', force3D: true }, 0)
    .fromTo($('.dt-drape-r'), { xPercent: 32 }, { xPercent: 0, duration: 0.14, ease: 'power2.out', force3D: true }, 0)
    .fromTo($('.dt-fairy'), { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.12, ease: 'none' }, 0.04)
    .fromTo($('.dt-title'), { autoAlpha: 0, y: 14 }, { autoAlpha: 1, y: 0, duration: 0.14, ease: 'power2.out', force3D: true }, 0.04)
    .fromTo($('.dt-sub'), { autoAlpha: 0, y: 10 }, { autoAlpha: 1, y: 0, duration: 0.1, ease: 'power1.out', force3D: true }, 0.1)
    // the gold alpona behind each family fades up and rotates cleanly on the GPU
    .fromTo($$('.dt-fam-wall'), { autoAlpha: 0, rotation: -35 }, { autoAlpha: 1, rotation: 0, duration: 0.22, ease: 'none', force3D: true }, 0.04)
    .to($('.dt-side-b .dt-fam-wall'), { rotation: 65, duration: 0.74, ease: 'none', force3D: true }, 0.26)
    .to($('.dt-side-g .dt-fam-wall'), { rotation: -65, duration: 0.74, ease: 'none', force3D: true }, 0.26)

  walkIn(tl, root, 'b', -1, 0.05, 0.34)
  walkIn(tl, root, 'g', 1, 0.09, 0.38)

      tl.fromTo($('.dt-kalash-wrap'), { autoAlpha: 0, scale: 0.35, y: 24 }, { autoAlpha: 1, scale: 1, y: 0, duration: 0.14, ease: 'back.out(1.7)', force3D: true }, 0.36)
        .fromTo($$('.dt-thali'), { autoAlpha: 0, y: 32 }, { autoAlpha: 1, y: 0, duration: 0.14, ease: 'power2.out', stagger: 0.03, force3D: true }, 0.4)
        // sacred red-and-gold thread ties between their hands with a petal burst
        .fromTo($('.dt-thread-draw'), { strokeDashoffset: 1 }, { strokeDashoffset: 0, duration: 0.14, ease: 'none' }, 0.46)
        .fromTo($('.dt-knot'), { autoAlpha: 0, scale: 0.2, rotation: -110 }, {
          autoAlpha: 1, scale: 1, rotation: 0, duration: 0.1, ease: 'back.out(2)', force3D: true,
          onUpdate() {
            const v = this.progress()
              if (v > 0.96 && !tied) {
                tied = true
                const r = $('.dt-knot').getBoundingClientRect()
                shower(r.left + r.width / 2, r.top + r.height / 2, 6, false)
              }
              if (v < 0.2) tied = false
            },
    }, 0.56)
    .fromTo($$('.dt-save-kicker, .dt-hint, .dt-col'), { autoAlpha: 0, y: 18 }, { autoAlpha: 1, y: 0, duration: 0.16, ease: 'power2.out', stagger: 0.035, force3D: true }, 0.64)
}

// pure GPU glide + gentle bounce keyframes (no per-frame onUpdate DOM sets on mobile/iOS)
function walkIn(tl, root, s, dir, a, b) {
  const side = root.querySelector(`.dt-side-${s}`)
  const photo = side.querySelector('.dt-fam-photo')
  const ring = side.querySelector('.dt-fam-ground img')
  const info = side.querySelector('.dt-fam-info')
  const dur = b - a
  tl.fromTo(photo, { x: () => dir * Math.min(window.innerWidth * 0.48, 360), autoAlpha: 0 }, { x: 0, autoAlpha: 1, duration: dur, ease: 'power2.out', force3D: true }, a)
    .to(photo, { keyframes: [{ y: -12, rotation: -dir * 2.2 }, { y: 0, rotation: 0 }, { y: -7, rotation: dir * 1.4 }, { y: 0, rotation: 0 }], duration: dur, ease: 'sine.inOut', force3D: true }, a)
    .fromTo(ring, { scale: 0.4, autoAlpha: 0, rotation: -120 }, { scale: 1, autoAlpha: 1, rotation: 0, duration: 0.16, ease: 'power2.out', force3D: true }, b - 0.08)
    .to(ring, { rotation: 60 * -dir, duration: Math.max(0.1, 0.95 - b), ease: 'none', force3D: true }, b + 0.08)
    .fromTo(info, { autoAlpha: 0, y: 12 }, { autoAlpha: 1, y: 0, duration: 0.12, ease: 'power2.out', force3D: true }, b - 0.04)
}

// while the page stays on screen: only the ghot's halo breathes; everything else follows the scroll
export function idleDate(q) {
  const room = q('dt-decor')
  const halo = room?.parentElement?.querySelector('.dt-kalash-halo')
  return halo ? [gsap.fromTo(halo, { scale: 0.92, opacity: 0.65 }, { scale: 1.08, opacity: 1, duration: 2.8, yoyo: true, repeat: -1, ease: 'sine.inOut' })] : []
}
