// SPDX-License-Identifier: GPL-3.0-only
'use strict';
const fs = require('node:fs');
const path = require('node:path');
const {parseArgs} = require('node:util');
const {spawnSync} = require('node:child_process');
const {pathToFileURL} = require('node:url');
const {runtime} = require('./runtime.cjs');

const assets = path.resolve(__dirname, '../assets');
const ui = path.join(assets,'ui');
const mediaFile = name => path.join(assets,'media',name);
const has = f => Boolean(f && fs.existsSync(f) && fs.statSync(f).isFile());
const flags = Object.fromEntries([
  'output','demo','scene','prompt','highlight','speed','wallpaper','home','model','attachment',
  'avatar','music','duration','sheet','work-dir'
].map(key=>[key,{type:'string'}]));
for(const key of ['text-only','draft','mute','demo-audio','no-home','clean','check','help']) flags[key]={type:'boolean'};
const usage = [
 'node scripts/render.cjs --output demo.mp4 [--demo clip.mp4 --prompt "展示动态指针。"]',
 '  --text-only         只换预设片头文案，继续使用默认成果',
 '  --highlight TEXT    高亮文案中的短语，空字符串表示不高亮',
 '  --scene FILE        自己制作的离线 HTML 场景，按帧调用 renderDemo',
 '  --demo FILE         成果视频或静态图片，默认等比完整展示',
 '  --duration SEC      成果持续秒数，超出视频时长将停留在尾帧',
 '  --wallpaper FILE    动态或静态壁纸，使用同一镜头放大全部图层',
 '  --home FILE|auto    在成果后接自选或模拟首页。自选成果默认停在成果页',
 '  --speed NUM         操作段倍速，默认 1.5，范围 0.5 到 3',
 '  --model TEXT        界面演绎中高亮的模型名称',
 '  --avatar FILE       附件缩略图  --attachment TEXT  附件显示名',
 '  --music FILE        指定本地音轨，或 --demo-audio 只保留成果原声，或 --mute',
 '  --sheet FILE.jpg    另存九格预览图',
 '  --draft             快速预览 960×540 30 fps，默认 1920×1080 60 fps',
 '  --clean             不读取个人素材包，使用内置程序绘制示例',
 '  --work-dir DIR      临时目录的上级目录，默认当前目录下的 work',
 '  --check             检查本地渲染环境及素材'
].join('\n');

const number = (v,min,max,key) => {
  const n=Number(v);
  if(!Number.isFinite(n)||n<min||n>max)throw Error(key+' 需在 '+min+' 到 '+max+' 之间');
  return n;
};
function validateFile(v,kind){
  if(!v) return;
  const f=path.resolve(v);
  const ext=path.extname(f).toLowerCase();
  const still=['.jpg','.jpeg','.png','.webp','.bmp'].includes(ext);
  const movie=['.mp4','.m4v','.mov','.mkv','.webm','.avi','.gif'].includes(ext);
  const audio=['.wav','.flac','.aac','.m4a','.mp3','.opus','.ogg'].includes(ext);
  if(!has(f))throw Error('文件不存在 '+f);
  if(!(kind==='music' ? (audio||movie) : (still||movie)))throw Error('不支持这种素材格式 '+ext);
  return {f,still};
}
function command(ff,args,opts={}){
  const result=spawnSync(ff,['-nostdin','-hide_banner','-loglevel','error','-xerror','-y',...args.map(String)],{
    windowsHide:true,encoding:'utf8',maxBuffer:16*1024*1024,...opts
  });
  if(result.error||result.status!==0)throw Error(result.error?.message||String(result.stderr).slice(-1200)||'FFmpeg 返回 '+result.status);
  return result.stdout;
}
const fileInput = f => ['-protocol_whitelist','file,pipe','-i',f];
function probe(ff,src){
  if(src.still)return {};
  const proc=spawnSync(ff,['-hide_banner','-nostdin',...fileInput(src.f)],{windowsHide:true,encoding:'utf8'});
  const log=proc.stderr||'';
  const m=log.match(/Duration:\s*(\d+):(\d+):([\d.]+)/);
  const duration=m&&(+m[1]*3600 + +m[2]*60 + +m[3]);
  return {duration,audio:/Audio:/.test(log),video:/Video:/.test(log)};
}
function inputArgs(src,loop=false){
  if(src.still)return ['-loop','1','-framerate','30',...fileInput(src.f)];
  return [...(loop?['-stream_loop','-1']:[]),...fileInput(src.f)];
}
function outputFile(v,rx){
  const f=path.resolve(v);
  if(!rx.test(f))throw Error('检查输出扩展名 '+f);
  if(fs.existsSync(f))throw Error('输出已存在，请换一个文件名：'+f);
  return f;
}
const count=s=>[...new Intl.Segmenter('zh',{granularity:'grapheme'}).segment(s)].length;
function plan(a,ff){
  if(!a.output)throw Error('请用 --output 指定新 MP4 文件。');
  if(a.home&&a['no-home'])throw Error('--home 与 --no-home 不能同时使用');
  if([a.mute,a.music,a['demo-audio']].filter(Boolean).length>1)throw Error('请选择一种声音模式');
  if(a.scene&&a.demo)throw Error('成果只需提供 --demo 或 --scene 其中之一。');
  const scene=a.scene&&path.resolve(a.scene);
  if(scene&&(!has(scene)||!/[.]html?$/i.test(scene)))throw Error('请给出本地场景 HTML 文件。');
  const local=(!a.clean&&has(mediaFile('splash.mp4')));
  const preset=local&&has(mediaFile('preset.json'))?JSON.parse(fs.readFileSync(mediaFile('preset.json'),'utf8')):{};
  if(a['text-only']&&(a.demo||scene||!a.prompt))throw Error('--text-only 需要新文案，并且不能同时替换成果。');
  if(a.prompt&&!a['text-only']&&!scene&&!a.demo&&a.prompt!==preset.prompt)throw Error('自定义指令需要对应的成果。先制作或选择成果，再用 --demo 或 --scene 指定它。只改默认台词可用 --text-only。');
  const original=local&&!a.demo&&!scene;
  const speed=number(a.speed??1.5,.5,3,'--speed');
  const fps=a.draft?30:60, w=a.draft?960:1920,h=w*9/16;
  const demo=validateFile(a.demo||(original?mediaFile('splash.mp4'):null),'demo');
  const wall=validateFile(a.wallpaper||(!a.clean&&has(mediaFile('wallpaper.mp4'))?mediaFile('wallpaper.mp4'):null),'wallpaper');
  const home=validateFile(a.home==='auto'?null:a.home,'home'), avatar=validateFile(a.avatar,'avatar');
  const music=validateFile(a.music,'music');
  const details=demo?probe(ff,demo):{};
  let videoStart=0;
  if(a['demo-audio']&&details.audio){
    // Use one origin for the picture and sound. Preserve delayed audio starts.
    const probeFrame=spawnSync(ff,['-nostdin','-hide_banner',...fileInput(demo.f),'-an','-vf','showinfo','-frames:v','1','-f','null','-'],{encoding:'utf8',windowsHide:true});
    const match=probeFrame.stderr?.match(/pts_time:\s*(-?[0-9.]+(?:e[-+]?\d+)?)/i);
    if(!match||!Number.isFinite(Number(match[1])))throw Error('无法检查素材的首帧时间。');
    videoStart=Number(match[1]);
  }
  if(demo&&!demo.still&&!details.video)throw Error('成果文件没有可用的视频轨。');
  if(a['demo-audio']&&!details.audio)throw Error('成果素材不含音轨，请移除 --demo-audio。');
  if(a.duration===undefined&&demo&&!demo.still&&!original&&!details.duration)throw Error('无法获取视频时长，请使用 --duration 指定。');
  const demoSec=number(a.duration??(original?320/60:details.duration||320/60),.6,600,'成果秒数');
  const intro=Math.round(12*fps/speed), result=Math.round(demoSec*fps);
  const outro=a['no-home']||(!a.home&&(a.demo||scene))?0:Math.round(2.2*fps);
  const into=Math.round(8*fps/60),exit=outro?Math.round(22*fps/60):0;
  const total=intro+result+outro-exit;
  const example=original&&preset.prompt?preset.prompt:((scene||demo)?'把我的作品做成一段演示。':'做个启动动画，让终端亮起来。');
  const prompt=(a.prompt??example).trim();
  const highlight=a.highlight??(prompt.includes('启动动画')?'启动动画':'');
  if(!prompt||/[\r\n\t]/.test(prompt)||count(prompt)>40)throw Error('文案应为 1 到 40 个字的单行文本。');
  if(!prompt.includes(highlight))throw Error('高亮词必须在文案中出现。');
  const model=(a.model??'GPT-6.3 Astra').trim();
  const attachment=a.attachment??(avatar?'参考图.png':original?preset.attachment||'':'');
  if(!model||count(model)>18||/[\r\n\t]/.test(model))throw Error('请提供 1 到 18 字的单行模型名。');
  if(count(attachment)>24||/[\\/\r\n\t]/.test(attachment))throw Error('请使用不含路径的简短附件名。');
  const out=outputFile(a.output,/\.mp4$/i), sheet=a.sheet&&outputFile(a.sheet,/\.jpe?g$/i);
  const config={prompt,highlight,model,attachment,speed,defaultAvatar:original&&!a.attachment,timing:original&&prompt===preset.prompt?preset.timing:null,media:!a.clean&&has(path.join(ui,'media/avatar.png'))};
  return {a,videoStart,scene,w,h,fps,intro,result,outro,into,exit,total,wall,home,demo,original,avatar,music,config,out,sheet};
}
const sec=(n,fps)=>(n/fps).toFixed(8);
const fit=(w,h)=>'scale='+w+':'+h+':force_original_aspect_ratio=decrease:force_divisible_by=2,pad='+w+':'+h+':(ow-iw)/2:(oh-ih)/2:color=0x101526,setsar=1';
function prepareWalls(ff,p,tmp) {
  if(!p.wall)return;
  const {w,h,fps,wall,intro,outro,home}=p;
  const count=wall.still?1:(intro+(home?0:outro));
  const filter='fps='+fps+',scale='+w+':'+h+':force_original_aspect_ratio=increase,crop='+w+':'+h+',setsar=1';
  command(ff,[...inputArgs(wall,true),'-an','-vf',filter,'-frames:v',count,'-q:v',2,'-start_number',0,path.join(tmp,'w%d.jpg')]);
}
function encodeOpts(fps){
  return ['-an','-c:v','libx264','-threads',4,'-preset','veryfast','-crf',15,'-pix_fmt','yuv420p',
    '-colorspace','bt709','-color_primaries','bt709','-color_trc','bt709','-g',fps*2,'-movflags','+faststart'];
}
function encodeFrames(ff,p,tmp,name,n){
  command(ff,['-framerate',p.fps,'-start_number',0,'-i',path.join(tmp,name+'%d.png'),
    '-frames:v',n,'-vf','scale=in_range=full:out_range=tv:out_color_matrix=bt709,format=yuv420p',...encodeOpts(p.fps),path.join(tmp,name+'.mp4')]);
}
const dataUrl=(bytes,type='jpeg')=>'data:image/'+type+';base64,'+bytes.toString('base64');
async function draw(env,p,tmp){
  const {w,h,fps,wall,intro,result,outro,home,demo,config,avatar}=p;
  if(avatar)config.avatar=dataUrl(command(env.ff,[...fileInput(avatar.f),'-frames:v',1,'-vf','scale=160:160:force_original_aspect_ratio=increase,crop=160:160','-f','image2pipe','-vcodec','png','pipe:1'],{encoding:null}),'png');
  const jobs=[['intro',intro],['home',home?0:outro],['example',demo?0:result]];
  const browser=await env.chromium.launch({executablePath:env.browser,headless:true,args:[
    '--disable-background-networking','--disable-extensions','--disable-sync','--no-first-run','--hide-scrollbars'
  ]});
  try{
    async function offline(dir){
      const ctx=await browser.newContext({viewport:{width:w,height:h},deviceScaleFactor:1,locale:'zh-CN',serviceWorkers:'block',acceptDownloads:false});
      const bound=pathToFileURL(dir+path.sep).href;
      await ctx.route('**/*',r=>r.request().url().startsWith(bound)?r.continue():r.abort());
      await ctx.routeWebSocket(/.*/,socket=>socket.close());
      return ctx;
    }
    const ctx=await offline(ui);
    const sceneCtx=p.scene?await offline(path.dirname(p.scene)):null;
    if(sceneCtx){
      const check=await sceneCtx.newPage();
      await check.goto(pathToFileURL(p.scene).href);
      if(!await check.evaluate(()=>typeof window.renderDemo==='function'))
        throw Error('自定义场景应提供 window.renderDemo，详见 SKILL.md。');
      await check.close();
    }

    const schedule=jobs.flatMap(([name,n])=>Array.from({length:n},(_,i)=>({name,n,i})));
    let cursor=0,done=0;
    async function worker(){
      const page=await ctx.newPage(), client=await ctx.newCDPSession(page);
      page.on('pageerror',e=>console.error(e.message));
      await page.goto(pathToFileURL(path.join(ui,'index.html')).href);
      let shotPage, shotClient;
      while(cursor<schedule.length) {
        const {name,n,i}=schedule[cursor++];
        let capture=client;
        if(name==='example'&&sceneCtx){
          if(!shotPage){
            shotPage=await sceneCtx.newPage();
            shotClient=await sceneCtx.newCDPSession(shotPage);
            await shotPage.goto(pathToFileURL(p.scene).href);
            await shotPage.evaluate(()=>document.fonts.ready);
          }
          await shotPage.evaluate(async args=>{
            await window.renderDemo(args);
            await Promise.all([...document.images].filter(img=>img.src).map(img=>img.decode()));
          },{frame:i,time:i/fps,progress:i/(n-1),fps,width:w,height:h,duration:n/fps});
          capture=shotClient;
        }else if(name==='example'){
          await page.evaluate(({i,n})=>window.drawSample(i/n),{i,n});
        }else{
          const offset=wall?.still?0:i+(name==='home'?intro:0);
          const opts={...config,mode:name,time:name==='intro'?i*8/intro:i/fps,wall:wall?dataUrl(fs.readFileSync(path.join(tmp,'w'+offset+'.jpg'))):''};
          const checks=await page.evaluate(async args=>{
            const r=await window.renderFrame(args);
            const box=document.querySelector('#root').getBoundingClientRect();
            const plate=document.querySelector('#codex-prism-wallpaper-layer').getBoundingClientRect();
            return {...r,aligned:['x','y','width','height'].every(k=>Math.abs(box[k]-plate[k])<.15)};
          },opts);
          if(!checks.aligned||!checks.textFits)throw Error('镜头或文字越界，帧 '+i);
          if(name==='intro'&&opts.time>=7.25&&(!checks.promptComplete||checks.highlightShown!==config.highlight))throw Error('文案或高亮词没有完整显示，请检查高亮词与原句。');
        }
        const shot=await capture.send('Page.captureScreenshot',{format:'png',optimizeForSpeed:true,fromSurface:true});
        fs.writeFileSync(path.join(tmp,name+i+'.png'),Buffer.from(shot.data,'base64'));
        if(++done%100===0||done===schedule.length)console.log('UI '+done+'/'+schedule.length);
      }
    }
    await Promise.all([worker(),worker(),worker()]);
  }finally{await browser.close()}
  for(const [name,n] of jobs)if(n)encodeFrames(env.ff,p,tmp,name,n);
}



function compose(ff,p,tmp){
  const {w,h,fps,intro,result,outro,into,exit,total}=p;
  const file=name=>path.join(tmp,name+'.mp4');
  const A=sec(intro,fps),B=sec(intro+result-exit,fps);
  const args=['-filter_complex_threads',3,'-i',file('intro')];
  args.push(...(p.demo?inputArgs(p.demo):['-i',file('example')]));
  if(outro)args.push(...(p.home?inputArgs(p.home,true):['-i',file('home')]));
  const norm=(i,n,extra=0)=>'['+i+':v:0]fps='+fps+','+fit(w,h)+',format=yuv420p,'+
    'tpad=stop_mode=clone:stop='+n+',trim=end_frame='+(n+extra)+',settb=AVTB,setpts=PTS-STARTPTS';
  const filters=[
    norm(0,intro,into)+'[head]',norm(1,result)+'[body]',
    '[head][body]xfade=transition=fade:duration='+sec(into,fps)+':offset='+A+'[joined]'
  ];
  if(outro)filters.push(norm(2,outro)+'[home]',
    '[joined][home]xfade=transition=fade:duration='+sec(exit,fps)+':offset='+B+'[display]');
  filters.push((outro?'[display]':'[joined]')+'fps='+fps+',tpad=stop_mode=clone:stop=2,trim=end_frame='+total+',setpts=N/('+fps+'*TB)[out]');
  command(ff,[...args,'-filter_complex',filters.join(';'),'-map','[out]','-frames:v',total,...encodeOpts(fps),file('visual')]);
}
// Lightweight, locally synthesized interface sounds for custom and media-free runs.
function soundEffects(p,tmp){
  const sr=48000, frames=Math.round(p.total*sr/p.fps), buf=Buffer.alloc(frames*2);
  const tone=(start,hz,d,amp)=>{
    const a=Math.round(start*sr);
    for(let i=0;i<sr*d&&a+i<frames;i++){
      const t=i/sr;
      const v=amp*Math.exp(-6*t/d)*Math.min(1,t*1200)*Math.sin(2*Math.PI*hz*t);
      const off=(a+i)*2;
      buf.writeInt16LE(Math.max(-32768,Math.min(32767,Math.round(buf.readInt16LE(off)+v*32767))),off);
    }
  };
  for(const x of [1.07,1.87,3.34,4.14,5.3,6.14,7.5,9.375,11.94]){
    tone(x/p.config.speed,790,.052,.14);tone(x/p.config.speed,1720,.028,.055);
  }
  tone(7.5/p.config.speed,990,.28,.095);tone(7.5/p.config.speed+.055,1480,.35,.063);
  const n=Math.max(1,Math.min(12,count(p.config.prompt)));
  for(let i=0;i<n;i++)tone((9.48+1.07*i/Math.max(n-1,1))/p.config.speed,480+83*(i%3),.05,.086);
  if(p.original){
    tone(p.intro/p.fps+1.806,379,.18,.26);tone(p.intro/p.fps+2.306,259,.21,.30);
  }
  tone((p.intro+p.result-p.exit)/p.fps,740,.38,.072);
  const f=path.join(tmp,'sounds.pcm');fs.writeFileSync(f,buf);
  return ['-f','s16le','-ar',sr,'-ac',1,'-i',f];
}
function mux(ff,p,tmp,dest){
  const {a,total,intro,fps,original,music,config}=p, dur=total/fps;
  const args=['-i',path.join(tmp,'visual.mp4')];
  const exact=original&&config.speed===1.5&&!a.duration&&!a['no-home']&&has(mediaFile('mix.m4a'));
  const mixOut=(expr)=>['-filter_complex',expr+'[a]','-map','0:v:0','-map','[a]','-c:v','copy','-c:a','aac','-b:a','224k','-ar',48000,'-ac',2];
  const limit='atrim=duration='+dur.toFixed(7)+',afade=t=out:st='+Math.max(0,dur-.2).toFixed(6)+':d=0.2';
  if(a.mute)args.push('-map','0:v:0','-c:v','copy','-an');
  else if(a['demo-audio']){
    args.push(...fileInput(p.demo.f),...mixOut('[1:a:0]asetpts=PTS-('+p.videoStart+')/TB,aresample=48000:async=1:first_pts=0,atrim=duration='+sec(p.result,fps)+',asetpts=PTS-STARTPTS,adelay='+Math.round(48000*intro/fps)+'S:all=1,apad,'+limit));
  }else if(!music&&exact){
    args.push('-i',mediaFile('mix.m4a'),'-map','0:v:0','-map','1:a:0','-c','copy');
  }else{
    const track=music?.f||(!a.clean&&has(mediaFile('score.m4a'))?mediaFile('score.m4a'):null);
    args.push(...soundEffects(p,tmp));
    if(track){
      args.push('-stream_loop','-1',...fileInput(track),...mixOut('[2:a:0]aresample=48000,volume=0.72,atrim=duration='+dur.toFixed(6)+'[m];[m][1:a]amix=inputs=2:duration=longest:normalize=0,alimiter=limit=0.92:latency=1,'+limit));
    }else args.push(...mixOut('[1:a]'+limit));
  }
  args.push('-t',dur.toFixed(8),'-map_metadata','-1','-metadata','title=Codex 演示短片','-metadata','comment=界面演绎，操作段 '+config.speed+'×','-movflags','+faststart',dest);
  command(ff,args);
}
function verify(ff,p,out,sheet){
  const crc=command(ff,['-i',out,'-map','0:v:0','-c:v','copy','-f','framecrc','-']);
  const times=crc.split('\n').filter(s=>s.startsWith('0,')).map(s=>Number(s.split(',')[2])).sort((a,b)=>a-b);
  const unit=times[1]-times[0];
  if(times.length!==p.total||times[0]!==0||unit<=0||times.some((t,i)=>t!==unit*i))throw Error('视频时间戳或帧数异常');
  const metadata=probe(ff,{f:out});
  if(metadata.audio===!!p.a.mute||Math.abs(metadata.duration-p.total/p.fps)>.05)throw Error('音轨或时长异常');
  command(ff,['-i',out,'-map','0:v:0','-map','0:a?','-f','null','-']);
  if(sheet){
    const list=[.138,.215,.426,.67,.923].map(f=>Math.floor(f*p.intro));
    const end=p.result-p.exit;
    for(const x of [.29,.47,.81])list.push(p.intro+Math.floor(x*end));
    list.push(p.total-2);
    const filter="select='"+list.map(n=>'eq(n,'+n+')').join('+')+"',scale=480:270:flags=lanczos,tile=3x3";
    command(ff,['-i',out,'-an','-vf',filter,'-frames:v',1,'-q:v',2,sheet]);
  }
}
async function main(){
  const a=parseArgs({options:flags,strict:true}).values;
  if(a.help){console.log(usage);return}
  const env=runtime();
  if(a.check){
    const browser=await env.chromium.launch({headless:true,executablePath:env.browser});
    await browser.close();
    console.log('渲染环境可用，'+(has(mediaFile('splash.mp4'))?'本地个人素材可用':'无个人素材，将使用通用示例'));
    return;
  }
  const p=plan(a,env.ff);
  const root=path.resolve(a['work-dir']||'work');
  fs.mkdirSync(root,{recursive:true});
  const tmp=fs.mkdtempSync(path.join(root,'demo-video-'));
  try{
    const file=path.join(tmp,'demo.mp4'),sheet=p.sheet&&path.join(tmp,'sheet.jpg');
    console.log('模板 '+p.w+'×'+p.h+' '+p.fps+' fps | '+(p.total/p.fps).toFixed(2)+' 秒');
    prepareWalls(env.ff,p,tmp);
    await draw(env,p,tmp);
    console.log('合成前后画面和声音');
    compose(env.ff,p,tmp);mux(env.ff,p,tmp,file);
    console.log('正在核对全部 '+p.total+' 帧');
    verify(env.ff,p,file,sheet);
    for(const [from,to] of [[file,p.out],[sheet,p.sheet]]){
      if(!to)continue;
      fs.mkdirSync(path.dirname(to),{recursive:true});
      fs.copyFileSync(from,to,fs.constants.COPYFILE_EXCL);
      console.log(to);
    }
  }finally{
    if(path.dirname(tmp)===root&&path.basename(tmp).startsWith('demo-video-'))fs.rmSync(tmp,{recursive:true,force:true,maxRetries:2});
  }
}
main().catch(error=>{console.error('生成失败：'+error.message);process.exitCode=1});
