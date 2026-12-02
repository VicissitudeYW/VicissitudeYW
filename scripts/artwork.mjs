export function xml(value) {
  return String(value).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&apos;'}[c]));
}

const C={cream:'#fff4d9',ink:'#242128',pink:'#ef91b0',blue:'#4261d2',yellow:'#f5ca4c',mint:'#71c5b4'};
const sans="'Segoe UI','Microsoft YaHei',Arial,sans-serif";
const mono="Consolas,'Liberation Mono',monospace";
const theme=dark=>({paper:dark?'#23252f':C.cream,text:dark?'#fff4d9':C.ink,muted:dark?'#c9c3b6':'#645e60',border:dark?'#aaa18f':C.ink,empty:dark?'#333844':'#e8e0cd'});
const text=(x,y,value,size=16,extra='')=>`<text x="${x}" y="${y}" font-size="${size}" ${extra}>${xml(value)}</text>`;
const rect=(x,y,w,h,fill,extra='')=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${fill}" ${extra}/>`;
const circle=(x,y,r,fill,extra='')=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}" ${extra}/>`;
const lines=(x,y,items,size=16,gap=24,extra='')=>items.map((item,i)=>text(x,y+i*gap,item,size,extra)).join('');
function svg(w,h,title,description,content,extra='') {
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" role="img" aria-labelledby="title desc" ${extra}><title id="title">${xml(title)}</title><desc id="desc">${xml(description)}</desc><style>text{font-family:${sans};fill:currentColor}.mono{font-family:${mono}}.motion-static{display:none}@media(prefers-reduced-motion:reduce){.motion{display:none}.motion-static{display:inline}}</style>${content}</svg>\n`;
}
function checker(x,y,width,height,size=10) {
  let output='';
  for(let row=0;row<Math.ceil(height/size);row++) for(let col=0;col<Math.ceil(width/size);col++) output+=rect(x+col*size,y+row*size,size,size,(row+col)%2?C.cream:C.ink);
  return output;
}
function tape(x,y,color=C.yellow,angle=-8) {
  return `<g transform="rotate(${angle} ${x+28} ${y+9})">${rect(x,y,56,18,color,`stroke="${C.ink}" stroke-width="1.5"`)}<path d="M${x+5} ${y+3}v12m8-12v12m8-12v12m8-12v12m8-12v12m8-12v12" stroke="${C.ink}" opacity=".13"/></g>`;
}
function frame(w,h,t) {
  return rect(4,5,w-8,h-10,t.paper,`rx="5" stroke="${t.border}" stroke-width="1.5"`);
}

export function renderHero(profile,{mobile=false}={}) {
  const w=mobile?400:840,h=mobile?268:300,x=mobile?24:34;
  const nameY=mobile?111:137,typeY=mobile?160:183,typeSize=mobile?19:23;
  const typingWidth=mobile?280:340;
  const steps=[...profile.typingText].length;
  const typingTimes=[0,...Array.from({length:steps+1},(_,i)=>(.10+i*.42/steps).toFixed(5)),.83,.96,1].join(';');
  const typingWidths=[0,...Array.from({length:steps+1},(_,i)=>(typingWidth*i/steps).toFixed(2)),typingWidth,0,0].join(';');
  const clipWidths=typingWidths.split(';').map(v=>Number(v)===typingWidth?typingWidth+12:v).join(';');
  let ornament=mobile?
    `<path d="M340-22l90 47-22 67-90-47z" fill="${C.pink}" stroke="${C.ink}" stroke-width="2"/>${circle(366,34,22,C.yellow,`stroke="${C.ink}" stroke-width="2"`)}<path d="M319 230a25 25 0 1 1 50 0" fill="none" stroke="${C.blue}" stroke-width="16"/>${tape(260,211,C.mint,9)}${checker(310,250,90,20)}`:
    `<path d="M715-60l180 70-85 236-180-70z" fill="${C.pink}" stroke="${C.ink}" stroke-width="2"/>
    <g transform="rotate(-9 710 187)">${rect(620,100,153,143,C.mint,`stroke="${C.ink}" stroke-width="2"`)}</g>
    <g transform="rotate(9 730 174)">${rect(661,104,135,139,C.cream,`stroke="${C.ink}" stroke-width="2"`)}<path d="M685 228v-49a36 36 0 0 1 72 0v49" fill="none" stroke="${C.blue}" stroke-width="24"/>${circle(782,111,28,C.pink,`stroke="${C.ink}" stroke-width="2"`)}</g>
    ${tape(686,92)}<g transform="rotate(7 751 46)">${rect(690,20,118,46,C.blue,`stroke="${C.ink}" stroke-width="2"`)}${text(702,39,'STAY CURIOUS',11,'fill="#fff4d9" class="mono" style="color:#fff4d9" font-weight="700"')}${text(713,55,'BUILD THINGS',11,'class="mono" style="color:#fff4d9" font-weight="700"')}</g>
    <path d="M604 47l9-10 9 10 9-10 9 10" fill="none" stroke="${C.ink}" stroke-width="3"/>${circle(608,235,15,C.pink,`stroke="${C.ink}" stroke-width="2"`)}${text(596,244,'+',28,'font-weight="700"')}${checker(680,280,160,20)}`;
  const typing=`<g color="${C.blue}">${text(x,typeY,profile.typingText,typeSize,`class="mono" font-weight="700" textLength="${typingWidth}" lengthAdjust="spacingAndGlyphs" clip-path="url(#typingClip)"`)}<rect x="${x}" y="${typeY-typeSize+2}" width="2" height="${typeSize+4}" fill="${C.blue}"><animate attributeName="x" values="${typingWidths.split(';').map(v=>Number(v)+x).join(';')}" keyTimes="${typingTimes}" calcMode="discrete" dur="9s" repeatCount="indefinite"/><animate attributeName="opacity" values="1;0;1" dur=".9s" repeatCount="indefinite"/></rect></g>`;
  return svg(w,h,`${profile.displayName} — ${profile.typingText}`,'复古孟菲斯拼贴头图；打字机标题在减少动态效果时静态显示。',
    `<defs><clipPath id="typingClip"><rect x="${x}" y="${typeY-typeSize-4}" width="${typingWidth+12}" height="${typeSize+15}"><animate attributeName="width" values="${clipWidths}" keyTimes="${typingTimes}" calcMode="discrete" dur="9s" repeatCount="indefinite"/></rect></clipPath></defs>`+
    `<g color="${C.ink}">${rect(1,1,w-2,h-2,C.cream,`stroke="${C.ink}" stroke-width="2"`)}${rect(2,h-20,w-4,18,C.yellow)}${ornament}
    <g transform="rotate(-3 ${x+92} 38)">${rect(x+3,26,179,30,C.ink)}${rect(x,23,179,30,C.pink,`stroke="${C.ink}" stroke-width="2"`)}${text(x+12,43,'HELLO, GITHUB!',13,'class="mono" letter-spacing="1.5" font-weight="700"')}</g>
    ${text(x,nameY,profile.displayName,mobile?38:57,'font-weight="900" letter-spacing="-2"')}${rect(x,nameY+12,mobile?140:180,7,C.mint,`stroke="${C.ink}" transform="rotate(-1 ${x} ${nameY+12})"`)}
    <g class="motion">${typing}</g><g class="motion-static" color="${C.blue}">${text(x,typeY,profile.typingText,typeSize,`class="mono" font-weight="700" textLength="${typingWidth}" lengthAdjust="spacingAndGlyphs"`)}</g>
    ${text(x,mobile?221:248,'SMALL IDEAS. REAL THINGS.',mobile?11:13,'class="mono" letter-spacing="1.2"')}</g>`);
}

export function renderProject(project,{dark=false,mobile=false}={}) {
  const w=mobile?320:400,h=128,t=theme(dark),explore=project.art==='explore',split=mobile?79:103,tx=split+16;
  const art=explore?
    `<path d="M24 66h24m0 0V42h22m-22 24v25h22" fill="none" stroke="${C.ink}" stroke-width="3"/>${circle(24,66,9,C.yellow,`stroke="${C.ink}" stroke-width="2"`)}${circle(72,42,11,C.cream,`stroke="${C.ink}" stroke-width="2"`)}${circle(72,91,11,C.pink,`stroke="${C.ink}" stroke-width="2"`)}${circle(72,42,4,C.blue)}${circle(72,91,4,C.ink)}`:
    `<g transform="rotate(-7 52 66)">${rect(14,40,76,47,C.yellow,`rx="5" stroke="${C.ink}" stroke-width="2"`)}${rect(22,48,60,19,C.cream,`rx="2" stroke="${C.ink}" stroke-width="1.5"`)}${circle(33,58,5,C.pink,`stroke="${C.ink}" stroke-width="2"`)}<path d="M45 58h10m8-4 6 4-6 4" fill="none" stroke="${C.ink}" stroke-width="2"/>${rect(34,75,34,12,C.mint,`stroke="${C.ink}" stroke-width="1.5"`)}</g>`;
  return svg(w,h,project.displayName,project.description,`<defs><clipPath id="card"><rect x="4" y="5" width="${w-8}" height="118" rx="5"/></clipPath></defs><g color="${t.text}">${frame(w,h,t)}<g clip-path="url(#card)">${rect(5,6,split-5,116,explore?C.mint:C.pink)}<g transform="scale(${mobile?.75:1} 1)">${art}</g><path d="M${split} 5v118" stroke="${t.border}"/>${checker(5,108,split-5,15,8)}</g>${text(tx,35,project.displayName,mobile?18:19,'font-weight="750"')}${lines(tx,59,project.cardLines,14,22)}${text(tx,107,'DSH PLUGIN',11,`class="mono" letter-spacing="1.1" style="color:${t.muted}"`)}${text(w-27,107,'↗',18,`style="color:${dark?C.mint:C.blue}"`)}</g>`);
}

export function renderNow(profile,{dark=false,mobile=false}={}) {
  const t=theme(dark),w=mobile?320:400;
  return svg(w,149,'Now — 最近在做什么',profile.now,`<g color="${t.text}">${rect(10,17,w-18,125,C.pink)}${rect(5,12,w-18,125,t.paper,`stroke="${t.border}" stroke-width="1.5"`)}${tape(w/2-29,3,C.mint,4)}${circle(28,42,4,C.blue)}${text(40,46,'NOW / 近况便签',14,'class="mono" font-weight="700"')}${text(24,83,profile.now,mobile?16:17,'font-weight="600"')}${text(24,113,profile.nowTagline,mobile?12:11,`class="mono" letter-spacing=".2" style="color:${t.muted}"`)}</g>`);
}

export function renderTech(profile,{mobile=false,dark=false}={}) {
  const w=mobile?320:840,h=mobile?139:88,t=theme(dark);
  let output=text(6,21,'LANGUAGES',mobile?14:11,`class="mono" letter-spacing="1.1" style="color:${t.muted}"`);
  const chip=(x,y,label,color,width)=>`<g>${rect(x+2,y+2,width,30,C.ink)}${rect(x,y,width,30,color,`rx="2" stroke="${C.ink}" stroke-width="1.5"`)}<g color="${C.ink}">${text(x+12,y+21,label,14,'class="mono" font-weight="700"')}</g></g>`;
  profile.languages.forEach((label,i)=>output+=chip(6+i*112,34,label,i?C.pink:C.yellow,100));
  const ex=mobile?6:271,ey=mobile?92:21;
  output+=text(ex,ey,'EXPLORING',mobile?14:11,`class="mono" letter-spacing="1.1" style="color:${t.muted}"`);
  if(mobile) output+=text(ex,121,profile.exploring.join(' / '),14,'class="mono" font-weight="600"');
  else profile.exploring.forEach((label,i)=>output+=chip(ex+i*173,34,label,i===0?C.mint:i===1?C.pink:C.cream,160));
  return svg(w,h,'Languages & Exploring',[...profile.languages,...profile.exploring].join(' / '),`<g color="${t.text}">${output}</g>`);
}

export function renderStats(snapshot,{mobile=false,dark=false}={}) {
  const w=mobile?320:840,h=mobile?111:116,t=theme(dark),gap=mobile?10:16,cw=(w-gap*2)/3;
  const metrics=[['REPOS',snapshot.publicRepos,C.blue],['STARS',snapshot.stars,C.pink],['CONTRIBS',snapshot.contributionTotal,C.mint]];
  return svg(w,h,'GitHub Snapshot',`公开仓库 ${snapshot.publicRepos}，本人公开非 fork 仓库 Stars ${snapshot.stars}，近一年公开贡献 ${snapshot.contributionTotal}。`,
    `<g color="${t.text}">${metrics.map(([label,value,color],i)=>{const x=i*(cw+gap);return `${rect(x+2,6,cw-4,h-12,t.paper,`rx="4" stroke="${t.border}" stroke-width="1.2"`)}${rect(x+3,7,cw-6,5,color)}${text(x+(mobile?11:15),37,label,13,`class="mono" letter-spacing="${mobile?'.3':'1.1'}" font-weight="700"`)}${text(x+15,84,value,mobile?37:42,'font-weight="800"')}${circle(x+cw-23,78,mobile?7:10,color)}`;}).join('')}</g>`);
}

export function renderSnake(snapshot,{mobile=false,dark=false}={}) {
  const w=mobile?320:840,h=mobile?253:245,t=theme(dark),DAY=86_400_000;
  const allStart=Date.parse(`${snapshot.days[0].date}T00:00:00Z`);
  const end=Date.parse(`${snapshot.days.at(-1).date}T00:00:00Z`);
  const sunday=allStart-new Date(allStart).getUTCDay()*DAY;
  const allColumns=Math.floor((end-sunday)/(7*DAY))+1;
  const columns=mobile?Math.min(26,allColumns):allColumns;
  const start=sunday+(allColumns-columns)*7*DAY;
  const days=snapshot.days.filter(day=>Date.parse(`${day.date}T00:00:00Z`)>=start);
  const size=mobile?7:10,step=(w-68)/(columns-1),sx=34,sy=mobile?98:89,rowStep=16;
  const colors=[t.empty,C.mint,'#4c9d91',C.blue,dark?'#a9b6ff':'#263d9a'];
  const points=[];
  for(let row=0;row<7;row++) for(let j=0;j<columns;j++) points.push([sx+(row%2?columns-1-j:j)*step,sy+row*rowStep]);
  // Close outside the date grid, so the snake never jumps between loop endpoints.
  points.push([points.at(-1)[0]+14,sy+6*rowStep],[points.at(-1)[0]+14,sy-18],[sx,sy-18],[sx,sy]);
  const path=points.map((p,i)=>`${i?'L':'M'}${p[0].toFixed(2)} ${p[1]}`).join(' ')+' Z';
  const segmentLengths=points.slice(1).map((p,i)=>Math.hypot(p[0]-points[i][0],p[1]-points[i][1]));
  const length=segmentLengths.reduce((a,b)=>a+b,0),duration=mobile?40:64;
  const range=`${new Date(start).toISOString().slice(0,10)} — ${snapshot.days.at(-1).date}`;
  const cells=days.map(day=>{
    const offset=Math.round((Date.parse(`${day.date}T00:00:00Z`)-start)/DAY),col=Math.floor(offset/7),row=offset%7;
    const px=sx+col*step,py=sy+row*rowStep;
    let animation='';
    if(day.count>0){
      const index=row*columns+(row%2?columns-1-col:col),time=segmentLengths.slice(0,index).reduce((a,b)=>a+b,0)/length;
      const key=Math.max(.001,Math.min(.998,time)).toFixed(5);
      animation=`<animate class="motion" attributeName="fill" values="${colors[day.level]};${t.empty};${t.empty};${colors[day.level]}" keyTimes="0;${key};.99999;1" calcMode="discrete" dur="${duration}s" repeatCount="indefinite"/>`;
    }
    return `<rect x="${(px-size/2).toFixed(2)}" y="${py-size/2}" width="${size}" height="${size}" rx="2" fill="${colors[day.level]}" data-date="${day.date}" data-level="${day.level}"><title>${xml(day.date)}: ${day.count} contributions</title>${animation}</rect>`;
  }).join('');
  return svg(w,h,'Contribution Snake',`${mobile?'最近 26 周':'近一年'}真实公开贡献日历。${range}；近一年总贡献 ${snapshot.contributionTotal}。粉色蛇身、黄色蛇头沿日历游走。`,
    `<g color="${t.text}">${frame(w,h,t)}${text(22,32,'CONTRIBUTION SNAKE',15,'class="mono" font-weight="700" letter-spacing=".8"')}${text(22,55,`${mobile?'最近 26 周':'近一年'} · ${range}`,12,`style="color:${t.muted}"`)}<g class="motion">${cells}</g><g class="motion-static" data-calendar-static="true">${cells.replace(/<animate\b[^>]*\/>/g,'')}</g>
    <g class="motion"><path d="${path}" pathLength="1000" fill="none" stroke="${C.pink}" stroke-width="${size+1}" stroke-linecap="round" stroke-dasharray="18 982"><animate attributeName="stroke-dashoffset" from="18" to="-982" dur="${duration}s" repeatCount="indefinite"/></path><g><animateMotion path="${path}" dur="${duration}s" rotate="auto" repeatCount="indefinite"/><rect x="-6" y="-6" width="13" height="12" rx="4" fill="${C.yellow}" stroke="${C.ink}" stroke-width="1"/><circle cx="3" cy="-2" r="1.2" fill="${C.ink}"/></g></g>
    <g class="motion-static"><path d="M${sx} ${sy}h25" stroke="${C.pink}" stroke-width="10" stroke-linecap="round"/>${rect(sx+22,sy-6,13,12,C.yellow,`rx="4" stroke="${C.ink}"`)}${circle(sx+31,sy-2,1.2,C.ink)}</g>
    ${text(22,h-22,snapshot.contributionTotal===0?'空白也是起点，慢慢积累。':'一点一点，让想法留下足迹。',13,`style="color:${t.muted}"`)}${[0,1,2,3,4].map((level,i)=>rect(w-94+i*13,h-31,9,9,colors[level],'rx="2"')).join('')}</g>`,`data-contributions="${snapshot.contributionTotal}"`);
}
