# Third-party notices

## boarding-pass

Project: https://github.com/jal-co/boarding-pass

Author: Justin Levine (`jal-co`)

Inspected and adapted revision: `b3a6895b70714667fe2fb61f61bb4fddeff93b2e`

Source files inspected:

- `src/boarding-pass/tear.ts`
- `src/boarding-pass/BoardingPass.tsx`
- `src/boarding-pass/boarding-pass.css`
- `LICENSE`

Local adaptation: `src/ticket.js` ports the seeded tear-edge profile, complementary paper clip polygons, perforation bridge generation and progressive bridge breaking from `tear.ts`. It also adapts the scale-normalized gesture, monotonic peak tear progress, hand tracking after separation, independent released-stub settling, incremental keyboard tear, and reattachment behavior from `BoardingPass.tsx`.

The local ticket uses a different size (438 × 210), 24 paper bridges, its own flower artwork and Chinese content, a native JavaScript damped spring instead of React/Motion, CSS perspective bending, and a separate envelope-opening sequence. Airline marks, fonts, barcode generation, and the upstream airline-specific ticket design are not included.

The implementation is an adaptation, not an unmodified embedding of the React component. The upstream source was read through the GitHub connector and pinned to the revision above. This notice must be retained when distributing the local source or built application.

### MIT License

Copyright (c) 2026 Justin Levine

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.
