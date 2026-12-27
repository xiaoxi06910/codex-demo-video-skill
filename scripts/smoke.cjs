// SPDX-License-Identifier: GPL-3.0-only
// Run from any directory. Only the isolated work folder is removed on exit.
'use strict';
const fs=require('node:fs');
const assert=require('node:assert/strict');
const path=require('node:path');
const {spawnSync}=require('node:child_process');
const entry=path.join(__dirname,'render.cjs');
const scene=path.join(__dirname,'../assets/ui/index.html');
const root=path.resolve('work');
fs.mkdirSync(root,{recursive:true});
const temp=fs.mkdtempSync(path.join(root,'video-test-'));
function invoke(extra,fail=false) {
  const r=spawnSync(process.execPath,[entry,'--clean','--draft','--speed','3',...extra],{
    cwd:temp,encoding:'utf8',windowsHide:true,timeout:240000
  });
  if(r.error)throw r.error;
  assert.equal(r.status===0,!fail,r.stderr||r.stdout);
}
try{
  invoke(['--text-only','--prompt','做个流畅的启动动画。','--highlight','启动动画','--duration','1.2','--output','starter.mp4','--sheet','grid.jpg']);
  const starter=fs.readFileSync(path.join(temp,'starter.mp4'));
  assert(starter.length>10000);
  invoke(['--output','starter.mp4'],true);
  assert(fs.readFileSync(path.join(temp,'starter.mp4')).equals(starter));
  invoke(['--demo','starter.mp4','--highlight','absent','--prompt','test','--output','invalid.mp4'],true);
  invoke(['--scene',scene,'--prompt','做个干净的启动动画。','--highlight','启动动画','--duration','2.5','--output','实例.mp4','--mute']);
  const ff=require('./runtime.cjs').runtime().ff;
  const call=args=>{
    const p=spawnSync(ff,['-hide_banner','-v','error','-nostdin',...args],{cwd:temp,windowsHide:true,maxBuffer:2000000});
    assert.equal(p.status,0,p.stderr?.toString());return p.stdout;
  };
  call(['-i','starter.mp4','-itsoffset','0.4','-f','lavfi','-i','sine=frequency=440:sample_rate=48000:duration=0.5','-map','0:v','-map','1:a','-c:v','copy','-c:a','aac','-t','1.2','delayed.mp4']);
  invoke(['--demo','delayed.mp4','--duration','1.1','--wallpaper','grid.jpg','--demo-audio','--output','media.mp4']);
  const pcm=call(['-i','media.mp4','-vn','-ac','1','-ar','48000','-f','s16le','pipe:1']);
  let first=0;while(first<pcm.length/2&&Math.abs(pcm.readInt16LE(first*2))<200)first++;
  assert(Math.abs(first/48000-4.4)<.04,'原声音画时间差异常');
  for(const f of ['实例.mp4','media.mp4','grid.jpg'])assert(fs.statSync(path.join(temp,f)).size>10000);
  console.log('PASS · 通用样片、自定义网页、本地素材、中文路径、原声、无效参数和防覆盖');
}finally{
  if(path.dirname(temp)===root&&path.basename(temp).startsWith('video-test-'))fs.rmSync(temp,{recursive:true,force:true,maxRetries:2});
}
