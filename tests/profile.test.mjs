import test from 'node:test';
import assert from 'node:assert/strict';
import {parsePublicCalendar, parseGraphqlCalendar, sumOwnedStars, validateSnapshot, fetchGithubSnapshot} from '../scripts/github-data.mjs';
import {xml, renderHeatmap} from '../scripts/artwork.mjs';
import {buildProfileFiles} from '../scripts/build-profile.mjs';
import {updateProfile} from '../scripts/update-profile.mjs';
import {mkdtemp,readFile,writeFile,rm} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {join} from 'node:path';

const html = `<h2 id="js-contribution-activity-description">3 contributions in the last year</h2>
<td data-date="2026-11-25" id="day-1" data-level="0"></td><tool-tip for="day-1">No contributions on November 25th.</tool-tip>
<td data-date="2026-11-26" id="day-2" data-level="2"></td><tool-tip for="day-2">3 contributions on November 26th.</tool-tip>`;
function snapshot() {
  return {username:'VicissitudeYW',updatedAt:'2026-11-27T00:00:00Z',publicRepos:7,stars:0,contributionTotal:0,
    repositories:['dsh-btw-explore','dsh-message-toolbar','TravelArrangeMCP','LaterOn','alpha','beta','VicissitudeYW'].map(name=>({name,url:`https://github.com/VicissitudeYW/${name}`,description:null,language:'JavaScript',stars:0,pushedAt:'2026-11-25T10:00:00Z',fork:name==='LaterOn',archived:false,disabled:false})),
    calendarRange:{from:'2025-11-23',to:'2026-11-26',kind:'public-calendar'},
    days:Array.from({length:369},(_,i)=>({date:new Date(Date.UTC(2025,10,23+i)).toISOString().slice(0,10),count:0,level:0})),
    sources:{profile:'https://api.github.com/users/VicissitudeYW',contributions:'https://github.com/users/VicissitudeYW/contributions'}};
}

test('reads dates and counts from the public calendar instead of inventing activity',()=>{
  assert.deepEqual(parsePublicCalendar(html),{total:3,days:[{date:'2026-11-25',count:0,level:0},{date:'2026-11-26',count:3,level:2}]});
});
test('reads the whitespace-split contribution heading used by GitHub',()=>{
  const page=html.replace('3 contributions in the last year','\n 3\n contributions\n in the last year\n');
  assert.equal(parsePublicCalendar(page).total,3);
});
test('rejects an upstream calendar that lost its day labels',()=>{
  assert.throws(()=>parsePublicCalendar(html.replace(/<tool-tip[\s\S]*?<\/tool-tip>/g,'')),/tooltip|label/i);
});
test('does not interpret a rate-limit or changed page as zero contributions',()=>{
  assert.throws(()=>parsePublicCalendar('<p>API rate limit exceeded</p>'),/calendar|contribution/i);
});
test('normalizes GraphQL contribution levels and keeps a valid zero',()=>{
  assert.deepEqual(parseGraphqlCalendar({totalContributions:0,weeks:[{contributionDays:[{date:'2026-11-26',contributionCount:0,contributionLevel:'NONE'}]}]}),{total:0,days:[{date:'2026-11-26',count:0,level:0}]});
});
test('stars include owned public originals and exclude forks',()=>{
  const repo=(name,stars,fork=false)=>({full_name:`VicissitudeYW/${name}`,owner:{login:'VicissitudeYW'},private:false,stargazers_count:stars,fork});
  assert.equal(sumOwnedStars([repo('one',2),repo('two',3),repo('fork',100,true)],'VicissitudeYW'),5);
});
test('does not silently lose stars when the upstream fork flag is missing',()=>{
  const repo={full_name:'VicissitudeYW/project',owner:{login:'VicissitudeYW'},private:false,stargazers_count:19};
  assert.throws(()=>sumOwnedStars([repo],'VicissitudeYW'),/fork|repository/i);
});
test('refuses partial calendars and duplicate dates before updating the snapshot',()=>{
  const data=snapshot();
  assert.equal(validateSnapshot(data),data);
  assert.throws(()=>validateSnapshot({...data,days:data.days.slice(0,2)}),/calendar|days/i);
  assert.throws(()=>validateSnapshot({...data,days:[data.days[0],...data.days.slice(0,-1)]}),/duplicate|date/i);
});
test('refuses a negative metric instead of publishing an invalid statistic',()=>{
  assert.throws(()=>validateSnapshot({...snapshot(),stars:-1}),/stars|metric/i);
});
test('rejects a calendar missing its first day, last day, or a whole week',()=>{
  for(const days of [snapshot().days.slice(1),snapshot().days.slice(0,-1),snapshot().days.slice(0,-7),snapshot().days.slice(0,350)]){
    assert.throws(()=>validateSnapshot({...snapshot(),days}),/range|date|calendar/i);
  }
});
test('rejects an allegedly complete range that covers less than a year',()=>{
  const data=snapshot();
  data.days=data.days.slice(-350);
  data.calendarRange.from=data.days[0].date;
  assert.throws(()=>validateSnapshot(data),/range|year|calendar/i);
});
test('rejects a zero total that contradicts recent daily contributions',()=>{
  const data=snapshot();
  data.days.at(-1).count=8;
  data.days.at(-1).level=2;
  assert.throws(()=>validateSnapshot(data),/total|sum|contribution/i);
});
test('allows first-week padding to fall outside the displayed GitHub headline total',()=>{
  const data=snapshot();
  data.days[0].count=2;
  data.days[0].level=1;
  assert.equal(validateSnapshot(data),data);
});
test('refuses a calendar whose end is stale relative to its own collection time',()=>{
  const data=snapshot();
  data.updatedAt='2026-12-01T00:00:00Z';
  assert.throws(()=>validateSnapshot(data),/range|date|calendar/i);
});
test('escapes SVG text while preserving the requested emoji',()=>{
  assert.equal(xml(`Agent <Coding> & "Developer" 😉`),'Agent &lt;Coding&gt; &amp; &quot;Developer&quot; 😉');
});
test('a genuine empty calendar keeps an entirely static empty heatmap',()=>{
  const output=renderHeatmap(snapshot(),{mobile:true,dark:false});
  assert.doesNotMatch(output,/<animate|snake/i);
  assert.match(output,/CONTRIBUTIONS/);
  assert.match(output,/data-contributions="0"/);
  assert.doesNotMatch(output,/data-level="[1-4]"/);
});
test('static heatmap preserves original activity without duplicated dates or animations',()=>{
  const data=snapshot();
  data.days[0]={...data.days[0],count:2,level:1};
  data.contributionTotal=2;
  const output=renderHeatmap(data);
  assert.match(output,/2 contributions/);
  assert.equal([...output.matchAll(/data-date="2025-11-23"/g)].length,1);
  assert.doesNotMatch(output,/<animate\b/);
});

test('retrieves every repository page before counting owned stars',async()=>{
  const owner={login:'VicissitudeYW'};
  const repo=(name,stars)=>({name,full_name:`VicissitudeYW/${name}`,html_url:`https://github.com/VicissitudeYW/${name}`,owner,private:false,fork:false,stargazers_count:stars,description:null,language:null,pushed_at:'2026-11-25T10:00:00Z',archived:false,disabled:false});
  const page=Array.from({length:100},(_,i)=>repo(`r${i}`,1));
  const calendar=`<div data-from="2025-11-23 00:00:00 UTC" data-to="2026-11-26 23:59:59 UTC"><h2 id="js-contribution-activity-description">0 contributions in the last year</h2>`+snapshot().days.map((day,i)=>`<td data-date="${day.date}" id="d${i}" data-level="0"></td><tool-tip for="d${i}">No contributions on a date.</tool-tip>`).join('')+'</div>';
  const fetcher=async(url)=>{
    if(url.includes('/commits?'))return Response.json([]);
    if(url.endsWith('/contributions'))return new Response(calendar);
    if(new URL(url).searchParams.get('page')==='1')return Response.json(page);
    if(new URL(url).searchParams.get('page')==='2')return Response.json([repo('last',2)]);
    if(url==='https://api.github.com/users/VicissitudeYW')return Response.json({login:'VicissitudeYW',public_repos:101});
    throw new Error(`Unexpected request: ${url}`);
  };
  const data=await fetchGithubSnapshot('VicissitudeYW',{fetcher,token:'',now:new Date('2026-11-27T00:00:00Z')});
  assert.equal(data.publicRepos,101);
  assert.equal(data.stars,102);
  assert.equal(data.repositories.length,101);
  assert.equal(data.repositories.at(-1).name,'last');
});

test('does not publish metrics derived from a partial repository response',async()=>{
  const fetcher=async url=>url.includes('/repos?')?Response.json([]):Response.json({login:'VicissitudeYW',public_repos:7});
  await assert.rejects(fetchGithubSnapshot('VicissitudeYW',{fetcher,token:''}),/incomplete|inconsistent/i);
});

test('uses a bounded GraphQL calendar and excludes out-of-window padding',async()=>{
  const days=snapshot().days;
  const fetcher=async(url,options)=>{
    if(url.includes('/repos?'))return Response.json([]);
    if(url==='https://api.github.com/users/VicissitudeYW')return Response.json({login:'VicissitudeYW',public_repos:0});
    if(url==='https://api.github.com/graphql'){
      const {query,variables}=JSON.parse(options.body);
      assert.match(query,/contributionsCollection\(from:\$from,to:\$to\)/);
      assert.deepEqual(variables,{login:'VicissitudeYW',from:'2025-11-27T00:00:00.000Z',to:'2026-11-26T18:00:00.000Z'});
      return Response.json({data:{user:{contributionsCollection:{contributionCalendar:{totalContributions:3,weeks:[{contributionDays:days.map((day,i)=>({date:day.date,contributionCount:i===0?9:i===368?3:0,contributionLevel:i===0?'FOURTH_QUARTILE':i===368?'SECOND_QUARTILE':'NONE'}))}]}}}}});
    }
    throw new Error(`Unexpected request: ${url}`);
  };
  const data=await fetchGithubSnapshot('VicissitudeYW',{fetcher,token:'test-token',now:new Date('2026-11-26T18:00:00Z')});
  assert.equal(data.sources.contributions,'https://api.github.com/graphql');
  assert.equal(data.days.length,365);
  assert.equal(data.days[0].date,'2025-11-27');
  assert.equal(data.contributionTotal,3);
  assert.equal(data.calendarRange.kind,'graphql-window');
});

test('builds a self-contained README with resolvable responsive assets',async()=>{
  const profile=JSON.parse(await readFile(new URL('../profile.json',import.meta.url),'utf8'));
  const files=buildProfileFiles(profile,snapshot());
  assert.ok(files['README.md']);
  const sources=[...files['README.md'].matchAll(/(?:src|srcset)="([^"]+)"/g)].map(m=>m[1]);
  assert.ok(sources.length>=15);
  for(const source of sources)assert.ok(files[source],`Missing generated asset: ${source}`);
  assert.match(files['README.md'],/prefers-color-scheme: dark/);
  assert.doesNotMatch(files['README.md'],/<script|<iframe|style=/);
  assert.deepEqual(files,buildProfileFiles(profile,snapshot()));
});

test('leaves existing profile files intact when an upstream request fails',async()=>{
  const root=await mkdtemp(join(tmpdir(),'memphis-profile-'));
  try {
    const profile=await readFile(new URL('../profile.json',import.meta.url),'utf8');
    await writeFile(join(root,'profile.json'),profile);
    await writeFile(join(root,'README.md'),'previous working profile');
    await assert.rejects(updateProfile({root,token:'',fetcher:async()=>{throw new Error('network unavailable');}}),/network unavailable/);
    assert.equal(await readFile(join(root,'README.md'),'utf8'),'previous working profile');
  } finally { await rm(root,{recursive:true,force:true}); }
});
