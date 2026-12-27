# Codex Demo Video

**一句话提需求。前面演示操作，后面展示你的作品。**

只要能说明「做什么、展示哪一步」，就可以让 AI 开始工作。可以是网页里的一个交互、游戏里的一次操作、一段动画，也可以是你已经拍好的素材。没有题材菜单，不用手动写分镜。

**1080p / 60 fps**　·　**动态壁纸和界面同步缩放**　·　**中文高亮**　·　**本地渲染**

> 独立制作，和 OpenAI 没有官方隶属关系。片头为界面演绎，模型名和菜单用于叙事。Skill 不操作你的真实账号或 Codex 窗口。

## 1. 把这段话发给你的 AI

```text
请使用 https://github.com/xiaoxi06910/codex-demo-video-skill
检查并安装 codex-demo-video，已安装则复用。阅读 SKILL.md，
准备本地依赖并做一次环境检查。然后按以下需求直接制作并验收：
做个启动动画，让白龙娘敲醒你。
前半段保留 Codex 操作风格，后半段展示我给的角色素材做出的动画。
把可使用的作品和演示 MP4 都交给我。
```

**把需求换成你自己的那句话就行。** 没有角色素材时，可描述你想要的原创形象。想直接剪已有视频，也可以把录屏作为附件。私有仓库需要访问权限，或者下载 ZIP 解压后把本地目录交给 AI。不要把账号密码或访问令牌写入提示词。

这条用法需要能读取文件、生成代码并执行本地命令的 AI，例如 Codex。普通纯聊天界面可以帮你写需求，但不能替你在电脑上渲染视频。

## 2. 下次直接说需求

在新的 Codex 对话里输入 `$codex-demo-video`，接着说你想做的事。你不必预先提供代码、分镜或作品类型。本轮已选中技能的情况下，直接描述需求即可。

### 两个真实案例

**① 一句话让白龙娘住进鼠标里**

> 把自己变成我的鼠标指针吧，这样我走到哪儿，都有你陪着。

先做出实际可用的动态光标，再演示移动、悬停链接和不可用等状态。重点是看见操作时反馈如何变化。

**② 一句话制作启动动画**

> 做个启动动画，让白龙娘敲醒你。

先在输入框高亮「启动动画」，随后角色从图标后探头，爬上去敲两下，最后整屏淡入首页。

[查看这两次制作的分镜、素材准备、示例指令与验收方式](EXAMPLES.md)

案例只说明做法，不限制下一条视频。**你说目标，AI 设计适合它的展示方式。** 只改某处时可以说「保留前面的操作与声音，只换最后的展示」，不需要重写整份需求。

## 3. 运行时会发生什么

| 阶段 | 默认节奏 | 内容 |
| --- | --- | --- |
| 操作镜头 | 前 8 秒 | 从 ChatGPT 切到 Codex、选择模型、点亮持续模式、输入你的需求 |
| 作品展示 | 由作品决定 | 原速视频、图片，或 AI 新写的交互场景。作品完整入镜 |
| 片尾 | 按需开启 | 自选成果默认停在作品，或用 `--home` 整屏淡入首页 |

Codex 负责理解需求、制作和实测作品。脚本负责合成、预览与校验。从零制作时默认交付作品和视频。只想出片时可明确说明「只要视频」。

仓库只包含通用源码、说明和测试。**不用下载作者的私人素材。** 没准备素材时，直接用程序绘制的简洁启动画面也能试跑，个人版的角色、壁纸和音乐不会随仓库分发。

## 4. 手动安装和试跑

在 Windows 上准备 Node.js 20+（含 npm）和 Chrome 或 Edge。已有带 libx264 的 FFmpeg 即可使用。未安装 FFmpeg 时，依赖安装脚本需要 Python 3 与 pip 来获取二进制包。中文环境建议使用微软雅黑等完整中文字体。

从仓库根目录执行以下命令。依赖放在用户缓存目录，渲染阶段使用本地文件。

```powershell
node scripts/runtime.cjs --install
node scripts/render.cjs --check
node scripts/render.cjs --clean --draft --output demo.mp4 --sheet check.jpg
```

最后一行会生成一条短片和一张九格检查图。仓库不包含个人素材，无需另外下载私有壁纸或配乐。

### 安装到 Codex

将包含 `SKILL.md` 的目录安装为 `codex-demo-video`。以下 PowerShell 命令只复制技能所需文件，遇到同名安装会停止。若已从其他位置安装，无需重复安装。

```powershell
$dest = Join-Path $HOME '.agents\skills\codex-demo-video'
if (Test-Path -LiteralPath $dest) { throw '该技能已经存在，请先检查已有版本' }
New-Item -ItemType Directory -Path $dest -Force | Out-Null
Copy-Item -LiteralPath 'SKILL.md','agents','assets','EXAMPLES.md','scripts','LICENSE','NOTICE','THIRD_PARTY_NOTICES.md' -Destination $dest -Recurse
```

[Codex 技能目录和调用说明](https://learn.chatgpt.com/docs/build-skills)

## 5. 用自己的素材

| 想展示什么 | 推荐方式 |
| --- | --- |
| 现成图片或录像 | `--demo` 接本地文件。保留比例，视频按原速播放 |
| 可操作网页或动效 | `--scene` 接自制离线页面，逐帧复现操作 |
| 现有作品的细节 | 在工作副本增加演示函数或提供脱敏录屏 |
| 个人主题 | `--wallpaper` 换壁纸，`--avatar` 换附件缩略图 |
| 结尾 | 默认停在自选作品。用 `--home auto` 淡入模拟首页，或传入自己的首页画面 |

```powershell
node scripts/render.cjs --demo "我的指针演示.mp4" --prompt "把自己变成我的鼠标指针吧，这样我走到哪儿，都有你陪着。" --highlight "鼠标指针" --output pointer.mp4 --sheet pointer.jpg
node scripts/render.cjs --scene "我的场景/index.html" --duration 6 --prompt "做个启动动画，让白龙娘敲醒你。" --highlight "启动动画" --home auto --output startup.mp4 --sheet startup.jpg
```

以上两行需要你或 AI 先准备相应的本地文件。没有素材时直接运行第 4 节的命令，或试用 `node scripts/render.cjs --clean --text-only --prompt "请给我做一段启动动画。" --output first.mp4`。

### 镜头与声音

- 正片为 1920×1080、60 fps、H.264 MP4。草稿为 960×540、30 fps。
- 默认操作段以 1.5 倍速播放，约 8 秒。界面与背景同步移动，鼠标落点对齐音效。成果默认全景。
- 片头文案建议 8–22 字，最多 40 字。高亮词应为句中连续原文。
- 已有素材的声音默认不带入。需要指定配乐时用 `--music`。使用 `--demo-audio` 时只保留成果素材原声。静音用 `--mute`。
- `--sheet` 生成九格预览。导出前自动验证帧数、时间戳、音画时长和全片解码。已有文件不会被覆盖。

### 扩展新的题材

给受信任的本地 HTML 实现下面的函数。相同进度应绘制相同画面。渲染器并行取帧，避免依赖上一帧、真实时钟或在线接口。预先准备字体、图片和脱敏数据。

```js
window.renderDemo = async ({ progress, time, duration, frame, fps, width, height }) => {
  // 只需用绝对进度更新页面。下面示例让已有的进度条从 0 增至 100%。
  document.querySelector('progress').value = progress
}
```

在网页里使用 `<progress max="1"></progress>`，然后用 `--scene` 渲染该文件。交互项目可以让按钮与演示函数共享同一套状态逻辑。不要对来源不明的 HTML 直接执行渲染。

## 6. 验收与隐私

使用 `node scripts/render.cjs --help` 查看所有参数。切换机器时，先运行 `--check`，再运行 `node scripts/smoke.cjs` 验证通用片头、现有素材和自定义场景。手动看一遍九格图，检查字幕、鼠标、边缘和首页衔接。

个人素材仅放在本机的 `assets/media/` 和 `assets/ui/media/`。这两个目录、临时帧、成片和缓存均不纳入版本控制。对外发布视频前，请检查素材的使用范围和录屏中的私人信息。

## 7. 常见问题

**一定要有这台电脑的背景吗？**  
不需要。用 `--clean` 测试无素材模式，或把自己的图片、视频作为 `--wallpaper` 传入。模型名称由 `--model` 设置，改演示文字不会切换真实模型。

**只给一句提示词，为什么命令行要求成果？**  
请在 Codex 里对 AI 提需求。AI 会完成制作，再调用渲染器。直接运行脚本时，请提供 `--scene` 或 `--demo`。不传新文案可先试内置示例。只换默认示例的文案时，用 `--text-only` 和 `--prompt`。

**能用任意网页吗？**  
普通网页可以先录制。要逐帧合成，需要一个本地、可信的演示副本，实现 `window.renderDemo`。加载失败时先检查它是否依赖网络，以及图片、字体能否从页面所在目录读到。不要传含 Cookie、密钥或真实客户资料的网页。

**找不到运行环境怎么办？**  
先运行 `node scripts/runtime.cjs --install`。Chrome 或 FFmpeg 安装在特殊位置时，可用环境变量 `CODEX_DEMO_BROWSER` 和 `CODEX_DEMO_FFMPEG` 指定程序的绝对路径。用 `CODEX_DEMO_CACHE` 选择依赖缓存目录。

**如何确认交付结果？**  
检查命令是否成功、视频能否从头播放到尾、高亮词是否可见。接着打开网页验证按钮是否真的能用。若只是界面还原，请在介绍中明确说明。

## 来源与许可

界面样式改编自 [Codex Prism](https://github.com/XiGuaOhh/codex-prism)，上游为 RMvdesi 的 [Obsidian Prism](https://github.com/RMvdesi/obsidian-prism)。本项目是独立演示工具，与 OpenAI 及上游项目没有官方合作或背书关系。

代码适用 [GPL-3.0-only](LICENSE)。详见 [修改及归属声明](NOTICE) 和 [第三方声明](THIRD_PARTY_NOTICES.md)。该许可不授予任何个人壁纸、角色素材、配乐或商标的使用权。
