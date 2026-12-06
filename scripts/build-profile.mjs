import {readFile,mkdir,writeFile,rename,rm} from 'node:fs/promises';
import {dirname,join,resolve} from 'node:path';
import {fileURLToPath} from 'node:url';
import {renderHero,renderProject,renderMore,renderTech,renderStats,renderHeatmap,xml} from './artwork.mjs';
import {validateSnapshot} from './github-data.mjs';
import {selectProjects} from './projects.mjs';

export const projectRoot=fileURLToPath(new URL('..',import.meta.url));

function picture(base,alt,{responsive=true,dark=true,width='100%',inline=false,compact=false}={}) {
  const sources=[];
  if(responsive && dark)sources.push(`<source media="(max-width: 600px) and (prefers-color-scheme: dark)" srcset="${base}-mobile-dark.svg">`);
  if(responsive)sources.push(`<source media="(max-width: 600px)" srcset="${base}-mobile.svg">`);
  if(compact && dark)sources.push(`<source media="(max-width: 1150px) and (prefers-color-scheme: dark)" srcset="${base}-compact-dark.svg">`);
  if(compact)sources.push(`<source media="(max-width: 1150px)" srcset="${base}-compact.svg">`);
  if(dark)sources.push(`<source media="(prefers-color-scheme: dark)" srcset="${base}-dark.svg">`);
  const markup=`<picture>\n  ${sources.join('\n  ')}\n  <img src="${base}.svg" alt="${xml(alt)}" width="${width}">\n</picture>`;
  return inline?markup.replace(/>\s+</g,'><'):markup;
}

export function buildProfileFiles(profile,snapshot) {
  validateSnapshot(snapshot);
  if(profile.username!==snapshot.username)throw new Error('Profile and data usernames differ');
  const files={};
  const variants=(base,render)=>{
    for(const mobile of [false,true])for(const dark of [false,true]){
      files[`${base}${mobile?'-mobile':''}${dark?'-dark':''}.svg`]=render({mobile,dark});
    }
  };
  files['assets/header.svg']=renderHero(profile);
  files['assets/header-mobile.svg']=renderHero(profile,{mobile:true});
  variants('assets/tech',o=>renderTech(profile,o));
  const selected=selectProjects(snapshot.repositories,profile.username).map(repo=>{
    const override=profile.projects.find(project=>project.name===repo.name);
    return {...repo,...(override?{displayName:override.displayName,description:override.description,cardLines:override.cardLines,art:override.art}:{})};
  });
  selected.forEach((project,i)=>{
    const base=`assets/generated/project-${i+1}`;
    variants(base,o=>renderProject(project,o));
    for(const dark of [false,true])files[`${base}-compact${dark?'-dark':''}.svg`]=renderProject(project,{compact:true,dark});
  });
  for(const dark of [false,true])files[`assets/more${dark?'-dark':''}.svg`]=renderMore({dark});
  variants('assets/generated/stats',o=>renderStats(snapshot,o));
  variants('assets/generated/heatmap',o=>renderHeatmap(snapshot,o));
  const projectLinks=selected.map((project,i)=>`<a href="${xml(project.url)}">${picture(`assets/generated/project-${i+1}`,`${project.displayName||project.name}${project.fork?' (Fork)':''} — ${project.description||'查看公开仓库'}`,{width:'50%',inline:true,compact:true})}</a>`);
  const projects=Array.from({length:Math.ceil(projectLinks.length/2)},(_,row)=>`<p>${projectLinks.slice(row*2,row*2+2).join('')}</p>`).join('\n\n');
  const date=new Date(snapshot.updatedAt).toISOString().slice(0,10);
  files['README.md']=`<!-- Generated from profile.json. Edit the configuration, then run npm run build. -->
${picture('assets/header',`${profile.displayName} — ${profile.typingText}`,{dark:false})}

${profile.bio}

### Selected Projects

${projects}

<p><a href="https://github.com/${profile.username}?tab=repositories" aria-label="More — 查看全部仓库">${picture('assets/more','More — 查看全部仓库',{width:160,responsive:false,inline:true})}</a></p>

### Languages & Exploring

${picture('assets/tech',`主要语言：${profile.languages.join('、')}；正在探索：${profile.exploring.join('、')}`)}

### GitHub Snapshot

${picture('assets/generated/stats',`公开仓库 ${snapshot.publicRepos} · 本人公开非 fork 仓库 Stars ${snapshot.stars} · 近一年公开可见贡献 ${snapshot.contributionTotal}`)}

<p><sub>公开仓库数含 Fork；Stars 仅统计本人公开非 Fork 仓库。贡献数以 GitHub 公开可见日历为准。更新：${date} UTC。</sub></p>

### Contribution Heatmap

${picture('assets/generated/heatmap',`真实公开贡献热力图；近一年公开可见贡献 ${snapshot.contributionTotal}；手机版显示最近 26 周。`)}

<p><sub>Keep learning. Keep making little things.</sub></p>
`;
  return files;
}

// Render and validate everything before replacing any existing file.
export async function writeProfileFiles(root,files) {
  const stage=join(root,'.work',`build-${process.pid}-${Date.now()}`);
  await mkdir(stage,{recursive:true});
  try {
    for(const [name,content] of Object.entries(files)){
      const staged=join(stage,name);
      await mkdir(dirname(staged),{recursive:true});
      await writeFile(staged,content,'utf8');
    }
    for(const name of Object.keys(files)){
      await mkdir(dirname(join(root,name)),{recursive:true});
      await rename(join(stage,name),join(root,name));
    }
  } finally { await rm(stage,{recursive:true,force:true}); }
}

export async function buildProfile({root=projectRoot}={}) {
  const profile=JSON.parse(await readFile(join(root,'profile.json'),'utf8'));
  const snapshot=JSON.parse(await readFile(join(root,'data/github.json'),'utf8'));
  const files=buildProfileFiles(profile,snapshot);
  await writeProfileFiles(root,files);
  return {files:Object.keys(files).length};
}

if(process.argv[1] && resolve(process.argv[1])===fileURLToPath(import.meta.url)){
  buildProfile().then(result=>console.log(`Built ${result.files} profile files from the saved snapshot.`)).catch(error=>{console.error(error.message);process.exitCode=1;});
}
