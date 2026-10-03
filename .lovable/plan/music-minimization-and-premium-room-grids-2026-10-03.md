# Music minimization and premium room grids

## Changes
- Replace the music panel’s close action with a two-choice menu: **Minimize** keeps playback running, while **Close** stops playback and closes the player.
- Show a compact spinning CD above the bottom controls while music is minimized; tapping it restores the full music panel.
- Remove the standalone **Minimize** tile from the More grid.
- Refine the More and Room Settings grids with clearer hierarchy, richer icon treatments, polished spacing, and responsive tile sizing while preserving all existing actions.

## Technical details
- Keep audio state inside the always-mounted room music player so minimizing does not interrupt playback.
- Add explicit minimized/closed callbacks between the room page and music player.
- Use semantic project colors and CSS animations, including reduced-motion behavior.
- Verify open, minimize, restore, close, and grid actions in the live room on mobile and desktop widths.
