import assert from 'node:assert/strict';
import {readFile,readdir} from 'node:fs/promises';
import {join} from 'node:path';
import {buildProfileFiles,projectRoot} from './build-profile.mjs';
import {validateSnapshot} from './github-data.mjs';
import {selectProjects} from './projects.mjs';

const profile=JSON.parse(await readFile(join(projectRoot,'profile.json'),'utf8'));
const snapshot=validateSnapshot(JSON.parse(await readFile(join(projectRoot,'data/github.json'),'utf8')));
const expected=buildProfileFiles(profile,snapshot);
for(const [name,content]of Object.entries(expected)){
  assert.equal(await readFile(join(projectRoot,name),'utf8'),content,`Generated file is stale: ${name}`);
  if(name.endsWith('.svg')){
    assert.match(content,/^<svg\b/);
    assert.match(content,/<title[^>]*>[^<]+<\/title>/);
    assert.match(content,/<desc[^>]*>[^<]+<\/desc>/);
    assert.doesNotMatch(content.replace('http://www.w3.org/2000/svg',''),/<script\b|<foreignObject\b|\bon\w+=|<!ENTITY|<image\b|https?:\/\//i);
  }
}
const readme=expected['README.md'];
for(const match of readme.matchAll(/(?:src|srcset)="([^"]+)"/g))assert.ok(expected[match[1]],`Broken image: ${match[1]}`);
const links=[...readme.matchAll(/href="([^"]+)"/g)].map(m=>m[1]);
const projects=selectProjects(snapshot.repositories,profile.username);
assert.deepEqual(links,[...projects.map(project=>project.url),`https://github.com/${profile.username}?tab=repositories`]);
assert.match(readme,/Contribution Heatmap/);
assert.doesNotMatch(readme,/snake/i);
assert.doesNotMatch(readme,/<script\b|<iframe\b|style=|mailto:|\[your name\]/i);
assert.equal((readme.match(/^### /gm)||[]).length,4);
const workflow=await readFile(join(projectRoot,'.github/workflows/update-profile.yml'),'utf8');
for(const action of workflow.matchAll(/uses:\s*([^\s]+)/g))assert.match(action[1],/@[a-f\d]{40}$/);
assert.match(workflow,/workflow_dispatch:/);
assert.match(workflow,/contents: write/);
assert.match(workflow,/git add README\.md assets data\/github\.json/);
assert.ok(!(await readdir(projectRoot)).includes('node_modules'),'Production dependencies are not needed');
console.log(`Profile check passed: ${Object.keys(expected).length-1} SVGs, responsive image references, ${projects.length} project links + More, real-data snapshot, pinned workflow actions.`);
if(process.argv.includes('--online')){
  for(const url of links){
    const response=await fetch(url,{method:'GET',headers:{'User-Agent':'VicissitudeYW-Profile-Builder'},signal:AbortSignal.timeout(30_000)});
    assert.equal(response.status,200,`Project link failed: ${url}`);
    console.log(`Project link OK: ${url}`);
  }
}
