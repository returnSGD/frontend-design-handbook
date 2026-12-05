# Code patterns
Adapt to the existing stack; examples are illustrative, not mandatory templates.
```html
<header><nav aria-label="Main"><a href="/">Home</a></nav></header>
<main id="main"><h1>Page title</h1><section aria-labelledby="details"><h2 id="details">Details</h2></section></main>
<footer>Contact</footer>
```
```css
:root {
  --color-bg: #f0eee9;
  --color-text: #1a1918;
  --color-action: #68483b;
  --color-on-action: #fff;
  --space-4: 1rem;
}
:focus-visible { outline: 2px solid currentColor; outline-offset: 4px; }
.reveal { opacity: 1; transform: none; }
@media (prefers-reduced-motion: no-preference) {
  .reveal { animation: reveal 350ms ease-out both; }
  @keyframes reveal { from { opacity: 0; transform: translateY(8px); } }
}
@supports (animation-timeline: scroll()) {
  @media (prefers-reduced-motion: no-preference) {
    .decorative-avatar {
      animation: shrink 1ms linear both;
      animation-timeline: scroll();
      animation-range: 0px 80px;
    }
    @keyframes shrink { to { transform: scale(.8); } }
  }
}
```
Only apply reveals to noncritical content when justified. Keep interactive controls visible and usable during animation. Verify contrast in the actual rendered context.
