# Instagram Wrapped 2026

A local, independent year-in-review app. Instagram archives are processed in the browser and are never uploaded. The Vercel deployment includes Vercel Web Analytics for website usage metrics; it does not receive imported archive contents. The app has no account or remote font requests. The 33-card demo uses seeded synthetic activity. A personal story includes only the cards supported by the import.

To collect and view metrics, enable **Web Analytics** for the project in the Vercel dashboard.

## Start

Use Node 22.12+ or 24 and npm. Run these commands in the directory containing this README.

```sh
npm ci
npm run dev
```

Open the localhost URL printed by Vite. Select **Try demo** to explore. Use a recent desktop Chrome for the tested recording and folder picker path. Production builds use `npm run build` and `npm run preview`. Keep personal archives outside the project and its public folder. No ZIP goes into the build.

## Get your data

1. In Instagram, open the profile menu and go to Accounts Center or Meta Account settings.
2. Under Your information and permissions, start a new export for your Instagram profile and choose your device as the destination.
3. Select the categories you want. Include messages, connections, logged information and activity for the fullest story. Include 2026 in the date range and choose **JSON**. Low media quality reduces download size.
4. After Instagram prepares the archive, select the ZIP, drop multiple independently readable ZIPs together or choose the extracted folder. Extract multipart archives that require reconstruction first. Folder pickers may use the browser’s standard “upload” wording. The files are read inside a dedicated local worker.
5. If the owner is ambiguous, set your exact chat display name in Settings → Import settings and import again. The time zone defaults to the detected browser zone with Asia/Kolkata as fallback. Overrides apply on the next import.

[Instagram’s export guide](https://srt.facebook.com/help/instagram/181231772500920/) describes the account menus. Export formats and the categories supplied vary by account.

## Watch and save

- Tap either side, swipe, press the arrow keys or use the progress segments. Hold to pause. Space toggles playback away from buttons. Escape closes a dialog or exits. Reduced motion starts paused with static artwork.
- Tap the middle or press R for sparks, motion or the next friend. Toss the emoji pile, tap contact bubbles, and guess your most frequent midnight chat partner when there are three candidates and a clear winner. The quiz reveals the answer automatically during playback. Individual PNGs remember the highlighted friend, while full exports show the top result.
- The counter opens the slide list. Untick slides there or remove the current slide from export. The map has a selector for inspecting contacts. Save that slide individually to preserve the chosen contact.
- Names are visible by default. Settings → Hide names substitutes labels, conceals captions and comment text, and omits the free-text word collage. Review any personal categories before sharing. The five spicy cards can be switched off independently of hiding names.
- Settings also controls the tone and live interaction weights. Open **How it works** under a card for its calculation and evidence. Large evidence lists display the first 500 entries. Missing data and ambiguous DMs appear under **Import notes**.
- Download one PNG, the selected PNGs as a ZIP or the selected story as a silent video. Each output is 1080 × 1920. MediaRecorder chooses supported MP4 or WebM. Leave the tab visible for 4.5 seconds per selected card. Music and tap sounds play only inside the app. Output blobs use browser memory until saved.
- Export → Compare with a friend exchanges only a version number and three coarse ratios. Each person saves and shares their summary manually. Nothing is sent automatically.

## Soundtrack

Use **Settings → Music language** before or during a story to choose **Auto** (default), **Hindi** or **English**. This choice applies to vocals and the opening cues until the page reloads. Track selection and timing stay automatic.

Starting a story automatically selects short music hooks. The browser may wait for the first interaction before allowing audio. The speaker button mutes the mix. Story pause, press-and-hold, opening a dialog and hiding the tab pause the music. Resuming continues from the same point.

Each slide has a mood and a preferred cue. Every transition rotates tracks with a short crossfade. Staying on a slide rotates through the same mood's hooks after about eight seconds. The player avoids the last three tracks. All 12 clips load locally in a fixed order, independent of the data. Vocal cues use common words in outgoing DMs and comments to estimate Hindi (including Romanized Hindi) or English. Ties and unknowns default to English. Meta AI threads and bot senders are excluded. See [music credits](public/MUSIC.txt) for sources, edits and licenses.

## Architecture

```mermaid
flowchart LR
  Files[Local ZIPs or directory] --> Worker[Parser worker]
  Worker --> JSON[Streamed envelope and DM pages]
  JSON --> A[Typed actions]
  Demo[Seeded demo] --> A
  A --> Stats[Calendar and contact aggregates]
  Stats --> Scores[Live weights and rules]
  Scores --> Deck[Slide factories]
  Deck --> Canvas[Portrait canvas]
  Canvas --> Playback[React player and WebGL light]
  Canvas --> Save[PNG / ZIP / MediaRecorder]
```

The parser indexes paths with zip.js and opens only relevant JSON streams. It repairs UTF-8 misread as Latin-1 and reads top-level array members incrementally. The worker orders numbered conversation pages oldest first and sorts messages within each page. It holds a page of message fields, per-contact summaries, terms, captions and calendar counters. Memory depends on the size of individual records, pages, the ZIP directory and distinct keys. The app never needs to unpack media. It skips unrecognized layouts. Malformed files may contribute partial counts. Multiple selected archives should contain disjoint data from one account.

Events are filtered to local calendar year 2026. Connections and close friends also use current list snapshots. Growth shows timestamped additions still represented in the export. No historical follower total is inferred. The activity clock counts recorded outgoing actions. A chat session restarts after a day of silence. Replies use adjacent messages from opposite sides, not read receipts. Reactions without their own timestamp use the parent message date. Direct contacts are matched by exact available name. Different handles and chat names can split one person, and identical names can combine people. Presence in the export does not establish intent.

### Scores and limitations

Each directional interaction score sums likes × 1, comments × 4, story interactions × 3, messages × 2, shares × 5 and reactions × 2. Each contribution fades by half every 180 days measured from the end of 2026 in UTC. A shared DM contributes a DM and a share. A story reply DM also contributes to story activity. The suspect ranking uses only incoming likes, comments, story actions and reactions. Personal interest awards 4 per account search, 1 per post or video view and 1 for each repeat signal. Neither measures profile visits. Instagram does not provide a profile viewer list.

Besties assigns up to 25 points for balanced messages, 20 for fastest replies in both directions, 10 for shared emoji, 15 for shared clips or posts, 10 for late-night activity and 20 for consecutive active days. Radar uses volume, late-night activity, fastest replies and story interactions. See `src/metrics/people/index.ts` for caps and `src/slides` for the user-facing explanations. Ties in ranked contact scores break by name. Vibe and social sign frequencies use only days and months in the person's own activity. No population statistics are assumed.

### Add a slide

1. Add `src/slides/example/index.ts` exporting a default `Factory` from `../model`. Return a falsy value when evidence is missing. Use the context's name helper for every person or group.
2. Import it into the ordered registry in `src/slides/index.ts`. Entries before `people` belong to chapter one. Give it a title, headline, value, detail and labeled rows. Supply a note for every playful calculation.
3. Reuse an art key or add a drawing case in `src/design-system/special.ts`. Coordinates are 1080 × 1920. Render from the supplied frame time so stills and video share one visual source. The dev-only `/gallery.html` previews synthetic cards. Append a hash number to start at that index.
4. Add a sparse fixture and verify name hiding, captions, still frames and playback.

## Checks

```sh
npm test
npm run build
npm run smoke
npm run audit:ui
```

The browser checks use installed Chrome by default. Set PW_CHANNEL to chromium with the Playwright Chromium browser installed to use that instead. The UI audit runs axe on the production landing page and demo cover and prints paint timings. It cannot evaluate the contrast of text drawn inside canvases. The slide DOM exposes captions for assistive technology.

Vitest includes a sparse virtual ZIP64 fixture with a 5 GiB media entry before the JSON. It asserts less than 1 MiB read. This tests random access across large offsets. It does not benchmark 5 GiB of JSON, very large individual DM pages or sustained frame rate on every device. See [DESIGN.md](DESIGN.md) for the creative direction and order.
