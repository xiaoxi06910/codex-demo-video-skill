---
name: codex-demo-video
description: 用固定风格的 Codex 操作镜头加上为本次需求定制的成果演示，生成可直接播放的短视频。适用于“按之前那种风格做一条”“前面切 Codex，后面展示我的作品”“给这个功能做演示视频”等，也支持替换结果片段或只改一处文案。作品题材不限。用户只要作品而未要求视频、也未指定此技能时无需调用。 Create an MP4 from a Codex-style prompt and a custom result. Use it for product demos, recorded clips and new interactive projects.
---

# Codex 演示短片 · Codex Demo Video

**简体中文** · [English](#english)

## 简体中文

把用户的自然语言需求转成一条有结果的短片。**前段沿用演示风格，后段交给本次的作品。** 不需要用户选类别，也不要把示例中的角色、壁纸、台词或结尾强加给另一个题材。

如果用户已经在本轮指定这个仓库或技能，直接按其自然语言需求制作，不要求再输入一次技能名。只提供仓库链接并要求安装时，先验证安装，再按用户当轮提出的任务继续。

### 先确定要展示的结果

- 从请求里提取「做什么、哪一步最值得看、最后要看见什么」。一句话够用时直接开工。从用户的动词设计镜头，例如指针移动、悬停、点击时的变化。
- 用户给出真实录屏或成品时优先使用。剪辑需要理解视频内容时先看原片。仅有想法时，由你先把作品做出来并实际验证，再设计镜头。需要用户专属素材且手头没有时，集中问一次。没有录屏就说明是界面演绎，不声称真实操作或真实冷启动。
- 区分作品与短片。从零制作时默认交付独立可用的作品和 MP4，实测对应功能。用户明确只要视频或仅做现有素材剪辑时直接交付视频。视频里的成功画面不等于程序已经可用。没有要求时不要改用户系统、真实应用或快捷方式。
- 涉及原有项目时只读用户明确指向的素材。先在当前工作区的 work/ 下处理隐私，原始账号、会话、绝对路径、通知和密钥不要进画面。不要把个人素材上传到代码仓库。

### 把题材接到片头

用用户的语言写出具体成果。中文建议 8–22 字，中英文均最多 40 个字符。保留用户指定的原句。超过 40 字时，用一句不改变原意的短文案上屏。如果用户要求逐字展示，先和用户确认短版。选择一个准确的连续子串作蓝色强调，例如“做个启动动画，让白龙娘敲醒你。”可强调“启动动画”。片头只演示操作，不会操控真的 Codex。模型名为可改的演示文案。

让整条视频的语言一致。中文成片用 `--lang zh`，英文成片用 `--lang en`，包括模拟菜单、按钮、角标和首页。默认 `auto` 根据上屏文案判断，有汉字时用中文，含拉丁字母且无汉字时用英文，其他情况用中文。用户指定界面语言时以指定为准。为新做的成果、字幕和附件名使用对应语言。现成录屏、自选首页和用户原文不会自动翻译，交付前检查有无混用。

使用下面最简方式接入，题材由用户决定。

| 已有内容 | 如何处理 |
| --- | --- |
| 视频、动图、成品图片 | 用 `--demo`。先检查隐私，画面等比完整放入，默认展示到作品结束。静态图缺省展示约 5.33 秒。成果段限 0.6–600 秒，过长先剪出重点，过短可用 `--duration 0.6` 补足。 |
| 只有想法、需要展示交互或动态过程 | 在任务工作区为本次内容写一个独立 HTML 场景，用 `--scene` 逐帧渲染。见下方接口。 |
| 已实现的网页或工具 | 优先录制其真实行为，或对工作副本添加演示适配器，复用真实状态和渲染函数。不操作真实账号、不产生外部副作用。 |
| 想复用本机默认样片 | 不传 `--demo`、`--scene` 或新台词。仅改默认样片的台词时用 `--text-only --prompt "新文案"`。修改其他成片时复用上次的成果素材。 |

用户明确要复用个人版案例且素材可用时，指针演示用 `assets/media/pointer.mp4`，启动动画用 `assets/media/splash.mp4`。这两个路径都是可选的，本机没有时不要尝试联网寻找用户的私人素材。

### 制作

以下脚本路径均相对本 SKILL.md 所在目录。定位这个目录后用绝对路径执行脚本，输入输出参数按当前项目解析。不要修改已安装模板来保存单次需求。

```text
node "<技能目录>/scripts/render.cjs" --check
node "<技能目录>/scripts/render.cjs" --scene "work/result/index.html" --duration 6 --prompt "做个启动动画，让白龙娘敲醒你。" --highlight "启动动画" --output "outputs/demo.mp4" --sheet "work/scene-check.jpg"
node "<技能目录>/scripts/render.cjs" --demo "work/指针演示.mp4" --prompt "把自己变成我的鼠标指针吧，这样我走到哪儿，都有你陪着。" --highlight "鼠标指针" --output "outputs/指针演示.mp4" --sheet "work/pointer-check.jpg"
```

若检查提示缺依赖，使用 `node "<技能目录>/scripts/runtime.cjs" --install` 在用户缓存中安装渲染依赖。需要 Node.js 20+、Chrome 或 Edge、含 libx264 的 FFmpeg。仅首次安装依赖可能用到 npm 及 Python/pip。正常渲染不联网。用 `--help` 查看完整参数。

- 默认 1080p、60 fps。操作段 1.5 倍速约 8 秒，界面、动态背景和提示框共用镜头，成果原速全景。用 `--speed` 调整操作段，用 `--draft` 快速预览。要替换壁纸用 `--wallpaper`，可选附件缩略图用 `--avatar`。个人版会自动带入本机的壁纸、桌宠和配乐。不需要这些素材时用 `--clean`，此时仍可传入自己的文件。
- 作品默认全屏结束。用户希望回到首页时加 `--home auto` 或传入自己的脱敏首页图片或视频。首页整体淡入，不做缩圈或局部放大。需要保留录屏原声时用 `--demo-audio`，只用自选配乐时用 `--music`，完全静音用 `--mute`。
- 已有输出不会被覆盖。修改时输出新文件。用户只要求改一段时，保留约定不动的画面、时间点和声音，必要时用原片分段剪辑并核对。

### 自定义成果场景

只运行本次自己创建或审查过的离线 HTML。让页面在浏览器直接打开时可操作，并提供以下函数给视频渲染器。

```js
window.renderDemo = async ({ time, progress, frame, fps, width, height, duration }) => {
  // time 与 duration 单位为秒。progress 从 0 到 1，含首尾。
  // 根据绝对时间绘制完整一帧。多个页面并发取帧，不能依赖前一帧。
  drawResultAt(progress, width, height)
}
```

用本地相对资源，图片、字体和数据就绪后再返回。以传入进度控制动画和鼠标，避免依赖真实时间、网络、随机状态或未暂停的 CSS 动画。把关键变化放在中间，开头看清初态，结尾留出辨认结果的时间。见 [两条制作实例](EXAMPLES.md)。可以参考 assets/ui/scene.js 末尾的 renderDemo 接口，另起文件做用户自己的题材。

### 验收与交付

从零制作时先打开最终交付的作品文件，实测核心操作。打开九格图，另抽看高亮文案、发送与成果衔接、最后一帧。检查界面与作品语言是否一致、附件与文案是否完整、点击与目标是否对齐、有无旧主题闪回、实际效果是否符合请求。脚本还会检查帧时间戳、时长、音轨和全片解码。失败时修复并重跑。向用户提供成片链接和必要的作品链接，说明哪些镜头为演绎。除非明确要求，不要发布或发送给第三方。

## English

[简体中文](#简体中文) · **English**

Adapt the result to the request. Keep the Codex-style opening recognizable. There is no list of allowed project categories. If the user has already invoked the skill or pointed to this repository, act on the request in that same turn.

### Start with the result

1. Identify the artifact, the most revealing action and its visible outcome. Ask only for missing details that actually change the work. If the user supplies footage, review it before editing. When starting from an idea, build and test the artifact before making its demonstration.
2. Write a concrete on-screen prompt in the user's language, up to 40 characters. Highlight one exact substring. For a longer request, keep the meaning and shorten the on-screen line. If the user requires verbatim text exceeding 40 characters, agree on a shorter line first. Model names are illustrative. Describe the opening as a simulation. Never label it a recording of a real startup.
3. Keep private account data, chat history, local paths and secrets out of the frames. Work in a separate project folder. Never change a real app, system setting or shortcut merely to create a demonstration.
4. Match the interface, new artwork, captions and attachment labels to the requested language. Use `--lang en` for English or `--lang zh` for Chinese, including the simulated home screen. The default `auto` chooses Chinese for any Han text, English for Latin letters without Han text, and Chinese otherwise. Honor an explicit choice. Check the full video for unintended language switches. Existing footage, custom home screens and user-supplied text are preserved.

### Choose the right input

- Existing image, animation or recording: use `--demo`. Original aspect ratio is preserved. A still defaults to about 5.33 seconds. Trim or split footage longer than 600 seconds. Hold a shorter clip with `--duration 0.6` if needed.
- Custom visual or interactive result: create a reviewed local HTML file and pass it to `--scene`. Reuse actual interaction logic when possible. For a real recording, use the user's footage or a permitted capture.
- To edit only the default sample's line, use `--text-only --prompt "New line"`. For other projects, keep their existing result file. Do not automatically reuse a sample character for a new subject.

For the two personal demos, use local `assets/media/pointer.mp4` or `assets/media/splash.mp4` only when requested and available. Never fetch missing private assets or upload them to a repository. To replay the local default, omit `--prompt`, `--scene` and `--demo`.

Resolve scripts relative to this SKILL.md and input/output paths relative to the user's working directory. Never store task-specific edits in the installed skill.

```text
node "<skill>/scripts/render.cjs" --check
node "<skill>/scripts/render.cjs" --lang en --scene "work/result/index.html" --duration 6 --prompt "Make a startup animation." --highlight "startup animation" --output "outputs/demo.mp4" --sheet "work/check.jpg"
node "<skill>/scripts/render.cjs" --lang en --demo "work/pointer.mp4" --prompt "Turn yourself into my cursor." --highlight "cursor" --output "outputs/pointer.mp4" --sheet "work/pointer.jpg"
```

If dependencies are missing, run `node "<skill>/scripts/runtime.cjs" --install`. Node.js 20+, Chrome or Edge and FFmpeg with libx264 are required. Initial setup may use npm and Python/pip. Rendering is local. Use `--help` for options.

The default is 1080p at 60 fps. Use `--speed` to adjust the opening. A 1.5× opening lasts eight seconds, with UI, wallpaper and cursor moving together. Custom results play at normal speed in a full view. Use `--draft` to preview, `--wallpaper` for a background and `--avatar` for a thumbnail. Use `--clean` to skip local personal media. End on the result unless asked for a full-frame dissolve to `--home auto` or a sanitized home image or video. Choose one of `--demo-audio`, `--music` or `--mute` when the default soundtrack is unsuitable.

### Render and verify

For HTML, implement `window.renderDemo({time, progress, frame, fps, width, height, duration})`. Only render trusted, offline HTML. Make the standalone page interactive when needed. Time and duration use seconds. Progress includes both endpoints from 0 to 1. Render each complete frame from absolute progress, without relying on previous frames, timers, network calls or unseeded randomness. Wait for local assets and fonts. See [the two production examples](EXAMPLES.en.md) and the sample adapter in assets/ui/scene.js.

Test the final artifact. Check the storyboard, language consistency, text, attachment framing, click targets, transitions, final frame and audio sync. The renderer verifies timestamps, duration and decoding. Fix any observed failure and rerun. Preserve requested unchanged sections and use new output paths. Deliver the working artifact and video by default when creating something new, or just the video for a clip edit. Disclose simulated footage. Publish only on explicit request.
