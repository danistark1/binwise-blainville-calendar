# Product requirements — BinWise

## Goal
Build a professional, mobile-friendly web application that tells Blainville residents which collection bin to put at the curb for the 2027 calendar year, using the supplied calendar and official city schedule.

## Required behavior
- Default to the south sector when no sector preference is saved. Let residents switch between north and south; never infer a sector from an address.
- Show the next collection prominently, including the date, bin type, clear color coding and recognizable bin illustration.
- Show a short list of upcoming collection dates and a year selector.
- Support three bin types: blue/recycling, brown/organics, and grey (city's black household-waste bin; rendered grey to match the requested category).
- Make it easy to add later annual schedules without rewriting the calendar interface. Include a schedule editor and a portable JSON import/export flow, alongside a clearly documented annual data model.
- Keep a selected sector, language and year convenient between visits on the same device.
- Provide English and French interface labels, official-calendar citation, and a link to Blainville's address lookup and official collection page.
- Work responsively, with accessible text labels and reduced-motion support.
- Support GitHub Pages branch publishing from `main` / `docs`, with repository-subpath assets and a reproducible build command.

## Verified 2027 schedule model
Official source: [Blainville residential collection calendar 2027](https://blainville.ca/storage/app/media/Services/Environnement%20et%20voirie/Collectes/calendrier_collectes_2027.pdf) and [city collection information](https://blainville.ca/services/environnement-et-voirie/collectes-et-matieres-residuelles).

- Organic/brown bin: every Thursday throughout 2027, citywide, beginning January 7.
- North: mixed municipal pickup every Wednesday, alternating household waste (first date January 6) and recycling (January 13), weekly. Subsequent dates alternate by week.
- South: mixed municipal pickup every Tuesday, alternating household waste (first date January 5) and recycling (January 12), weekly. Subsequent dates alternate by week.
- Municipal web copy calls the waste bin black; the app uses a neutral grey illustration/color label as requested, and describes its contents as household waste.
- Sector is selected manually. For address-specific confirmation, direct residents to the city's official address lookup.
- The official source says bins should be at curbside before 6 a.m. on collection day; the app also includes the city's general set-out guidance to place bins after 8 p.m. the evening before or before 6 a.m. on collection day.

## Future-year additions
The annual schedule data model captures the organic collection weekday and first date, plus each sector's weekly mixed-collection weekday, first date and first bin. This supports alternating recycling/waste weeks and can represent other weekday/date patterns by year. Per-date overrides are supported in the model. The schedule-management UI saves user additions locally and imports/exports portable JSON; it must clearly indicate that local edits are not automatically published to all residents.

## Out of scope
- Address geocoding, street/sector inference, push notifications, and a city-maintained live API.
- Large-item collection, branches, Christmas trees, or appliance pickups: those services are request-based or separately scheduled and are not among the three everyday bins requested.
- Claiming that a local schedule edit is shared across residents or published automatically.
- Changing the GitHub repository's visibility or assuming that Pages can be enabled on a private repository under every GitHub plan.
