import {activitySummary} from './repository-activity.mjs';

export function xml(value) {
  return String(value).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&apos;'}[c]));
}

const C={cream:'#fff4d9',ink:'#242128',pink:'#ef91b0',blue:'#4261d2',yellow:'#f5ca4c',mint:'#71c5b4'};
const sans="'PingFang SC','PingFang TC',-apple-system,BlinkMacSystemFont,'Microsoft YaHei','Segoe UI',sans-serif";
const theme=dark=>({paper:dark?'#23252f':C.cream,text:dark?'#fff4d9':C.ink,muted:dark?'#c9c3b6':'#645e60',border:dark?'#aaa18f':C.ink,empty:dark?'#333844':'#e8e0cd'});
const text=(x,y,value,size=16,extra='')=>`<text x="${x}" y="${y}" font-size="${size}" ${extra}>${xml(value)}</text>`;
const rect=(x,y,w,h,fill,extra='')=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${fill}" ${extra}/>`;
const circle=(x,y,r,fill,extra='')=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}" ${extra}/>`;
const lines=(x,y,items,size=16,gap=24,extra='')=>items.map((item,i)=>text(x,y+i*gap,item,size,extra)).join('');
function svg(w,h,title,description,content,extra='') {
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" font-family="${sans}" role="img" aria-labelledby="title desc" ${extra}><title id="title">${xml(title)}</title><desc id="desc">${xml(description)}</desc><style>text{fill:currentColor}.motion-static{display:none}@media(prefers-reduced-motion:reduce){.motion{display:none}.motion-static{display:inline}}</style>${content}</svg>\n`;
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
const textWidth=value=>[...value].reduce((n,c)=>n+(c===' '?.32:/[\x00-\x7f]/.test(c)?.58:1),0);
function shorten(value,max){
  const clean=String(value).replace(/\s+/g,' ').trim();
  if(textWidth(clean)<=max)return clean;
  let result='';
  for(const c of clean){if(textWidth(result+c+'…')>max)break;result+=c;}
  return result.trimEnd()+'…';
}
function wrap(value,max,count=2){
  const tokens=String(value).replace(/\s+/g,' ').trim().match(/[A-Za-z0-9]+|./gu)||[];
  const chars=tokens.flatMap(token=>textWidth(token)>max?[...token]:[token]),result=[];
  let line='';
  for(let i=0;i<chars.length;i++){
    if(!line&&chars[i]===' ')continue;
    if(textWidth(line+chars[i])>max){
      if(result.length===count-1){result.push(shorten(line+chars.slice(i).join(''),max));return result;}
      if(line.trim())result.push(line.trim());
      line='';
    }
    if(line||chars[i]!==' ')line+=chars[i];
  }
  if(line.trim())result.push(line.trim());
  return result;
}

function icon(name,x,y,size=28){
  const paths={
    python:`<path d="M16 3h-5a5 5 0 0 0-5 5v4h12v2H5a4 4 0 0 0-4 4v3a5 5 0 0 0 5 5h3v-6a5 5 0 0 1 5-5h9V8a5 5 0 0 0-5-5z" fill="${C.blue}"/><circle cx="12" cy="7" r="1.4" fill="${C.cream}"/><path d="M16 29h5a5 5 0 0 0 5-5v-4H14v-2h13a4 4 0 0 0 4-4v-3a5 5 0 0 0-5-5h-3v6a5 5 0 0 1-5 5H9v7a5 5 0 0 0 5 5z" fill="${C.yellow}"/><circle cx="20" cy="25" r="1.4" fill="${C.ink}"/>`,
    java:`<path d="M8 14h15v8a6 6 0 0 1-6 6h-3a6 6 0 0 1-6-6z" fill="${C.cream}" stroke="${C.ink}" stroke-width="2"/><path d="M23 16h2a4 4 0 0 1 0 8h-3M5 29h22" fill="none" stroke="${C.ink}" stroke-width="2" stroke-linecap="round"/><path d="M13 11c-5-5 7-5 2-10m5 10c-4-4 4-4 2-8" fill="none" stroke="${C.blue}" stroke-width="2" stroke-linecap="round"/>`,
    javascript:`${rect(1,1,30,30,C.yellow,'rx="4"')}${text(5,25,'JS',19,`style="color:${C.ink}" font-weight="800"`)}`,
    typescript:`${rect(1,1,30,30,C.blue,'rx="4"')}${text(4,25,'TS',19,`style="color:${C.cream}" font-weight="800"`)}`,
    cpp:`<path d="m16 1 14 8v14l-14 8L2 23V9z" fill="${C.blue}"/><path d="M17 9a8 8 0 1 0 0 14" fill="none" stroke="${C.cream}" stroke-width="3"/><path d="M20 12v8m-4-4h8m3-4v8m-4-4h8" stroke="${C.cream}" stroke-width="1.8"/>`,
    repository:`${rect(5,3,22,26,C.cream,`rx="3" stroke="${C.blue}" stroke-width="2"`)}<path d="M10 4v24m5-18h7m-7 5h7m-7 5h5" fill="none" stroke="${C.blue}" stroke-width="2" stroke-linecap="round"/>`,
    llms:`<path d="M15 6c-7-7-15 4-10 9-6 6 1 16 8 11l3 3 3-3c7 5 14-5 8-11 5-5-3-16-10-9z" fill="${C.cream}" stroke="${C.ink}" stroke-width="1.8"/><path d="M16 7v19M8 12l8 5 8-5M8 22l8-5 8 5" fill="none" stroke="${C.ink}" stroke-width="1.5"/>${circle(16,17,3,C.blue)}${circle(8,12,2.5,C.pink)}${circle(24,22,2.5,C.yellow)}`,
    agents:`<path d="M16 3v5M3 16H1m30 0h-2" stroke="${C.ink}" stroke-width="2" stroke-linecap="round"/>${circle(16,3,2,C.pink,`stroke="${C.ink}" stroke-width="1.5"`)}${rect(4,8,24,21,C.cream,`rx="6" stroke="${C.ink}" stroke-width="2"`)}${rect(8,13,16,8,C.blue,`rx="3"`)}${circle(12,17,1.5,C.cream)}${circle(20,17,1.5,C.cream)}<path d="M12 25h8" stroke="${C.ink}" stroke-width="2" stroke-linecap="round"/>`,
    coding:`${rect(2,5,28,23,C.ink,`rx="3" stroke="${C.ink}" stroke-width="2"`)}<path d="M3 11h26" stroke="${C.cream}" stroke-width="1"/>${circle(6,8,1,C.pink)}${circle(10,8,1,C.yellow)}${circle(14,8,1,C.mint)}<path d="m8 17 4 4-4 4m8 0h8" fill="none" stroke="${C.mint}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>`
  };
  return `<g data-icon="${name}" ${name==='python'?`stroke="${C.ink}" stroke-width=".6"`:''} transform="translate(${x} ${y}) scale(${size/32})">${paths[name]||paths.coding}</g>`;
}

export function renderHero(profile,{mobile=false}={}) {
  const w=mobile?400:840,x=mobile?24:34;
  const bioSize=mobile?19:18.5,bioY=mobile?212:230,bioGap=mobile?29:28;
  const bioParts=mobile?profile.bio.split(/(?<=[，。])/u):[profile.bio];
  const bioLines=bioParts.flatMap(part=>wrap(part,(mobile?w-x*2:550)/bioSize,[...part].length||1));
  const bioBottom=bioY+(bioLines.length-1)*bioGap;
  const h=Math.max(mobile?388:340,bioBottom+81);
  const nameY=mobile?111:137,typeY=mobile?160:183,typeSize=mobile?19:23;
  const typingWidth=mobile?280:340;
  const steps=[...profile.typingText].length;
  const typingTimes=[0,...Array.from({length:steps+1},(_,i)=>(.10+i*.42/steps).toFixed(5)),.83,.96,1].join(';');
  const typingWidths=[0,...Array.from({length:steps+1},(_,i)=>(typingWidth*i/steps).toFixed(2)),typingWidth,0,0].join(';');
  const clipWidths=typingWidths.split(';').map(v=>Number(v)===typingWidth?typingWidth+12:v).join(';');
  let ornament=mobile?
    `<path d="M340-22l90 47-22 67-90-47z" fill="${C.pink}" stroke="${C.ink}" stroke-width="2"/>${circle(366,34,22,C.yellow,`stroke="${C.ink}" stroke-width="2"`)}<path d="M319 ${h-50}a25 25 0 1 1 50 0" fill="none" stroke="${C.blue}" stroke-width="16"/>${tape(260,h-57,C.mint,9)}${checker(310,h-20,90,20)}`:
    `<path d="M715-60l180 70-85 236-180-70z" fill="${C.pink}" stroke="${C.ink}" stroke-width="2"/>
    <g transform="rotate(-9 710 187)">${rect(620,100,153,143,C.mint,`stroke="${C.ink}" stroke-width="2"`)}</g>
    <g transform="rotate(9 730 174)">${rect(661,104,135,139,C.cream,`stroke="${C.ink}" stroke-width="2"`)}<path d="M685 228v-49a36 36 0 0 1 72 0v49" fill="none" stroke="${C.blue}" stroke-width="24"/>${circle(782,111,28,C.pink,`stroke="${C.ink}" stroke-width="2"`)}</g>
    ${tape(686,92)}<g transform="rotate(7 751 46)">${rect(690,20,118,46,C.blue,`stroke="${C.ink}" stroke-width="2"`)}${text(702,39,'STAY CURIOUS',11,'fill="#fff4d9" style="color:#fff4d9" font-weight="700"')}${text(713,55,'BUILD THINGS',11,'style="color:#fff4d9" font-weight="700"')}</g>
    <path d="M604 47l9-10 9 10 9-10 9 10" fill="none" stroke="${C.ink}" stroke-width="3"/>${circle(608,235,15,C.pink,`stroke="${C.ink}" stroke-width="2"`)}${text(596,244,'+',28,'font-weight="700"')}${checker(680,h-20,160,20)}`;
  const typing=`<g color="${C.blue}">${text(x,typeY,profile.typingText,typeSize,`font-weight="700" textLength="${typingWidth}" lengthAdjust="spacingAndGlyphs" clip-path="url(#typingClip)"`)}<rect x="${x}" y="${typeY-typeSize+2}" width="2" height="${typeSize+4}" fill="${C.blue}"><animate attributeName="x" values="${typingWidths.split(';').map(v=>Number(v)+x).join(';')}" keyTimes="${typingTimes}" calcMode="discrete" dur="9s" repeatCount="indefinite"/><animate attributeName="opacity" values="1;0;1" dur=".9s" repeatCount="indefinite"/></rect></g>`;
  return svg(w,h,`${profile.displayName} — ${profile.typingText}`,`${profile.bio} 复古孟菲斯拼贴头图；打字机标题在减少动态效果时静态显示。`,
    `<defs><clipPath id="typingClip"><rect x="${x}" y="${typeY-typeSize-4}" width="${typingWidth+12}" height="${typeSize+15}"><animate attributeName="width" values="${clipWidths}" keyTimes="${typingTimes}" calcMode="discrete" dur="9s" repeatCount="indefinite"/></rect></clipPath></defs>`+
    `<g color="${C.ink}">${rect(1,1,w-2,h-2,C.cream,`stroke="${C.ink}" stroke-width="2"`)}${rect(2,h-20,w-4,18,C.yellow)}${ornament}
    <g transform="rotate(-3 ${x+92} 38)">${rect(x+3,26,179,30,C.ink)}${rect(x,23,179,30,C.pink,`stroke="${C.ink}" stroke-width="2"`)}${text(x+12,43,'HELLO, GITHUB!',13,'letter-spacing="1.5" font-weight="700"')}</g>
    ${text(x,nameY,profile.displayName,mobile?38:57,'font-weight="900" letter-spacing="-2"')}${rect(x,nameY+12,mobile?140:180,7,C.mint,`stroke="${C.ink}" transform="rotate(-1 ${x} ${nameY+12})"`)}
    <g class="motion">${typing}</g><g class="motion-static" color="${C.blue}">${text(x,typeY,profile.typingText,typeSize,`font-weight="700" textLength="${typingWidth}" lengthAdjust="spacingAndGlyphs"`)}</g>
    <g data-profile-bio="true">${lines(x,bioY,bioLines,bioSize,bioGap)}</g>
    ${text(x,h-48,'SMALL IDEAS. REAL THINGS.',mobile?11:13,'letter-spacing="1.2"')}</g>`);
}

function projectSparkline(activity,x,y,width,height,dark){
  if(!activity)return '';
  const counts=activity.counts,peak=Math.max(1,...counts),plotWidth=width;
  const points=counts.map((count,i)=>`${(x+i*plotWidth/11).toFixed(2)},${(y+height-count/peak*height).toFixed(2)}`).join(' ');
  const color=dark?C.mint:'#28745e',t=theme(dark);
  return `<g data-project-activity="${counts.join(',')}"><title>${xml(activitySummary(activity))}</title><path d="M${x} ${y+height}h${plotWidth}" stroke="${t.border}" opacity=".2"/><polyline points="${points}" fill="none" stroke="${color}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></g>`;
}

function projectBadgeMetrics(kind,label,maxWidth,size,height){
  const language=kind==='language',iconSize=height-4,space=12+iconSize;
  const shown=language?shorten(label,(maxWidth-space)/size+1e-7):label;
  return {shown,space,width:Math.min(maxWidth,space+textWidth(shown)*size)};
}

function projectBadge(kind,x,y,label,maxWidth,{dark=false,size=11,height=17,title=label}={}){
  const language=kind==='language',iconSize=height-4,pad=4,gap=4;
  const {shown,space,width}=projectBadgeMetrics(kind,label,maxWidth,size,height);
  const fill=language?(dark?'#303d55':'#e3ebfc'):(dark?'#463b27':'#ffe7a2');
  const border=language?(dark?'#839bc7':'#8499c3'):(dark?'#c6a35a':'#b99135');
  const foreground=language?(dark?'#e1eaff':'#263c5e'):(dark?'#ffe6a6':'#59400f');
  const languageIcons={JavaScript:'javascript',TypeScript:'typescript',Python:'python',Java:'java','C++':'cpp'};
  const mark=language?icon(languageIcons[title]||(title==='Repository'?'repository':'coding'),pad,2,iconSize):
    `<g data-icon="star" transform="translate(${pad} 2) scale(${iconSize/24})"><path d="m12 2 3.1 6.3 7 .9-5 4.9 1.2 7-6.3-3.3-6.3 3.3 1.2-7-5-4.9 7-.9z" fill="${C.yellow}" stroke="${dark?'#ffe6a6':'#805b13'}" stroke-width="1.6" stroke-linejoin="round"/></g>`;
  const fit=language||textWidth(shown)*size>maxWidth-space?` textLength="${Math.max(1,width-space)}" lengthAdjust="spacingAndGlyphs"`:'';
  return `<g data-project-meta="${kind}" transform="translate(${x} ${y})"><title>${xml(language?title:`Stars: ${label}`)}</title>${rect(0,0,width,height,fill,`rx="5" stroke="${border}" stroke-width="1"`)}${mark}${text(pad+iconSize+gap,(height+size*.7)/2,shown,size,`style="color:${foreground}" font-weight="600"${fit}`)}</g>`;
}

function projectMetadata(project,{dark,mobile,compact,tx}){
  const x=mobile?14:tx,width=mobile?128:compact?86:150;
  const y=mobile?188:compact?121:92,gap=compact?4:6;
  const size=compact?9.5:mobile?10.5:11,height=mobile?15:17;
  const language=project.language||'Repository';
  const compactLanguage={JavaScript:'JS',TypeScript:'TS',Python:'Py',Java:'Java','C++':'C++'}[language]||language;
  const stars=[Number(project.stars||0).toLocaleString('en-US'),project.fork?'Fork':null].filter(Boolean).join(' · ');
  const languageLabel=compact?compactLanguage:language;
  const languageWidth=projectBadgeMetrics('language',languageLabel,width,size,height).width;
  const starsSize=compact?9.5:10.5;
  const starsWidth=projectBadgeMetrics('stars',stars,width,starsSize,height).width;
  let languageMaxWidth=languageWidth,fittedStarsWidth=starsWidth;
  if(languageWidth+gap+starsWidth>width){
    const minLanguageWidth=Math.min(languageWidth,compact?24:32);
    const minStarsWidth=Math.min(starsWidth,compact?26:34);
    languageMaxWidth=Math.max(minLanguageWidth,Math.min(languageWidth,width-minStarsWidth-gap));
    const fittedLanguageWidth=projectBadgeMetrics('language',languageLabel,languageMaxWidth,size,height).width;
    fittedStarsWidth=Math.min(starsWidth,width-fittedLanguageWidth-gap);
  }
  const fittedLanguageWidth=projectBadgeMetrics('language',languageLabel,languageMaxWidth,size,height).width;
  const starsX=Number((fittedLanguageWidth+gap).toFixed(2));
  return `<g data-project-metadata="row" transform="translate(${x} ${y})">`+
    projectBadge('language',0,0,languageLabel,languageMaxWidth,{dark,size,height,title:language})+
    projectBadge('stars',starsX,0,stars,fittedStarsWidth,{dark,size:starsSize,height})+
    `</g>`;
}

export function renderProject(project,{dark=false,mobile=false,compact=false}={}) {
  const w=mobile?156:compact?260:400,h=mobile?224:compact?154:132,t=theme(dark),explore=project.art==='explore',toolbar=project.art==='toolbar',split=compact?58:87,tx=split+16;
  const art=explore?
    `<path d="M24 66h24m0 0V42h22m-22 24v25h22" fill="none" stroke="${C.ink}" stroke-width="3"/>${circle(24,66,9,C.yellow,`stroke="${C.ink}" stroke-width="2"`)}${circle(72,42,11,C.cream,`stroke="${C.ink}" stroke-width="2"`)}${circle(72,91,11,C.pink,`stroke="${C.ink}" stroke-width="2"`)}${circle(72,42,4,C.blue)}${circle(72,91,4,C.ink)}`:
    toolbar?`<g transform="rotate(-7 52 66)">${rect(14,40,76,47,C.yellow,`rx="5" stroke="${C.ink}" stroke-width="2"`)}${rect(22,48,60,19,C.cream,`rx="2" stroke="${C.ink}" stroke-width="1.5"`)}${circle(33,58,5,C.pink,`stroke="${C.ink}" stroke-width="2"`)}<path d="M45 58h10m8-4 6 4-6 4" fill="none" stroke="${C.ink}" stroke-width="2"/>${rect(34,75,34,12,C.mint,`stroke="${C.ink}" stroke-width="1.5"`)}</g>`:
    `<g transform="rotate(-6 52 64)">${rect(22,36,61,57,C.cream,`rx="5" stroke="${C.ink}" stroke-width="2"`)}${rect(22,36,61,13,C.yellow,`stroke="${C.ink}" stroke-width="2"`)}<path d="m42 60-10 9 10 9m20-18 10 9-10 9m-8-23-5 27" fill="none" stroke="${C.blue}" stroke-width="3" stroke-linejoin="round"/></g>`;
  const title=project.name,description=project.description?.trim()||'';
  const accessibleDescription=[description,`语言：${project.language||'未标注'}；Stars：${Number(project.stars||0).toLocaleString('en-US')}${project.fork?'；Fork':''}。`,activitySummary(project.activity)].filter(Boolean).join(' ');
  const accent=explore?C.mint:toolbar?C.pink:C.yellow;
  const metadata=projectMetadata(project,{dark,mobile,compact,tx});
  if(mobile){
    const titleLines=wrap(title,(w-28)/16,2);
    const descLines=wrap(description,(w-28)/15,4);
    const titleY=description?65:112-(titleLines.length-1)*10;
    return svg(w,h,title,accessibleDescription,`<defs><clipPath id="card"><rect x="4" y="5" width="${w-8}" height="${h-10}" rx="5"/></clipPath></defs><g color="${t.text}">${frame(w,h,t)}<g clip-path="url(#card)">${rect(5,6,w-10,36,accent)}<g transform="translate(2 -8) scale(.44)">${art}</g>${checker(w-58,26,54,16,8)}<path d="M5 42h${w-10}" stroke="${t.border}"/></g>${lines(14,titleY,titleLines,16,19,'font-weight="750"')}${lines(14,106,descLines,15,20)}${projectSparkline(project.activity,14,174,w-28,12,dark)}${metadata}${text(w-29,24,'↗',17,`style="color:${C.ink}"`)}</g>`);
  }
  const descWidth=w-tx-(compact?16:18),titleSize=compact?16:18;
  const descSize=compact && textWidth(description)*14>descWidth?15:14;
  const descLines=wrap(description,descWidth/descSize,compact?3:2);
  const titleWidth=w-tx-32;
  const shownTitle=shorten(title,titleWidth/(titleSize*.85));
  const fit=textWidth(shownTitle)*titleSize>titleWidth?` textLength="${titleWidth}" lengthAdjust="spacingAndGlyphs"`:'';
  const titleY=description?35:compact?67:55;
  return svg(w,h,title,accessibleDescription,`<defs><clipPath id="card"><rect x="4" y="5" width="${w-8}" height="${h-10}" rx="5"/></clipPath></defs><g color="${t.text}">${frame(w,h,t)}<g clip-path="url(#card)">${rect(5,6,split-5,h-12,accent)}<g transform="scale(${compact?.55:.82} 1)">${art}</g><path d="M${split} 5v${h-10}" stroke="${t.border}"/>${checker(5,h-21,split-5,16,8)}</g>${text(tx,titleY,shownTitle,titleSize,`font-weight="750"${fit}`)}${lines(tx,60,descLines,descSize,21)}${metadata}${projectSparkline(project.activity,compact?170:268,compact?118:96,compact?64:102,compact?22:19,dark)}${text(w-27,24,'↗',17,`style="color:${dark?C.mint:C.blue}"`)}</g>`);
}

export function renderMore({dark=false}={}){
  const t=theme(dark);
  return svg(168,44,'More — 查看全部仓库','打开全部 GitHub 仓库列表。',`<g color="${t.text}">${rect(5,7,158,33,dark?C.blue:C.ink,`rx="3"`)}${rect(2,3,158,33,t.paper,`rx="3" stroke="${t.border}" stroke-width="1.5"`)}${rect(3,4,6,31,C.mint)}${text(22,25,'MORE REPOS',12,'font-weight="700" letter-spacing=".8"')}${text(135,26,'↗',19)}</g>`);
}

export function renderTech(profile,{mobile=false,dark=false}={}) {
  const w=mobile?320:840,h=mobile?334:150,t=theme(dark);
  const panel=(x,y,width,height,label,color)=>`${rect(x,y,width,height,t.paper,`rx="5" stroke="${t.border}" stroke-width="1.3"`)}${rect(x+17,y+18,9,9,color,`stroke="${t.border}" stroke-width="1" transform="rotate(-9 ${x+22} ${y+22})"`)}${text(x+36,y+27,label,12,'font-weight="700" letter-spacing="1.3"')}<path d="M${x+17} ${y+40}h${width-34}" stroke="${t.border}" opacity=".3"/>`;
  const chip=(x,y,label,name,color,width,height=58)=>`<g>${rect(x+2,y+3,width,height,C.ink,`rx="4"`)}${rect(x,y,width,height,color,`rx="4" stroke="${C.ink}" stroke-width="1.3"`)}${icon(name,x+10,y+(height-30)/2,30)}<g color="${C.ink}">${text(x+49,y+height/2+5,label,mobile?14:13,'font-weight="700"')}</g></g>`;
  let output=panel(4,6,mobile?312:248,mobile?117:138,'LANGUAGES',C.yellow);
  const ex=mobile?4:269,ey=mobile?138:6;
  output+=panel(ex,ey,mobile?312:567,mobile?190:138,'EXPLORING',C.mint);
  const languageIcons={Python:'python',Java:'java'};
  profile.languages.forEach((label,i)=>output+=chip(mobile?20+i*146:20+i*113,60,label,languageIcons[label]||'coding',i?C.pink:C.yellow,mobile?132:103,mobile?47:58));
  const exploringIcons={'LLMs':'llms','AI Agents':'agents','Agent Coding':'coding'};
  profile.exploring.forEach((label,i)=>output+=chip(mobile?20:287+i*177,mobile?192+i*42:60,label,exploringIcons[label]||'coding',[C.mint,C.pink,C.yellow][i%3],mobile?277:162,mobile?34:58));
  return svg(w,h,'Languages & Exploring',[...profile.languages,...profile.exploring].join(' / '),`<g color="${t.text}">${output}</g>`);
}

export function renderStats(snapshot,{mobile=false,dark=false}={}) {
  const w=mobile?320:840,h=mobile?111:116,t=theme(dark),gap=mobile?10:16,cw=(w-gap*2)/3;
  const metrics=[['REPOS',snapshot.publicRepos,C.blue],['STARS',snapshot.stars,C.pink],['CONTRIBS',snapshot.contributionTotal,C.mint]];
  return svg(w,h,'GitHub Snapshot',`公开仓库 ${snapshot.publicRepos}，本人公开非 fork 仓库 Stars ${snapshot.stars}，近一年公开贡献 ${snapshot.contributionTotal}。`,
    `<g color="${t.text}">${metrics.map(([label,value,color],i)=>{const x=i*(cw+gap);return `${rect(x+2,6,cw-4,h-12,t.paper,`rx="4" stroke="${t.border}" stroke-width="1.2"`)}${rect(x+3,7,cw-6,5,color)}${text(x+(mobile?11:15),37,label,13,`letter-spacing="${mobile?'.3':'1.1'}" font-weight="700"`)}${text(x+15,84,value,mobile?37:42,'font-weight="800"')}${circle(x+cw-23,78,mobile?7:10,color)}`;}).join('')}</g>`);
}

export function renderHeatmap(snapshot,{mobile=false,dark=false}={}) {
  const w=mobile?320:840,h=mobile?238:248,t=theme(dark),DAY=86_400_000;
  const allStart=Date.parse(`${snapshot.days[0].date}T00:00:00Z`);
  const end=Date.parse(`${snapshot.days.at(-1).date}T00:00:00Z`);
  const sunday=allStart-new Date(allStart).getUTCDay()*DAY;
  const allColumns=Math.floor((end-sunday)/(7*DAY))+1;
  const columns=mobile?Math.min(26,allColumns):allColumns;
  const start=sunday+(allColumns-columns)*7*DAY;
  const days=snapshot.days.filter(day=>Date.parse(`${day.date}T00:00:00Z`)>=start);
  const sx=mobile?45:52,sy=mobile?99:98,size=mobile?7:11,rowStep=mobile?12:15,step=(w-sx-24-size)/(columns-1);
  const colors=dark?[t.empty,'#245442','#2f8462','#65b994','#b7e5cc']:[t.empty,'#b6ddd1','#77bfab','#438f7e','#246353'];
  const shownStart=days[0].date,range=`${shownStart} — ${snapshot.days.at(-1).date}`;
  const monthNames=['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
  let lastMonth=-1,lastLabel=-Infinity;
  const months=days.map(day=>{
    const date=new Date(`${day.date}T00:00:00Z`),month=date.getUTCMonth();
    if(month===lastMonth)return '';
    lastMonth=month;
    const col=Math.floor((date.getTime()-start)/(7*DAY)),x=sx+col*step;
    if(x-lastLabel<30 || x>w-35)return '';
    lastLabel=x;
    return text(x,sy-10,monthNames[month],mobile?9:11,`style="color:${t.muted}"`);
  }).join('');
  const cells=days.map(day=>{
    const offset=Math.round((Date.parse(`${day.date}T00:00:00Z`)-start)/DAY),col=Math.floor(offset/7),row=offset%7;
    const px=sx+col*step,py=sy+row*rowStep;
    return `<rect x="${px.toFixed(2)}" y="${py}" width="${size}" height="${size}" rx="${mobile?1.5:2}" fill="${colors[day.level]}" stroke="${t.border}" stroke-opacity=".10" stroke-width=".6" data-date="${day.date}" data-level="${day.level}" data-weekday="${row}"><title>${xml(day.date)}: ${day.count} contributions</title></rect>`;
  }).join('');
  const legendX=w-(mobile?128:156),legendY=h-(mobile?19:26);
  return svg(w,h,'Contribution Heatmap',`${mobile?'最近 26 周':'近一年'}真实公开贡献热力图。${range}；近一年总贡献 ${snapshot.contributionTotal}。`,
    `<g color="${t.text}">${frame(w,h,t)}${rect(21,22,9,9,C.mint,`stroke="${t.border}" transform="rotate(-8 25 26)"`)}${text(39,32,'CONTRIBUTIONS',14,'font-weight="700" letter-spacing="1"')}${text(22,55,`${mobile?'最近 26 周':'近一年'} · ${range}`,mobile?10.5:12,`style="color:${t.muted}"`)}${months}${[[1,'Mon'],[3,'Wed'],[5,'Fri']].map(([row,label])=>text(mobile?16:20,sy+row*rowStep+size-1,label,mobile?9:10,`style="color:${t.muted}"`)).join('')}<g data-calendar-static="true">${cells}</g>
    ${text(22,h-(mobile?42:23),snapshot.contributionTotal===0?'空白也是起点，慢慢积累。':'一点一点，让想法留下足迹。',mobile?11:12,`style="color:${t.muted}"`)}${text(legendX-30,legendY+8,'Less',10,`style="color:${t.muted}"`)}${[0,1,2,3,4].map((level,i)=>rect(legendX+i*14,legendY,10,10,colors[level],'rx="2"')).join('')}${text(legendX+74,legendY+8,'More',10,`style="color:${t.muted}"`)}</g>`,`data-contributions="${snapshot.contributionTotal}"`);
}
