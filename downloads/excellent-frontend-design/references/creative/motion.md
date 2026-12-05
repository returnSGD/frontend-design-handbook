# Expressive motion
Choose motion by narrative or interaction purpose: reveal, continuity, spatial orientation, feedback or atmosphere. Use scroll-driven animation, masks, SVG, parallax, view transitions or WebGL only when the concept benefits. Prefer native CSS for simple transitions; use JS for state, gestures and complex timelines; justify GSAP, Motion or Three.js by actual needs.
- Preserve native scrolling and keyboard access; avoid mandatory scroll hijacking, custom cursor dependency and hover-only content.
- Keep primary content visible before enhancement; unsupported APIs must not hide it.
- Reduced motion removes nonessential movement and offers equivalent narrative access. Provide pause/stop controls for applicable ongoing motion; avoid flashing.
- Prefer transform/opacity for frequent animation, profile other properties. Avoid layout thrashing, excessive layers and unbounded render loops. Pause offscreen expensive effects.
- Test interruption, rapid interaction, touch and low-power devices. Use static image fallback for unavailable WebGL.
- Suggested timing: feedback 80–150ms, menus 150–250ms, dialogs 200–350ms, scene transitions as justified. These are defaults, not mandates.
