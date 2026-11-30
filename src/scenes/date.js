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

  tl.set({}, {}, 1) // the timeline spans the 150svh scroll cleanly (~2-3 swipes)
    .fromTo($$('.dt-toran-strip, .dt-toran'), { yPercent: -30, autoAlpha: 0 }, { yPercent: 0, autoAlpha: 1, duration: 0.08, ease: 'power2.out' }, 0)
    .fromTo($('.dt-drape-l'), { xPercent: -40 }, { xPercent: 0, duration: 0.08, ease: 'power2.out' }, 0)
    .fromTo($('.dt-drape-r'), { xPercent: 40 }, { xPercent: 0, duration: 0.08, ease: 'power2.out' }, 0)
    .fromTo($('.dt-fairy'), { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.08, ease: 'none' }, 0.04)
    .fromTo($('.dt-title'), { autoAlpha: 0, y: 18, clipPath: 'inset(0 100% 0 0)' }, { autoAlpha: 1, y: 0, clipPath: 'inset(0 0% 0 0)', duration: 0.1, ease: 'power1.inOut' }, 0.02)
    .fromTo($('.dt-sub'), { autoAlpha: 0, y: 10 }, { autoAlpha: 1, y: 0, duration: 0.06, ease: 'power1.out' }, 0.09)
    // the gold alpona on the wall behind each family fades up and turns with the scroll
    .fromTo($$('.dt-fam-wall'), { autoAlpha: 0, rotation: -40 }, { autoAlpha: 1, rotation: 0, duration: 0.16, ease: 'none' }, 0.03)
    .to($('.dt-side-b .dt-fam-wall'), { rotation: 70, duration: 0.81, ease: 'none' }, 0.19)
    .to($('.dt-side-g .dt-fam-wall'), { rotation: -70, duration: 0.81, ease: 'none' }, 0.19)

  walkIn(tl, root, 'b', -1, 0.03, 0.24)
  walkIn(tl, root, 'g', 1, 0.07, 0.28)

  tl.fromTo($('.dt-kalash-wrap'), { autoAlpha: 0, scale: 0, y: 26 }, { autoAlpha: 1, scale: 1, y: 0, duration: 0.09, ease: 'back.out(2)' }, 0.26)
    .fromTo($$('.dt-thali'), { autoAlpha: 0, y: 36 }, { autoAlpha: 1, y: 0, duration: 0.09, ease: 'power2.out', stagger: 0.02 }, 0.30)
    // a red-and-gold thread runs from one family's hand to the other's and is knotted in the middle; flowers fly
    .fromTo($('.dt-thread-draw'), { strokeDashoffset: 1 }, { strokeDashoffset: 0, duration: 0.12, ease: 'none' }, 0.36)
    .fromTo($('.dt-knot'), { autoAlpha: 0, scale: 0, rotation: -140 }, {
      autoAlpha: 1, scale: 1, rotation: 0, duration: 0.08, ease: 'back.out(2.2)',
      onUpdate() {
        const v = this.progress()
        if (v > 0.98 && !tied) {
          tied = true
          const r = $('.dt-knot').getBoundingClientRect()
          shower(r.left + r.width / 2, r.top + r.height / 2, 26)
        }
        if (v < 0.4) tied = false
      },
    }, 0.46)
    .fromTo($$('.dt-save-kicker, .dt-hint, .dt-col'), { autoAlpha: 0, y: 18 }, { autoAlpha: 1, y: 0, duration: 0.09, ease: 'power2.out', stagger: 0.02 }, 0.54)
}

// one family walks in from its side with a few hops, stops on an alpona that opens out under its feet, and its
// names come up; the alpona then keeps turning with the scroll
function walkIn(tl, root, s, dir, a, b) {
  const side = root.querySelector(`.dt-side-${s}`)
  const photo = side.querySelector('.dt-fam-photo')
  const ring = side.querySelector('.dt-fam-ground img')
  const info = side.querySelector('.dt-fam-info')
  const hop = { v: 0 }
  const steps = 4
  tl.fromTo(photo, { x: () => dir * window.innerWidth * 0.64 }, { x: 0, duration: b - a, ease: 'power1.out' }, a)
    .fromTo(photo, { autoAlpha: 0 }, { autoAlpha: 1, duration: (b - a) * 0.12, ease: 'none' }, a)
    .fromTo(hop, { v: 0 }, {
      v: 1, duration: b - a, ease: 'none',
      onUpdate: () => {
        const v = hop.v
        const k = Math.sin(v * Math.PI * steps) * (1 - v)
        gsap.set(photo, { y: -Math.abs(k) * 18, rotation: k * 4, transformOrigin: '50% 100%' })
      },
    }, a)
    .fromTo(ring, { scale: 0.35, autoAlpha: 0, rotation: -150 }, { scale: 1, autoAlpha: 1, rotation: 0, duration: 0.14, ease: 'none' }, b - 0.06)
    .to(ring, { rotation: 70 * -dir, duration: 1 - (b + 0.08), ease: 'none' }, b + 0.08)
    .fromTo(info, { autoAlpha: 0, y: 12 }, { autoAlpha: 1, y: 0, duration: 0.08, ease: 'power1.out' }, b - 0.02)
}

// while the page stays on screen: only the ghot's halo breathes; everything else follows the scroll
export function idleDate(q) {
  const room = q('dt-decor')
  const halo = room?.parentElement?.querySelector('.dt-kalash-halo')
  return halo ? [gsap.fromTo(halo, { scale: 0.92, opacity: 0.65 }, { scale: 1.08, opacity: 1, duration: 2.8, yoyo: true, repeat: -1, ease: 'sine.inOut' })] : []
}
