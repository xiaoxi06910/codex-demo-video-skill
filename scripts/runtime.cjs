// SPDX-License-Identifier: GPL-3.0-only
'use strict';
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const {spawnSync} = require('node:child_process');
const cache = path.resolve(process.env.CODEX_DEMO_CACHE ||
  path.join(process.env.LOCALAPPDATA || process.env.XDG_CACHE_HOME ||
    path.join(os.homedir(), '.cache'), 'CodexDemoVideo', 'runtime-v1'));
const pwVersion = '1.66.1';
const binary = process.platform === 'win32' ? 'ffmpeg.exe' : 'ffmpeg';
const locate = (cmd) => {
  if (!cmd) return null;
  if (path.isAbsolute(cmd)) return fs.existsSync(cmd) ? cmd : null;
  return process.env.PATH.split(path.delimiter)
    .map(dir => path.join(dir, cmd)).find(f => fs.existsSync(f)) || null;
};
function findBrowser() {
  const options = [process.env.CODEX_DEMO_BROWSER];
  for (const root of [process.env.ProgramFiles, process.env['ProgramFiles(x86)'], process.env.LOCALAPPDATA].filter(Boolean)) {
    options.push(path.join(root, 'Google/Chrome/Application/chrome.exe'), path.join(root,'Microsoft/Edge/Application/msedge.exe'));
  }
  options.push('/Applications/Google Chrome.app/Contents/MacOS/Google Chrome','google-chrome','chromium','chromium-browser');
  return options.map(locate).find(Boolean);
}
function ffmpeg() {
  const home = path.join(cache, 'python/imageio_ffmpeg/binaries');
  const file = fs.existsSync(home) && fs.readdirSync(home).find(x => /^ffmpeg-(?:win|linux|macos)/.test(x));
  return locate(process.env.CODEX_DEMO_FFMPEG) || locate(path.join(cache, binary)) ||
    (file && path.join(home,file)) || locate(binary);
}
function playwright() {
  const dep = path.join(cache,'node_modules/playwright-core');
  if (fs.existsSync(path.join(dep,'package.json')) && require(path.join(dep,'package.json')).version === pwVersion) return dep;
}
function run(cmd, args) {
  const r = spawnSync(cmd,args,{stdio:'inherit',windowsHide:true});
  if (r.error || r.status !== 0) throw new Error('安装失败，请检查依赖和网络 '+(r.error?.message||''));
}
function install() {
  fs.mkdirSync(cache,{recursive:true});
  if (!playwright()) {
    const cli = path.join(path.dirname(process.execPath),'node_modules/npm/bin/npm-cli.js');
    const args = ['install','--prefix',cache,'--no-audit','--no-fund','--ignore-scripts','--no-update-notifier','playwright-core@'+pwVersion];
    if (fs.existsSync(cli)) run(process.execPath,[cli,...args]);
    else if (process.platform!=='win32') run('npm',args);
    else throw new Error('请安装带 npm 的 Node.js，或把 playwright-core 放入 '+cache);
  }
  if (!ffmpeg()) {
    const python = process.platform==='win32'?'python':'python3';
    run(python,['-m','pip','install','--disable-pip-version-check','--only-binary=:all:','--no-deps','--target',path.join(cache,'python'),'imageio-ffmpeg==0.8.2']);
  }
}
function runtime(){
  if (parseInt(process.versions.node,10)<20)throw Error('需要 Node.js 20 或更高版本');
  const ff=ffmpeg(), browser=findBrowser(), pw=playwright();
  if(!browser)throw Error('未找到 Chrome 或 Edge，请设置 CODEX_DEMO_BROWSER。');
  if(!pw||!ff)throw Error('缺少本地渲染依赖，请先执行 node scripts/runtime.cjs --install');
  const proc=spawnSync(ff,['-hide_banner','-encoders'],{encoding:'utf8',windowsHide:true});
  if(proc.status!==0||!proc.stdout.includes('libx264'))throw Error('请使用带 libx264 的 FFmpeg。');
  return {ff,browser,chromium:require(pw).chromium};
}
if(require.main===module){
  try{
    if(process.argv.includes('--install'))install();
    const {browser,ff}=runtime();
    console.log('环境就绪 | Node '+process.version+' | '+path.basename(browser)+' | '+path.basename(ff)+' | playwright-core '+pwVersion);
  }catch(e){console.error(e.message);process.exitCode=1}
}
module.exports={runtime};

