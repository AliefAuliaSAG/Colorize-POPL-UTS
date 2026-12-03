# Colorize — Color Studio

A Next.js color harmony and illustration palette tool.

## Run locally

Use Node.js 22+. Open this folder in VS Code and run `npm ci`, then `npm run dev`. Open http://localhost:3000. For production use `npm run build` and `npm start`.

## Features
- Drag the wheel to select hue and saturation. Numbered handles show the selected color harmony; use sliders or HEX input for precise adjustment.
- Nine HSL hue-based harmony models, with live palette previews.
- Seven-step HSL lightness ramps for every selected harmony color. Classic fixes hue; Hue shifted offsets hue in opposite directions for shadows and highlights; Muted reduces saturation away from the base. Signed hue shift controls direction. These are artistic HSL ramps, not physically simulated lighting or perceptually uniform OKLCH ramps.
- Copy individual colors, whole palettes, or all ramps. Clipboard access needs localhost or HTTPS and browser permission.
- Light/dark mockup preview.

## Tests
`npm test` uses Node 22 TypeScript stripping to check color conversions, harmony offsets and ramp bounds.
