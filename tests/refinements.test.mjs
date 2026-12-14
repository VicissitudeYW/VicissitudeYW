import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {selectProjects} from '../scripts/projects.mjs';
import {validateSnapshot} from '../scripts/github-data.mjs';
import {renderHero,renderHeatmap,renderTech,renderProject,xml} from '../scripts/artwork.mjs';
import {buildProfileFiles} from '../scripts/build-profile.mjs';

const username='VicissitudeYW';
const profile=JSON.parse(await readFile(new URL('../profile.json',import.meta.url),'utf8'));
const repo=(name,options={})=>({name,url:`https://github.com/${username}/${name}`,description:null,language:'Java',stars:0,pushedAt:'2026-11-01T00:00:00Z',fork:false,archived:false,disabled:false,...options});
function snapshot(repositories=[]){
  return {username,updatedAt:'2026-12-02T03:00:00Z',publicRepos:repositories.length,stars:repositories.filter(r=>!r.fork).reduce((n,r)=>n+r.stars,0),repositories,contributionTotal:0,
    calendarRange:{from:'2025-12-03',to:'2026-12-02',kind:'graphql-window'},
    days:Array.from({length:365},(_,i)=>({date:new Date(Date.UTC(2025,11,3+i)).toISOString().slice(0,10),count:0,level:0})),
    sources:{profile:`https://api.github.com/users/${username}`,contributions:'https://api.github.com/graphql'}};
}

test('selects popular originals then recently pushed originals without duplicates',()=>{
  const repositories=[repo('old-popular',{stars:99}),repo('second',{stars:10}),repo('active',{pushedAt:'2026-12-01T00:00:00Z'}),repo('third',{stars:9}),repo('recent',{pushedAt:'2026-11-30T00:00:00Z'})];
  assert.deepEqual(selectProjects(repositories,username).map(r=>r.name),['old-popular','second','active','recent']);
});
test('uses pushed time to break ties and excludes profile, archived, and disabled repositories',()=>{
  const repositories=[repo(username,{stars:999}),repo('archived',{archived:true,stars:999}),repo('disabled',{disabled:true,stars:999}),repo('b'),repo('a'),repo('new',{pushedAt:'2026-12-01T00:00:00Z'})];
  assert.deepEqual(selectProjects(repositories,username).map(r=>r.name),['new','a','b']);
});
test('fills only missing original slots with active forks and keeps their fork metadata',()=>{
  const repositories=[repo('original'),repo('older-fork',{fork:true,stars:1000}),repo('new-fork',{fork:true,pushedAt:'2026-12-01T00:00:00Z'}),repo('middle-fork',{fork:true,pushedAt:'2026-11-30T00:00:00Z'}),repo('third-fork',{fork:true,pushedAt:'2026-11-29T00:00:00Z'})];
  const selected=selectProjects(repositories,username);
  assert.deepEqual(selected.map(r=>r.name),['original','new-fork','middle-fork','third-fork']);
  assert.equal(selected[1].fork,true);
  assert.deepEqual(selectProjects([],username),[]);
});
test('rejects incomplete, ambiguous, or foreign repository snapshot metadata',()=>{
  const valid=snapshot([repo('one')]);
  assert.equal(validateSnapshot(valid),valid);
  for(const key of ['name','url','stars','pushedAt','fork','archived','disabled','language','description']){
    const data=structuredClone(valid);delete data.repositories[0][key];
    assert.throws(()=>validateSnapshot(data),/repository|repositories/i,`Missing ${key}`);
  }
  for(const change of [{url:'https://github.com/other/one'},{url:'https://github.com/VicissitudeYW/one?x=1'},{pushedAt:'not-a-date'},{stars:-1},{language:3},{name:'../one'}]){
    const data=snapshot([repo('one',change)]);
    assert.throws(()=>validateSnapshot(data),/repository|repositories|metric/i);
  }
  assert.throws(()=>validateSnapshot({...valid,publicRepos:2}),/repositories|repository/i);
  assert.throws(()=>validateSnapshot(snapshot([repo('one'),repo('one')])) ,/repositories|repository/i);
});
test('builds four fixed project slots and a real More link without stale snake assets',()=>{
  const data=snapshot(['dsh-btw-explore','dsh-message-toolbar','TravelArrangeMCP','LaterOn'].map((name,i)=>repo(name,{fork:i===3})));
  const files=buildProfileFiles(profile,data),readme=files['README.md'];
  const links=[...readme.matchAll(/href="([^"]+)"/g)].map(m=>m[1]);
  assert.equal(links.length,5);
  assert.equal(links.at(-1),'https://github.com/VicissitudeYW?tab=repositories');
  for(let i=1;i<=4;i++)assert.ok(files[`assets/generated/project-${i}.svg`]);
  assert.equal((readme.match(/width="50%"/g)||[]).length,4);
  assert.match(readme,/Languages &amp; Exploring|Languages & Exploring/);
  assert.doesNotMatch(readme,/Now & Exploring|assets\/now|近况便签/);
  assert.match(readme,/Contribution Heatmap/);
  assert.doesNotMatch(readme,/<a\b[^>]*>\s+<picture>|<\/picture>\s+<\/a>/,'Linked images must not underline surrounding whitespace');
  assert.ok(files['assets/generated/heatmap-mobile-dark.svg']);
  assert.doesNotMatch(Object.keys(files).join('\n'),/snake|assets\/dsh-|assets\/now/);
});
test('uses the original repository name and About text in every card and README link',()=>{
  const name='dsh-message-toolbar';
  const config={...profile,projects:[{name,displayName:'Local alias',description:'Local copy',cardLines:['Local line']}]};
  for(const description of ['工具栏 & <AI>', '新描述', null, '   ']){
    const files=buildProfileFiles(config,snapshot([repo(name,{description})]));
    const about=description?.trim()||'';
    const alt=files['README.md'].match(/project-1\.svg" alt="([^"]+)"/)[1];
    assert.equal(alt,xml(about?`${name} — ${about}`:name));
    const cards=Object.entries(files).filter(([path])=>path.includes('/project-1'));
    assert.equal(cards.length,6);
    for(const [path,svg] of cards){
      assert.ok(svg.includes(`<title id="title">${name}</title>`),path);
      const visible=[...svg.matchAll(/<text\b[^>]*>([^<]*)<\/text>/g)].map(m=>m[1]).join('');
      assert.ok(visible.startsWith(name+xml(about)),path);
      assert.ok(svg.includes(`<desc id="desc">${about?xml(about)+' ':''}语言：`),path);
      assert.doesNotMatch(svg,/Local |正在生长|查看仓库|>null</);
    }
  }
});
test('keeps mixed-case repository names intact across mobile line breaks',()=>{
  const svg=renderProject(repo('TravelArrangeMCP'),{mobile:true});
  const heading=[...svg.matchAll(/<text\b[^>]*font-weight="750"[^>]*>([^<]*)<\/text>/g)].map(m=>m[1]).join('');
  assert.equal(heading,'TravelArrangeMCP');
});
test('allows a native About URL as text without allowing external SVG references',()=>{
  const data=snapshot([repo('linked-repo',{description:'Docs: https://example.com/a?b=1&c=2'})]);
  const files=buildProfileFiles(profile,data);
  assert.match(files['assets/generated/project-1.svg'],/https:\/\/example\.com\/a\?b=1&amp;c=2/);
  assert.doesNotMatch(files['assets/generated/project-1.svg'],/\b(?:href|src|xlink:href)=\s*["']https?:\/\//i);
});
test('heatmap preserves UTC weekday positions, true levels, and unique dates with labels',()=>{
  const data=snapshot();data.days[0]={...data.days[0],count:4,level:2};data.contributionTotal=4;
  for(const dark of [false,true]){
    const output=renderHeatmap(data,{dark});
    assert.equal((output.match(/data-date=/g)||[]).length,365);
    assert.match(output,/data-date="2025-12-03" data-level="2" data-weekday="3"/);
    assert.match(output,/Dec/);assert.match(output,/Mon/);assert.match(output,/Wed/);assert.match(output,/Fri/);
    assert.match(output,/Less/);assert.match(output,/More/);
    assert.doesNotMatch(output,/<animate|snake/i);
  }
  const mobile=renderHeatmap(data,{mobile:true});
  assert.ok((mobile.match(/data-date=/g)||[]).length<=182);
  assert.match(mobile,/2026-12-02/);
  assert.doesNotMatch(mobile,/data-date="2025-12-03"/);
});
test('language and exploring icons remain embedded in all theme and viewport variants',()=>{
  for(const mobile of [false,true])for(const dark of [false,true]){
    const output=renderTech(profile,{mobile,dark});
    for(const name of ['python','java','llms','agents','coding'])assert.match(output,new RegExp(`data-icon="${name}"`));
    for(const label of [...profile.languages,...profile.exploring])assert.ok(output.includes(label));
    assert.doesNotMatch(output,/<image|<script|https?:\/\/(?!www.w3.org)/);
  }
});
test('generic project cards use real metadata and escape long text',()=>{
  const output=renderProject(repo('Long-name-'.repeat(8),{description:'<script> & 中文 description '.repeat(12),language:'Java',fork:true,stars:1234}),{mobile:true});
  assert.match(output,/Fork/);assert.match(output,/Java/);assert.match(output,/1,234/);
  assert.doesNotMatch(output,/DSH PLUGIN|<script>/);
  assert.match(output,/&lt;script&gt;/);
  assert.match(output,/…/);
});
test('compact cards preserve full English descriptions when separator spaces wrap',()=>{
  for(const dark of [false,true]){
    const output=renderProject(repo('sample',{description:'counterintelligence counterintelligence test'}),{compact:true,dark});
    const visibleText=[...output.matchAll(/<text\b[^>]*>([^<]*)<\/text>/g)].map(match=>match[1]);
    assert.equal(visibleText.filter(value=>value==='counterintelligence').length,2);
    assert.ok(visibleText.includes('test'));
    assert.ok(!visibleText.includes(''));
  }
});
test('hero preserves the full introduction while README hides standalone bio and stats footnote',()=>{
  for(const bio of [profile.bio,`${profile.bio} <更多想法> & "一起交流"`]){
    for(const mobile of [false,true]){
      const output=renderHero({...profile,bio},{mobile});
      const group=output.match(/<g data-profile-bio="true">([\s\S]*?)<\/g>/)?.[1];
      assert.ok(group,'Introduction must remain visible outside the typing animation');
      const lineText=[...group.matchAll(/<text\b[^>]*>([^<]*)<\/text>/g)].map(match=>match[1]);
      for(const line of lineText)assert.doesNotMatch(line,/^[，。]/,'Closing punctuation must not begin an introduction line');
      const visible=lineText.join('');
      assert.equal(visible.replace(/\s/g,''),xml(bio).replace(/\s/g,''));
      assert.doesNotMatch(visible,/…/);
    }
  }
  const readme=buildProfileFiles(profile,snapshot())['README.md'];
  assert.ok(!readme.split('\n').includes(profile.bio));
  assert.ok(readme.includes(xml(profile.bio)),'Image alt text must retain the full introduction');
  assert.doesNotMatch(readme,/公开仓库数含 Fork|Stars 仅统计|贡献数以 GitHub|更新：/);
});
