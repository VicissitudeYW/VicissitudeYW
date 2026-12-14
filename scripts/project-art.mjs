const ink='#242128',cream='#fff8e4',blue='#4261d2',pink='#ff83ab',yellow='#ffcc45',mint='#69d2bc';

const star=(x,y,r,color=yellow)=>`<path transform="translate(${x} ${y})" d="M0 -${r}Q1 -1 ${r} 0Q1 1 0 ${r}Q-1 1 -${r} 0Q-1 -1 0 -${r}Z" fill="${color}" stroke-width="2"/>`;
const puzzle='M15 23h14v-5a7 7 0 1 1 14 0v5h15v14h5a7 7 0 1 1 0 14h-5v15H44v-5a7 7 0 1 0-14 0v5H15V51h5a7 7 0 1 0 0-14h-5Z';

// Each illustration has its own silhouette, drawn on the same 80 × 80 canvas.
const artwork={
  explore:{accent:'#b5eadb',body:`
    <path d="m7 30 2-13 12 2 2-12 12 2" fill="none" stroke="${blue}" stroke-width="4"/>
    <circle cx="41" cy="44" r="27" fill="${blue}"/>
    <circle cx="37" cy="39" r="27" fill="${cream}"/>
    <path d="M37 17v4m22 18h-4M37 61v-4M15 39h4"/>
    <path d="m51 24-7 22-22 8 8-22z" fill="${pink}"/>
    <path d="m30 32 14 14-22 8z" fill="${blue}"/>
    <circle cx="37" cy="39" r="3.5" fill="${yellow}" stroke-width="2"/>
    ${star(64,15,10)}
    <path d="m8 66 3-4m2 9 4-5"/>
  `},
  toolbar:{accent:'#ffc6d8',body:`
    <path d="M11 13 8 8m11 3 1-6m40 13 5-6m0 12 7-2"/>
    <g transform="rotate(-7 34 34)">
      <path d="M19 16h34a9 9 0 0 1 9 9v17a9 9 0 0 1-9 9H27L12 62l3-12a9 9 0 0 1-6-9V26a10 10 0 0 1 10-10Z" fill="${cream}"/>
      <path d="M20 26h30m-30 8h16" stroke-width="3.8"/>
    </g>
    <rect x="21" y="42" width="50" height="20" rx="7" fill="${ink}"/>
    <rect x="19" y="39" width="50" height="20" rx="7" fill="${blue}"/>
    <circle cx="30" cy="49" r="4.2" fill="${pink}" stroke="none"/>
    <path d="M40 45h8v8h-8z" fill="${yellow}" stroke="none"/>
    <path d="m55 45 6 4-6 4" fill="none" stroke="${cream}"/>
    <path d="m51 53 4 18 4-6 5 7 5-4-5-6 7-1z" fill="${yellow}" stroke-width="2.3"/>
  `},
  plugins:{accent:'#ffe398',body:`
    <path d="M6 28v-8h8v-8h8" fill="none" stroke="${blue}" stroke-width="4"/>
    <g transform="rotate(12 40 40)">
      <path d="${puzzle}" transform="translate(4 3)" fill="${blue}"/>
      <path d="${puzzle}" fill="${mint}"/>
      <path d="M15 23h19a19 19 0 0 1-19 14z" fill="${cream}" stroke="none"/>
      <path d="M15 37V23h19" fill="none"/>
      <path d="M42 24v6h6v-6m0 6h6v6h-6zm-6 6h6v6h-6zm-6-6h6v6h-6z" fill="${ink}" stroke="none"/>
      <circle cx="37" cy="45" r="6" fill="${pink}" stroke-width="2.3"/>
    </g>
    ${star(64,13,8,cream)}
  `},
  travel:{accent:'#c8d6ff',body:`
    <path d="m7 29 21-9 22 8 21-8v40l-21 10-22-9-21 9z" fill="${cream}"/>
    <path d="m28 20 22 8v42l-22-9z" fill="${mint}"/>
    <path d="m51.4 56 18.2-8v11.5l-18.2 8.3z" fill="${yellow}" stroke="none"/>
    <path d="m16 54 11-15 12 11 15-10" fill="none" stroke-dasharray="4 5"/>
    <circle cx="16" cy="54" r="4.5" fill="${blue}" stroke-width="2.2"/>
    <path d="M68 21c0 9-14 22-14 22S40 30 40 21a14 14 0 1 1 28 0z" fill="${pink}"/>
    <circle cx="54" cy="21" r="5.5" fill="${cream}" stroke-width="2.3"/>
    <path d="m9 19 6-7 6 3 6-7" fill="none" stroke="${blue}" stroke-width="3.5"/>
  `},
  analytics:{accent:'#ffcfb1',body:`
    <path d="M16 53h12v13H16Z" fill="${pink}"/>
    <path d="M34 40h12v26H34Z" fill="${cream}"/>
    <path d="M52 28h12v38H52Z" fill="${blue}"/>
    <path d="M9 66h62M12 37l13-13 11 5 24-19m-12 1 12-1-1 11" fill="none" stroke-width="3.6"/>
    <circle cx="25" cy="24" r="5" fill="${mint}"/>
    <path d="m55 45 6-5m-6 13 6-5m-6 13 6-5" stroke="${cream}" stroke-width="2.2"/>
  `},
  later:{accent:'#d8c7ff',body:`
    <path d="M18 10h42v59L39 56 18 69z" fill="${blue}" transform="translate(4 3)"/>
    <path d="M18 10h42v59L39 56 18 69z" fill="${pink}"/>
    <circle cx="39" cy="33" r="17" fill="${cream}"/>
    <path d="M39 23v10l8 5" fill="none" stroke-width="3.5"/>
    <circle cx="39" cy="33" r="2.5" fill="${ink}" stroke="none"/>
    <path d="M7 27h4m-5 7h5m-3 7h3"/>
    ${star(64,21,9)}
  `},
  clipboard:{accent:'#b9e5ff',body:`
    <g transform="rotate(-9 37 42)">
      <rect x="13" y="14" width="47" height="54" rx="6" fill="${blue}"/>
      <rect x="19" y="20" width="35" height="42" rx="2" fill="${cream}" stroke-width="2"/>
      <path d="M24 23V13h7a6 6 0 0 1 12 0h6v10z" fill="${yellow}"/>
      <path d="M26 32h19m-19 8h11m-11 8h5"/>
    </g>
    <g transform="rotate(8 55 54)">
      <path d="M41 39h28v21l-9 9H41Z" fill="${mint}"/>
      <path d="M69 60h-9v9" fill="${cream}" stroke-width="2"/>
      <path d="m48 52 4 4 9-10" fill="none" stroke-width="3.2"/>
    </g>
    <path d="m62 22 5-5m-3 12 8-1"/>
  `},
  terminal:{accent:'#dce5f5',body:`
    <path d="M12 19h59v44H12z" fill="${pink}" stroke="${ink}" stroke-width="2.4"/>
    <rect x="8" y="14" width="59" height="44" rx="5" fill="${blue}" stroke="${ink}" stroke-width="2.4"/>
    <path d="M9 25h57" stroke="${ink}" stroke-width="2.4"/>
    <circle cx="17" cy="20" r="2" fill="${yellow}" stroke="none"/>
    <circle cx="24" cy="20" r="2" fill="${mint}" stroke="none"/>
    <path d="m21 35 7 6-7 6m17 0h13" fill="none" stroke="${cream}" stroke-width="3"/>
    <path d="M29 63v6m-8 0h32m14-58 4-5" fill="none" stroke="${ink}" stroke-width="2.4"/>
  `},
  layers:{accent:'#ffc6d8',body:`
    <path d="m10 54 30-14 30 14-30 16z" fill="${blue}" stroke="${ink}" stroke-width="2.4"/>
    <path d="m10 40 30-14 30 14-30 16z" fill="${yellow}" stroke="${ink}" stroke-width="2.4"/>
    <path d="m10 26 30-14 30 14-30 16z" fill="${cream}" stroke="${ink}" stroke-width="2.4"/>
    <path d="m27 26 13-6 13 6-13 7z" fill="${mint}" stroke-width="2"/>
    ${star(13,14,8,blue)}
    <path d="m56 69 6-4m1 7 6-4"/>
  `},
  launch:{accent:'#d7eee4',body:`
    <path d="m12 33 58-20-16 55-14-21z" fill="${pink}" stroke="${ink}" stroke-width="2.4"/>
    <path d="m12 33 28 14 30-34z" fill="${cream}" stroke="${ink}" stroke-width="2.4"/>
    <path d="m40 47-2 16 9-8" fill="${yellow}" stroke="${ink}" stroke-width="2.4"/>
    <path d="m13 51 10-5m-7 18 12-7m31-49 4-3" fill="none" stroke="${blue}" stroke-width="3"/>
  `},
  notebook:{accent:'#b5eadb',body:`
    <path d="M13 19c11-5 19-3 27 2 8-5 16-7 27-2v46c-11-5-19-3-27 2-8-5-16-7-27-2z" fill="${pink}" stroke="${ink}" stroke-width="2.4"/>
    <path d="M10 14c11-5 22-3 30 3 8-6 19-8 30-3v45c-11-5-22-3-30 3-8-6-19-8-30-3z" fill="${cream}" stroke="${ink}" stroke-width="2.4"/>
    <path d="M40 17v45m-22-36 13 1m-13 9 13 1m-13 9 13 1" fill="none" stroke="${ink}" stroke-width="2.4"/>
    <path d="M50 12v23l6-5 6 5V11z" fill="${blue}" stroke-width="2.4"/>
    <path d="m46 50 6-6 5 5 6-6" fill="none" stroke-width="3"/>
  `}
};

const names=Object.keys(artwork);
const isArtwork=name=>typeof name==='string'&&Object.hasOwn(artwork,name);
function preferredIndex(name){
  let hash=0;
  for(const char of name.toLowerCase())hash=(Math.imul(hash,31)+char.codePointAt(0))>>>0;
  return hash%names.length;
}

// Reserve configured themes first, then resolve collisions across the whole set.
// Sorting by repository name keeps the assignment independent of card order.
export function assignProjectArtwork(projects,preferences={}){
  if(projects.length>names.length)throw new Error('Not enough distinct project illustrations');
  const ordered=projects.toSorted((a,b)=>a.name.localeCompare(b.name,'en'));
  const assigned=new Map(),used=new Set();
  for(const project of ordered){
    const requested=preferences?.[project.name];
    if(isArtwork(requested)&&!used.has(requested)){
      assigned.set(project.name,requested);used.add(requested);
    }
  }
  for(const project of ordered){
    if(assigned.has(project.name))continue;
    const start=preferredIndex(project.name);
    const art=[...names.slice(start),...names.slice(0,start)].find(name=>!used.has(name));
    assigned.set(project.name,art);used.add(art);
  }
  return projects.map(project=>({...project,art:assigned.get(project.name)}));
}

export function projectArtwork(project){
  const name=isArtwork(project.art)?project.art:names[preferredIndex(project.name)];
  const {accent,body}=artwork[name];
  return {name,accent,svg:`<g data-project-art="${name}" fill="none" stroke="${ink}" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round">${body}</g>`};
}
