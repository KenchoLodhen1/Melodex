# circle-menu

- Source: `https://obsidianui.dev/r/circle-menu.json`
- Install command: `npx shadcn@latest add "https://obsidianui.dev/r/circle-menu.json"`
- Added on: `2026-04-20`

## Generated Files

- `src/components/ui/circle-menu.tsx`

## Related Setup

- `components.json`
- `src/components/ui/button.tsx`
- `src/lib/utils.ts`

## Installed Dependencies

- `@base-ui/react`
- `class-variance-authority`
- `clsx`
- `framer-motion`
- `lucide-react`
- `shadcn`
- `tailwind-merge`
- `tw-animate-css`

## Local Adjustments

- Added a `disabled` state to the menu items so inactive modes can render without acting clickable.
- Reworked the open state into a large segmented weapon-wheel layout instead of the original orbiting-button layout.
- Rethemed the wheel slices and center hub to the Melodex purple palette with darker idle states and translucent fills.
- Exposed item hover callbacks so parent sections can react to the hovered mode and update surrounding copy.

## Current Usage

- `src/app/ui/homepage/gameMode/gameMode.tsx`

## Notes

- `Normal` is the only active game-mode action right now and routes to `/play`.
- Future downloaded components should get their own file in this folder following the same naming format.
