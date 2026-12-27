# How we made two White Dragon Girl demos

[简体中文](EXAMPLES.md) · **English**

Each of these projects started with a single sentence. Here are the prompts, the shots we chose, and what to check in the finished videos. The repository leaves out the original character art, music, wallpaper, and private videos. You can follow along with your own material.

**To work with Codex**, paste either prompt below after [setting up the skill](https://github.com/xiaoxi06910/codex-demo-video-skill/blob/main/README.en.md). The opening sequence simulates the Codex interface. You can ask for it in English or Chinese.

**To render a video yourself**, prepare the listed files first, substitute your filenames, then run the PowerShell command from the repository root. Use fresh output names on each run. The renderer limits the on-screen prompt to 40 characters, so the commands use shorter versions of the requests. The highlighted words must appear exactly as written in the on-screen prompt.

**To choose the interface language**, use `--lang en` for English, as in the commands below, or `--lang zh` for Chinese. The default, `--lang auto`, selects Chinese if `--prompt` contains any Chinese characters and English if it contains Latin letters but no Chinese characters. It falls back to Chinese if you omit the prompt or the language is unclear.

This setting covers the simulated menus, tooltips, buttons, badges, and home screen (`--home auto`). The renderer leaves your prompt and any text in your own videos, images, scenes, wallpaper, or home screen captures untranslated.

## 01 · Turn the White Dragon Girl into an animated Windows cursor

> Be my mouse pointer so you can keep me company wherever I go.

Start with a character image you have permission to use, or describe an original character. If you want the opening to match your desktop, include a screenshot with personal details removed. Otherwise, the built-in opening works on its own.

### Paste this into Codex

```text
$codex-demo-video Be my mouse pointer so you can keep me company wherever I go.
Use my character art to make a set of animated Windows cursors. Build and test
the cursors first. Then show how the character moves with the pointer, reacts
when I hover over a link, and signals that an action is unavailable.
Keep the original opening sequence in English. Move the wallpaper and interface
together. Highlight “mouse pointer” in blue. Give me the cursor files and the
demo video. Leave my Windows settings unchanged.
```

### Build the cursors and plan the shots

1. **Place the hotspot.** This is the exact pixel Windows uses to register a click. Check the cursor at the size you normally use. Keep the tip visible and the character clear of the target.
2. **Animate the states.** The original set covered 17 Windows cursor states. For a first pass, start with the ones you want to show.
3. **Film one continuous movement.** Start with the character beside the pointer. Move over a link, then over a disabled button. Give viewers time to see each change in the character’s pose.
4. **Compare the footage with the cursor files.** Check the hotspot, frame order, and transparent edges. Deliver the files without installing them. If you staged the interaction, label it as a simulation.

### Render the cursor demo

Prepare `pointer-result.mp4` with just the cursor footage. If your recording already has an intro, trim it off first so the opening plays only once. This example ends on the cursors, as the original did.

```powershell
node scripts/render.cjs --lang en --demo "pointer-result.mp4" --prompt "Be my mouse pointer wherever I go." --highlight "mouse pointer" --output pointer.mp4 --sheet pointer.jpg
```

Open `pointer.jpg` for a nine-frame preview, then play `pointer.mp4` to check the transitions. If the source clip has an audio track and you want to use it as the only soundtrack, add `--demo-audio` to the command before rendering.

## 02 · Give Codex a startup animation

> Make a startup animation where the White Dragon Girl taps you awake.

The first half of the request tells viewers what to expect. The second gives the character something to do. Time her reaction and the icon’s bounce to the same beat so each tap feels like it lands.

### Paste this into Codex

```text
$codex-demo-video Make a startup animation where the White Dragon Girl taps you awake.
Use my character design. Have her peek out from behind the icon, climb on top,
settle into a sitting position, and tap the icon twice.
Use the English interface and highlight “startup animation” in the opening.
As the camera zooms in on the menu, zoom the wallpaper with it. Keep the whole
icon in view throughout the animation, then fade to my home screen with all
personal details removed.
Deliver just the animation and the demo video. Leave the app unchanged.
```

### Plan the timing

| Time | Shot | What to check |
| --- | --- | --- |
| 0–2 s | Switch from ChatGPT to Codex. | The wallpaper, pointer, and menus move together. |
| 2–6 s | Open the reasoning settings and select Persistent mode. | Each click sound matches the pointer landing on its target. The text stays legible. |
| 6–8 s | Type and send the request. | The highlighted phrase stays on one line. Viewers have time to read the full sentence. |
| 8–13 s | Show the character climbing up and tapping twice. | The entire icon stays in frame. Each tap has a clear windup and rebound. |
| About 13–15 s | Fade the whole frame into the home screen. | The image never shrinks into a circle or cuts to black. Account details and chat history stay hidden. |

### Render the startup demo

Prepare the finished animation (`splash.mp4`), a home screen image with personal details removed (`home.png`), and a video wallpaper (`background.mp4`). A five-second animation matches the timeline above.

```powershell
node scripts/render.cjs --lang en --demo "splash.mp4" --home "home.png" --wallpaper "background.mp4" --prompt "Make a startup animation." --highlight "startup animation" --output startup.mp4 --sheet startup.jpg
```

Review `startup.jpg` for framing, then play `startup.mp4` to check the timing of the taps and the final fade.

**To test the transition before your artwork is ready**, run the following command after setup. It uses the included HTML scene to render a simple terminal startup graphic frame by frame, then fades into a simulated home screen. You can run it without supplying any media.

```powershell
node scripts/render.cjs --lang en --clean --scene assets/ui/index.html --duration 5 --home auto --prompt "Make a terminal startup animation." --highlight "startup animation" --output example.mp4
```

## Write your own request

Replace the bracketed text below, or say it all in one sentence. Codex can run the commands for you.

```text
$codex-demo-video Make [what you want to build and what it’s for].
Highlight [the key phrase in my request] in the opening, then show [one action and its result].
Keep [the style or assets I want to reuse] and deliver [the project files and MP4, or just the video].
```

[Back to the English guide](https://github.com/xiaoxi06910/codex-demo-video-skill/blob/main/README.en.md)
