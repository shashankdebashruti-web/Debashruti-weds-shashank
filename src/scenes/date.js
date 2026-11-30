import { gsap } from 'gsap'
import { shower } from '../components/petals.js'

// Save the Date (components/Words.jsx DatePage): a wedding-house courtyard that builds by itself, in one smooth
// timed play, once the page fills the screen (components/drive.js driveDate). The toran, drapes, lights and title are
// already there; the bride's family walks in from the left and the groom's from the right with a little bounce, an
// alpona opens out and spins under each family's feet, their names come up, a red-and-gold thread ties their hands
// with a knot and a few petals, and the gold-foil date comes last. Scrolling back above the page resets it.
export function playDate(tl, root) {
  const $ = (s) => root.querySelector(s)
  const $$ = (s) => [...root.querySelectorAll(s)]
  let tied = false

  // Toran, drapes, fairy lights, Save the Date heading, Kalash, thalis and half-circle mandala halos start visible;
  // Step 1 (0..1.15) brings both families smoothly in; Step 2 (1.15..2.35) ties the thread and reveals the scratch cards.
  tl.set({}, {}, 2.35)

  walkIn(tl, root, 'b', -1, 0, 1.02)
  walkIn(tl, root, 'g', 1, 0.12, 1.14)
  tl.addLabel('rest-families', 1.15)

  // sacred red-and-gold thread ties between their hands with a petal burst, then the scratch cards arrive
  tl.fromTo($('.dt-thread'), { clipPath: 'inset(0 50% 0 50%)' }, { clipPath: 'inset(0 0% 0 0%)', duration: 0.45, ease: 'power1.inOut' }, 1.2)
    .fromTo($('.dt-knot'), { autoAlpha: 0, scale: 0.2, rotation: -110 }, {
      autoAlpha: 1, scale: 1, rotation: 0, duration: 0.34, ease: 'back.out(2)', force3D: true,
      onUpdate() {
        const v = this.progress()
        if (v > 0.94 && !tied) {
          tied = true
          const r = $('.dt-knot').getBoundingClientRect()
          shower(r.left + r.width / 2, r.top + r.height / 2, 6, false)
        }
        if (v < 0.2) tied = false
      },
    }, 1.54)
    .fromTo($$('.dt-save-kicker, .dt-hint, .dt-col'), { autoAlpha: 0, y: 18 }, { autoAlpha: 1, y: 0, duration: 0.48, ease: 'power2.out', stagger: 0.08, force3D: true }, 1.72)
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
    .fromTo(ring, { scale: 0.4, autoAlpha: 0, rotation: -120 }, { scale: 1, autoAlpha: 1, rotation: 0, duration: 0.34, ease: 'power2.out', force3D: true }, b - 0.34)
    .to(ring, { rotation: 60 * -dir, duration: 2.35 - b, ease: 'none', force3D: true }, b)
    .fromTo(info, { autoAlpha: 0, y: 12 }, { autoAlpha: 1, y: 0, duration: 0.34, ease: 'power2.out', force3D: true }, b - 0.34)
}

// while the page stays on screen: the gold alponas on the wall turn slowly and the ghot's halo breathes
export function idleDate(q) {
  const room = q('dt-decor')?.parentElement
  if (!room) return []
  const halo = room.querySelector('.dt-kalash-halo')
  const out = [...room.querySelectorAll('.dt-fam-wall')].map((w, i) => gsap.to(w, { rotation: i ? -360 : 360, duration: 90, repeat: -1, ease: 'none', force3D: true }))
  if (halo) out.push(gsap.fromTo(halo, { scale: 0.92, opacity: 0.65 }, { scale: 1.08, opacity: 1, duration: 2.8, yoyo: true, repeat: -1, ease: 'sine.inOut' }))
  return out
}
