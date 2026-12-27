# Codex Demo Video

[简体中文](README.md) · **English**　|　[Examples](EXAMPLES.en.md) · [Instructions for AI assistants](SKILL.md#english)

**Describe what you want in one sentence. The video opens with your request in Codex, then shows your work in action.**

Tell Codex what to make and which moment you want viewers to see. You can start with an idea, attach a reference image, or bring your own recording. Codex can plan the shots for you.

**1080p at 60 fps** · **Synchronized zoom for the interface and animated wallpaper** · **English and Chinese interfaces with keyword highlighting** · **Local rendering**

> This independent project is unaffiliated with OpenAI. The opening sequence simulates the interface, including the menus and model selection. It never controls your account or your Codex window.

## 1. Send this prompt to your AI assistant

```text
Use https://github.com/xiaoxi06910/codex-demo-video-skill to install
codex-demo-video, or reuse the skill if it’s already installed.
Read SKILL.md, set up the local dependencies, and run the environment check.
Then create and test the following in this session.

Make a startup animation where the White Dragon Girl taps you awake.
Use English throughout the Codex-style opening, then show the animation.
Use my character art if attached. Otherwise, design an original White Dragon Girl.
Deliver the standalone animation and the demo MP4.
```

**Replace the last paragraph with your own request.** If you have no artwork, describe an original character. If you already have a recording, attach it and ask the assistant to edit it.

For a private repository, the assistant needs access. You can also download the ZIP, extract it, and point the assistant to the local folder. Keep passwords and access tokens out of your prompt.

The simulated interface follows the language of the on-screen prompt by default. You can also ask the assistant to use English or Chinese explicitly.

Use an assistant such as Codex that can read files, write code, and run local commands. A chat-only assistant can help you draft the request but cannot render the video on your computer.

## 2. Once the skill is installed

In a new Codex chat, type `$codex-demo-video` followed by your request. If you’ve already selected the skill in the current chat, just describe what you want. No code or storyboard is required.

### Two real projects

**① Turn the White Dragon Girl into an animated mouse pointer**

> Be my mouse pointer so you can keep me company wherever I go.

First, create a working set of animated Windows cursors. Then show how the character moves with the pointer, reacts when it hovers over a link, and changes when an action is unavailable.

**② Make a startup animation**

> Make a startup animation where the White Dragon Girl taps you awake.

The opening highlights “startup animation” in the prompt. The White Dragon Girl peeks out from behind the icon, climbs onto it, and taps twice. The whole frame then fades into the home screen.

[See how to prepare your materials, plan the shots, and check both projects, with prompts you can copy](EXAMPLES.en.md)

These projects illustrate the process. Codex can plan shots around your own idea. For a small revision, just say “Keep the opening and sound as they are. Only replace the final showcase.”

## 3. How the video comes together

| Segment | Default timing | What viewers see |
| --- | --- | --- |
| Opening | First 8 seconds | The interface switches from ChatGPT to Codex, selects a model, turns on Persistent mode, and types your request. |
| Showcase | Depends on your work | A video at its original speed, a still image, or a custom scene created by the assistant. The entire work stays in frame. |
| Ending | Optional for custom work | The video ends on your work by default. Use `--home` for a full-screen fade to the home screen. |

Codex interprets your request, builds the work, and tests it. The scripts combine the footage, generate a preview, and check the export. When starting from scratch, you get both a usable standalone project and the video by default. If you only want the MP4, say so.

The repository includes the source code, documentation, and tests. A simple startup animation drawn in code lets you try the renderer right away. The original character art, wallpaper, and music are private and aren’t included.

## 4. Manual setup and first render

On Windows, install Node.js 20 or later with npm, plus Chrome or Edge. If you already have FFmpeg with `libx264`, the renderer can use it. Otherwise, the installer needs Python 3 and pip to download an FFmpeg binary. For Chinese text, use a font with Chinese character support, such as Microsoft YaHei.

Run these commands in PowerShell from the repository root. The installer stores dependencies in your user cache. Rendering uses local files.

```powershell
node scripts/runtime.cjs --install
node scripts/render.cjs --check
node scripts/render.cjs --lang en --clean --draft --output demo.mp4 --sheet check.jpg
```

The last command creates a short preview with an English interface and a 3×3 contact sheet. It needs no personal media. Choose fresh output names if you run it again.

### Install the skill in Codex

If the skill is already installed, skip this step. Otherwise, run the following block from the repository root. It creates a `codex-demo-video` folder containing `SKILL.md` and the files the skill needs. It stops if the folder already exists and leaves out both personal media directories.

```powershell
$dest = Join-Path $HOME '.agents\skills\codex-demo-video'
if (Test-Path -LiteralPath $dest) { throw 'The skill already exists. Check your current installation first.' }
New-Item -ItemType Directory -Path $dest -Force | Out-Null
Copy-Item -LiteralPath 'SKILL.md','EXAMPLES.md','EXAMPLES.en.md','LICENSE','NOTICE','THIRD_PARTY_NOTICES.md' -Destination $dest
foreach ($dir in 'scripts','agents','assets/ui') {
    New-Item -ItemType Directory -Path (Join-Path $dest $dir) -Force | Out-Null
}
Copy-Item -LiteralPath 'agents/openai.yaml' -Destination (Join-Path $dest 'agents')
Copy-Item -LiteralPath 'scripts/render.cjs','scripts/runtime.cjs','scripts/smoke.cjs' -Destination (Join-Path $dest 'scripts')
Copy-Item -LiteralPath 'assets/ui/index.html','assets/ui/scene.js','assets/ui/style.css' -Destination (Join-Path $dest 'assets/ui')
```

[Learn where Codex looks for skills and how to invoke them](https://learn.chatgpt.com/docs/build-skills)

## 5. Use your own material

| What you have | How to use it |
| --- | --- |
| A finished image or recording | Pass a local file to `--demo`. The renderer preserves its aspect ratio and plays video at its original speed. |
| An interactive page or animation | Pass a trusted offline HTML page to `--scene` to render the action frame by frame. |
| An existing project | Add a demo function to a working copy, or supply a recording with private details removed. |
| A personal theme | Use `--wallpaper` for a background image or video, `--avatar` for the attachment thumbnail, and `--attachment` for its display name. |
| A custom ending | End on the work by default, use `--home auto` for the simulated home screen, or pass a local image or video to `--home`. |

Use a short version of your request for the on-screen text. These commands assume you or your assistant have already prepared the corresponding local files.

```powershell
node scripts/render.cjs --lang en --demo "pointer-result.mp4" --prompt "Be my mouse pointer wherever I go." --highlight "mouse pointer" --output pointer.mp4 --sheet pointer.jpg
node scripts/render.cjs --lang en --scene "my-scene/index.html" --duration 6 --prompt "Make a startup animation." --highlight "startup animation" --home auto --output startup.mp4 --sheet startup.jpg
```

If you have no files yet, run the commands in section 4 or change just the text in the built-in sample.

```powershell
node scripts/render.cjs --lang en --clean --text-only --prompt "Make a startup animation." --highlight "startup animation" --output first.mp4
```

### Interface language

With the default `--lang auto`, any Han character in `--prompt` selects Chinese. Latin letters with no Han characters select English. If you omit the prompt or the language is unclear, the renderer uses Chinese. Set `--lang en` for English or `--lang zh` for Chinese to override detection.

This setting changes the simulated menus, buttons, hints, badges, home screen, and default text in the built-in sample. It leaves your prompt, filenames, recordings, wallpaper, and custom `--scene` content unchanged. For an all-English video, use English text and source material as well.

### Camera, timing, and audio

- The default export is an H.264 MP4 at 1920×1080 and 60 fps. Use `--draft` for 960×540 at 30 fps.
- The opening runs at 1.5× speed for about eight seconds. Use `--speed` to adjust it from 0.5× to 3×. The interface and wallpaper move together, and sound effects follow the clicks.
- Use `--duration` to set the showcase length in seconds. If it exceeds the source video’s length, the last frame holds. Use `--no-home` to skip the built-in sample’s home screen.
- Keep `--prompt` on one line, ideally 8–22 characters for Chinese text. The limit is 40 characters in any language, including spaces. For `--highlight`, copy an exact, continuous phrase from the prompt, including its capitalization.
- The default mix omits the source clip’s audio. Use `--music` for a local soundtrack, `--demo-audio` to keep only the clip’s own audio, or `--mute` for silence. Choose one of these options at a time.
- Use `--sheet` to save a nine-frame JPEG preview. The renderer checks frame count, timestamps, duration, and audio track presence, then decodes the full video before saving it. Existing output files are never overwritten.

### Command-line options

| Option | What it does |
| --- | --- |
| `--output` / `--sheet` | Name the new MP4 and optional JPEG contact sheet. |
| `--prompt` / `--highlight` | Set the on-screen text and the exact phrase to highlight. |
| `--lang` | Choose `auto` (default), `en` (English), or `zh` (Chinese) for the simulated interface. |
| `--speed` / `--duration` | Set the opening speed (0.5–3×) and showcase length (0.6–600 seconds). Trim or split longer footage. For shorter clips, use `--duration 0.6` to hold the last frame. |
| `--scene` / `--demo` | Choose a local HTML scene or an existing media file. Supply only one. |
| `--attachment` / `--avatar` | Set the attachment label and thumbnail. The file path stays off screen. |
| `--wallpaper` / `--model` | Set the background and the model name shown in the simulated interface. |
| `--home` / `--no-home` | Fade to the home screen or end on the work itself. |
| `--text-only` / `--clean` | Change only the default sample’s opening text or skip personal media presets. |
| `--draft` / `--work-dir` | Render a quick preview or choose the parent directory for temporary files. |
| `--music` / `--demo-audio` / `--mute` | Choose a soundtrack, the source clip’s audio, or silence. These options are mutually exclusive. |
| `--check` / `--help` | Check the rendering environment or show command-line help. |

### Build a custom scene

Add `window.renderDemo` to a trusted local HTML page. The renderer captures frames in parallel, so the same progress value should always produce the same picture. Draw each frame from the supplied values, independently of previous frames, the wall clock, and online services. Keep fonts, images, and sanitized data local.

```js
window.renderDemo = async ({ progress, time, duration, frame, fps, width, height }) => {
  // Progress runs from 0 to 1, inclusive. Time and duration are in seconds.
  document.querySelector('progress').value = progress
}
```

Place `<progress max="1"></progress>` in the page and render it with `--scene`. The progress bar will advance from 0% to 100%. For interactive projects, let the controls and the demo function share the same state logic. Only render HTML you wrote or reviewed.

## 6. Verification and privacy

Run `node scripts/render.cjs --help` for a bilingual summary of the options. Setup, rendering status, and common errors also appear in Chinese and English. On a new machine, check the environment and run the smoke tests from the repository root.

```powershell
node scripts/render.cjs --check
node scripts/smoke.cjs
```

Tests check both interface languages, click targets, highlighting, local footage, custom scenes, audio sync, chapter removal, and overwrite protection. Exports discard source chapters and metadata. Review private details visible or audible in the footage yourself. Inspect the contact sheet for readable text, accurate pointer placement, clipped edges, and a smooth transition to the home screen if you included one.

Keep personal media in the local `assets/media/` and `assets/ui/media/` directories. The repository ignores both directories, temporary frames, rendered videos, and caches. Before sharing a video, check that you have permission to use the assets and that the recording reveals no private information.

## 7. FAQ

**Do I need the original wallpaper?**

No. Use `--clean` to try the built-in sample without personal media, or pass your own image or video to `--wallpaper`. The `--model` option changes only the displayed model name. Your actual model stays the same.

**Why does the command line ask for a finished result when I can start with one sentence?**

Send that sentence to Codex. It creates the work before calling the renderer. When running the script directly, supply the result with `--scene` or `--demo`. Omit `--prompt` to try the default sample, or combine `--text-only` with `--prompt` to change only the sample’s opening text.

**Can I use any web page?**

You can record an ordinary page and pass the recording to `--demo`. Frame-by-frame rendering requires a trusted local copy that implements `window.renderDemo`. If loading fails, check for network dependencies and make sure the page can read images and fonts from its own folder or subfolders. Remove cookies, keys, and real customer data before using the page.

**What if the renderer cannot find a dependency?**

Run `node scripts/runtime.cjs --install` first. For nonstandard installation locations, set `CODEX_DEMO_BROWSER` and `CODEX_DEMO_FFMPEG` to the absolute paths of the browser and FFmpeg executables. Set `CODEX_DEMO_CACHE` to choose a different dependency cache directory.

**How do I check the finished work?**

Confirm that the commands succeeded, play the video from beginning to end, and check that the highlighted phrase is visible. Then open the standalone work and test the main interaction. Identify any simulated footage in the video description.

## Credits and license

The interface styling is adapted from [Codex Prism](https://github.com/XiGuaOhh/codex-prism), based on RMvdesi’s [Obsidian Prism](https://github.com/RMvdesi/obsidian-prism). This independent project has no official affiliation with or endorsement from OpenAI or either upstream project.

The code is licensed under [GPL-3.0-only](LICENSE). See the [modification and attribution notice](NOTICE) and [third-party notices](THIRD_PARTY_NOTICES.md). The license grants no rights to personal wallpapers, character artwork, music, or trademarks.
