# Visual QA
1. Run existing build/test commands where available; record commands and outcomes. Launch actual implementation if possible.
2. Inspect representative pages at 390, 768 and 1440 CSS px (adjust to supported devices); also check narrow 320px and zoom when relevant. Capture screenshots of primary and exceptional states, not private data.
3. Visually inspect hierarchy, composition, typography, spacing, crops, overflow, contrast, consistency and mode-specific goals. A screenshot alone cannot establish functionality or accessibility.
4. Exercise primary journeys, keyboard focus, dialogs, forms, links, error states, reduced motion and touch. Inspect console and network failures. Use automated accessibility checks if available plus manual checks.
5. Fix identified defects, re-render and retest. Compare against mode rubric. Report evidence, unresolved defects, assumptions and unavailable checks. Distinguish source review, local measurements and real-user metrics.
Hard failures: broken primary journey, serious accessibility barrier, misleading claims, sensitive data exposure, critical mobile overflow or content inaccessible without decorative effects. Do not declare acceptance until resolved or explicitly scoped out by user where appropriate.
