// Local, deterministic renderer. The 1920×1080 design space moves as a single plane.
(() => {
 const view=document.getElementById('viewport')
 const ico={split:'M5 3H19Q22 3 22 6V18Q22 21 19 21H5Q2 21 2 18V6Q2 3 5 3Z M9 3V21',left:'M15 6L9 12L15 18',right:'M9 6L15 12L9 18',min:'M5 12H19',resize:'M8 4H20V16M4 8H16V20H4Z',close:'M5 5L19 19 M19 5L5 19',down:'M7 10L12 15L17 10',new:'M19 13V18C19 20 18 21 16 21H6Q3 21 3 18V8Q3 5 6 5H11 M8 16L9 12L18 3Q19.5 1.5 21 3Q22.5 4.5 21 6L12 15Z',search:'M18 11A7.5 7.5 0 1 1 3 11A7.5 7.5 0 1 1 18 11M16 16L21 21',folder:'M3 5H9L12 8H21V19H3Z M3 10H21',grid:'M4 4H10V10H4Z M14 4H20V10H14Z M4 14H10V20H4Z M14 14H20V20H14Z',more:'M5 12H5.4 M12 12H12.4 M19 12H19.4',settings:'M12 3L16 5L20 6L21 12L20 17L15 20L9 21L4 18L2 12L4 6Z M15.5 12A3.5 3.5 0 1 1 8.5 12A3.5 3.5 0 1 1 15.5 12',terminal:'M4 4H20V20H4Z M8 9L11 12L8 15M13 15H16',laptop:'M3 5H21V17H3Z M1 20H23',plus:'M12 4V20M4 12H20',shield:'M12 2Q17 5 21 5V11Q20 18 12 22Q4 18 3 11V5Q7 5 12 2Z M8 11L11 14L16 9',mic:'M9 5A3 3 0 0 1 15 5V12A3 3 0 0 1 9 12Z M5 11Q5 18 12 18Q19 18 19 11M12 18V22',audio:'M3 9V15 M7.5 6V18 M12 3V21 M16.5 7V17 M21 10V14'}
for(let el of document.querySelectorAll('[data-i]'))el.outerHTML='<svg viewBox="0 0 24 24"><path d="'+ico[el.dataset.i]+'"/></svg>'
let rng=322;function rand(){return (rng=Math.imul(rng,1664525)+1013904223>>>0)/4294967296}
for(let i=0;i<108;i++){let f=document.createElement('i'),d=1+rand()*3;f.style.cssText='left:'+rand()*100+'%;top:'+rand()*100+'%;opacity:'+(rand()*.5+.15)+';width:'+d+'px;height:'+d+'px';document.querySelector('#stars').append(f)}

 const S=q=>document.querySelector(q)
 const host=S('#root'),brand=S('.brand'),pet=S('.pet'),wall=S('.cp-wp-media'),title=S('.title')
 const svg=(path,w=1.8)=>'<svg style="stroke-width:'+w+'" viewBox="0 0 24 24"><path d="'+path+'"/></svg>'
 const check=svg('M4 12L10 18L20 6',2.1),close=svg('M6 6L18 18M6 18L18 6')
 const art=new Map()
 const prism=S('#prism-mark')
 // Local art is optional. A clean installation can use the template without any assets.
 function loadAsset(path) {
   if(!art.has(path)){
     const img=new Image()
     img.src='media/'+path
     art.set(path,img.decode().then(()=>img).catch(()=>null))
   }
   return art.get(path)
 }
 async function applyArt(enabled,chat,s,custom,useDefaultAvatar){
   let [brandMark,terminal,prismMark,pixel,portrait]=enabled?
     await Promise.all([loadAsset(chat?'blossom.svg':'codex.svg'),loadAsset('codex.svg'),loadAsset('prism.svg'),
       loadAsset('pet'+petMap[Math.floor(s*10)%12]+'.png'),custom||!useDefaultAvatar?null:loadAsset('avatar.png')]):[]
   const renderSign=(el,img,alt)=>{
     if(img){
       const node=img.cloneNode()
       node.alt=''
       el.replaceChildren(node)
     }else el.textContent=alt
   }
   renderSign(S('#brand-sign'),brandMark,chat?'✦':'>_')
   renderSign(S('#title-sign'),terminal,'>_')
   const pending=[]
   for(const [el,img,src] of [[prism,prismMark],[pet,pixel],[avatar,portrait,custom]]){
     const url=src||img?.src
     el.hidden=!url
     if(url){
       if(el.src!==url)el.src=url
       pending.push(el.decode())
     }else el.removeAttribute('src')
   }
   await Promise.all(pending)
 }
 const model=S('.model'),msg=S('.placeholder'),voice=S('.voice')
 voice.id='send-button'
 const voiceIcon=voice.innerHTML
 S('.tools span').classList.add('approval')
 const approval=S('.approval')
 const arrow=svg('M12 21V3M4 11L12 3L20 11',2.3)
 const menuHTML='<div class="choice"><div><b>ChatGPT</b><span>创作、学习和探索</span></div>'+check+'</div><div class="choice"><div><b>Codex</b><span>构建、调试和发布</span></div></div>'
 const menuItems=['GPT-6.3 Astra','GPT-6.2 Sol','GPT-6.2 Astra','GPT-6.1 Terra','GPT-6.1 Sol','GPT-6 Astra','GPT-6 Sol','GPT-6 Terra']
 host.insertAdjacentHTML('beforeend','<div id="switch">'+menuHTML+'</div><div id="effort"><div class="flash">'+svg('M13 2L4 14H11L10 22L20 9H13Z')+'</div><div class="reset">'+svg('M3 4V10H9 M3 10A9 9 0 1 1 5 18')+'</div><h2></h2><div class="caption"></div><div class="rail"><div class="fill"></div><div class="slider"></div></div><div id="infinity">'+svg('M12 12C9 8 8 7 5 7C.5 7 .5 17 5 17C8 17 9 16 12 12C15 8 16 7 19 7C23.5 7 23.5 17 19 17C16 17 15 16 12 12')+'</div></div><div id="models"><div class="legend">选择模型</div><div class="default">默认</div><div class="note">推荐模型</div>'+menuItems.slice(0,7).map((name,i)=>'<div class="rowmodel"><span></span>'+(i===1?check:'')+'</div>').join('')+'</div><canvas width="220" height="210" id="feedback"></canvas><div id="pointer"><svg viewBox="0 0 26 38"><path d="M0 0L0 33L8 25L14 38L20 35L14 22L26 22Z" stroke="#1e2230" fill="white" stroke-width="2.1"/></svg></div>')
 S('.project').insertAdjacentHTML('beforeend','<div id="attachment"><img alt=""><span id="attachment-name"></span>'+close+'</div>')
 view.insertAdjacentHTML('beforeend','<div id="status">界面演绎　·　1.5×</div>')
 const flakes=S('#stars');flakes.id='flakes';view.insertBefore(flakes,host)
 const world=document.createElement('div')
 world.id='capture'

 view.insertBefore(world,document.getElementById("status"))
 world.append(wall.parentElement,flakes,host)
 const snow=[...flakes.children].map(n=>[n,parseFloat(n.style.left),parseFloat(n.style.top),parseFloat(n.style.opacity)])
 const slider=S('.slider'),fill=S('.fill')
 fill.innerHTML='<i></i>'.repeat(35)
 const grains=[...fill.children]
 const sat=x=>Math.max(0,Math.min(1,x)),smooth=x=>(x=sat(x),x*x*(3-2*x))
 const mix=(a,b,f)=>a+(b-a)*f
 function path(t,k){let j=1;while(j<k.length-1&&k[j][0]<t)j++;let a=k[j-1],b=k[j];let ratio=smooth((t-a[0])/(b[0]-a[0]));return a.slice(1).map((q,i)=>mix(q,b[i+1],ratio))}
 function show(elem,a){elem.style.display=a<=0?'none':'';elem.style.opacity=String(a)}
 function twirl(c,x,y,r,col,f){c.save();c.translate(x,y);c.scale(r,r);c.rotate(.75*f);c.fillStyle=col;c.beginPath();c.moveTo(0,-1);c.quadraticCurveTo(.14,-.1,.87,0);c.quadraticCurveTo(.14,.1,0,1);c.quadraticCurveTo(-.14,.1,-.87,0);c.quadraticCurveTo(-.14,-.1,0,-1);c.fill();c.restore()}
 const mouse=S('#pointer'),ring=S('#feedback'),ctx=ring.getContext('2d')
 const click=[1.07,1.87,3.34,4.14,5.30,6.14,7.50,9.375,11.94]
 function inputCursor(t,x,y,v){
  const dt=t-Math.max(-100,...click.filter(n=>n<=t+.00001))
  const scale=(t<8.7?.76:.94)*(dt<.18?1-.18*Math.sin(Math.PI*dt/.18):1)
  mouse.style.transform='translate('+x+'px,'+y+'px) scale('+scale+')'
  mouse.style.opacity=v
  ring.style.transform='translate('+(x-110)+'px,'+(y-105)+'px)'
  ctx.clearRect(0,0,220,210)
  if(dt>=0&&dt<.44){
    let a=dt/.44
    ctx.save();ctx.translate(110,105);ctx.globalAlpha=(1-a)*.94;ctx.strokeStyle='#6658ce';ctx.lineWidth=2.1
    ctx.beginPath();ctx.arc(0,0,7+33*(1-(1-a)**3),0,2*Math.PI);ctx.stroke()
    ctx.globalAlpha=.82*(1-a);ctx.strokeStyle='#fff';ctx.lineWidth=1;ctx.stroke();ctx.restore()
  }
  if(t>7.5&&t<8.22){
    let f=(t-7.5)/.72
    ctx.save();ctx.globalAlpha=Math.sin(Math.sqrt(f)*Math.PI)
    for(let j=0;j<13;j++){
      let angle=j*2.399,r=(.4+.6*Math.sin(j*4.7)**2)*(1-(1-f)**3)*54
      twirl(ctx,110+1425-x+r*Math.cos(angle),105+667-y+r*Math.sin(angle)*.72,2.5+3.5*Math.cos(j)**2,['#bd96ff','#5d66c3','#ffc569','#a5d9f6'][j%4],f)
    }
    ctx.restore()
  }
 }
 const split=new Intl.Segmenter('zh',{granularity:'grapheme'})
 const petMap=[0,0,0,3,3,5,6,7,7,5,5,5]
 const avatar=S('#attachment img')
 const caption=S('.caption')
 caption.innerHTML='<span id="selected-model"></span>'+svg('M9 6L15 12L9 18')
 const textBox=document.createElement('div'),caret=document.createElement('span')
 textBox.id='inputValue';caret.className='caret'
 const placeholder=document.createElement('span')
 const inputCaret=caret.cloneNode(false)
 // Only localize the template's labels. Prompts, filenames and footage stay intact.
 const englishLabels={
   '文件':'File','编辑':'Edit','视图':'View','窗口':'Window','帮助':'Help',
   '新聊天':'New chat','搜索':'Search','项目':'Projects','插件':'Plugins',
   '更多':'More','最近的聊天':'Recent chats','设置':'Settings',
   '此计算机':'This computer','选择项目':'Select project',
   '创作、学习和探索':'Create, learn, and explore',
   '构建、调试和发布':'Build, debug, and ship',
   '选择模型':'Select model','默认':'Default','推荐模型':'Recommended models'
 }
 const labels=[]
 const walker=document.createTreeWalker(host,NodeFilter.SHOW_TEXT)
 while(walker.nextNode()){
   const node=walker.currentNode
   if(Object.hasOwn(englishLabels,node.data))labels.push([node,node.data,englishLabels[node.data]])
 }
 let language=''
 const ui=(zh,en)=>language==='en'?en:zh
 function localize(lang){
   if(language===lang)return
   language=lang
   document.documentElement.lang=lang
   document.title=ui('Codex 演示短片','Codex Demo Video')
   for(const [node,zh,en] of labels)node.data=ui(zh,en)
 }
 let memo={}
 // Measure once at design resolution, before any CSS camera transform.
 function prepare(prompt,highlight,timing) {
   if(memo.prompt===prompt&&memo.highlight===highlight)return
   const segments=[...split.segment(prompt)]
   if(!segments.length||segments.length>40)throw new RangeError('请输入 1 到 40 个字的演示文案。 / Use 1–40 characters for the prompt.')
   const begin=highlight?prompt.indexOf(highlight):-1
   const parts=segments.map(({segment,index},j)=>{
     const blue=begin>=0&&index>=begin&&index<begin+highlight.length
     const glyph=document.createElement(blue?'em':'span')
     glyph.textContent=segment
     const when=timing?.length===segments.length?timing[j]:6.32+.716*j/Math.max(1,segments.length-1)
     return {glyph,when,segment,blue}
   })
   msg.replaceChildren(textBox)
   textBox.replaceChildren(...parts.map(p=>p.glyph),inputCaret)
   let size=27
   textBox.style.fontSize=size+'px'
   if(textBox.offsetWidth>885) {
     size=Math.min(27,Math.floor(27*881/textBox.offsetWidth))
     textBox.style.fontSize=size+'px'
   }
   const width=textBox.offsetWidth
   if(width>905)throw new Error('文字过宽，请缩短演示文案。 / The prompt is too wide. Shorten it.')
   memo={prompt,highlight,parts,width}
 }
 function paintText(time,chat,home) {
   const value={promptShown:'',highlightShown:'',promptComplete:false}
   if(home||time<6.25){
     placeholder.textContent=chat?ui('询问 ChatGPT','Ask ChatGPT'):ui('描述你想做的事','Describe what you want to build')
     caret.style.opacity=home?sat(Math.cos((time-.38)*5.56)*2.8+.64):1
     msg.replaceChildren(caret,placeholder)
   }else{
     if(!msg.contains(textBox))msg.replaceChildren(textBox)
     for(const {glyph,when,segment,blue} of memo.parts){
       const opacity=smooth((time-when+.023)/.055)
       glyph.hidden=!opacity
       glyph.style.opacity=opacity
       glyph.style.transform='translateY('+((1-opacity)*4)+'px)'
       if(opacity){
         value.promptShown+=segment
         if(blue)value.highlightShown+=segment
       }
     }
     value.promptComplete=value.promptShown===memo.prompt
     inputCaret.style.opacity=time<7.65||time>7.87?1:0
   }
   return value
 }
 function camera(t,chat,home) {
   if(home)return [0,0,1]
   const cameraPath=chat?[[0,960,540,1],[.35,952,536,1.008],[1.12,335,189,2.87],[1.84,322,182,2.995]]:
     [[1.87,322,182,2.995],[2.39,960,540,1],[2.57,960,540,1],[3.35,1308,662,2.67],[4.04,1286,642,2.90],[4.45,1280,488,2.055],[5.29,1280,488,2.18],[5.97,1293,652,3.02],[7.50,1290,645,3.20],[8.57,1289,644,3.26],[9.44,1107,667,1.77],[10.15,967,663,2.12],[10.87,959,657,2.33],[11.23,948,657,2.31],[11.90,1110,661,1.73],[12.75,1110,661,1.73]]
   let [x,y,z]=path(t,cameraPath)
   if(t>=9.375){
      // Allow the long sentence to finish without the camera cutting its last glyph.
      z=Math.min(z,1660/memo.width)
      x=Math.max(x,660+memo.width-855/z)
   }
   let ox=Math.min(0,Math.max(1920*(1-z),960-z*x))
   let oy=Math.min(0,Math.max(1080*(1-z),540-z*y))
   if(t<2.57){ox=0;oy=0}
   return [ox,oy,z]
 }
 function cursor(t,z,chat,bar,E) {
   let [mx,my]=chat?path(t,[[0,876,318],[1.02,160,78],[1.16,160,78],[1.71,147,227],[1.87,147,227]]):
    path(t,[[1.87,147,227],[2.58,986,550],[3.29,1419,738],[3.49,1419,738],[4.02,1315,621],[4.20,1315,621],[4.65,1236,439],[4.8,1236,439],[5.16,1230,400],[5.29,1230,400],[6.08,1221,667],[6.14,1221,667],[7.13,1369,667],[7.46,1425,667],[7.74,1425,667],[8.39,1441,653],[8.67,1437,655],[9.3,701,648],[9.50,701,648],[10.22,952,620],[10.89,1108,627],[11.82,1550,738],[12.16,1550,738]])
   if(t>=1.87&&t<2.58){
     mx=mix(147*2.995,986,E(1.87,2.58))/z
     my=mix(227*2.995,550,E(1.87,2.58))/z
   }
   if(t>6.14&&t<7.13)mx=1112+bar
   if(t>10.8&&memo.width>446)my=674+64*E(11.34,11.82)
   const vis=1-E(9.42,9.49)+E(10.98,11.40)
   inputCursor(t,mx,my,vis)
 }
 function localImage(data) {
   if(typeof data!=='string'||!/^data:image\/(jpeg|png|jpg|webp|avif|gif);base64,/i.test(data))throw new Error('请传入 JPEG、PNG 或 WebP 等本地图像数据。 / Supply local image data such as JPEG, PNG or WebP.')
   return data
 }
 function menus(t,selected,E) {
   const others=menuItems.filter(label=>label!==selected)
   const previous=selected==='GPT-6.2 Sol'?menuItems[0]:menuItems[1]
   const options=[selected,previous,...others.filter(label=>label!==previous)]
   const choice=t<6.44?ui('中','Medium'):t<6.7?ui('高','High'):t<7.04?ui('极高','Extra high'):t<7.5?'Ultra':ui('持续','Persistent')
   const current=t<5.3?previous:selected
   S('#model-label').textContent=current
   model.querySelector('em').textContent=choice
   show(S('#switch'),E(1.04,1.14)*(1-E(1.92,2.025)))
   S('#switch').style.transform='scale('+(.95+.05*E(1.05,1.16))+')'
   S('.choice:last-child').classList.toggle('hot',t>1.44)
   const open=E(3.34,3.46)*(1-E(8.77,9.11))
   show(S('#effort'),open)
   S('#effort').style.transform='scale('+(.94+.06*open)+')'
   S('#effort h2').textContent=t<7.5?choice:ui('持续  ·  Persistent','Persistent')
   S('#selected-model').textContent=t>=7.5?ui('使用额度消耗更快','Uses your quota faster'):current
   caption.querySelector('svg').style.display=t>=7.5?'none':''
   const bar=280*(.39+.53*E(6.12,7.13))
   fill.style.width=bar+'px';slider.style.left=bar+'px'
   if(open>0)for(let [j,el]of grains.entries()){
     let r=1.2+(j%3)*.9
     el.style.cssText='width:'+r+'px;height:'+r+'px;left:'+((j*37.6+24*t)%(bar-15)+6)+'px;top:'+(16+Math.sin(5*t+j*8)*11)+'px;opacity:.54'
   }
   S('#infinity').classList.toggle('active',t>=7.5)
   const select=E(4.14,4.23)*(1-E(5.29,5.35))
   show(S('#models'),select)
   S('#models').style.transform='scale('+(.974+.026*select)+')'
   document.querySelectorAll('.rowmodel').forEach((row,j)=>{
     row.querySelector('span').textContent=options[j]
     row.classList.toggle('hot',j===(t>4.83?0:1))
   })
   return bar
 }
 window.renderFrame=async function(config={}){
   localize(config.lang==='en'?'en':'zh')
   const {mode='intro',time=0,wall:source,avatar:image,model:selected='GPT-6.3 Astra',prompt=ui('做个启动动画，让终端亮起来。','Make a terminal startup animation.'),highlight=ui('启动动画','startup animation'),attachment='',speed=1.5}=config
   const home=mode==='home',s=Math.max(0,Number(time)),t=home?12:1.5*s,chat=t<1.87
   if(!['intro','home'].includes(mode)||!Number.isFinite(s))throw new Error('无效画面或时间 / Invalid frame or time.')
   const E=(a,b)=>smooth((t-a)/(b-a))
   const factor=Math.min(window.innerWidth/1920,window.innerHeight/1080)
   view.style.transform='scale('+factor+')'
   if(source)wall.src=localImage(source)
   else wall.removeAttribute('src')
   wall.style.display=source?'':'none'
   wall.parentElement.style.background=source?'':'radial-gradient(ellipse at 82% 4%,#cbc8f8 0%,transparent 62%),radial-gradient(ellipse at 2% 100%,#a7d6ff 0%,transparent 64%),linear-gradient(135deg,#d4e6fb,#fff8fc 60%,#efddfd)'
   const custom=attachment&&image?localImage(image):null
   await Promise.all([source&&wall.decode(),applyArt(config.media!==false,chat,s,custom,config.defaultAvatar),document.fonts.ready])
   for(let [j,[el,x,y,op]]of snow.entries()){
     el.style.top=((y+s*(1.7+j%7*.27))%101)+'%';el.style.left=(x+.31*Math.sin(s*1.2+j))+'%';el.style.opacity=op*(.87+.13*Math.sin(2*s+j))
   }
   host.classList.toggle('is-chat',chat)
   host.classList.toggle('home',home)
   S('#brand-name').textContent=chat?'ChatGPT':'Codex'

   S('.title span').textContent=chat?ui('今天有什么安排？','What’s on your mind today?'):ui('我们要构建什么？','What should we build?')
   title.style.opacity=home?1:chat?1-E(.50,.86):E(2.165,2.40)*(1-E(2.73,3.10))
   approval.childNodes[1].textContent=chat?ui('工具','Tools'):ui('自动批准','Auto-approve')
   const bar=menus(t,String(selected),E)
   const k=home||!attachment?0:E(9.34,9.68)
   S('#attachment-name').textContent=String(attachment).split(/[\\/]/).pop()
   show(S('#attachment'),k)
   S('#attachment').style.transform='translateY('+((1-k)*7)+'px)'
   if(!home)prepare(String(prompt),String(highlight||''),config.timing)
   const val=paintText(s,chat,home)
   const hot=!home&&s>=6.425
   voice.classList.toggle('hot',hot)
   voice.innerHTML=hot?arrow:voiceIcon
   voice.style.transform=home?'none':'scale('+((1+.13*E(11.325,11.82))*(1-.09*Math.sin(Math.PI*sat((t-11.94)/.21))))+')'
   const [ox,oy,z]=camera(t,chat,home)
   world.style.transform='translate('+ox+'px,'+oy+'px) scale('+z+')'
   mouse.style.display=ring.style.display=home?'none':''
   if(!home)cursor(t,z,chat,bar,E)
   S('#status').textContent=ui('界面演绎　·　','Simulation  ·  ')+Number(speed)+'×'
   show(S('#status'),home?0:1-E(11.625,12.12))
   const r=textBox.getBoundingClientRect()
   const textFits=home||s<6.25||(r.left>=0&&r.right<=innerWidth&&r.top>=0&&r.bottom<=innerHeight)
   if(!textFits)throw new Error('文案超出画面，请缩短文案 / The prompt exceeds the frame. Shorten it.')
   return {mode,time:s,scale:z,zoomBounds:[ox,oy],...val,textFits}
 }
})()


// A media-free result for a new checkout. No photos, icons or music required.
window.drawSample = function(phase) {
  let canvas=document.querySelector('#sample');
  if(!canvas){
    canvas=document.createElement('canvas');
    canvas.id='sample';canvas.width=innerWidth;canvas.height=innerHeight;
    canvas.style.cssText='position:fixed;inset:0;z-index:10000;pointer-events:none';
    document.body.append(canvas);
  }
  const g=canvas.getContext('2d'),pi=Math.PI;
  const smooth=x=>{x=Math.min(1,Math.max(0,x));return x*x*(3-2*x)};
  g.setTransform(canvas.width/1920,0,0,canvas.height/1080,0,0);
  const bg=g.createLinearGradient(0,0,1920,1080);
  bg.addColorStop(0,'#d9ecff');bg.addColorStop(.45,'#f9faff');bg.addColorStop(1,'#f5def9');
  g.fillStyle=bg;g.fillRect(0,0,1920,1080);
  g.translate(960,526);
  for(let i=0;i<3;i++){
    g.save();g.rotate(-.35+i*.15);
    g.strokeStyle='rgba(122,114,220,.18)';g.lineWidth=2;
    g.beginPath();g.ellipse(0,0,590+i*42,148+i*29,0,0,2*pi);g.stroke();
    const a=phase*2*pi+i*2;
    g.fillStyle=['#85b5f7','#a497ff','#edafc3'][i];
    g.beginPath();g.arc((590+i*42)*Math.cos(a),(148+i*29)*Math.sin(a),8,0,2*pi);g.fill();
    g.restore()
  }
  const z=.55+.45*smooth(phase*6);
  g.scale(z,z);
  g.shadowColor='#3f3b7d38';g.shadowBlur=38;g.shadowOffsetY=17;
  g.fillStyle='#fff';g.beginPath();g.roundRect(-171,-145,342,290,72);g.fill();g.shadowColor='transparent';
  const ink=g.createLinearGradient(-100,0,100,0);
  ink.addColorStop(0,'#3677d9');ink.addColorStop(1,'#966ee2');
  g.strokeStyle=ink;g.lineWidth=19;g.lineCap='round';g.lineJoin='round';
  g.beginPath();g.moveTo(-87,-52);g.lineTo(-30,0);g.lineTo(-87,52);
  g.globalAlpha=smooth((phase-.05)*5);g.stroke();
  g.globalAlpha=(.54+.46*Math.cos(phase*10*pi))*smooth((phase-.16)*7);
  g.beginPath();g.moveTo(4,52);g.lineTo(82,52);g.stroke();
  g.globalAlpha=1;g.lineWidth=8;
  g.beginPath();g.moveTo(-110,228);g.lineTo(-110+220*smooth(phase*1.25),228);g.stroke();
};


// This is also a minimal example of the external scene API.
window.renderDemo = ({progress}) => window.drawSample(progress);
