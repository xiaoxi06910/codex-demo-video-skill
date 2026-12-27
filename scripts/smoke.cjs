// SPDX-License-Identifier: GPL-3.0-only
// Run from any directory. Only the isolated work folder is removed on exit.
'use strict';
const fs=require('node:fs');
const assert=require('node:assert/strict');
const path=require('node:path');
const {pathToFileURL}=require('node:url');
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
  return fail?r.stderr:r.stdout;
}
async function checkInterface(env){
  const browser=await env.chromium.launch({executablePath:env.browser,headless:true});
  try{
    const page=await browser.newPage({viewport:{width:1920,height:1080}});
    await page.goto(pathToFileURL(scene).href);
    for(const lang of ['zh','en','zh']){
      const snapshots=await page.evaluate(async lang=>{
        const rows=[];
        const targets={1.07:'.brand',1.87:'.choice:last-child',3.34:'.model',4.14:'#effort .caption',5.3:'.rowmodel',6.14:'.rail',7.5:'#infinity',9.375:'.placeholder',11.94:'#send-button'};
        for(const t of [0,1.07,1.65,1.87,2.52,3.34,4.14,4.98,5.3,6.14,6.5,6.85,7.25,7.5,7.81,9.375,11.1,11.94,13]){
          const attachment=lang==='en'?'White Dragon Girl.png':'白龙娘.png';
          const r=await window.renderFrame({mode:t===13?'home':'intro',time:t/1.5,media:false,lang,attachment});
          const get=s=>document.querySelector(s).getBoundingClientRect();
          const target=targets[t]&&get(targets[t]),p=get('#pointer');
          const hit=!target||(p.left>=target.left-5&&p.left<=target.right+5&&p.top>=target.top-5&&p.top<=target.bottom+5);
          const text=document.body.innerText;
          const file=get('#attachment');
          const clipped=(file.width>0&&(file.left<0||file.right>innerWidth))||
            [...document.querySelectorAll('.choice span,#status,.model em,#selected-model,.title span,#attachment-name')].some(n=>n.clientWidth&&n.scrollWidth>n.clientWidth+2);
          rows.push({t,hit,text,clipped,highlight:r.highlightShown});
        }
        return rows;
      },lang);
      for(const s of snapshots){
        const where=lang+' @ '+s.t;
        assert(s.hit&&!s.clipped,where);
        if(lang==='en')assert.doesNotMatch(s.text,/\p{Script=Han}/u,where);
        else assert(s.text.includes('新聊天'),where);
        if(s.t===7.81)assert(s.text.includes('Persistent'),where);
        if(s.t===11.1)assert.equal(s.highlight,lang==='en'?'startup animation':'启动动画',where);
        if(s.t===13)assert(s.text.includes(lang==='en'?'What should we build?':'我们要构建什么？'),where);
      }
    }
  }finally{await browser.close()}
}
async function run(){
  const env=require('./runtime.cjs').runtime();
  await checkInterface(env);
  assert.match(invoke(['--lang','invalid','--output','invalid.mp4'],true),/--lang/);
  assert.match(invoke(['--text-only','--prompt','做个流畅的启动动画。','--highlight','启动动画','--duration','1.2','--output','starter.mp4','--sheet','grid.jpg']),/lang=zh/);
  const starter=fs.readFileSync(path.join(temp,'starter.mp4'));
  assert(starter.length>10000);
  invoke(['--output','starter.mp4'],true);
  assert(fs.readFileSync(path.join(temp,'starter.mp4')).equals(starter));
  invoke(['--demo','starter.mp4','--highlight','absent','--prompt','test','--output','invalid.mp4'],true);
  assert.match(invoke(['--scene',scene,'--prompt','Make a startup animation.','--highlight','startup animation','--duration','2.5','--output','实例.mp4','--mute']),/lang=en/);
  const ff=env.ff;
  const call=args=>{
    const p=spawnSync(ff,['-hide_banner','-v','error','-nostdin',...args],{cwd:temp,windowsHide:true,maxBuffer:2000000});
    assert.equal(p.status,0,p.stderr?.toString());return p.stdout;
  };
  fs.writeFileSync(path.join(temp,'chapters.txt'),';FFMETADATA1\n[CHAPTER]\nTIMEBASE=1/1000\nSTART=0\nEND=800\ntitle=PRIVATE_SOURCE\n');
  call(['-i','starter.mp4','-itsoffset','0.4','-f','lavfi','-i','sine=frequency=440:sample_rate=48000:duration=0.5','-i','chapters.txt','-map_chapters','2','-map','0:v','-map','1:a','-c:v','copy','-c:a','aac','-t','1.2','delayed.mp4']);
  const tags=name=>call(['-i',name,'-f','ffmetadata','-']).toString();
  assert.match(tags('delayed.mp4'),/PRIVATE_SOURCE/);
  assert.match(invoke(['--lang','en','--demo','delayed.mp4','--duration','1.1','--wallpaper','grid.jpg','--demo-audio','--output','media.mp4']),/lang=en/);
  assert.doesNotMatch(tags('media.mp4'),/CHAPTER|PRIVATE_SOURCE/);
  const pcm=call(['-i','media.mp4','-vn','-ac','1','-ar','48000','-f','s16le','pipe:1']);
  let first=0;while(first<pcm.length/2&&Math.abs(pcm.readInt16LE(first*2))<200)first++;
  assert(Math.abs(first/48000-4.4)<.04,'原声音画时间差异常 / Unexpected audio offset.');
  for(const f of ['实例.mp4','media.mp4','grid.jpg'])assert(fs.statSync(path.join(temp,f)).size>10000);
  console.log('PASS · 双语界面、点击、场景、音画同步、章节清理和防覆盖 / Bilingual UI, click targets, scenes, audio sync, chapter removal and overwrite protection');
}
run().catch(e=>{console.error(e);process.exitCode=1}).finally(()=>{
  if(path.dirname(temp)===root&&path.basename(temp).startsWith('video-test-'))fs.rmSync(temp,{recursive:true,force:true,maxRetries:2});
});
