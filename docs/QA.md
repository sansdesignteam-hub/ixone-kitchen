# IXONE landing page: design analysis, storyboard and QA

Source: Figma "Kitchen Products" (file Rukq0pEivq01e49ecGapSU, node 41:16828), desktop 1440 only.
Track B (design ready), entered at B1. Build date 2026-12-18.

## B1. Tokens

| Token | Value | Note |
|---|---|---|
| bg | #050505 | page |
| panel | #080B07 | hero card |
| surface | #0B0F0A | dark round buttons |
| button | #11180F | pill CTA |
| lime | #B1EB2B | used everywhere in the frames; the Figma variable "lime" is #B8FA4E (mismatch, frames win) |
| lime-deep | #7AAC07 | CTA orb |
| cream | #FFF6ED | collections, reviews |
| card | #FFEEE8 | product cards |
| Display font | Orbitron 400/500/600 (Google) | |
| Body font | Geist 400/500 (Google) | |
| "+" in 10+ | Clash Display in Figma | not a Google font, replaced with Orbitron |
| Spacing | 8 / 16 / 32 / 40 / 64 / 96 / 112 | page padding 64, content 1312 |
| Radius | 16 (hero, review images), 32 (cards), pills full | |

## B1. Design issues found and how they were handled

| # | Issue in the Figma frame | Handling in the build |
|---|---|---|
| 1 | Gallery arc: two cards are grey #D9D9D9 placeholder fills, and the air-fryer photo is used 3 times | Wheel uses 9 distinct photos from the file, every visible slot unique |
| 2 | Collections: two floating product cards sit on top of the "$99" and "$79" prices and the "Pour Over" pill | Cards now appear on row hover, parked in the empty space right of the price, never over text |
| 3 | Hero thumbnail stacks two product images on top of each other | Thumbnail shows the next product in the carousel and is clickable |
| 4 | Empty pill frame (502x37) with no fill or content in the hero | Removed |
| 5 | Hero notch is asymmetric (72px left slope, 68px right) | Drawn symmetric |
| 6 | Typos: KITCHENWEAR, Cookwear, Bakewear, Phillosophy, ACCROSS, "Food grade  stainless" (double space) | Fixed: Kitchenware, Cookware, Bakeware, Philosophy, Across, single space |
| 7 | "10+ PRODUCT ACCROSS" is an unfinished sentence | Now "Products across 4 collections" (needs client confirmation) |
| 8 | "...thoughtful living of every home" | Now "to every home" (needs client confirmation) |
| 9 | Reviewer's personal email (tsanapoem@gmail.com) shown publicly | Replaced with her role, "Writer" |
| 10 | Only one testimonial exists, but the reviews row has prev/next arrows | Arrows cycle the product cards; no reviews were invented. More real testimonials needed |
| 11 | Mixed price tracking (-0.32 vs -0.64), "$ 89" spacing | Normalised to one style, "$89" |
| 12 | Section layers named HIJAB, HONEY, 23 (leftovers from another project) | Note for the Figma file only |
| 13 | No mobile or tablet frames, no hover/focus states | Designed in code (see below), needs approval |

## B4. Storyboard (T5)

Global: motion tokens fast 0.3s, base 0.6s, slow 1.1s; easings expo.out (entrances), power3.inOut (swaps).
Lenis smooth scroll. Compact sticky bar appears on scroll-up after the hero. Full-screen menu from the hamburger (Escape closes, focus trapped and restored).

| Section | Entrance | While in view | Interaction | Mobile | Reduced motion |
|---|---|---|---|---|---|
| Hero | Panel opens from an inset clip, title lines rise from masks, kettle drops and settles into its -18.6° tilt, counter counts to 10 | Product floats; sinks slower than the page; title drifts up | Prev/Next and the thumbnail swap through 5 products (cut-outs from the file); tags step with the product; mouse parallax on desktop; auto-advance every 6s until the visitor clicks | Stacked: title, product, features, counter; no parallax | Static, instant swaps |
| Philosophy | Arrow lines draw, icon pair spins in | Words light up as the statement scrolls past | Social buttons lift and fill lime | Same, wraps | All words lit |
| Gallery | Cards fan out from the top slot along the arc | Wheel turns with scroll, dashed arc counter-rotates | Prev/Next spin one slot; drag or swipe to spin, snaps to slots; card zoom on hover; chips fill lime | Smaller radius and cards, one chip row | Static wheel, buttons still work |
| Collections | Header and rows rise in sequence | | Row hover: name slides, pills invert, arrow turns lime and points up-right, product cards swing in beside the price | No preview cards | Instant |
| Feature | IXONE letters rise, image opens from an inset clip, lines rise | Image parallax inside its frame, small image drifts up, active tag follows scroll, price counts to 89 | Thumbnail zoom | Stacked | Static |
| Reviews | Columns rise | Photo eases out of a zoom | Arrows cycle product cards | Quote first, products below | Instant |
| Footer | Info fades up | Giant "ixone" letters rise into place with scroll | Link underline draws | Stacked | Static |

## B6. Audit (T8)

Scope: one page, widths 375, 768, 1280, 1440, 1920 in headless Chrome. Passes run: 1 visual, 2 motion (frame captures during hero swap, scroll-driven states), 3 interaction (clicks, rapid clicks, Escape, menu links, hover, keyboard tab order), 4 consistency. Not run: real iOS/Android devices, Lighthouse, CPU throttling.

| # | Severity | Where | Rule | Finding | Status |
|---|---|---|---|---|---|
| 1 | Critical | Hero | M4 | Product invisible: absolute children inside a transformed wrapper with no height | Fixed |
| 2 | Major | Gallery | M2 | Card fan-out tweened a CSS variable that GSAP could not read, cards stacked | Fixed (wheel driven from JS state) |
| 3 | Major | Philosophy, Feature | M5 | Icon pairs stuck at scale 0 | Fixed |
| 4 | Major | Whole page | A2 | Keyboard focus skipped content not yet revealed (visibility hidden) | Fixed (reveals use opacity only) |
| 5 | Major | Hero 375 | R2, V3 | "KITCHENWARE" clipped, product above the title | Fixed |
| 6 | Major | Tablet footer | R2 | Brand column squeezed, labels collided | Fixed |
| 7 | Minor | 375 | R2 | 4px horizontal overflow from parallax images | Fixed |
| 8 | Minor | Sticky bar | V1 | Covered headings while reading down | Now shows on scroll-up only |
| 9 | Minor | Philosophy 1440 | P3 | First line wraps one word earlier than Figma (font metrics) | Open, accepted |

## T6. QA note

Verified: all sections at 375 / 768 / 1280 / 1440 / 1920, hero compared to Figma by overlay at 1440x1120, every button and link clicked, menu keyboard and Escape, reduced motion, JavaScript off (all content visible), no console errors.
Not verified / open: real devices, Lighthouse scores, Safari. Placeholder destinations: social links point to the platforms' home pages; "All products", "Learn more", collection rows and category chips go to the contact section because no shop or collection pages exist yet. Phone number format "(10-31) 777-2026" looks like a placeholder.

## QA round 2026-12-30 (answers the QA Report of 28 Dec 2026)

**P1 LCP / Load.** Cause: the hero product was set to opacity 0 until the preloader ended, the preloader waited for five full-size
product images, and icons, video posters and below-the-fold motion competed with it. Now the product is visible from the first paint
(server HTML, preloaded, responsive sizes), the preloader waits for that image and the fonts only (cap 1.2 s), other products load after
the intro, and lower sections set up their motion one by one afterwards.

WebKitGTK 2.52 on Linux, local production build, 60 ms latency and 12 Mbps, cold cache, median of 3. Not Safari on a device.

| Profile | LCP before | LCP after | Load before | Load after |
|---|---|---|---|---|
| Desktop 1440x900 | 4.53 s | 1.86 s | 2.45 s | 1.31 s |
| iPad 820x1180 | 3.73 s | 1.70 s | 1.25 s | 1.13 s |
| iPad 1024x768 | 4.90 s | 1.61 s | 2.20 s | 1.11 s |
| iPhone 390x844 (window min. 447 wide) | 4.51 s | 1.67 s | 2.01 s | 1.23 s |

Lighthouse, local, median of 3: mobile Performance 90 (LCP 1.4 s, TBT 370 ms), desktop 99; Accessibility, Best Practices, SEO 100.
Open: mobile is below the A6 target of 100. What remains is GSAP/ScrollTrigger set-up time (TBT).

**P2 Footer.** Instagram, LinkedIn and Contra use the URLs of the SB standard; "Sans Brothers" links to sansbrothers.com. On desktop the
wordmark's box covered the social icons, so they could not be clicked: fixed. Philosophy icons pointed to bare instagram.com / x.com /
tiktok.com: now Sans Brothers' Dribbble, Instagram and LinkedIn.

**P2 Visual, CTA, disclaimer.** Classification: SB concept project (G1), so the concept and AI-image disclaimer is required; it is present
and visible at every width. CTAs and collection rows open an email naming project and button. Landscape tablet hero now shows title and
CTA above the fold. Wordmark no longer clipped on tablets and spans wide screens. Low-contrast labels raised.
Checked in Chromium at 375, 768, 1024, 1180, 1440, 1920: no overflow, console errors or dead links; keyboard and menu Escape work.
Not verified: real iPhone/iPad/Android devices, and whether the external profiles open (network blocked here).

**Hero drag (2026-12-30).** Dragging the product only worked on windows wider than 1180 px and only near the middle of the product. It now
works at every width, by mouse and touch, over the whole product. Checked at 390, 800, 1024, 1180, 1440 (Chromium) and in WebKitGTK.
