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

  // Toran, drapes, fairy lights, Save the Date heading, Kalash, thalis and half-circle mandala halos start visible;
  // Scroll 1 (0..0.50) brings both families together and Scroll 2 (0.50..1.0) ties the thread and reveals the scratch cards.
  tl.set({}, {}, 1)
    .to($('.dt-side-b .dt-fam-wall'), { rotation: 65, duration: 1, ease: 'none', force3D: true }, 0)
    .to($('.dt-side-g .dt-fam-wall'), { rotation: -65, duration: 1, ease: 'none', force3D: true }, 0)

  walkIn(tl, root, 'b', -1, 0.02, 0.44)
  walkIn(tl, root, 'g', 1, 0.06, 0.48)

  // sacred red-and-gold thread ties between their hands with a petal burst, then the scratch cards arrive
  tl.fromTo($('.dt-thread-draw'), { strokeDashoffset: 1 }, { strokeDashoffset: 0, duration: 0.16, ease: 'none' }, 0.52)
    .fromTo($('.dt-knot'), { autoAlpha: 0, scale: 0.2, rotation: -110 }, {
      autoAlpha: 1, scale: 1, rotation: 0, duration: 0.12, ease: 'back.out(2)', force3D: true,
      onUpdate() {
        const v = this.progress()
        if (v > 0.96 && !tied) {
          tied = true
          const r = $('.dt-knot').getBoundingClientRect()
          shower(r.left + r.width / 2, r.top + r.height / 2, 6, false)
        }
        if (v < 0.2) tied = false
      },
    }, 0.66)
    .fromTo($$('.dt-save-kicker, .dt-hint, .dt-col'), { autoAlpha: 0, y: 18 }, { autoAlpha: 1, y: 0, duration: 0.16, ease: 'power2.out', stagger: 0.03, force3D: true }, 0.68)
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
    .fromTo(ring, { scale: 0.4, autoAlpha: 0, rotation: -120 }, { scale: 1, autoAlpha: 1, rotation: 0, duration: 0.14, ease: 'power2.out', force3D: true }, b - 0.14)
    .to(ring, { rotation: 60 * -dir, duration: Math.max(0.1, 0.96 - b), ease: 'none', force3D: true }, b)
    .fromTo(info, { autoAlpha: 0, y: 12 }, { autoAlpha: 1, y: 0, duration: 0.14, ease: 'power2.out', force3D: true }, b - 0.14)
}

// while the page stays on screen: only the ghot's halo breathes; everything else follows the scroll
export function idleDate(q) {
  const room = q('dt-decor')
  const halo = room?.parentElement?.querySelector('.dt-kalash-halo')
  return halo ? [gsap.fromTo(halo, { scale: 0.92, opacity: 0.65 }, { scale: 1.08, opacity: 1, duration: 2.8, yoyo: true, repeat: -1, ease: 'sine.inOut' })] : []
}
