import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile,mkdtemp,mkdir,writeFile,rm} from 'node:fs/promises';
import {join} from 'node:path';
import {tmpdir} from 'node:os';
import {activityWindow,activitySummary,fetchRepositoryActivity,validateRepositoryActivity} from '../scripts/repository-activity.mjs';
import {validateSnapshot} from '../scripts/github-data.mjs';
import {renderProject} from '../scripts/artwork.mjs';
import {buildProfileFiles} from '../scripts/build-profile.mjs';
import {updateProfile} from '../scripts/update-profile.mjs';
import {selectProjects} from '../scripts/projects.mjs';

const username='VicissitudeYW',name='example',now=new Date('2026-01-04T12:00:00Z');
const source=`https://api.github.com/repos/${username}/${name}/commits`;
const sha=n=>n.toString(16).padStart(40,'0');
const commit=(n,date,parents=1)=>({sha:sha(n),parents:Array.from({length:parents},(_,i)=>({sha:sha(50_000+i)})),commit:{committer:{date}}});
const activity=(counts=Array(12).fill(0))=>({source,...activityWindow(now),counts});
const fetchActivity=request=>fetchRepositoryActivity(username,name,{request,now});
const responsePages=(pages,{head=Response.json([{sha:sha(1)}])}={})=>async url=>{
  const page=new URL(url).searchParams.get('page');
  return page?Response.json(pages[Number(page)-1]):head;
};

test('uses 12 UTC calendar weeks, crossing the year at Sunday midnight',()=>{
  assert.deepEqual(activityWindow(now),{from:'2025-10-19T00:00:00.000Z',to:'2026-01-04T12:00:00.000Z'});
  assert.equal(activityWindow('2026-01-03T23:59:59Z').from,'2025-10-12T00:00:00.000Z');
  assert.deepEqual(activityWindow('2026-01-04T08:00:00+08:00'),{from:'2025-10-19T00:00:00.000Z',to:'2026-01-04T00:00:00.000Z'});
  assert.throws(()=>activityWindow('invalid'),/date/i);
});

test('bins real default-branch commits by committer date, excluding merges and out-of-window dates',async()=>{
  const commits=[
    commit(1,'2026-01-04T12:00:00Z'),commit(2,'2025-10-19T00:00:00Z',0),
    commit(3,'2025-10-25T23:59:59Z'),commit(4,'2025-10-26T08:00:00+08:00'),
    commit(5,'2025-10-26T01:00:00Z',2),commit(6,'2025-10-18T23:59:59Z'),
    commit(7,'2026-01-04T12:00:01Z')
  ];
  const result=await fetchActivity(responsePages([commits]));
  assert.deepEqual(result,activity([2,1,0,0,0,0,0,0,0,0,0,1]));
  assert.match(activitySummary(result),/提交 4 次（不含合并提交）/);
});

test('paginates all commits against one fixed HEAD and an explicit UTC time window',async()=>{
  const calls=[],first=Array.from({length:100},(_,i)=>commit(i+1,'2026-01-04T00:00:00Z'));
  const result=await fetchActivity(async url=>{
    calls.push(new URL(url));
    const page=new URL(url).searchParams.get('page');
    if(!page)return Response.json([{sha:sha(999)}]);
    return Response.json(page==='1'?first:[commit(101,'2026-01-03T23:59:59Z')]);
  });
  assert.equal(calls.length,3);
  for(const [index,url] of calls.slice(1).entries()){
    assert.equal(url.searchParams.get('sha'),sha(999));
    assert.equal(url.searchParams.get('since'),activityWindow(now).from);
    assert.equal(url.searchParams.get('until'),now.toISOString());
    assert.equal(url.searchParams.get('page'),String(index+1));
    assert.equal(url.searchParams.get('per_page'),'100');
  }
  assert.deepEqual(result.counts,[0,0,0,0,0,0,0,0,0,0,1,100]);
});

test('keeps genuine empty histories at zero and rejects other conflicts or pending responses',async()=>{
  for(const head of [Response.json([]),Response.json({message:'Git Repository is empty.'},{status:409})]){
    const result=await fetchActivity(responsePages([],{head}));
    assert.deepEqual(result.counts,Array(12).fill(0));
  }
  for(const head of [Response.json({message:'Other conflict'},{status:409}),Response.json([],{status:202}),Response.json({message:'rate limit'},{status:403})]){
    await assert.rejects(fetchActivity(responsePages([],{head})),/conflict|incomplete/i);
  }
});

test('rejects malformed or repeated commit data instead of quietly reducing activity',async()=>{
  const good=commit(1,'2026-01-04T00:00:00Z');
  const cases=[
    [good,good],[{...good,sha:'invalid'}],[{...good,parents:undefined}],
    [{...good,parents:[{sha:'invalid'}]}],[{...good,commit:{committer:{date:'not a date'}}}],
    [{...good,commit:{author:{date:'2026-01-04T00:00:00Z'}}}],
    {message:'upstream changed'},Array(101).fill(good)
  ];
  for(const page of cases)await assert.rejects(fetchActivity(responsePages([page])),/invalid|duplicate/i);
  await assert.rejects(fetchActivity(responsePages([],{head:Response.json({message:'changed'})})),/HEAD/i);
});

test('rejects pagination failures and the page limit without returning partial counts',async()=>{
  for(const failure of ['network','pending','limit']){
    let pageCalls=0;
    await assert.rejects(fetchActivity(async url=>{
      if(!new URL(url).searchParams.has('page'))return Response.json([{sha:sha(1)}]);
      pageCalls++;
      if(pageCalls===2 && failure==='network')throw new Error('network unavailable');
      if(pageCalls===2 && failure==='pending')return Response.json([],{status:202});
      return Response.json(Array.from({length:100},(_,i)=>commit(pageCalls*100+i,'2026-01-04T00:00:00Z')));
    }),/network|incomplete|limit/i);
    assert.equal(pageCalls,failure==='limit'?20:2);
  }
});

test('validates the exact activity source, window, and twelve nonnegative safe counts',()=>{
  const valid=activity();
  assert.equal(validateRepositoryActivity(valid,username,name,now),valid);
  const invalid=[
    {...activity(),source:'https://example.com/commits'}, {...activity(),from:now.toISOString()},
    {...activity(),to:'2026-01-05T12:00:00.000Z'},activity(Array(11).fill(0)),
    activity([-1,...Array(11).fill(0)]),activity([.5,...Array(11).fill(0)]),
    activity([Number.MAX_SAFE_INTEGER,1,...Array(10).fill(0)])
  ];
  for(const item of invalid)assert.throws(()=>validateRepositoryActivity(item,username,name,now),/invalid/i);
});

test('renders twelve truthful points and a zero flatline in every existing card size and theme',()=>{
  const project={name,description:'真实项目说明',language:'JavaScript',stars:7,fork:false};
  for(const options of [{},{compact:true},{mobile:true}])for(const dark of [false,true]){
    const counts=[0,1,0,3,0,5,0,7,0,9,0,11];
    const svg=renderProject({...project,activity:activity(counts)},{...options,dark});
    assert.doesNotMatch(svg,/>12w</);
    const [w,h]=svg.match(/viewBox="0 0 (\d+) (\d+)"/).slice(1).map(Number);
    assert.deepEqual([w,h],options.mobile?[156,224]:options.compact?[260,154]:[400,132]);
    const points=svg.match(/<polyline points="([^"]+)"/)[1].split(' ').map(pair=>pair.split(',').map(Number));
    const arrow=svg.match(/<text x="([\d.]+)" y="([\d.]+)" font-size="17"[^>]*>↗<\/text>/);
    assert.ok(arrow,'Keep the repository link arrow visible');
    assert.deepEqual(arrow.slice(1).map(Number),[w-(options.mobile?29:27),24],'Place the arrow at the top-right on every card size');
    assert.equal(points.length,12);
    assert.ok(points.every(([x,y])=>x>=0&&x<w&&y>=0&&y<h));
    assert.deepEqual([points[0][0],points.at(-1)[0]],options.mobile?[14,142]:options.compact?[170,234]:[268,370],'Use the full lower-right activity area');
    assert.ok(Number(arrow[2])+17<Math.min(...points.map(([,y])=>y)),'Keep the activity plot below the top-right arrow');
    assert.ok(points[11][1]<points[0][1]);
    if(options.mobile){
      const footerY=Number(svg.match(/data-project-metadata="row" transform="translate\(14 (\d+)\)"/)[1]);
      const strokeWidth=Number(svg.match(/<polyline points="[^"]+"[^>]*stroke-width="([\d.]+)"/)[1]);
      assert.ok(Math.max(...points.map(([,y])=>y))+strokeWidth/2<footerY,'Keep the activity stroke clear of the language badge');
    }
    assert.match(svg,/近12周默认分支提交 36 次（不含合并提交）/);
    assert.doesNotMatch(svg,/<animate/);
    const zero=renderProject({...project,activity:activity()},{...options,dark});
    const zeroY=zero.match(/<polyline points="([^"]+)"/)[1].split(' ').map(pair=>pair.split(',')[1]);
    assert.equal(new Set(zeroY).size,1);
  }
});

test('aligns language and Stars on one row within the free space beside each activity sparkline',()=>{
  for(const language of ['JavaScript','Jupyter Notebook','Very Long Programming Language Name'])for(const stars of [0,1234,Number.MAX_SAFE_INTEGER])for(const options of [{},{compact:true},{mobile:true}])for(const dark of [false,true]){
    const output=renderProject({name,description:'真实说明',language,stars,fork:true,activity:activity()},{...options,dark});
    const row=output.match(/data-project-metadata="row" transform="translate\((\d+) (\d+)\)"/);
    const badges=[...output.matchAll(/<g data-project-meta="(language|stars)" transform="translate\((\d+(?:\.\d+)?) (\d+)\)"><title>[^<]*<\/title><rect x="0" y="0" width="([\d.]+)/g)];
    assert.ok(row,`Missing joined metadata rail: ${JSON.stringify(options)}`);
    assert.equal(badges.length,2);
    assert.deepEqual(badges.map(match=>match[1]),['language','stars']);
    assert.equal(badges[0][3],badges[1][3],'Keep language and Stars on one baseline');
    assert.ok(Number(badges[1][2])>Number(badges[0][2]),'Place the Stars pill after the language pill');
    const rowX=Number(row[1]),rowY=Number(row[2]),metadataRight=Number(row[1])+(options.mobile?128:options.compact?86:150);
    const cardWidth=options.mobile?156:options.compact?260:400;
    const sparklinePoints=output.match(/<polyline points="([^"]+)"/)[1].split(' ').map(pair=>pair.split(',').map(Number));
    const sparklineX=Math.min(...sparklinePoints.map(([x])=>x));
    const occupiedRight=rowX+Number(badges[1][2])+Number(badges[1][4]);
    assert.ok(occupiedRight<=metadataRight+1e-7,'Keep metadata within its allocated rail');
    if(options.mobile)assert.ok(rowY>=186,'Keep the mobile metadata row below the activity sparkline');
    else assert.ok(metadataRight<=sparklineX,'Keep metadata clear of the activity sparkline');
    assert.ok(rowX>=0&&metadataRight<=cardWidth);
    if(options.compact&&language==='JavaScript'){
      assert.match(output,/data-project-meta="language"[^]*?<title>JavaScript<\/title>/);
      assert.match(output,/data-icon="javascript"/);
      assert.match(output,/data-icon="javascript"[^]*?<\/g><text[^>]*>JS<\/text>/);
    }
    const visible=[...output.matchAll(/<text\b[^>]*>([^<]*)<\/text>/g)].map(match=>match[1]);
    assert.ok(visible.includes(`${stars.toLocaleString('en-US')} · Fork`),`Never shorten Stars/Fork: ${stars}`);
  }
});

test('keeps accurate activity in README alt text and rejects inconsistent snapshot counts',async()=>{
  const data=JSON.parse(await readFile(new URL('../data/github.json',import.meta.url),'utf8'));
  const profile=JSON.parse(await readFile(new URL('../profile.json',import.meta.url),'utf8'));
  const selected=selectProjects(data.repositories,data.username);
  for(const repo of selected)repo.activity={source:`https://api.github.com/repos/${data.username}/${repo.name}/commits`,...activityWindow(data.updatedAt),counts:Array(12).fill(0).map((_,i)=>i)};
  const files=buildProfileFiles(profile,data);
  assert.equal((files['README.md'].match(/近12周默认分支提交 66 次（不含合并提交）/g)||[]).length,4);
  assert.match(files['README.md'],/每周：0、1、2、3、4、5、6、7、8、9、10、11/);
  selected[0].activity.counts[0]=-1;
  assert.throws(()=>validateSnapshot(data),/activity counts/i);
});

test('keeps complete Stars and Fork metadata beside activity, shortening only the language',()=>{
  for(const stars of [100,1234,100_000,Number.MAX_SAFE_INTEGER]){
    for(const options of [{},{compact:true},{mobile:true}])for(const dark of [false,true]){
      const output=renderProject({name,description:'真实说明',language:'Jupyter Notebook',stars,fork:true,activity:activity()},{...options,dark});
      const visible=[...output.matchAll(/<text\b[^>]*>([^<]*)<\/text>/g)].map(m=>m[1].replace(/\s+/g,' '));
      assert.ok(visible.includes(`${stars.toLocaleString('en-US')} · Fork`),`Missing complete Stars/Fork: ${stars}, ${JSON.stringify(options)}`);
      assert.match(output,/data-project-meta="stars"[\s\S]*data-icon="star"/);
    }
  }
});

test('constrains wide language labels to the available badge text area on every card size',()=>{
  for(const language of ['MDX','HTML','MATLAB','Very Long Programming Language Name'])for(const options of [{},{compact:true},{mobile:true}])for(const dark of [false,true]){
    const output=renderProject({name,description:'真实说明',language,stars:0,fork:false,activity:activity()},{...options,dark});
    const badge=output.match(/data-project-meta="language" transform="translate\(([^)]+)\)"[\s\S]*?<rect x="0" y="0" width="([\d.]+)" height="[\d.]+"[\s\S]*?<text x="([\d.]+)" y="[\d.]+" font-size="[\d.]+"[^>]* textLength="([\d.]+)"/);
    assert.ok(badge,`Language badge is missing a fitted text length: ${language}`);
    const [,position,badgeWidth,textX,textLength]=badge;
    assert.ok(Number(textLength)>0);
    assert.ok(Number(textX)+Number(textLength)<=Number(badgeWidth)-4+1e-7,`${language} extends past its label badge padding at ${position}`);
  }
});

test('leaves the published README and snapshot intact when repository activity fails after other data succeeds',async()=>{
  const root=await mkdtemp(join(tmpdir(),'profile-activity-'));
  try{
    const profile=await readFile(new URL('../profile.json',import.meta.url),'utf8');
    await writeFile(join(root,'profile.json'),profile);
    await writeFile(join(root,'README.md'),'previous working profile');
    await mkdir(join(root,'data'));
    await writeFile(join(root,'data/github.json'),'previous snapshot');
    const repo={name,full_name:`${username}/${name}`,html_url:`https://github.com/${username}/${name}`,owner:{login:username},private:false,fork:false,archived:false,disabled:false,description:null,language:null,stargazers_count:0,pushed_at:null};
    const days=Array.from({length:365},(_,i)=>({date:new Date(Date.UTC(2025,0,5+i)).toISOString().slice(0,10),contributionCount:0,contributionLevel:'NONE'}));
    const fetcher=async url=>{
      if(url.includes('/commits?'))throw new Error('activity rate limited');
      if(url.includes('/repos?'))return Response.json([repo]);
      if(url.endsWith('/graphql'))return Response.json({data:{user:{contributionsCollection:{contributionCalendar:{totalContributions:0,weeks:[{contributionDays:days}]}}}}});
      return Response.json({login:username,public_repos:1});
    };
    await assert.rejects(updateProfile({root,token:'test-token',fetcher,now}),/activity rate limited/);
    assert.equal(await readFile(join(root,'README.md'),'utf8'),'previous working profile');
    assert.equal(await readFile(join(root,'data/github.json'),'utf8'),'previous snapshot');
  }finally{await rm(root,{recursive:true,force:true});}
});
