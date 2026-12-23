const $=s=>document.querySelector(s),stage=$('main'),panel=$('dialog');
const products=[
 ['rose','Rose','Serum','Hydrating facial serum',[248,213,215],0],
 ['vitamin-c','Vitamin','C','Brightening facial serum',[255,223,191],37],
 ['hydra','Hydra','Serum','Moisture replenishing serum',[200,235,241],-154],
 ['lavender','Lavender','Repair','Restorative night serum',[229,215,247],-78]
];
const bottles=products.map(([file,title,line])=>{
 const el=document.createElement('div');el.className='bottle';el.hidden=true;
 el.innerHTML='<img alt="'+title+' '+line+'" src="aera/'+file+'.png">';stage.prepend(el);return el
});
const reduce=matchMedia('(prefers-reduced-motion: reduce)');
let paused=reduce.matches,cur=0,target=0,shown=0,time=0,travel=0,bug,phase=0,dirty=true;
const items=[0,0,0,0],end=products.length-1;
const mix=(a,b,t)=>a+(b-a)*t;
function smooth(a,b,x){let t=Math.max(0,Math.min(1,(x-a)/(b-a)));return t*t*(3-2*t)}
function info(i){
 shown=i;const [,name,last,detail]=products[i];
 $('h1').innerHTML=name+' <i>'+last+'</i>';$('p').textContent=detail+' · 30 ml';
 $('#num').textContent='0'+(i+1);
}
function project(el,x,y,w,opacity){
 el.hidden=opacity<=0;if(el.hidden)return;
 el.style.width=w+'px';el.style.opacity=opacity;
 el.style.transform='translate3d('+(x-w/2)+'px,'+(y-w*.061)+'px,0)';
}
function draw(dt){
 const w=stage.clientWidth,h=stage.clientHeight,portrait=innerWidth<=innerHeight;
 const size=portrait?Math.min(.316*h,.55*w):Math.min(.409*h,.308*w);
 const x=w*(portrait?.5:.685),y=h*(portrait?.235:.62)-size*(portrait?0:.63);
 const t=travel,k=smooth(.16,.88,t),arc=Math.sin(Math.PI*smooth(0,1,t));
 const old=products[cur],next=products[target],distance=Math.min(w*(portrait?.55:.375),size*1.95);
 const offset=distance,drop=size*.055*arc,scale=size*(1-.14*arc),pan=portrait?0:w*.17*arc*arc;
 project(bottles[cur],x-pan-offset*k,y+drop,scale,1-smooth(.48,.68,t));
 if(target!==cur)project(bottles[target],x-pan+offset*(1-k),y+drop,scale,smooth(.32,.52,t));
 const transition=smooth(.2,.84,t);
 document.body.style.backgroundColor='rgb('+old[4].map((a,i)=>mix(a,next[4][i],transition)).join(',')+')';
 if(shown!==(t<.5?cur:target))info(t<.5?cur:target);
 const copy=$('#copy'),fade=1-smooth(.13,.39,t)+smooth(.64,.9,t);
 copy.style.opacity=fade;copy.style.translate='0 '+((t<.5?-1:1)*(1-fade)*28)+'px';
 copy.inert=fade<.45;
 const energy=smooth(.055,.235,t)*(1-smooth(.765,.945,t));
 const motion=energy*(1-.45*smooth(.57,.63,t)*(1-smooth(.66,.73,t)));
 phase+=dt*2*Math.PI*(4.95+1.1*Math.cos(2*Math.PI*t)+.6*Math.sin(5*Math.PI*t));
 const pitch=energy*(-.13*Math.cos(Math.PI*t)+.045*Math.sin(phase-.8));
 const unit=size*(portrait?.00053:.00059)*(1-.40*arc);
 const bx=x-pan+size*.105-offset*.33*Math.sin(2*Math.PI*t)*arc;
 const by=y-unit*155-size*(.20*arc+.061*Math.sin(Math.PI*t)+.028*Math.sin(Math.PI*4*t)*arc+.016*energy*Math.sin(phase-.7));
 const span=2600*unit;
 bug.box.style.width=bug.box.style.height=span+'px';
 bug.box.style.transform='translate3d('+(bx-span/2)+'px,'+(by-span/2)+'px,0)';
 const hue=old[5]+(((next[5]-old[5]+540)%360)-180)*smooth(.15,.87,t);
 bug.render(phase,motion,.13*energy*Math.sin(t*Math.PI*2),hue,pitch,time,span);
 const shadow=$('#shade');shadow.style.width=size*.63+'px';shadow.style.height=size*.073+'px';
 shadow.style.opacity=.96-.87*energy;
 shadow.style.transform='translate3d('+(bx-size*.41)+'px,'+(y-size*.022)+'px,0)';
}

// The viewport stays pinned. One scroll interval is a flight with a short landing zone.
function range(){return Math.max(1,document.documentElement.scrollHeight-innerHeight)}
function progress(){return Math.max(0,Math.min(end,scrollY/range()*end))}
function jump(i){
 window.scrollTo({top:range()*i/end,behavior:reduce.matches?'instant':'smooth'})
}
function step(dir){
 const p=progress();
 jump(dir>0?Math.min(end,Math.floor(p+.06)+1):Math.max(0,Math.ceil(p-.06)-1))
}
function label(){
 $('#pause').textContent=paused?'▷':'Ⅱ';
 $('#pause').setAttribute('aria-label',paused?'Resume wing motion':'Pause wing motion')
}
$('#pause').onclick=()=>{paused=!paused;label()};
$('#prev').onclick=()=>step(-1);$('#next').onclick=()=>step(1);
$('#cue').onclick=()=>step(progress()>end-.06?-1:1);
reduce.onchange=()=>{paused=reduce.matches;dirty=true;label()};
addEventListener('keydown',e=>{if(panel.open)return;if(e.key==='ArrowRight')step(1);if(e.key==='ArrowLeft')step(-1)});
addEventListener('resize',()=>dirty=true);
addEventListener('scroll',()=>dirty=true,{passive:true});
function modal(title,content){$('h2').textContent=title;$('section').innerHTML=content;panel.showModal()}
$('#shop').onclick=()=>{
 modal('The collection',products.map((p,i)=>'<button data-index="'+i+'">'+p[1]+' '+p[2]+'</button>').join(''));
 $('section').onclick=e=>{if(e.target.dataset.index!=null){panel.close();const i=+e.target.dataset.index;jump(i)}}
};
$('#story').onclick=()=>modal('Our Story','AÉRA explores colour through four serums, from rose pink to lavender. A butterfly carries each shade to the next bottle.');
$('#ritual').onclick=()=>modal('Rituals',products.map(p=>'<p>'+p[1]+' '+p[2]+'<br>'+p[3]+'</p>').join(''));
function bag(){
 const n=items.reduce((a,b)=>a+b,0);$('#count').textContent=n;
 modal('Your bag',n?items.map((q,i)=>q?'<button data-remove="'+i+'">'+products[i][1]+' '+products[i][2]+' × '+q+'　− Remove one</button>':'').join('')+'<p>Total　$'+68*n+'</p>':'Your bag is empty.');
 $('section').onclick=e=>{if(e.target.dataset.remove!=null){items[e.target.dataset.remove]--;bag()}}
}
$('#bag').onclick=bag;$('#buy').onclick=()=>{items[shown]++;bag()};

let last=0,position=progress();
function frame(now){
 const dt=Math.min(.05,(now-last)/1000);last=now;
 const running=!paused&&!panel.open&&!document.hidden;
 const goal=progress();
 if(running)time+=dt;
 if(dirty||running||goal!==position){
  position=reduce.matches||Math.abs(goal-position)<.0005?goal:mix(position,goal,1-Math.exp(-13*dt));
  const p=reduce.matches?Math.round(position):position;
  cur=Math.floor(p);target=Math.min(end,cur+1);
  travel=Math.max(0,Math.min(1,(p-cur-.065)/.87));
  bottles.forEach((el,i)=>{if(i!==cur&&i!==target)el.hidden=true});
  $('#bar').style.width=100*(1+p)/products.length+'%';
  $('#prev').disabled=goal<.001;$('#next').disabled=goal>end-.001;
  const cue=goal>end-.06?'↑ Scroll back':'Scroll to explore ↓';
  if($('#cue').textContent!==cue)$('#cue').textContent=cue;
  draw(running?dt:0);dirty=false;
 }
 requestAnimationFrame(frame)
}
info(0);label();
Promise.all([butterfly($('#insect')),...bottles.map(b=>b.firstChild.decode())]).then(([b])=>{bug=b;requestAnimationFrame(frame)});


