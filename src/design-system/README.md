# TOOR BE Design System

This directory contains shared visual tokens for the marketplace UI.

## Rules

- Keep the brand palette consistent: royal gold, black, white, and light gray.
- Prefer shared primitives from `src/components/ui` over one-off buttons, badges, surfaces, and loading placeholders.
- Keep components accessible: semantic elements, keyboard focus states, meaningful live regions, and reduced-motion support.
- Keep business logic and Supabase access outside presentational UI primitives.
- Do not add a dependency for a visual effect that can be implemented with the existing React and CSS stack.
- Use the existing Tajawal / DM Sans font stack and preserve Arabic RTL behavior.
- Do not change database schema or production deployment as part of visual-system work.

## Current primitives

- `Button.tsx`: primary, secondary, ghost, danger variants; small, medium, large sizes; loading state.
- `Surface.tsx`: shared surface container and semantic status badges.
- `Feedback.tsx`: skeleton loading placeholders and accessible toast presentation.
- `tokens.css`: colors, gradients, spacing, radii, shadows, motion timings, and reduced-motion baseline.

## Integration approach

Adopt primitives screen by screen. Do not replace existing storefront markup wholesale. Preserve existing interactions and data flows, then migrate repeated visual patterns in small, testable changes.
