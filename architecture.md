# BinWise — Architecture & design

## Product architecture
- Single-page React 19 + TypeScript + Vite application in the initialized WebDev static template; no server or database is needed for public schedule viewing.
- Business logic lives in `client/src/data/schedules.ts`: annual schedule types, base 2027 data, recurrence generation, override support, JSON validation and persistence helpers. UI stays separate in `client/src/pages/Home.tsx`.
- Built-in 2027 schedule is an annual data record. New schedules can be entered with an in-app form and imported/exported as portable JSON. Local edits use browser storage and are intentionally not described as centrally published.
- Collection entries are generated from ISO calendar dates and weekday recurrence in UTC, avoiding local timezone/DST drift. North and south events are calculated from the same data types and shared generator.
- The selected sector, language and year are stored locally. When no sector preference exists, the app defaults to south; saved sector choices are honored. The app displays the first upcoming event in the selected year and the next several collection events.
- Vitest tests exercise real schedule generation, sector weekday separation, alternating categories, across-year bounds, overrides and malformed JSON rejection.
- Static app routes are declared at `/`; no extra pages or API routes are introduced.
- Standard Vite/Manus Preview builds retain `/` as their base. `pnpm build:pages` enables a separate GitHub Pages mode using `/binwise-blainville-calendar/`, omits the Manus-only public runtime script, and copies the finished static output into `docs/` with `.nojekyll`.
- GitHub Pages uses branch publishing from `main` / `docs`; after each code update, regenerate and commit `docs/`. The repository's Pages setting must be enabled by an owner with the required GitHub plan/permissions.

## Design direction — Civic field guide
A clear, contemporary municipal utility that takes its color language from the supplied Blainville calendar: saturated civic blue, soft sky-blue highlights, warm paper background, and small amber/brown accents. The interface modernizes the source's strong blue/yellow blocks rather than reproducing the dense print calendar.

- **Design movement:** contemporary civic service design, with editorial date typography and tactile wayfinding.
- **Core principles:** answer first; dates stay readable; sector choices are explicit; colors are repeated consistently across the bin art, legend, and schedule.
- **Color philosophy:** deep municipal blue carries trust and orientation, pale blue makes schedule surfaces calm, earthy brown marks organics, and slate grey remains legible for household waste. Warm off-white keeps the screen human and print-like.
- **Layout paradigm:** a spacious, left-anchored service dashboard: compact identity and controls, a large next-pickup feature panel, then a vertically ordered upcoming list and compact schedule explanation. Avoid a generic centered card grid.
- **Signature elements:** custom CSS bin illustrations with a recycling mark on the blue bin; date tiles that feel like a printed calendar; thin civic-blue rules and pill labels.
- **Interaction philosophy:** one-click sector selection, obvious year/language controls, non-blocking schedule-management dialog, keyboard-accessible inputs, and clear explanations for local schedule changes.
- **Animation:** restrained, quick fade/translate for the next-event change only; respect `prefers-reduced-motion`; no looping or decorative movement.
- **Typography system:** system UI sans serif for controls and body; large tabular, high-weight date numerals for next-pickup clarity; sentence case, short labels.
- **Brand essence:** “The right bin, on the right day, without opening a paper calendar.” Personality: dependable, clear, neighborly.
- **Brand voice:** concise and reassuring. Example: “Next up: the grey bin.” “Choose your sector to see your collection days.”
- **Wordmark & logo:** a small three-bin / leaf-like mark built with simple CSS/icon primitives next to a lowercase `binwise` wordmark; no invented city seal.
- **Signature brand color:** civic blue `#0879a9`, paired with the city's pale sky blue and understated amber.

## Source assets and references
- The user's calendar screenshot informs the blue-and-warm municipal palette and the three bin categories.
- The city PDF remains linked as the authoritative source; don't embed its low-resolution calendar as app artwork.
- Use lightweight Lucide icons plus CSS bin illustrations; avoid unneeded stock or decorative images.
