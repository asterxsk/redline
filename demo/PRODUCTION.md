# Redline film

[Play the 56-second cut](redline-demo.mp4)

## Rebuild

Use FFmpeg on PATH and Bloodmotion 0.5.0. Install Segoe UI and JetBrainsMono NFM on Windows to match the film's typography. Run these commands from the repository root.

```powershell
bloodmotion check demo/ --json
$master = Join-Path $env:TEMP 'redline-master.mp4'
bloodmotion render demo/ -o $master --fps 60 --quality high
$log = Join-Path $env:TEMP 'redline-encode'
$params = @('-y', '-i', $master, '-c:v', 'libx264', '-threads', '8', '-preset', 'medium', '-b:v', '2090k', '-passlogfile', $log)
ffmpeg @params -pass 1 -an -f null NUL
ffmpeg @params -pass 2 -c:a copy -movflags +faststart demo/redline-demo.mp4
```

[film.js](film.js) exposes the same 3,360-frame composition to Cinetic Studio and Bloodmotion. The Cinetic frame clock drives the canvas directly. The Bloodmotion timeline seeks it through GSAP. Use the query parameter `?opening=prompt` or `?opening=type` to review the other opening studies.

## Picture and sound

- 00:00–00:04 — The dial from the app icon follows the engine rise. A cut on the needle sweep brings up the first command.
- 00:04–00:24 — Follow a Git command through its block, the search results, the shell launcher and synchronized panes.
- 00:24–00:32 — Open a folder, preview a URL, run a full-screen color study and bookmark its command.
- 00:32–00:43 — Search for the cursor setting, switch to a beam, move the sidebar and customize the bottom bar.
- 00:43–00:50 — Compare executable size and median startup time using each app’s built-in timer.
- 00:50–00:56 — Pull back from the Git branch to the workspace and finish on the red dial and needle.

[backdrop.js](backdrop.js) projects two banks of curved fins behind the UI. Their spacing changes with depth, and red reflections sweep along the edges. The opening leaves extra space for the moving needle. Reflections brighten on the cuts and settle at frame 3220 for the final logo hold. All movement uses the film clock, so seeking to a frame reproduces the same lighting.

[terminal.js](terminal.js) recreates the Redline window from Windows reference captures of a staged Git project called Orbit. Each close-up draws only the controls involved in the action. The last shot restores the full 1280 × 712 workspace. The renderer paints glyphs and vector paths at the camera's current scale. The README screenshot is separate from the film. The edit condenses the workflow and does not represent real-time performance.

The app icon comes from [redline.svg](../redline.svg). Install Pillow and resvg-py and run `python scripts/gen_app_icon.py` to generate the Windows ICO and the PNG shared by the README and the film.

The film includes the generated icon paths and the finished audio mix. To refresh the paths after changing the app icons, install Pillow and run `python demo/export_icons.py`. To remix the sound, install NumPy and run `python demo/make_audio.py`.

The instrumental score and isolated effects were generated for this film with OpenAI Sound. [make_audio.py](make_audio.py) mixes the two lossless sources, times the key taps, clicks and transitions, and normalizes the stereo mix.

## Benchmark notes

Both Windows x64 builds ran with `--startup-bench`, Command Prompt and the same empty working folder. Each 1280 × 712 window opened on the laptop’s built-in panel (`\\.\DISPLAY1`). The harness checked the window bounds (`-1830, 90` to `-550, 802`) and closed each process before starting the next.

| Build | Executable bytes | Median startup |
| --- | ---: | ---: |
| Warped, Rust release-fast | 13,993,984 | 273.97 ms |
| Redline, Blood (`--opt 3 --lto full`) | 4,973,568 | 174 ms |

The median difference was 99.97 ms, or 36.5% of Warped’s median. The film rounds the times to whole milliseconds and uses decimal MB.

**What the timers measure.** Warped starts at entry to `main` and reports `WARPED_FIRST_FRAME_MS` during the first terminal paint, before presentation. Redline starts near the beginning of `main` and reports `REDLINE_FIRST_FRAME_MS` after calling present and making the window visible. These are app-reported startup times with different endpoints. They exclude the OS process launch and do not measure shell readiness or the time until pixels reach the screen.

One warm-up per app was excluded (Warped 449.05 ms, Redline 179 ms). Redline went first in odd-numbered pairs and Warped in even-numbered pairs. All ten measured pairs are included.

| Pair | Warped (ms) | Redline (ms) |
| ---: | ---: | ---: |
| 1 | 278.34 | 181 |
| 2 | 277.40 | 171 |
| 3 | 273.80 | 172 |
| 4 | 272.61 | 177 |
| 5 | 279.14 | 173 |
| 6 | 276.44 | 174 |
| 7 | 262.98 | 174 |
| 8 | 270.37 | 175 |
| 9 | 274.13 | 174 |
| 10 | 265.28 | 176 |
