---
name: excellent-frontend-design
description: Design, implement, redesign, or review creative websites, landing pages, portfolios, immersive web experiences, employer branding, careers, corporate culture, employee care, wellbeing and benefits websites. Use for visual direction, layout, typography, color, interaction, motion and visual QA in these domains; not for unrelated frontend debugging or administrative systems.
metadata:
  version: "0.2.0"
  type: workflow
---
# Excellent Frontend Design
Excellent design aligns content, audience, purpose, visual expression and engineering. Distinctiveness is not decoration. Never impose a signature aesthetic on every project.

## Route first
- **A — Creative & Expressive:** portfolios, product landing pages, campaigns, digital exhibitions, interactive stories. Read `references/creative/direction.md` and `references/creative/motion.md`.
- **B — Employer Brand & Employee Experience:** careers, culture, employee care, wellbeing, benefits, recognition and onboarding. Read `references/employer-brand/direction.md` and `references/employer-brand/experience.md`.
- Employer-brand landing pages route to B; campaign sections may borrow A techniques while retaining brand and trust constraints. For mixed sites choose a primary mode per journey and share tokens.
- Do not activate for unrelated API fixes, backend work or generic administrative dashboards. Explicit visual requirements override stylistic defaults, not accessibility, factual integrity or security.

## Workflow
1. Inspect existing project, design system, content, assets, framework and constraints. Preserve established conventions unless redesign is requested. Identify audience, primary action, context, device and content truth. Ask only when a missing decision materially blocks work; otherwise state assumptions.
2. Select mode and a coherent visual direction. For substantial work fill the relevant brief in `assets/`; for small edits keep scope narrow. Select references by principle, not imitation. If external browsing is unavailable, do not claim to have inspected references.
3. Establish semantic color roles, type hierarchy, spacing, grid, imagery and component states. Read `references/shared/visual-system.md`; consult `pantone-colors.md` only when useful. Choose one visual motif for creative work where appropriate; do not force decoration.
4. Implement using the existing stack. Read `references/shared/implementation.md`. Use semantic HTML, responsive CSS, accessible controls, and the simplest suitable motion technique. Do not introduce dependencies without justification. Do not invent business data, employee claims or working integrations.
5. Render and inspect actual pages when tools permit. Follow `references/shared/visual-qa.md` and `assets/review-checklist.md`. Test meaningful interactions and states; fix and re-render. Report any unverified items, tool limitations and remaining defects.

## Instruction levels
MUST: respect user scope, truthful content, functional integrity, accessibility, privacy, brand constraints, reduced-motion preferences and safe fallbacks. SHOULD: coherent hierarchy, maintainable tokens, performance, responsive layout, visual QA. MAY: gradients, unusual fonts, textures, asymmetric layouts, animation and experimental effects when justified. Never treat a specific font, palette, card shape or animation as mandatory.

## Reference loading
Read only the selected mode files and relevant shared files. For inspiration use `references/reference-sites.md`; for code use `references/shared/code-patterns.md`. Evaluate with the corresponding rubric in `evals/rubric.json`. Evals are development fixtures, not runtime instructions.
