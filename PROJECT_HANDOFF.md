# Project handoff — 2 January 2027

## Landing viewport composition — 2 January 2027

- Expanded and vertically centered the desktop welcome stage to use the available viewport height, widened the composition, and removed the large copy/desk offsets that pushed the diary scene right of center.
- Increased visibility of the full-screen pink background while preserving headline contrast and the existing mobile layout and diary-opening interaction.
- Added a real-browser geometry regression at 1632×768 for viewport fill, scene centering, heading/diary spacing, and overflow. Existing desktop tests also check heading and paper-note separation.
- Verification: `npm run check`, 12 logic tests, production build/release verification, and all 44 Edge browser tests pass. No deployment performed.

## Settings and backup window — 29 December 2026

- Added a working Settings action to the main menu with a responsive stationery-style modal covering paper backgrounds, backup, privacy, offline status and Journal locking.
- Added complete JSON backup export/import for the current `a-little-somewhere-v2` records. Private Journal/Memories vault bytes remain encrypted; passphrases and plaintext private content are never exported.
- Imports validate the backup format, public records, vault envelope and background setting before one IndexedDB replacement transaction. The UI shows a contents summary and requires explicit replacement confirmation.
- Kept the existing Decorate background shortcuts for continuity; Settings is the canonical home for the same choices. Existing storage namespaces and saved records are unchanged.
- Updated browser coverage for the now-enabled Settings action and scoped the existing background test to the Decorate shortcut because the same choices now also appear in Settings. Strict TypeScript, logic tests, production build and release verification pass. The full browser suite reached 42/43 before the final selector correction; the corrected background test and menu test both pass in focused reruns.

## Settings visual cleanup — 29 December 2026

- Fixed the sticky header stacking context painting over the Settings modal by elevating the open Settings layout context and keeping the modal within the viewport.
- Removed the Settings handwritten subtitle and decorative symbol marks. Settings now uses the simple Quicksand interface font throughout while backup behavior remains unchanged.
- Live browser geometry check confirms the modal title is fully visible, the header no longer overlaps it, and the production build/release verifier pass.

## Settings/menu layering fix — 29 December 2026

- Main menu dropdown is attached directly below its trigger without changing the header or Planner position at desktop, 390px, or 320px widths.
- The dropdown’s empty background lets clicks reach the underlying navigation while its Settings/Motivational Jar actions remain interactive.
- Opening Settings now closes Main menu and Decorate first, preventing Decorate controls from appearing above or behind the Settings modal.
- The focused Main menu browser regression passes after rebuilding the production preview.

Status: implemented locally. No deployment, Firebase access, database modification, or legacy data migration performed.

## Pink landing background — 26 December 2026

- Added the supplied `bg-pink (1).jpg` as the front-page background only. A CSS wash controlled by `--landing-image-wash` preserves headline contrast, while the existing interactive butterfly and ribbon remain available over a softened decorative scene.
- Verification: strict TypeScript, 12 logic tests, production build and release verification pass. The release now contains 30 intended files. Browser screenshot recheck remains unverified in this session because no browser page was shared.
- No deployment performed.

## Main menu dropdown alignment — 26 December 2026

- Anchored the Main menu dropdown to its own `<details>` control instead of the full header-actions row. The panel now stays attached to the button and aligns its right edge at desktop and mobile widths.
- Verification: strict TypeScript check, production build, release verification and `git diff --check` pass. No deployment performed.
- Browser screenshot recheck remains unverified in this session because no browser page was shared.

## Calendar spacing fix — 29 October 2026

- Reproduced the reported oversized first-week gap in the production browser preview before editing. The first row was approximately 60px taller than later rows in October 2026.
- Root cause: leading calendar spacers reused the page-level `empty` class, inheriting its 50px vertical padding. Months starting on Sunday had no spacers and appeared correct.
- Replaced that class with a dedicated `cal-day--blank` spacer, marked it hidden from assistive technology, and explicitly set calendar-cell padding and margins to zero. Shared calendar rendering fixes Journal, Reflect and Planner together.
- Added real-browser regression checks across October 2026 through September 2027, covering every starting weekday and five-/six-week layouts in all three calendars at 390px and 1440px. Checks measure actual cell and row geometry, weekday alignment, day counts, backward navigation and date selection. The test failed before the fix and passes afterward. Reviewed the corrected mobile Journal calendar screenshot.
- Verification: strict TypeScript, production build, release checks, 11 logic tests and all 27 real Edge browser tests pass. The refreshed ZIP matches all 29 production files byte for byte.
- Updated AGENTS.md to prevent calendar placeholders from reusing page-level empty-state classes. Saved entries, encryption, recurrence and storage namespaces are unchanged. Production build/service worker and release ZIP are refreshed; nothing was pushed or deployed.

## Cozy stationery release — 29 October 2026

Approved after the user reviewed the direction and said “go.” This section supersedes the earlier background/copy treatment below.

- Removed the footer slogans, long introductions, repetitive instructions, decorative emoji and generic empty-state copy. Save feedback is now a short, temporary notice. Update checking lives in Decorate. Kept the passphrase recovery warning.
- Added a Decorate drawer with Paper, Gingham, Dots and Floral backgrounds. Choices persist in the separate IndexedDB appearance record; opaque paper surfaces retain text contrast. Darkened small accent controls for readability.
- Added six original SVG Journal stickers: bow, flower, stamp, clip, label and leaf. Desktop users can drag from the tray, or click to place. Touch users can tap to place and drag existing stickers. Keyboard controls include arrows, Shift for larger moves, Delete, size/rotation sliders and Escape/Done. No image, animation or UI library was added.
- Stickers are optional, validated per-date fields inside the existing encrypted Journal vault. Autosaves capture their originating date. Failed writes retain the draft and prevent locking; successful locking clears the sticker layer, selection, controls and session data. Existing saved entries remain valid without a migration.
- Added a restrained notebook turn when switching dates in Journal, Reflect and Planner. It uses no private-content snapshots and is disabled for reduced motion.
- Added individual Print border, Taped corners and Scalloped frames to Memories and Passport photos. Decoration follows its photo when another photo is removed; removing one duplicate image no longer removes every identical copy. Memory frames are encrypted; Passport frames share Passport's unencrypted local storage.
- Backgrounds and all vector art work offline. Production builds generate an updated service-worker fingerprint and preserve the visible update flow.
- New verification covers saved backgrounds and opaque writing surfaces, sticker placement/drag/keyboard/resize/rotation/date/reload/lock behavior, failed sticker saves, per-photo frame persistence/removal, direct tray drag, reduced motion, and actual touch-event input in mobile Edge emulation. An Edge compatibility-click issue immediately after captured touch drags was handled by a movement-checked touch release on the drawer's Done button. Native tray-drag tests use a continuous mouse path into the page.
- Reviewed the desktop/mobile stationery layouts and decoration drawer. Physical iOS/Android, Firefox and Safari remain unverified. Saved fields are additive; no user content, database namespace, encryption setup or credentials were reset.
- Final source, README and AGENTS.md describe this design and its controls. The production ZIP is refreshed from the verified dist output. No commit, push or deployment performed.

## Design adjustment — 29 October 2026

- Balanced the Journal passphrase form: matching 12px Quicksand labels, consistent spacing, 16px input text, descriptive placeholders and linked help text. Existing encryption and saved data behavior are unchanged.
- Added a locally bundled SVG background with delicate bows, hearts, dotted flourishes and paper texture. A small mouse response pauses while writing; touch devices and reduced-motion preferences keep a static background. No continuous animation, dependencies or external services added.
- Verified production TypeScript/build/release checks, 10 logic tests and all 18 real Edge browser tests. A separate browser design check verified matching label styles, pointer response, focus pause, reduced motion and mobile width. Reviewed desktop and mobile setup screenshots.
- Updated the production ZIP. Changes remain local for review and commit; no commit, push or deployment performed.

## Completed

- Inspected original HTML, CSS, JavaScript, AGENTS.md, manifest, service worker and asset inventory before changes. No supplied reference images were present beyond the existing icons.
- Established npm, Vite 8.3.5, TypeScript 7.0.2 strict checking, Tailwind 4.3.3 with its Vite plugin, and purpose-specific DOMPurify and Fontsource dependencies. Exact dependency resolutions are locked in package-lock.json.
- Retained the original palette, icon, scrapbook styles, semantic page structure, activity lists, quotes and prompts; organized logic into feature and shared modules. Updated AGENTS.md for the approved stack and fresh-data direction.
- Replaced Firebase and old storage/recovery code with fresh IndexedDB records under a-little-somewhere-v2. Transactions wait for completion; serialized read-transform-write operations use Web Locks across tabs. Invalid reads block changes. Failed writes preserve existing records and in-memory drafts/selections.
- Journal: originating-date drafts, serialized field updates, moods/fonts without replacing writing, supported rich formatting, sanitized paste/stored HTML, highlights and attached notes, stale-render guards, calendar indicators.
- Reflect: date-bound answers, retained drafts through gratitude actions/renders, prompts, gratitude and streaks that allow an unfinished current day.
- Planner: tasks, notes, importance, completion, reasons, per-date draft forms, keyboard/button and drag reordering, daily/weekly recurrence, exceptions and both atomic deletion choices. Calendar and list use the same occurrence function. Deleted tasks cannot be resurrected by stale completion/reorder actions.
- Spin: corrected top-pointer geometry for every sector and respin, durable result/session progress, duplicate guards, safe rendering, and atomic Passport creation/session reset. A failed save retains the confirmation session.
- Passport: view/edit, notes merged with other mutations, rating buttons, todos, photos, retained upload selections/retry, and deletion. Entry creation is idempotent by session ID.
- Memories: stays inside Journal with its date/lock, multiple prepared photos, shared captions, photo navigation/fullscreen/removal, upload-date capture, retryable failures and retained existing content.
- Privacy: first-use confirmed passphrase, minimum 12 characters, non-extractable PBKDF2-SHA-256 session key (600,000 iterations, random 16-byte salt), AES-256-GCM (fresh random 12-byte IV and authenticated version metadata). Locking waits for private work and refuses to discard failed saves; clears keys, drafts, private viewers/DOM and retry closures. Forgotten passphrases cannot be recovered.
- Visual/accessibility work: clearer responsive typography, consistent paper/tape/cards, reduced motion, focus states, semantic rating/photo/calendar buttons, keyboard uploads, modal focus trapping and Escape, empty states/errors/save feedback. All existing font choices are bundled for offline use.
- Production worker generated from real build output, allowlisted assets only, successful response caching, app-scoped obsolete cache removal, visible waiting-update activation, offline shell/fonts/icons, production-only registration. Corrected Vary: Origin cache matching discovered by browser testing.
- README contains exact install/dev/check/test/build/preview commands, portable-runtime setup, storage/privacy limitations, official setup links, and release instructions. Third-party font and sanitizer licenses are included in the build.

## Verification

- Final strict TypeScript check, production build, and automatic release verification pass. Asset references, PNG icon dimensions, duplicate IDs, allowed files and worker fingerprint are checked. Production release contains 29 intended files; the ZIP excludes metadata and test artifacts.
- 11 Vitest tests pass. These use mock storage/lock adapters and real Web Crypto: overlapping updates, failed writes/retry, invalid records, date-bound draft revisions, recurrence/exceptions, stale deletion guards, wheel geometry, encryption roundtrip/wrong password/tampering and failed encrypted saves.
- Final browser run: 27 Playwright tests pass (about 1.5 minutes) in real headless Microsoft Edge against Vite's production preview. The suite exercises real DOM, IndexedDB, Web Locks, Web Crypto and service workers. Native put failures are injected to test storage errors; this is fault injection in a real browser, not a replacement persistence mock.
- Browser coverage: reload persistence; rapid date/tab changes; mood/font formatting persistence; sanitized paste/highlight notes; repeated failures/retries; recurring completion/exceptions/future deletion; reason/order persistence; Spin reload/respins/failed Passport creation/duplicates; Passport notes/ratings/todos/photos; corrupted saved collections; multi-photo portrait/landscape Memories, captions, removal, fullscreen, upload failure/retry and locking during preparation; simultaneous writes in two tabs; offline reload/write; waiting-worker update activation with saved data/unrelated caches retained; 320px/390px/1440px layouts, touch controls, long text, enlarged root text, duplicate IDs and runtime errors.
- Reviewed generated Journal desktop and Memories mobile screenshots. Browser test artifacts are ignored and excluded from the release.
- Initial browser runs caught and corrected a date-heading ID mismatch, an unstable first-session ID, a disclosure-state issue and offline Vary matching. Test setup was corrected to wait for private content visibility. Preview now runs in the test process to avoid Windows shell-tree teardown stalls.

## Release

- Run commands from the inner ALittleSomewhere directory; see README.
- dist/ is the static production release, containing app HTML, hashed JS/CSS/fonts, manifest, icons, third-party licenses and generated worker only.
- release/A-Little-Somewhere-v2.zip contains only dist/ contents.
- Node/npm were absent from PATH. A checksum-verified portable Node 24.22.1 is available in the outer workspace's ignored .tools directory. No system installation was changed.

## Pending / blocked

- No implementation blocker or deployment task is outstanding.

## Journal vertical rhythm — 29 December 2026

Removed the obsolete locked-Journal top spacer from the unlocked Journal state. The Decorate toolbar remains attached to the lock screen when Journal is locked, while the unlocked Journal heading now begins at the same vertical position as Reflect and the other tabs. Added a regression assertion that the unlocked tab does not retain the locked-host spacing class. Verification: `npm run check`, `npm test`, `npm run build`, focused alignment test, full Edge browser suite and diagnostics pass.

## Journal heading alignment — 29 December 2026

Moved the unlocked Journal Decorate toolbar into the Journal heading card and matched the shared heading grid used by Reflect and the other tabs. `Notebook / 01`, `Journal`, Decorate, Find an entry and Lock journal now occupy intentional heading/action rows instead of splitting across separate top areas. Locked Journal still keeps Decorate attached to its lock-screen host. Verification: focused heading-alignment test, full Edge suite, strict TypeScript, production build/release verification and diagnostics pass.

## Rainy-day landing nook — 29 December 2026

Added the agreed cozy landing signature: a custom inline SVG hot-chocolate mug with saucer and heart detail beside the diary, soft rising steam, and faint edge-masked rain over the existing washed pink background. The diary entrance, interactive note/flower/butterfly/ribbon, onboarding, keyboard behavior and reduced-motion handling remain intact. Verification: `npm run check`, `npm test`, `npm run build`, diagnostics and the Microsoft Edge browser suite pass. No deployment.

## Reflect single-column writing flow — 29 December 2026

Reorganized the Reflect writing area in `src/stationery.css` so the compact Daily prompt appears above the full-width Gratitude List at every viewport size. The Gratitude List now grows with its entries instead of sharing a forced two-column height. Existing IDs, date-bound drafts, save behavior, and streak calculations remain unchanged. Added a browser geometry regression for the vertical order and width relationship. Verification: `npm run check`, `npm test`, `npm run build`, diagnostics and the 43-test Microsoft Edge suite pass.

## Journal prompt declutter — 29 December 2026

Removed the optional Journal Prompt Pocket from `index.html`, `src/journal.ts`, `src/stationery.css` and `src/content.ts` so the Journal toolbar stays focused on formatting, font, mood and writing. Reflect's streak-backed Daily prompt remains unchanged. Replaced the old Prompt Pocket browser test with a regression check that Journal has no prompt control while Reflect still shows its Daily prompt. Verification: `npm run check`, `npm test`, `npm run build`, diagnostics and the focused Edge regression pass. The full 42-test Edge run passed the new test and all unrelated coverage except one transient private-save test failure; that test passed when rerun alone. No deployment.

## Unverified / practical limits

- Physical Android/iOS installation, native home-screen prompts, Safari, Firefox, assistive-technology sessions, actual browser zoom controls and real device memory pressure were not tested. Viewports/touch/enlarged-text tests use Edge emulation; they do not prove every physical-device behavior.
- Large real-world photo libraries, browser quota eviction, browser/OS termination mid-save, exotic image codecs, color profiles and EXIF orientation were not exhaustively tested. Photo fixtures include portrait and landscape PNGs prepared into JPEGs.
- Private photos live inside one authenticated vault. Each private save encrypts that collection; very large libraries may be slower. This is a documented performance tradeoff rather than a small localStorage quota.
- Failed drafts and selected files survive navigation/actions in the open session. They cannot survive a force-quit after a failed durable write; beforeunload warns while work remains. Keep the app open and retry until saved.
- Data is local to this origin/browser profile. Different ports have different data. There is no sync, migration, recovery or passphrase reset. Planner, Reflect, Spin and Passport are unencrypted locally.
- Rich-text toolbar uses the browser's supported execCommand editing behavior, verified in Edge; other browser editing engines remain unverified.
- No deployment was requested or performed.

## Checkout correction — 29 October 2026

The latest editable source and fixes were transferred into C:\Users\krist\OneDrive\Documents\GitHub\alittlesomewhere-github\ALittleSomewhere. The original README and local AGENTS.md guidance were preserved and extended. Git history, branch and remote were left unchanged. A local Vercel configuration now builds from source into dist/. No commit, push or deployment was performed. Original root deployment files remain present; source edits belong in src/. See DEVELOPMENT.md for the verified checkout and run commands.

Transfer verification completed in the cloned checkout: strict TypeScript, production build/release checks, 11 logic tests and all 27 real Edge browser tests pass. Git remains on main at b24d3fe; no staging, commit, push or deployment occurred. .tools, node_modules, dist, test-results and release ZIPs are ignored. Original README text and its live-site link are preserved. Future workspace/run instructions are in DEVELOPMENT.md and AGENTS.md.



## Diary landing page ? 29 October 2026
Added a local landing page at / with a cloth-textured diary, click-to-open cover, interactive note and pressed-flower illustration, keyboard skip, reduced-motion support and browser-local storage wording. Open my space enters the existing app at /#space; Diary cover returns after flushing saves. Hash navigation supports reload/back without replaying the entrance. No authentication, backend, data namespace changes or deployment. Source: src/landing.ts and src/landing.css. App regression tests enter /#space; dedicated entrance tests cover desktop/mobile, interactions, animation focus, saved tasks, history, reduced motion and offline entrance. Build/type/release checks and 11 logic tests pass. Physical phones and other browser engines remain unverified.
Final landing verification: 30 real Microsoft Edge browser tests passed, including the mobile note focus/viewport regression. Reviewed desktop and mobile closed/open screenshots; mobile decorations remain within the interactive viewport. No staging, commit, push or deployment performed.

Landing cohesion adjustment: removed landing subtitles, edition labels, browser-storage caption, cover slogans and inner-page filler. Header reuses the app brand/seal/display markup; shared palette variables, rose pattern, dashed paper borders and rounded actions connect entrance to app. Interactive note uses a bow illustration instead of slogans. Essential Journal privacy warning remains. Verification pending below.
Cohesion verification complete: strict TypeScript/build/release checks, 11 logic tests and all 30 Edge browser tests passed. After the final cover-title color adjustment, rebuilt and reran all three landing tests successfully. Reviewed mobile closed and desktop open screenshots. No commit, push or deployment.

Landing scenery refinement: removed visible skip-to-space action; the diary opening is the entrance. Replaced unfinished cover sprig with a complete closed-petal floral emblem with stem and leaves. Added layered gingham edge, lined-paper scrap, lace doily, botanical corners, stitched thread, clickable butterfly and ribbon; mouse parallax is bounded to decorative scenery and respects reduced motion. No new copy, assets from external services, dependencies or persistence. Verification pending.
Scenery verification completed: strict TypeScript, production build/release checks, 11 logic tests and all 30 real Edge browser tests pass. Landing tests verify no skip option, butterfly/ribbon toggles, diary entry, saved task/history flow, keyboard and reduced-motion entry, offline entrance and viewport fit. Reviewed desktop/mobile landing screenshots. Physical touch devices and non-Edge engines remain unverified. No staging, commit, push or deployment.

Opened-diary alignment and flower fill: removed the 65px opening translation and mobile 35px override so the page stays centred in its desk. The flower stem now has no fill; each leaf is a separate closed filled path, removing the accidental green wedge across the stem. Browser entrance geometry now checks mobile, tablet and desktop. Verification pending.
Alignment/flower verification complete: typecheck, production build/release verification, 11 logic tests and all 31 Edge browser tests pass. Open notebook centre aligns with desk centre within 1px at 390, 768 and 1440px. Reviewed tablet open-page screenshot and corrected leaf/stem rendering. No commit, push or deployment.

## Desktop diary entrance fit — 30 October 2026

Moved the Open diary button beneath the welcome headline on desktop and reduced the desk's reserved height without changing the mobile layout or artwork sizes. Added a real-browser regression check confirming the button and full landing page fit a 1440×650 viewport at default zoom. TypeScript, production build/release checks, 11 logic tests and all 32 Microsoft Edge browser tests pass. No commit, push or deployment.

## Journal Prompt Pocket and photo captions — 31 October 2026

Added an optional Prompt Pocket to Journal with a small prompt bank, a paper-slip reveal, an explicit Use prompt action that appends the prompt without replacing existing writing, and a brief unfold/flutter animation that respects reduced motion. Reflect's daily prompts are unchanged. Memories now supports an individual caption for each photo in addition to its existing date-level note and per-photo frames. Captions are stored as optional fields in the existing encrypted Journal vault; older records remain valid without a migration. Locking clears prompt/private photo UI, and caption changes follow the existing draft/save flow. Verification complete: TypeScript, production build/release checks, 11 logic tests and all 34 real Microsoft Edge browser tests pass, including prompt insertion/private save, reduced-motion behavior, per-photo caption/frame persistence and caption preservation after removing a different photo. Physical phones and non-Edge engines remain unverified. No commit, push or deployment.

Prompt Pocket visual/focus correction: the Use prompt control now uses the site's filled primary-button styling instead of its browser-default appearance. The Journal writing page receives the caret without a dark-pink focus outline during normal typing or after prompt insertion; focus indicators on other controls are unchanged. TypeScript, build/release checks, targeted writing/prompt tests and all 34 Edge browser tests pass.

## Compact tab layout — 31 October 2026

Reduced shared header, page and card whitespace and widened the main content area on desktop/tablet, while retaining comfortable phone spacing. Moved the Decorate drawer alongside each active tab heading, including locked/unlocked Journal and Spin's dynamic headings. Preserved the drawer across Spin rerenders so its controls remain available and Passport creation still works. Added real-browser checks for heading alignment across tabs and through the complete Spin flow, plus layout/no-script-error checks at 320px, 390px and 1440px. Verification complete: strict TypeScript, 11 logic tests, production build/release checks and all 35 real Microsoft Edge browser tests pass. Reviewed desktop and mobile layouts; physical devices and other browser engines remain unverified. No commit, push or deployment.

## Landing page balance — 1 November 2026

Added an original locally bundled floral stationery illustration to fill the landing page's left side without external image requests. Tightened the desktop spacing between the headline and diary action. After the diary opens, Open my space now replaces Open diary in the same position instead of appearing far away inside the book; its reveal uses a brief motion that respects reduced-motion preferences. Added regression checks for the 1440×650 layout, title/action spacing, button replacement position, responsive entrance, keyboard behavior and offline entry. Verification complete: strict TypeScript, 11 logic tests, production build/release verification and all 35 real Microsoft Edge browser tests pass. Reviewed desktop and mobile screenshots. No commit, push or deployment.

## Landing page centered composition — 1 November 2026

Reworked the desktop entrance into one centered two-column composition, drawing the headline/action toward the diary and reducing their visual gap. Strengthened the local floral-paper illustration and attached blossoms to the ends of its stems; the decorative botanical sprigs now also have petals at every branch tip. Kept a comfortable stacked layout on smaller screens and adjusted the mobile pressed flower so it no longer competes with the diary for clicks. Added layout checks for 1440×650, 1440px and the user's 1680px screenshot width, plus 390px/768px responsive navigation and reduced-motion/offline coverage. Verification complete: strict TypeScript, 11 logic tests, production build/release checks and all 36 real Microsoft Edge browser tests pass. Reviewed desktop open/closed and mobile layouts. No commit, push or deployment.

## First-visit welcome — 4 November 2026

Added a brief welcome dialog shown the first time someone enters their space, with a clear “Explore on my own” action and Escape-to-dismiss. The choice is stored as a non-sensitive local preference; no personal details are requested. Added browser checks for first visits, direct links, keyboard dismissal and persistence. Verified with strict TypeScript, 11 logic tests, production build/release checks and all 39 real Microsoft Edge browser tests. No commit, push or deployment.

## Journal entry search — 6 November 2026

Added unlocked-Journal search across sanitized entry text, day notes and photo captions, with an optional exact-date filter, dated previews and direct navigation to a result. Search reads the existing encrypted vault and in-memory drafts; it creates no separate index and clears its query/results when closed or when locking starts. Browser coverage checks keyword matches, date-only and combined date/text filtering, result navigation and clearing on lock. Verification: strict TypeScript, 11 logic tests and production build/release checks pass; 39 of 40 Edge browser tests pass. The existing “A sticker can be dragged directly from the tray and removed with the keyboard” browser test fails during drag/drop and is not part of the Journal search flow; follow-up remains. No commit, push or deployment.

## Planner A little later — 7 November 2026

Added a persistent, undated Planner list with direct add, optional notes, deletion, and planning an item onto the currently selected date. Incomplete dated tasks can be moved into the list; moving a repeating task skips only that occurrence and leaves future repeats scheduled. Existing notes/reasons and priority are preserved when tasks move. Stored as an optional validated field on existing public data so older records remain readable. Browser coverage checks creating, moving, planning, deleting, persistence and recurrence behavior at a narrow mobile width. Verification: strict TypeScript, 12 logic tests and production build/release checks pass; 40 of 41 Edge browser tests pass. The sole failure is the existing “A sticker can be dragged directly from the tray and removed with the keyboard” drag/drop test, unrelated to Planner; this is also documented in the earlier Journal search handoff. No commit, push or deployment.

## Main menu — 8 November 2026

Added a compact native disclosure beside Diary cover in the header action row, keeping the five main section tabs unchanged. Settings and Motivational Jar are visible as clearly disabled “Coming soon” destinations for future work. The menu closes on Escape or an outside click, reflects expanded state for assistive technology, and is covered at desktop and narrow mobile widths. On mobile, the dropdown opens below the complete header so it does not cover the section tabs. Raised the header stacking level so the open dropdown remains above page controls, including Decorate; a browser regression checks the overlapping hit target. Verification after the stacking fix: strict TypeScript, production build/release checks, and the focused menu test pass. The full Edge suite was last run before this stacking fix and passed 41 of 42; its unrelated sticker-drag failure remains documented above. No commit, push or deployment.

## Main menu layout correction — 20 December 2026

The first layout correction put the panel in document flow; this was reverted because opening the menu pushed the tabs and page content down. The dropdown is now an overlay anchored below the header actions without changing header, navigation, or main-content geometry. Menu rows retain separate label/status grid columns. Regression coverage verifies stable layout, viewport bounds, no tab overlap, and row spacing at desktop and mobile widths. Verification is being repeated after correcting the reflow issue. No commit, push or deployment.

## Save for later button sizing — 22 December 2026

Fixed the Planner “A little later” `+ Save for later` button stretching vertically as the optional notes textarea grew. Replaced `grid-row:1/3;align-self:stretch;` with `grid-row:1;align-self:center;justify-self:end;white-space:nowrap;` in `src/stationery.css` so the button stays a static pill matching `+ Add task`. Added a desktop regression check in `tests/browser/app.spec.ts` verifying matching button height and unchanged height/position after resizing `#laterTaskNotes`. Verification: `npm run check`, 12 Vitest logic tests, `npm run build` (with service worker and release checks — 29 intended files), and the targeted real Microsoft Edge Playwright test pass. No commit, push or deployment.

## Spin wheel labels and stationery redesign — 22 December 2026

Upgraded the Spin wheel (`src/spin.ts`, `src/stationery.css`) to a vintage stationery prize wheel:
- Fixed previously invisible slice numbers (they inherited slice fill color) and rendered crisp 2× HiDPI radial short labels directly on every wedge, oriented upright at rest, with no generic emoji.
- Added double cream/rose outer rim, brass-rose pin ticks between slices, a notched paper-tag pointer, inner collar ring, and an active deep-berry wedge highlight when landed.
- Added a numbered companion “Possible picks” list beside the wheel on desktop and below it on mobile showing full titles and estimated budgets, auto-scrolling to and highlighting the landed item while subtly dimming others (and while spinning).
- Styled the landed result as a compact card matching the stationery palette; preserved existing `wheelRotation` math, `flow` persistence, `Decorate` toolbar handling, `.hub svg` mark, and reduced-motion behavior.
- Visual critique at 1440×900 and 390×844 caught and fixed: left-aligned lead copy under “Pick a solo date”, auto-scrolling the landed row inside `.wheel-key-list`, and clipping the rotated square canvas bounding box (`overflow-x: clip`) so mobile reports zero horizontal overflow (`390 / 390`).
- Verification: `npm run check` and `npm run build` (service worker `a-little-somewhere-v2-f888cc33ba0dbed3`, 29 intended files) pass; targeted real Microsoft Edge Playwright test (`Spin creates one Passport page...`) passes with added companion list assertions; desktop/mobile screenshots inspected. Vitest hit a transient OneDrive `EPERM` removing `node_modules\.vitest-cache` during this turn (no `model.ts` logic was changed). No commit, push or deployment.

## Passport to-do input styling — 22 December 2026

Fixed the unstyled browser-default Passport to-do input (`src/passport.ts` was missing `type="text"`, so it missed the site's `input[type=text]` styles) and updated its button from plain `.icon-btn` to a static `.primary` pill button (`src/stationery.css`). Styled `.todo-add-row`, `.new-todo-input`, `.add-todo`, and `.todo-check` accent color to match the Notes field and cozy stationery palette. Verification: `npm run check` and `npm run build` (service worker `a-little-somewhere-v2-b46acb314fa10598`, 29 intended files) pass; targeted real Microsoft Edge Playwright test (`Spin creates one Passport page...`) passes (2.6s) and the Passport Edit screenshot was inspected. No commit, push or deployment.

## Reflect balanced spread — 22 December 2026

Reorganized the Reflect tab (`index.html`, `src/stationery.css`) to remove the floating streak chips and bring both writing cards above the fold on desktop:
- Combined `#quoteCard` and `#streakRow` into a compact full-width horizontal `.reflect-summary` ribbon (inline italic quote on the left, subtle dashed hairline, and quiet tabular streak counters on the right; stacks cleanly on mobile).
- Placed **Daily prompt** and **Gratitude List** side-by-side in an equal-height `.reflect-grid` on desktop (`>= 820px`), stacked on mobile, preserving all existing IDs, page-turn animation, and save behavior in `src/reflect.ts` untouched.
- Verification: `npm run check` and `npm run build` (service worker `a-little-somewhere-v2-48dfd6c38c6e321b`, 29 intended files) pass; targeted real Microsoft Edge Playwright test (`Reflect answers remain...`) passes (1.6s); desktop (`1440×900`) and mobile (`390×844`) screenshots inspected with zero mobile overflow (`390 / 390`). No commit, push or deployment.

## Journal toolbar and search popover cleanup — 22 December 2026

Decluttered the unlocked Journal tab (`index.html`, `src/stationery.css`):
- Matched **Find an entry** (`#journalSearchToggle`) and **Lock journal** (`#lockJournalBtn`) to identical pill dimensions (`124×40px`); wrapped the buttons onto their own row on narrow mobile screens so `NOTEBOOK / 01` stays on one line.
- Anchored `#journalSearch` as a floating overlay inside a zero-height `.journal-search-anchor` beneath the heading so opening search causes zero vertical layout shift, and stacked each label cleanly above its input (`.journal-search-field`).
- Merged the **Prompt Pocket** trigger (`#promptPocketToggle`) onto the right side of the formatting/font toolbar (`.journal-tools-wrap`), unfolding `#promptPocketSlip` beneath only when opened and hiding empty status spacing. Tightened `.mood-row` margins so the lined Journal paper begins higher above the fold.
- Verification: `npm run check` and `npm run build` (service worker `a-little-somewhere-v2-5f08a3f483126100`, 29 intended files) pass. All 3 targeted real Microsoft Edge Playwright tests (`Journal search`, `Prompt Pocket`, `Decorate stays beside`) passed before the 1-line mobile wrap polish, with verified button sizes (`124×40`), zero search shift (`343.17` before/after), and zero mobile overflow (`390 / 390`). Desktop initial, desktop search-open, and mobile screenshots inspected. No commit, push or deployment.

## Spin wheel hub mark — 3 November 2026

Replaced the wheel's Unicode center glyph with an inline, CSS-colored SVG sparkle to avoid platform-specific emoji rendering on mobile. Added a mobile browser assertion for the SVG hub mark. Verified with strict TypeScript, 11 logic tests, production build/release checks and all 37 real Microsoft Edge browser tests. No commit, push or deployment.
