# ORBIT website media

`media-manifest.json` is the runtime inventory. Paths beginning `/` are relative to the site origin. Existing current version 9 films are referenced at `/videos/`; they were not duplicated or edited.

## Original film

`orbit-original-film.mp4` is an unmodified byte copy of the user's supplied **ORBIT_Hospitality_5.0_Product_Film.mp4**, recovered from the public Jumpshare share page at <https://jumpshare.com/share/QuTGnPQD2GGi6dTpbtu8>. The page exposed the full video URL and marked downloads enabled. It is 53 seconds, 1920 × 1080, H.264, and has an audio track.

The on-screen release label remains **5.0**. Its interface predates the current owner and staff demos. The incident scene explicitly says the footage is an AI-generated illustrative training clip, not live AI detection. Ask ORBIT is a record-based demo. These labels are preserved. No original-film audio transcript was available, and none was invented. The reviewing model could inspect video frames but could not hear the soundtrack.

## Hospitality hero loop

`orbit-hospitality-loop.mp4` is a **10.00-second**, **1280 × 720**, **24 fps**, silent H.264 / yuv420p file. It uses only the original hotel-model scenes at 1–3 seconds and 4.2–7 seconds, slowed with soft cross-dissolves. The original's empty transitional frame at 7.5 seconds is excluded. The last 0.8 seconds dissolve back to the first frame for a soft loop. The visible 5.0 label remains in the source content. The output is about 533 KB.

The page must provide an explicit motion pause control, keep playback muted and inline, pause when offscreen, honor reduced-motion preferences, and show the supplied poster when autoplay is unavailable. Those UI behaviors are implemented by the page, not by the MP4.

## Posters

The poster JPGs are 1280 × 720 direct excerpts of the user-supplied film:

- `orbit-original-film-poster.jpg`: source 2 seconds.
- `orbit-original-owner-poster.jpg`: source 10 seconds.
- `orbit-original-incident-poster.jpg`: source 27 seconds.
- `orbit-original-roles-poster.jpg`: source 48 seconds.
- `orbit-hospitality-loop-poster.jpg`: source 1 second, matching the loop's first frame.

## Current 9.0 films

- `/videos/ORBIT_Hospitality_Overview_9.0.mp4`: 72 seconds, 1920 × 1080 landscape.
- `/videos/ORBIT_Hospitality_Teaser_9.0.mp4`: 28 seconds, 1080 × 1920 portrait.

Each already has a JPG poster and English `.en.vtt` explanatory track. Those tracks reproduce the visible explanatory story, not a spoken transcript. The existing source inventory says the films use an original synthesized ambient score without voiceover. Preserve `/videos/CREDITS.md` and `/videos/media-inventory.json`.

## Validation

`media-qa.json` records each file's dimensions, duration, codecs, byte size, fast-start atom order, SHA-256 and a complete FFmpeg decode. All four MP4s decoded without errors, use H.264/yuv420p, and have the MP4 index before media data. The original and current films retain AAC audio; the hero loop contains no audio stream. Video Tool was used to inspect the original film, current films and generated loop visually. Native browser player behavior still belongs to final page QA.
