# Drop the ZOOLI introduction video here

Put the finished intro video in this folder with **exactly** this name:

```
public/videos/zooli-intro.mp4
```

That is the only path the app looks for. Nothing else needs changing — the
player picks it up on the next page load.

| | |
|---|---|
| **Expected path** | `public/videos/zooli-intro.mp4` |
| **Served at** | `/videos/zooli-intro.mp4` |
| **Format** | MP4, H.264 video + AAC audio (widest browser support) |
| **Suggested size** | 1920×1080 or 1280×720, under ~30 MB so first load stays quick |

## How the app uses it

- Plays **once**, on the child's very first launch. After that it is skipped
  (the flag lives in local storage, so clearing site data shows it again).
- Starts **muted**, because browsers block autoplay with sound. A large
  sound button is shown so the child or parent can turn audio on.
- A **Skip** button is always visible.
- When the video ends it cross-fades straight into the welcome screen. The
  video carries its own opening, so the in-app cinematic opening is **not**
  played afterwards — there is never a double introduction.
- **If this file is missing, or autoplay is refused, the app continues
  normally** and falls back to the original built-in cinematic opening. So it
  is safe to run ZOOLI before the video is added.

Code: [`src/features/intro/IntroVideo.tsx`](../../src/features/intro/IntroVideo.tsx)

## Optional poster image

Add `public/videos/zooli-intro-poster.jpg` and it will be used as the first
frame while the video loads. Optional — a tree-and-fireflies backdrop is drawn
if it is absent.
