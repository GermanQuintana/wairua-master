/* Terminal del WAIRUA Hackatón 2027 con los tres animales de píxeles (perro, gato, conejo).
   Componente <wairua-terminal>; cada animal se toca para que juegue. Bilingüe con W.onLang. */
customElements.define('wairua-terminal',class extends HTMLElement{
 constructor(){
 super()
 const root=this.attachShadow({mode:'open'})
 root.innerHTML=`
 <style>
 :host{display:block;container-type:inline-size}
 article{background:#080f18;color:#e3edf8;border-radius:3cqw;overflow:hidden;box-shadow:0 2cqw 6cqw #10264420;font:2.38cqw/1.76 'SFMono-Regular',Consolas,'Liberation Mono',monospace;letter-spacing:-.04em}
 header{display:flex;align-items:center;background:#101b28;padding:2.1cqw 4cqw;border-bottom:1px solid #243241;gap:1.2cqw;color:#b9c9de;font-size:2.15cqw}
 b{width:1.55cqw;height:1.55cqw;border-radius:50%;background:#ff716d}b+b{background:#ffca64}b+b+b{background:#52e6aa}
 strong{margin:auto;font-weight:500;letter-spacing:.03em}
 button{background:none;border:none;color:#b5c7d8;cursor:pointer;padding:0;font:inherit;touch-action:manipulation}
 button:hover{color:#60ffd1}button:focus-visible{outline:2px solid #78ffe0;outline-offset:-2px}
 header button{width:6.9cqw;font-size:2.6cqw;line-height:1.45}
 section{padding:3cqw 4cqw 0}div{display:grid;grid-template-columns:3cqw 12cqw 1fr}
 div:before{content:'$';color:#59efb9;font-weight:bold}em{color:#66dafa;font-style:normal}
 footer{color:#90a4bc;margin-top:1cqw}i{display:inline-block;background:#60ecc0;width:1.15cqw;height:2.5cqw;vertical-align:middle}
 aside{position:relative;display:flex}canvas{width:100%;height:auto;image-rendering:pixelated;display:block}
 nav{position:absolute;inset:0;display:flex}nav button{flex:1}
 @container(max-width:440px){article{font-size:3.05cqw;line-height:1.65}div{grid-template-columns:4cqw 15cqw 1fr}header,header button{font-size:3cqw}section{padding:3cqw}div span{padding-bottom:1cqw}}
 </style>
 <article><header><b></b><b></b><b></b><strong data-es="~/wairua/hackatón-2027" data-en="~/wairua/hackathon-2027"></strong><button title="Pausar animación">Ⅱ</button></header>
 <section>
 <div data-es="equipo" data-en="team"> <span data-es="<em>clínica + universidad</em> · 3–5 personas" data-en="<em>clinic + university</em> · 3–5 people"></span></div>
 <div data-es="reto" data-en="challenge"> <span data-es="<em>un problema real de consulta o gestión</em>" data-en="<em>a real clinical or management problem</em>"></span></div>
 <div data-es="taller" data-en="workshop"> <span data-es="presencial · matrícula incluida" data-en="in person · fee included"></span></div>
 <div data-es="datos" data-en="data"> <span data-es="sintéticos o anonimizados" data-en="synthetic or anonymised"></span></div>
 <div data-es="entrega" data-en="deliver"> <span data-es="prototipo que funciona + 5 min de demo" data-en="working prototype + 5-min demo"></span></div>
 <footer><span data-es="# La IA propone, el veterinario decide" data-en="# AI proposes, the vet decides"></span> <i></i></footer></section>
 <aside><canvas width="240" height="66" aria-hidden="true"></canvas>
 <nav data-es-aria="Jugar con los animales" data-en-aria="Play with the animals"><button data-es-aria="Perro · buscar la pelota" data-en-aria="Dog · fetch the ball"></button><button data-es-aria="Gato · atrapar la mariposa" data-en-aria="Cat · catch the butterfly"></button><button data-es-aria="Conejo · saltar por la zanahoria" data-en-aria="Rabbit · jump for the carrot"></button></nav></aside></article>`
 const ctx=root.querySelector('canvas').getContext('2d')
 const palette={k:'#21192d',w:'#fffbeb',s:'#e3c9c4',o:'#ed8036',a:'#ffb44d',h:'#ffdc89',d:'#af4928',p:'#ff8c9b',r:'#f54563',m:'#42debd',b:'#208598',l:'#a796d9',v:'#8366ca',f:'#fff'}
 const rect=(x,y,w,h,c)=>{ctx.fillStyle=palette[c]||c;ctx.fillRect(Math.round(x),Math.round(y),w,h)}
 function sprite(x,y,map,flip=false){
 const rows=map.split('/')
 rows.forEach((row,j)=>[...row].forEach((c,i)=>{if(c!='.')rect(x+(flip?rows[0].length-i-1:i),y+j,1,1,c)}))
 }
 // Cabezas, orejas, colas y objetos dibujados a resolución nativa
 const dog=[
 '......kkkkkkk......',
 '...kkkooaawoookk...',
 '..kddoaaawwwaaodk..',
 '.kddoaaaawwwaaoodk.',
 'kddkoaaaawwwaaookdk',
 'kddkaaaaawwwaaaakdk',
 'kddkaaahawwwahaakdk',
 'kddkaaawwwwwwaaakdk',
 'kddkaaawwwwwwaaakdk',
 'kaaaaaawwwwwaaaaaak',
 'koaaawwwwwwwwwaaaok',
 'kwwwwwwwkkkwwwwwwwk',
 '.kwwwwwwwkwwwwwwwk.',
 '..kswwwkkkkkwwwsk..',
 '...ksswwrrrwwssk...',
 '....kkkkpppkkkk....',
 '........kkk........'].join('/')
 const cat=[
 '..kk...........kk..',
 '..kak.........kak..',
 '..khak.......kahk..',
 '..kppakkkkkkkappk..',
 '..kppoaodadoaoppk..',
 '..koaaaodadoaaaok..',
 '.kaaaaaaoaoaaaaaak.',
 '.kdoaaaaaaaaaaoddk.',
 'kaaaaaaawwwaaaaaaak',
 'kdoaaaawwwwwaaaoddk',
 'koaaaawwwwwwwaaaaok',
 '.kwwwwwwpppwwwwwwk.',
 '.kswwwwwwkwwwwwssk.',
 '..ksswwkkwkkwwssk..',
 '....ksssssssssk....',
 '.....kkkkkkkkk.....'].join('/')
 const rabbit='....kkkkkkkkk..../..kkwwwwwwwwwkk../.kwwwwwwwwwwwwwk./.kwwwwwwwwwwwwwk./kwwwwwwwwwwwwwwwk/kwwwwwwwwwwwwwwwk/kwwwwwwwwwwwwwwwk/kwwwwwwpppwwwwwwk/kswwwwwwkwwwwwwsk/.kswwwkkwkkwwwsk./..ksssssssssssk../...kkkkkkkkkkk...'
 const ear='.kkk./kwwwk/kwpwk/kwpwk/kwpwk/kwpwk/kwpwk/kwpwk/kspsk/.ksk.'
 const body='...kkkkkkkkk.../..koaaaaaaaok../.koawwwwwwwaok./.koawwwwwwwaok./koaawwwwwwwaaok/koaswwwwwwwsaok/kosswwwwwwwssok/kssssswwwsssssk/.kkkkkkkkkkkkk.'
 const paw='.kkk./kwwwk/kwssk/.kkk.'
 const carrot='....m.m/....bmm/..kkkb./.kahak./kaook../kaok.../kok..../kk.....'
 const heart='.rr.rr./rpprrrr/rrrrrrr/.rrrrr./..rrr../...r...'
 const {sin,PI,max,min,round}=Math
 const clamp=x=>max(0,min(1,x))
 const arc=x=>sin(PI*clamp(x))
 let time=0,paused=matchMedia('(prefers-reduced-motion: reduce)').matches
 let starts=[-.28, -5.3,-3.3]
 function draw(){
 const t=time
 const g=ctx.createLinearGradient(0,0,0,66)
 g.addColorStop(0,'#080f18');g.addColorStop(.7,'#10273b');g.addColorStop(1,'#184654')
 ctx.fillStyle=g;ctx.fillRect(0,0,240,66)
 for(let j=0;j<52;j++){
 const x=j*73%240,y=3+j*j*7%46,z=sin(t*3+j)
 rect(x,y,1,1,z>.4?'#8ecacb':'#365669')
 if(z>.75&&j%3===0){rect(x-1,y,3,1,'h');rect(x,y-1,1,3,'h')}
 }
 for(let x=0;x<240;x+=3){
 for(let q=0;q<2;q++){
 let y=round(49+q*6+3*sin(x*.1+q)+2*sin(x*.19)+sin(x*42))
 rect(x,y,3,66-y,q?'#145056':'#153746')
 }
 }
 rect(0,59,240,7,'#0c292e');rect(0,58,240,2,'#268274');rect(0,58,240,1,'#64d6a8')
 for(let j=0;j<70;j++){
 const x=j*47%240
 rect(x,61+j%5,2,1,'#155052')
 if(j%2) sprite(x,55-j%2,'..m./b.m./.bbm/.mb.')
 }
 for(const x of [6,17,75,82,151,167,221,233]){
 rect(x,54,1,4,'m');rect(x-1,53,3,1,x%2?'p':'w');rect(x,52,1,3,x%2?'p':'w');rect(x,53,1,1,'a')
 }
 for(let n=0;n<3;n++){
 let u=(t-starts[n])%6,base=[40,120,199][n]
 let run=n===0?arc(u/2.5):0
 let hop=n===2?arc(u/.73)+arc((u-.83)/.68):n===1?arc((u-.65)/.95):0
 let x=base+round(run*17+hop*(n===1?6:-5)),step=round(sin(u*23)*run)
 let y=58-round(hop*11)-Math.abs(step),bob=round(.67*sin(t*4+n*2))
 let happy=u>2.45&&u<3.45, blink=(t+n*.7)%3.1<.14||happy
 rect(x-10,58,20,2,'#103437');rect(x-7,60,14,1,'#143f40')
 if(n===0){
 for(let layer=0;layer<2;layer++)for(let j=0;j<10;j++){
 let a=x-7-j*.85,b=y-4-j*(.65+.46*sin(t*10))
 if(!layer)rect(a-1,b-1,5,5,'k');else rect(a,b,3,3,j>6?'w':'a')
 }
 if(u<2.5){
 const bx=base+29-10*clamp(u/1.2),by=51-13*Math.abs(sin(PI*u*1.6))*max(0,1-u/1.25)
 if(u<1.25)sprite(bx,by,'.kkkk./kmaamk/kammak/kaaaak/.kook./..kk..')
 }
 }else if(n===1){
 for(let layer=0;layer<2;layer++)for(let j=0;j<15;j++){
 let a=x+5+8*sin(j*.15),b=y-4-max(0,j-6)*1.6
 a+=sin(t*3)*max(0,j-8)*.55
 if(!layer)rect(a-1,b-1,5,5,'k');else rect(a,b,3,3,j>11?'w':j%5<2?'o':'a')
 }
 }else sprite(x+6,y-7,'.kkk./kwwwk/kwwwk/kwssk/.kkk.')
 sprite(x-7,y-10,n===2?body.replace(/[oa]/g,'s'):body)
 rect(x-6,y-10,13,3,'k');rect(x-5,y-10,11,2,['m','r','l'][n]);rect(x,y-8,2,2,'h')
 sprite(x-6,y-4+step,paw);sprite(x+2,y-4-step,paw)
 const hy=y-24+bob
 if(n===2){
 sprite(x-6,hy-4,ear)
 sprite(x+2+round(sin(t*4)),hy-4+(u>4&&u<4.6?4:0),ear)
 sprite(x-8,hy+4,rabbit)
 }else sprite(x-9,hy,n?cat:dog)
 if(n===0)for(let side of [-1,1]){
 const ex=x+(side===1?8:-12)
 sprite(ex,hy+3+step,'.kkk./kdddk/kdodk/kdodk/kdddk/kdddk/kdddk/kdddk/.kkk.')
 }
 for(const side of [-1,1]){
 let ex=x+side*5,ey=hy+8
 if(blink){rect(ex-1,ey+1,3,1,'k');rect(ex,ey,1,1,'k')}
 else {rect(ex-1,ey,3,3,'k');rect(ex-1,ey,1,1,'f')}
 rect(ex+side*2-1,ey+3,2,1,'p')
 if(n===1){rect(x+side*9-1,hy+11,3,1,'s');rect(x+side*10-1,hy+13,3,1,'s')}
 }
 if(n===0&&u>=1.25&&u<2.5)sprite(x-2,hy+13,'.kkkk./kmaamk/kammak/kaaaak/.kook./..kk..')
 if(n===1){
 let bx=base+14+6*sin(3*u),by=26+round(5*sin(5*u))
 sprite(bx,by,sin(t*20)>0?'ll...ll/lpl.lpl/.lvkvl./.p.k.p.':'.ll.ll./.lpkpl./..vkv..')
 if(u<2.2)sprite(x+8,y-10-round(6*hop),paw)
 }
 if(n===2){sprite(x-4,y-10+bob,carrot);sprite(x-6,y-8,paw);sprite(x+2,y-8,paw)}
 if(happy)sprite(x-3,hy-12-round((u-2.45)*5),heart)
 }
 root.querySelector('i').style.opacity=paused||t%1<.6?1:0
 }
 const toggle=root.querySelector('header button')
 function status(){toggle.innerHTML='<svg width="1em" height="1em" viewBox="0 0 16 16" fill="currentColor"><path d="'+(paused?'M4 1L15 8L4 15Z':'M3 2h3v12H3zM10 2h3v12h-3z')+'"/></svg>';toggle.title=paused?tx('Reanudar animación','Resume animation'):tx('Pausar animación','Pause animation');toggle.setAttribute('aria-label',toggle.title)}
 toggle.onclick=()=>{paused=!paused;status();draw()}
 root.querySelectorAll('nav button').forEach((btn,n)=>{btn.onclick=()=>{starts[n]=time;paused=false;status();draw()}})
 const tx=(es,en)=>window.W&&W.lang()==='en'?en:es
 const lang=()=>{root.querySelectorAll('[data-es]').forEach(el=>{const v=tx(el.dataset.es,el.dataset.en);if(el.tagName==='DIV')el.firstChild.textContent=v;else el.innerHTML=v});root.querySelectorAll('[data-es-aria]').forEach(el=>{const v=tx(el.dataset.esAria,el.dataset.enAria);el.setAttribute('aria-label',v);el.title=v});status()}
 if(window.W)W.onLang(lang)
 lang();draw()
 this.tick=()=>{if(!paused){time+=1/15;draw()}}
 }
 connectedCallback(){this.timer=setInterval(this.tick,1000/15)}
 disconnectedCallback(){clearInterval(this.timer)}
})
