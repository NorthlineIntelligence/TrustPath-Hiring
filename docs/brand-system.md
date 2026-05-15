# Northline Intelligence Brand System

## Colors

- Light Blue: `#fcfcfe` for page backgrounds, whitespace, and clean sections.
- Dark Blue: `#173464` for primary headers, hero sections, buttons, and authoritative surfaces.
- Cyan: `#34b0b4` for accent CTAs, highlights, focus states, radar charts, and innovation cues.
- Light Azure: `#cdd8df` for card borders, secondary backgrounds, and subtle UI structure.
- Grey Blue: `#66819e` for supporting text, muted labels, dividers, and secondary metadata.

The interface targets a 60/25/10/5 balance across light space, dark blue, grey-blue/azure, and cyan accents.

## Typography

- `NORTHLINE`: Montserrat ExtraBold, uppercase, letter spacing `0.05em`.
- `INTELLIGENCE`: Open Sans SemiBold, uppercase, approximately 40% of the NORTHLINE size, letter spacing `0.3em`.
- Headlines: Montserrat Bold/ExtraBold.
- Body and supporting copy: Open Sans Regular/SemiBold.

## Implementation Notes

The color system is mapped into Tailwind v4 theme tokens in `src/app/globals.css`, so existing interface components inherit Northline colors through shared utilities. The app shell and hero use the Northline wordmark treatment while preserving TrustPath as the hiring platform product name.
