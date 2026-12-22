import { MAIN_ACTIVITIES, SIDE_ACTIVITIES } from './content';
import { $, escape, attempt, once, saved } from './ui';
import { publicData } from './services';
import { emptyFlow, wheelRotation } from './model';
import { mutatePassport } from './passport';

const WHEEL_WEDGES = ['#fffaf4', '#fde6ee', '#f6c8d8', '#faeef2'];
const SHORT_LABELS: Record<string, string> = {
  "Coffee shop I've never tried": 'New coffee shop',
  "Sunset at MOA (with a snack or drink)": 'Sunset at MOA',
  "Watch a movie alone (Light Mall)": 'Solo movie',
  "National Museum Day": 'National Museum',
  "Ride the MRT, get off at a random station": 'Random MRT stop',
  "Explore BGC": 'Explore BGC',
  "Explore Intramuros": 'Intramuros walk',
  "Fully Booked BGC date": 'Fully Booked',
  "Try a cuisine you've never eaten": 'New cuisine',
  "Dessert crawl": 'Dessert crawl',
  "Timezone Challenge": 'Timezone games',
  "Karaoke solo": 'Solo karaoke',
  "Visit a Cat Café": 'Cat café',
  "Thrift shopping challenge": 'Thrift shopping',
  "Explore a new mall": 'New mall',
  "DIY Bakery (SM Megamall)": 'DIY Bakery',
  "Pasig Rainforest Park": 'Rainforest Park',
  "Buy a painting set + paint in a café or park": 'Café painting',
  "Solo photobooth session": 'Photobooth',
  "Learn a new hobby for a day (workshop/class)": 'New workshop',
  "Try something spicy": 'Something spicy',
  "Find the best fries under ₱200": 'Best fries',
  "Order a drink you've never tried": 'New drink',
  "Buy a dessert you've never tasted": 'New dessert',
  "Take 30 aesthetic photos": '30 photos',
  "Make a mini vlog": 'Mini vlog',
  "Create a playlist inspired by today": 'Make a playlist',
  "Sketch or doodle for 30 minutes": 'Sketch 30 min',
  "Paint for an hour": 'Paint an hour',
  "Read one chapter of a book": 'Read a chapter',
  "Journal about today's experience": 'Journal today',
  "Buy yourself flowers": 'Buy flowers',
  "Write a letter to your future self": 'Future letter',
  "Write down five things you're grateful for": '5 gratitudes',
  "Spend one hour without touching your phone": 'Phone-free hour',
  "Listen to one full album while walking": 'Album walk',
  "Enter three stores you've never visited": '3 new stores',
  "Sit somewhere new for 30 min and people-watch": 'People-watch',
  "Find one hidden spot in the area": 'Hidden spot',
  "Find the cutest café in the mall": 'Cutest café',
  "Find the best sunset viewpoint": 'Sunset spot'
};

function wedgeLabel(name: string): string {
  const mapped = SHORT_LABELS[name];
  if (mapped) return mapped;
  const trimmed = name.replace(/\s*\([^)]*\)/g, '').trim();
  return trimmed.length > 16 ? `${trimmed.slice(0, 15).trim()}…` : trimmed;
}

let spinning=false,revision=0;

function draw(canvas:HTMLCanvasElement,list:typeof MAIN_ACTIVITIES,activeIndex=-1):void {
  const size=1000,cx=size/2,cy=size/2,outerR=484,rimR=458,innerR=444;
  canvas.width=size;canvas.height=size;
  const ctx=canvas.getContext('2d')!;
  ctx.clearRect(0,0,size,size);

  // Outer cream card ring
  ctx.beginPath();ctx.arc(cx,cy,outerR,0,Math.PI*2);ctx.fillStyle='#fffaf4';ctx.fill();
  ctx.lineWidth=3;ctx.strokeStyle='#e8bfd0';ctx.stroke();

  // Inner rose hairline ring
  ctx.beginPath();ctx.arc(cx,cy,rimR,0,Math.PI*2);
  ctx.lineWidth=2;ctx.strokeStyle='#c85c8240';ctx.stroke();

  const step=2*Math.PI/list.length;
  list.forEach((item,i)=>{
    const a=i*step,b=(i+1)*step,mid=(a+b)/2,active=i===activeIndex;
    ctx.beginPath();
    ctx.moveTo(cx,cy);
    ctx.arc(cx,cy,innerR,a,b);
    ctx.closePath();
    ctx.fillStyle=active?'#a44769':WHEEL_WEDGES[i%WHEEL_WEDGES.length];
    ctx.fill();
    ctx.lineWidth=active?4:2;
    ctx.strokeStyle=active?'#fffaf4':'#e7c3d1';
    ctx.stroke();

    // Subtle inner highlight border on landed slice
    if(active){
      ctx.save();
      ctx.beginPath();
      ctx.arc(cx,cy,innerR-6,a+0.015,b-0.015);
      ctx.lineWidth=3;
      ctx.strokeStyle='#fde6ee99';
      ctx.stroke();
      ctx.restore();
    }

    // Readable slice number + short label oriented upright at rest
    const flip=mid>Math.PI/2&&mid<Math.PI*1.5;
    ctx.save();
    ctx.translate(cx,cy);
    ctx.rotate(flip?mid+Math.PI:mid);
    ctx.textBaseline='middle';
    const ink=active?'#fffaf4':'#5c4353';
    const numInk=active?'#fde6ee':'#963b5d';
    const label=wedgeLabel(item.n);

    if(flip){
      ctx.textAlign='left';
      ctx.font='700 22px "Quicksand", system-ui, sans-serif';
      ctx.fillStyle=numInk;
      ctx.fillText(String(i+1).padStart(2,'0'),-innerR+18,0);
      ctx.font=`600 25px "Quicksand", system-ui, sans-serif`;
      ctx.fillStyle=ink;
      ctx.fillText(label,-innerR+58,0,innerR-150);
    }else{
      ctx.textAlign='right';
      ctx.font='700 22px "Quicksand", system-ui, sans-serif';
      ctx.fillStyle=numInk;
      ctx.fillText(String(i+1).padStart(2,'0'),innerR-18,0);
      ctx.font=`600 25px "Quicksand", system-ui, sans-serif`;
      ctx.fillStyle=ink;
      ctx.fillText(label,innerR-58,0,innerR-150);
    }
    ctx.restore();
  });

  // Brass-rose pin ticks around the rim between slices
  list.forEach((_,i)=>{
    const a=i*step;
    const px=cx+Math.cos(a)*(rimR-1),py=cy+Math.sin(a)*(rimR-1);
    ctx.beginPath();ctx.arc(px,py,6.5,0,Math.PI*2);
    ctx.fillStyle='#a44769';ctx.fill();
    ctx.lineWidth=2;ctx.strokeStyle='#fffaf4';ctx.stroke();
  });

  // Inner collar around center hub
  ctx.beginPath();ctx.arc(cx,cy,76,0,Math.PI*2);
  ctx.fillStyle='#fffaf4';ctx.fill();
  ctx.lineWidth=2.5;ctx.strokeStyle='#e8bfd0';ctx.stroke();
}
function preserveDecorateToolbar(card:HTMLElement):void {
  const toolbar=document.querySelector<HTMLElement>('.desk-toolbar');
  if(toolbar&&card.contains(toolbar))$('mainContent').append(toolbar);
}
export async function renderSpin():Promise<void>{
  if(spinning)return;
  const token=++revision,data=await publicData.read();if(token!==revision)return;const flow=data.flow,card=$('wheelCard');
  if(flow.stage==='confirm'){
    preserveDecorateToolbar(card);
    card.innerHTML=`<div class="wheel-heading-row"><div class="wheel-heading-copy"><div class="eyebrow">Your picks</div><h2>Solo date</h2></div></div><div class="combo">${[flow.main!,flow.side!].map(a=>`<div class="piece"><h3>${escape(a.n)}</h3><div class="budget-pill">Est. ${escape(a.b)}</div></div>`).join('<span class="plus">+</span>')}</div><div class="action-row"><button class="primary" id="startDateBtn">Add to my Passport</button><button class="ghost" id="startOverBtn">Start over</button></div>`;
    window.dispatchEvent(new Event('tabcontentrendered'));
    $('startDateBtn').onclick=()=>{void attempt(()=>once('passport-create',async()=>{
      await mutatePassport(d=>{if(!d.passport.some(p=>p.id===flow.id))d.passport.unshift({id:flow.id,date:new Date().toISOString(),main:flow.main!,side:flow.side!,rating:0,notes:'',images:[],todos:[]});if(d.flow.id===flow.id)d.flow=emptyFlow();});
      // Entry creation and session reset are one durable transaction.
      saved();document.querySelector<HTMLButtonElement>('[data-tab="passport"]')!.click();await renderSpin();
    }));};
    $('startOverBtn').onclick=()=>{void attempt(async()=>{await publicData.update(d=>{if(d.flow.id!==flow.id)throw new Error('This activity session changed. Reopen Spin.');d.flow=emptyFlow();});await renderSpin();});};return;
  }
  const side=flow.stage.startsWith('side'),list=side?SIDE_ACTIVITIES:MAIN_ACTIVITIES,item=side?flow.side:flow.main,respun=side?flow.sideRespun:flow.mainRespun;
  const activeIndex=item?list.findIndex(a=>a.n===item.n):-1;
  preserveDecorateToolbar(card);
  const keyRows=list.map((entry,i)=>{
    const selected=i===activeIndex;
    const classes=['wheel-key-item',selected?'is-selected':'',activeIndex>=0&&!selected?'is-dimmed':''].filter(Boolean).join(' ');
    return `<li class="${classes}"${selected?' aria-current="true"':''}><span class="wheel-key-num">${String(i+1).padStart(2,'0')}</span><span class="wheel-key-name">${escape(entry.n)}</span><span class="wheel-key-budget">${escape(entry.b)}</span></li>`;
  }).join('');
  card.innerHTML=`<div class="wheel-heading-row"><div class="wheel-heading-copy"><div class="eyebrow">${side?'02 / Side activity':'04 / Main activity'}</div><h2>${side?'Side activity':'Pick a solo date'}</h2></div></div><p class="lead wheel-lead">${side?`Your main pick: <strong>${escape(flow.main!.n)}</strong>`:'One respin per activity.'}</p><div class="wheel-layout"><div class="wheel-stage"><div class="wheel-wrap"><div class="pointer" aria-hidden="true"></div><canvas class="wheel-canvas" id="activityWheel" role="img" aria-label="${side?'Side activity wheel':'Main activity wheel'} with ${list.length} options"></canvas><div class="hub" aria-hidden="true"><svg viewBox="0 0 24 24" focusable="false"><path d="M12 3.5v5M12 15.5v5M3.5 12h5M15.5 12h5M6 6l3.5 3.5M14.5 14.5 18 18M18 6l-3.5 3.5M9.5 14.5 6 18" fill="none" stroke="currentColor" stroke-linecap="round" stroke-width="1.5"/><circle cx="12" cy="12" r="1.5" fill="currentColor"/></svg></div></div><div id="spinResult">${item?`<div class="result-card"><div class="result-eyebrow">Selected pick · ${String(Math.max(0,activeIndex)+1).padStart(2,'0')}</div><div class="result-name display">${escape(item.n)}</div><div class="budget-pill">Est. ${escape(item.b)}</div><div class="action-row"><button class="primary" id="keepActivity">Keep it</button>${!respun?'<button class="ghost" id="spinActivity">Respin (1 left)</button>':''}</div></div>`:'<button class="primary" id="spinActivity">Spin the wheel</button>'}</div></div><aside class="wheel-key" aria-label="All possible picks"><div class="wheel-key-head"><span class="eyebrow">${side?'Side options':'Possible picks'}</span><span class="wheel-key-count">${list.length} options</span></div><ol class="wheel-key-list">${keyRows}</ol></aside></div>`;
  window.dispatchEvent(new Event('tabcontentrendered'));
  const canvas=$<HTMLCanvasElement>('activityWheel');draw(canvas,list,activeIndex);
  if(item){
    canvas.style.transform=`rotate(${wheelRotation(Math.max(0,activeIndex),list.length,0)%360}deg)`;
    const keyList=card.querySelector<HTMLElement>('.wheel-key-list');
    const selectedRow=keyList?.querySelector<HTMLElement>('.wheel-key-item.is-selected');
    if(keyList&&selectedRow&&keyList.scrollHeight>keyList.clientHeight){
      keyList.scrollTop=Math.max(0,selectedRow.offsetTop-keyList.offsetTop-keyList.clientHeight/2+selectedRow.offsetHeight/2);
    }
  }
  const spin=document.getElementById('spinActivity');
  if(spin)spin.onclick=()=>{void attempt(()=>once('wheel-spin',async()=>{
    if(spinning)return;spinning=true;(spin as HTMLButtonElement).disabled=true;
    card.classList.add('is-spinning');
    const index=crypto.getRandomValues(new Uint32Array(1))[0]%list.length;
    const rotation=wheelRotation(index,list.length,item?wheelRotation(Math.max(0,activeIndex),list.length,0)%360:0);
    try{
      // Persist the outcome before animation so reloads preserve the result and respin allowance.
      await publicData.update(d=>{if(d.flow.id!==flow.id||d.flow.stage!==flow.stage)throw new Error('This activity session changed in another tab. Reopen Spin.');const f=d.flow;if(side){f.side=list[index];f.sideRespun=!!item;f.stage='sideResult';}else{f.main=list[index];f.mainRespun=!!item;f.stage='mainResult';}});
      draw(canvas,list,-1);
      const duration=matchMedia('(prefers-reduced-motion: reduce)').matches?0:2400;
      canvas.style.transition=`transform ${duration}ms cubic-bezier(.17,.67,.16,1)`;canvas.style.transform=`rotate(${rotation}deg)`;
      if(duration)await new Promise<void>(resolve=>setTimeout(resolve,duration+50));
    }finally{spinning=false;card.classList.remove('is-spinning');}
    if(canvas.isConnected)await renderSpin();
  }));};
  const keep=document.getElementById('keepActivity');if(keep)keep.onclick=()=>{void attempt(()=>once('keep-activity',async()=>{await publicData.update(d=>{if(d.flow.id!==flow.id||d.flow.stage!==flow.stage)throw new Error('This activity session changed. Reopen Spin.');d.flow.stage=side?'confirm':'side';});await renderSpin();}));};
}
