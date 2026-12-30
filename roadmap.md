# Roadmap

- [x] Balance God of Lies illustrations/copy on widescreen only; browser isolation checks confirmed unchanged touch-tablet, phone and portrait styling.
- [x] Try KAIJU magazine typography and integrated Book One heading across Writing layouts; wording and scrolling code preserved, complete copy/overflow checked on desktop, tablet and phone. 30 regression tests pass; build OK.

- [x] Replace To No One with the supplied watercolour animation and local WebP atlas; approved 1.3× playback speed, paper colour, title/copy timings and navigation preserved. Desktop/tablet/phone playback, onward navigation and finished-state return verified; 18 tests pass and build OK.

- [x] Replace Comet Cup with the uploaded Ultra Ball HTML build; local fonts, existing save keys and validated in-game Quit retained. Desktop/tablet-sized and phone team creation, packs, live friendly match, saved-team relaunch and Quit verified; eight cabinet tests pass. Optional worldwide place lookup still requires internet.

- [x] Replace the Writing page's Land and Market covers with separate 640×960 cover and 128×192 menu WebP files, and swap the Market background at its native 1672×941 size without changing navigation or scrolling. Desktop/phone artwork and menu selections verified; four scrolling tests pass and build OK.

- [x] Soften To No One's description fade, refine typography and social-link hierarchy, and reveal a centred bottom Scroll for more control after the copy fades in. Desktop/tablet cursor clicks and phone touch taps reach God of Lies; stationary title and clear spacing verified, 16 Comics tests pass and build OK.

- [x] Keep To No One lettering stationary, vertically centre the full title/copy group, and fade in the description plus Webtoons and Instagram placeholder links after writing. Tablet-width and phone playback/layout verified; 16 Comics checks pass and build OK.

- [x] Remove header diagonals completely and restore the first PHOBOS title styling; preserve player, tagline and social links. Desktop, tablet and phone display verified; build OK.

- [x] Match KazukiLabs header diagonals to the lettering and restore complete PHOBOS artwork while preserving the Another Day On line pixel-for-pixel. Desktop, tablet and phone title display verified; build OK.

- [x] Refine PHOBOS with extracted uploaded title lettering, rounded phone-style player, evenly spaced doctor tagline, updated TikTok/Instagram handles and no placeholder copy; add very faint KazukiLabs header diagonals and remove Steam punctuation. Desktop/tablet/phone playback, pause, seek, links and layout verified; desktop fullscreen checked and seven arcade tests passed. Doctor name remains unspecified, so the line says “Join the doctor”.

- [x] Add the centred Another Day on PHOBOS section below Steam with local pixel/condensed lettering, a 900×1600 fast-start MP4 (9.2 MiB) and WebP poster, native controls and a clearly marked placeholder TikTok link. Desktop/tablet/phone playback, pause and seek verified; desktop fullscreen entry/exit passed, seven arcade regression tests passed and build OK.

- [x] Fix fullscreen exit restoring the active zoomed cabinet using untransformed measurements and scroll restoration. Fullscreen/resize/exit preserves exact cabinet bounds and scroll in Chromium; desktop/tablet/phone launch and in-game Quit pass, seven tests pass and build OK. Game file unchanged.

- [x] Replace the arcade game with embed-4 using local fonts; New game → pause → Save and quit game verified at desktop, tablet and phone sizes. Six launch/quit tests pass; build OK.
- [x] Remove the KazukiLabs diagonal menu marks on desktop and phones; both menus verified without the strokes.

- [x] Replace the cabinet game with embed-3 using local fonts; remove outside exit/new-tab controls. Actual New game → pause → Save and quit game verified at desktop, tablet and phone sizes; tablet/desktop zoom back out, phone overlay closes, scrolling returns. Six launch/quit tests pass; build OK.

- [x] Replace the KazukiLabs game with the uploaded release, rename the cabinet card and intro to Kazuki & Kiz, retain full-screen permission and verify launch/full-screen/new-game/close on desktop and phone-sized Chromium. Game font saved locally; original in-game naming and gameplay preserved. Three launch tests pass; build OK.

- [x] Remove God of Lies per-letter filters and settled transforms to eliminate clipped italic overhang and shadow-box artifacts; preserve staggered entrance and spacing.
- [x] Add KazukiLabs header/logo and intro/artwork clearance; centre the Steam line with equal 36px spacing above and below.
- [x] Verify title rendering and KazukiLabs spacing at desktop 1440×900, tablet 1037×783 and phone 390×844; all letters settle without filters/transforms, spacing checks pass, build OK.

- [x] Add 350ms opacity-only opening fades to Comics & Scripts and KazukiLabs. Browser verified desktop, tablet and phone fade samples, unchanged transforms, reduced-motion instant visibility and no runtime errors; build OK.

- [x] Renovate KazukiLabs with the uploaded full-width arcade scene and transparent logo; centre controls and reframe phones. Both uploads are optimized WebP files in `src/assets`; old cabinet artwork remains preserved but unused.
- [x] Replace title cards with Kazuki & Kitsuki character art and Lift Me Up; preserve AR Pet 6 and prepare landscape-only launching for Lift Me Up. Unsupported phone browsers receive a manual rotate prompt; physical orientation lock remains device-dependent until the game is supplied.
- [x] Verify desktop, iPad and phone layouts, cabinet controls, playback and build. Playwright checked 1440×900, 950×783, 1024×1366 and 390×844, game switching and AR Pet 6 open/close; three orientation-rule tests pass and build OK.

- [x] Replace the KazukiLabs cabinet game and full-screen link with uploaded AR Pet 5; cabinet layout and earlier experiments preserved. Embedded heading and actual full-screen link checked, no runtime errors, build OK; physical-phone AR unverified.

- [x] KazukiLabs: swap the cabinet game for AR Pet 4 and fit its tall phone screen inside the bezel (whole screen visible, centred, screen background matched). Desktop/phone checked; physical Android AR and the game's Google-hosted hand-tracking download remain unverified.

- [x] Make To No One's starting width half God of Lies's starting width, retain its fixed photo, and recenter the KAIJU boy in the wider starting frame. Desktop/tablet widths, text fit, blue-trouser alignment and stationary photos during hover verified; phone layout unchanged; build OK.

- [x] Add KazukiLabs last in desktop/phone navigation and embed the uploaded self-contained AR test with direct full-screen access. Desktop/phone menu and camera start/close checks passed using a simulated camera; build OK. Physical Android AR remains device-dependent and unverified.

- [x] Stop God of Lies artwork trembling during hover expansion; keep KAIJU artwork fixed while To No One opens and lower the KAIJU copy slightly. Frame-by-frame desktop/tablet checks show fixed KAIJU geometry, only sub-0.07px God of Lies rounding, visible lowered copy, no runtime errors, and build OK.

- [x] Keep To No One artwork stationary at its approved expanded crop; restore left-aligned KAIJU copy and shrink it as one continuous layer without hiding words. Desktop and iPad position/visibility checks passed; build OK.

- [x] Put KAIJU left and a narrower To No One panel right; reveal the window by default and the seated figure on leftward hover expansion, without exposing the artwork's white outer border. Swapped their feature numbers; visually checked desktop/iPad default and expanded crops, verified phone touch feedback, build OK.

- [x] Converted the active cotton-candy PNG to full-resolution WebP and added the mirrored To No One/KAIJU band with fixed artwork, stable pointer/touch feedback and 01–04 numbering. Verified desktop, iPad-width and phone layouts, hover reversal, stationary images and phone gallery enlargement; both hosted files return image/webp, 16 Comics tests pass, build OK.
- [x] Phone-only: stacked smaller homepage links, enabled swipe browsing in enlarged God of Lies pictures with tap dismissal, and slightly lowered Burden title/copy. Phone gesture flow checked at 390×844; hosted illustration/Burden media unavailable in sandbox.

- [x] Phone Writing experiment: smaller covers, edited-down summaries, viewport-sized entries, gentle proximity settling, measured menu alignment, compact menu and fitted YA slideshow; taller handles everywhere. Four scrolling-rule tests pass; checked 390×844 and 375×667, including all menu entries and slideshow selections.
- [x] Phone Other Works: both Desert images, left Revisions and both Syphons framed farther inward; compact shared footer with socials last. Browser images verified; tablet book layout unchanged. Physical-phone Safari gestures remain unverified.

- [x] Phone-only: added working subtle swipe cues, enlarged/nested Burden title with lowered separated copy, centred shelf, and dynamically fitted larger reader covers with centred summaries. Browser checked both cues, touch gestures, all five readers, short phone and unchanged tablet; 15 tests pass, build OK.

- [x] Check Comics video encoding and WebM-first delivery: existing 1976×946 VP9 WebM is 37% smaller than H.264 MP4; browser verified WebM selected and playing. No reconversion needed.
- [x] Grow PARABLE as a whole word with the existing acceleration and timing; browser verified automatic and manual transitions preserve the running title in the image's dissolve layer, removing it only after the dissolve. Build OK.

- [x] Update only Cinematic: restore decoded three-picture slideshow with falling Parable title, shorten/crop KAIJU, shorten the two-thirds God of Lies band with Music beside it, and remove Storyteller. Browser checked manual navigation, wrapping, auto-advance, title animation and all three layout choices; hosted faces artwork remains unavailable in the sandbox.

- [x] Isolate oversized Burden artwork and inactive-slide hit regions without changing framing. Touch-enabled Chromium checked picture opening, viewer arrows, dismissal and page arrows through 1024×1366 → 1366×1024 → 1024×1366; original Burden framing visually checked, 14 tests pass, build OK. Physical iPad Safari remains unverified; persistent failure did not reproduce in simulation.

- [x] Balance The Burden's landscape letterboxing as browser space changes, and fill portrait framing with its right-hand artwork. Browser checked live resize/rotation at 1366×768, 1366×950, 1366×1024, 1024×1366 and 781×1000 with original artwork; equal 34.77px landscape borders and flush portrait boundaries. Short-landscape framing, other screens and phone sequence unchanged; 10 tests pass.

- [x] Remove the Burden caption year, lift its artwork a tiny bit more, and restore Coming 2027's previous uncropped equal-letterbox framing. Checked artwork and caption in browser with original uploads; equal 98px top/bottom gaps at 781×783, 7 tests pass, build OK.

- [x] Slightly lift The Burden artwork, fill the Coming 2027 frame with a leftward composition adjustment, and slightly lower the shelf heading. Visually checked at 781×783 and 1366×768 using original uploads; Coming frame aligns with header/footer, 7 carousel tests pass, build OK. Existing short-landscape Burden cropping remains.

- [x] Make The Burden edge-to-edge with header clearance; centre Coming 2027 equally between header and footer. Verified widths and equal gaps at 781×783, 1280×1800 and 1366×768; carousel loop and reader checks pass, 17 tests pass, build OK.

- [x] Add the sketch shelf background and final Coming 2027 image screen; fit The Burden clear of header/footer. Verified four-screen looping, five covers and reader at 1280×1800, 781×783 and 1366×768; 17 tests pass, build OK. Uploaded artwork visually checked by fulfilling hosted URLs with original uploads locally.

- [x] Swap shelf and screenplay positions; show the full-width uploaded Burden artwork with subtle status line and five evenly spaced shelf covers beneath a raised heading. Verified rightward looping, cover reader and shelf return restriction at 1280px and 781px; 17 tests pass. Artwork checked using the original upload to fulfil its hosted URL locally.

- [x] Allow enlarged God of Lies illustrations to close on viewport taps outside the picture without closing on arrow taps; verified browsing, picture/outside dismissal and restored page navigation.
- [x] Remove the About opening introductory sentence and enlarge both name lines to the biography column width; verified widths at 1280px, 781px and 390px.

- [x] Replace the About opening photograph with the uploaded silent video; preserve framing and biography, ramp playback down over the final two seconds to rest, and offer a still for reduced motion. Playback verified with locally fulfilled media; hosted delivery checked separately.

- [x] Replace the About opening background with the uploaded writer photograph; rearrange readable biography and portrait without covering its central figure. Checked four screen sizes and the music link using the original upload in browser tests; local CDN delivery returns HTML, so hosted image delivery remains unverified.

- [x] Investigate reported vertical arrow fade: browser could not reproduce opacity fading, including all ancestors. Added pre-paint travel reset and explicit full opacity while the lower page is inactive; verified fixed content-relative offset and full opacity across 30 vertical frames, with unchanged horizontal fades.
- [x] Allow reader dismissal outside the actual cover and synchronize cover, copy and backdrop reversal; verified text, outer-screen and cover taps, identical animation start times and 320ms duration, and return to shelf. Nine existing tests pass; build OK.

- [x] Restore arrows attached to the lower page throughout vertical movement, without an entrance fade; verified constant arrow-to-picture offset and opacity 1 across 30 frames at 1037×783, horizontal fades, shelf reader, story return and Writing exit. Remote gallery images remain unavailable in this preview.

- [x] Smooth lower slideshow motion and synchronize each arrow with the background directly beneath it; verified both directions and looping (gallery image loading unavailable in this preview).

- [x] Quicken the title auto-advance, centre the slideshow arrows vertically, and add touch-swipe-up plus cursor-at-top return on tablet/desktop.
- [x] Add the header emblem one-spin Easter egg matching the Music switcher; verify return navigation and unchanged phones.

- [x] Replace tablet/desktop lower vertical sections with a looping three-screen slideshow: Pendragon, God of Lies, six comics.
- [x] Add persistent triangular arrows and the footer; modernize shelf enlargement and slightly quicken the title timer.
- [x] Verify looping in both directions, picture dialogs, title return, and preserved phones.

- [x] Remove the local story halo; gently darken/brighten the panorama during travel and retain tight text shadows.
- [x] Auto-advance after one and a half seconds only on the first title arrival per Comics visit; verify returns and fresh visits.

- [x] Lower the panorama story and picture row; strengthen local text contrast.
- [x] Eliminate entrance flicker and slow title/cutout fades.
- [x] Remove picture highlights and close X; verify image/outside dismissal and return scrolling.

- [x] Replace the God of Lies carousel illustrations in the requested attachment order.
- [x] Verify smaller side pictures grow to their existing size centrally without cropping or moving the text.

- [x] Fade in the story during the pan, bring in side pictures and thumbnails together, and slightly shrink uncropped pictures with centre-dependent lighting.
- [x] Verify entrance timing, landscape proportions, centre lighting and reverse scrolling.
- [x] Preserve character sizes after returning from Pendragon and nudge the dog up/right.
- [x] Verify repeated return trips and both orientations.

- [x] Add the proportional bottom-anchored folding dog.
- [x] Add the frameless blurb/image carousel with partial neighbours and fading thumbnail selections.
- [x] Verify both orientations, carousel access, folding and unchanged phones.

- [x] Replace and substantially enlarge the title-screen characters without changing their fold.
- [x] Remove the panorama selector and restore only the lower-centred God of Lies blurb.
- [x] Verify spacing, folding, the lower blurb and unchanged separate gallery/phones.

- [x] Add the uploaded bottom-centred character cutout with a reversible pop-up fold and subtle title shading.
- [x] Verify title spacing, forward/reverse folding, and unchanged phones.

- [x] Restrict the dog ear to the opening page, including return scrolling.
- [x] Animate covers between a fixed six-cover bottom row and the enlarged left position, with subtle dashed empty slots.
- [x] Add a small “Back to God of Lies” text link and verify selections, return scrolling, and phone isolation.

- [x] Prevent image-loading and pressed-corner blue flashes.
- [x] Start the trees and title during the page turn.
- [x] Arrange fixed covers in two columns of three on the left, with story copy on the right.
- [x] Verify loading, page turning and every story in both orientations; preserve phones.

- [x] Show the opening corner immediately and give its reverse opaque paper shading.
- [x] Add the black handwritten “Cool stuff here” cue and arrow.
- [x] Fade a seamless full-panorama mask during both directions of travel.
- [x] Fix the six-cover row above the lower text, independent of story length.
- [x] Verify page turning, mask timing, cover stability and phone isolation.

- [x] Remove the rendered temple while preserving its asset.
- [x] Raise the God of Lies title and add the “Keep going” comic arrow prompt.
- [x] Place six interactive covers around the lower panorama blurb on tablet and desktop.
- [x] Swap the central blurb with quick fade-out/fade-in transitions and selected states.
- [x] Preserve the existing phone sequence and lower cover gallery/modal.
- [x] Verify portrait, landscape, phone, reverse scrolling, and all selections.
- [x] Enlarge the six panorama covers and tighten their spacing.
- [x] Add the uploaded God of Lies cover below the central blurb as its reset selector.
- [x] Sequence the side-cover entrances from top to bottom as the lower panorama arrives.
- [x] Replace the red selected frame with a natural neutral treatment.
- [x] Verify both orientations, reverse scrolling, selection/reset, and phone isolation.
- [x] Move the central God of Lies cover above the lower blurb and match the side-cover size.
- [x] Lower every active blurb within the road scene.
- [x] Restore off-screen staggered side entrances, fold in the central cover, and fade in a dark road mask.
- [x] Verify both orientations, reverse scrolling, story selection/reset, and phone isolation.
- [x] Match the Young Adult slideshow arrow tabs to the panel tone and keep them translucent.
- [x] Draw the slideshow frame in segments so no edge line shows through the tabs.
- [x] Verify the tabs over the writing page background.
- [x] Replace the Comics opening dissolve with a draggable/tappable page-corner turn.
- [x] Remove the opening prompt and the "Keep going" arrow.
- [x] Feather and delay the lower road mask.
- [x] Remove the central God of Lies cover; lay out six covers in one row below a raised blurb with equal spacing.
- [x] Replace the selection frame with a soft warm glow.

- [x] Replace the lower carousel with four evenly spaced enlarging pictures and a lower blurb; remove the panorama mask.
- [x] Enable touch-to-advance and fading title cutouts; verify enlargement, dismissal and return transitions.

- [x] Bring the lower slideshow arrows back the instant a slide is in place instead of waiting for the late settle; verify reappearance timing.

- [x] Remove the white frame from the God of Lies blurb pictures (thumbnails and enlarged view) so they look as they did before the zoom fix; keep the zoom fix itself intact.

- [x] Phone-only: remove About dark quote band; Comics drop cue and trees, stacked scrolling lower chapters with peeking picture carousel, Burden/shelf/Coming 2027 crops and footer at the end. Checked at 390×844 with original artwork.
- [x] Store the five Writing images as real WebP files and self-host Google Fonts so the GitHub repo is fully self-contained.

- [x] Replace the Writing page Hoax cover (640×960 page cover + 128×192 menu thumbnail) and Hoax background (native 1694×928) with new local WebP files, keeping behaviour unchanged.
- [x] Homepage: add a "05 · NEW — KazukiLabs" banner with a local WebP montage beneath Circles / God of Lies, linking to KazukiLabs.
- [x] Homepage: KAIJU now full width; To No One moved into a split band with KazukiLabs (To No One left third with new night-bedroom art, KazukiLabs right two-thirds, logo card removed from montage), hover mirrors Circles / God of Lies.
