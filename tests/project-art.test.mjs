import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {assignProjectArtwork,projectArtwork} from '../scripts/project-art.mjs';
import {buildProfileFiles} from '../scripts/build-profile.mjs';
import {selectProjects} from '../scripts/projects.mjs';

const profile=JSON.parse(await readFile(new URL('../profile.json',import.meta.url),'utf8'));
const snapshot=JSON.parse(await readFile(new URL('../data/github.json',import.meta.url),'utf8'));
const variants=['','-dark','-compact','-compact-dark','-mobile','-mobile-dark'];
const drawing=svg=>svg.slice(svg.indexOf('>')+1,svg.lastIndexOf('</g>')).trim();

test('gives every selected repository different artwork, consistent across all six card variants',()=>{
  const files=buildProfileFiles(profile,snapshot),identities=new Set(),bodies=new Set();
  const selected=selectProjects(snapshot.repositories,profile.username);
  for(let slot=1;slot<=selected.length;slot++){
    const cards=variants.map(variant=>files[`assets/generated/project-${slot}${variant}.svg`]);
    const arts=cards.map(card=>card.match(/data-project-art="([^"]+)"/)[1]);
    assert.equal(new Set(arts).size,1,'Keep the same artwork in light, dark, desktop, compact and mobile cards');
    identities.add(arts[0]);
    const illustration=projectArtwork({name:selected[slot-1].name,art:arts[0]}).svg;
    assert.ok(cards.every(card=>card.includes(illustration)),'The actual drawing must match across sizes and themes');
    bodies.add(drawing(illustration));
    for(const card of cards){
      assert.match(card,/data-project-art-placement="(?:desktop|compact|mobile)" transform="translate\([\d.]+ [\d.]+\) scale\([\d.]+\)"/,'Scale illustration axes equally');
      assert.doesNotMatch(card,/<image\b|<foreignObject\b|<script\b/);
    }
  }
  assert.equal(identities.size,selected.length,'No repeated illustration theme among selected cards');
  assert.equal(bodies.size,selected.length,'Themes must have distinct drawings, not just distinct names');
});

test('all mapped repositories have their own drawing, even when selected in a different order',()=>{
  const mapped=Object.keys(profile.projectArt).map(name=>({name}));
  const bodies=new Set();
  for(const card of assignProjectArtwork(mapped.toReversed(),profile.projectArt)){
    assert.equal(card.art,profile.projectArt[card.name]);
    bodies.add(drawing(projectArtwork(card).svg));
  }
  assert.equal(bodies.size,mapped.length);
});

test('resolves fallback hash collisions and duplicate or invalid preferences independently of card order',()=>{
  const groups=new Map();
  for(let i=0;i<80;i++){
    const project={name:`future-repository-${i}`};
    const art=projectArtwork(project).name;
    if(!groups.has(art))groups.set(art,[]);
    groups.get(art).push(project);
  }
  const projects=[...groups.values()].find(group=>group.length>=4).slice(0,4);
  assert.equal(new Set(projects.map(project=>projectArtwork(project).name)).size,1,'Exercise names whose unallocated fallback would collide');
  const preferences={[projects[0].name]:'travel',[projects[1].name]:'travel',[projects[2].name]:'missing-art'};
  for(const config of [undefined,null,{},preferences]){
    const assigned=assignProjectArtwork(projects,config);
    assert.equal(new Set(assigned.map(project=>project.art)).size,4);
    const byName=items=>Object.fromEntries(items.map(({name,art})=>[name,art]).sort(([a],[b])=>a.localeCompare(b,'en')));
    assert.deepEqual(byName(assigned),byName(assignProjectArtwork(projects.toReversed(),config)));
    assert.deepEqual(assigned,assignProjectArtwork(projects,config),'Repeated builds must be identical');
  }
  assert.ok(projects.every(project=>!Object.hasOwn(project,'art')),'Leave repository source data intact');
});

test('ignores non-string preferences without letting them bypass collision resolution or break rendering',()=>{
  const projects=['alpha','beta','gamma','delta'].map(name=>({name}));
  const invalid={alpha:['travel'],beta:'travel',gamma:['travel'],delta:{toString:null}};
  const assigned=assignProjectArtwork(projects,invalid);
  assert.equal(assigned[1].art,'travel');
  assert.equal(new Set(assigned.map(card=>drawing(projectArtwork(card).svg))).size,4);
  for(const art of [invalid.alpha,invalid.delta]){
    assert.deepEqual(projectArtwork({name:'alpha',art}),projectArtwork({name:'alpha'}));
  }
});

test('reserves configured themes before assigning unconfigured repositories',()=>{
  const projects=[{name:'alpha'},{name:'configured'},{name:'omega'}];
  const assigned=assignProjectArtwork(projects,{configured:'toolbar'});
  assert.equal(assigned.find(project=>project.name==='configured').art,'toolbar');
  assert.equal(new Set(assigned.map(project=>project.art)).size,3);
  assert.deepEqual(assignProjectArtwork([]),[]);
  assert.throws(()=>assignProjectArtwork(Array.from({length:100},(_,i)=>({name:`project-${i}`}))),/distinct project illustrations/);
});
