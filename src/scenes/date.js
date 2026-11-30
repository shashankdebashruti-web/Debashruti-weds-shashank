import { gsap } from 'gsap'

// Two Families & Save the Date (components/Words.jsx DatePage):
// marigold toran descends from above, crimson drapes frame the sides, Bride & Groom families glide in
// around the glowing Mangal Ghot, the thalis anchor the corners, and the gold-foil scratch reveal opens.
export function playDate(tl, root) {
  const $ = (s) => root.querySelector(s)
  const $$ = (s) => [...root.querySelectorAll(s)]
  tl.fromTo($('.dt-aura'), { autoAlpha: 0, scale: 0.72 }, { autoAlpha: 0.16, scale: 1, duration: 0.9, ease: 'power2.out' }, 0)
    .fromTo($$('.dt-toran-strip, .dt-toran'), { autoAlpha: 0, yPercent: -25 }, { autoAlpha: 1, yPercent: 0, duration: 0.75, ease: 'power3.out' }, 0)
    .fromTo($('.dt-fairy'), { autoAlpha: 0 }, { autoAlpha: 0.95, duration: 0.85, ease: 'power1.out' }, 0.1)
    .fromTo($('.dt-drape-l'), { autoAlpha: 0, xPercent: -35 }, { autoAlpha: 1, xPercent: 0, duration: 0.75, ease: 'power2.out' }, 0.05)
    .fromTo($('.dt-drape-r'), { autoAlpha: 0, xPercent: 35 }, { autoAlpha: 1, xPercent: 0, duration: 0.75, ease: 'power2.out' }, 0.05)
    .fromTo($$('.dt-head > *'), { autoAlpha: 0, y: 12 }, { autoAlpha: 1, y: 0, duration: 0.55, ease: 'power2.out', stagger: 0.08 }, 0.15)
    .fromTo($('.dt-side-b'), { autoAlpha: 0, x: -24 }, { autoAlpha: 1, x: 0, duration: 0.7, ease: 'power2.out' }, 0.25)
    .fromTo($('.dt-side-g'), { autoAlpha: 0, x: 24 }, { autoAlpha: 1, x: 0, duration: 0.7, ease: 'power2.out' }, 0.25)
    .fromTo($('.dt-kalash-wrap'), { autoAlpha: 0, scale: 0.75, y: 12 }, { autoAlpha: 1, scale: 1, y: 0, duration: 0.7, ease: 'back.out(1.6)' }, 0.32)
    .fromTo($$('.dt-thali'), { autoAlpha: 0, y: 22 }, { autoAlpha: 1, y: 0, duration: 0.65, ease: 'power2.out', stagger: 0.08 }, 0.38)
    .fromTo($$('.dt-save-kicker, .dt-hint, .dt-col'), { autoAlpha: 0, y: 14 }, { autoAlpha: 1, y: 0, duration: 0.5, ease: 'back.out(1.5)', stagger: 0.07 }, 0.48)
}

// while the page stays on screen: only compositor-safe GPU transforms run
export function idleDate(q) {
  const room = q('dt-decor')
  if (!room) return []
  const aura = room.querySelector('.dt-aura')
  const halo = room.querySelector('.dt-kalash-halo')
  const out = []
  if (aura) out.push(gsap.to(aura, { rotation: 360, duration: 48, ease: 'none', repeat: -1 }))
  if (halo) out.push(gsap.fromTo(halo, { scale: 0.92, opacity: 0.65 }, { scale: 1.08, opacity: 1, duration: 2.8, yoyo: true, repeat: -1, ease: 'sine.inOut' }))
  return out
}
