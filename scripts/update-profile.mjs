import {readFile} from 'node:fs/promises';
import {join,resolve} from 'node:path';
import {fileURLToPath} from 'node:url';
import {fetchGithubSnapshot} from './github-data.mjs';
import {buildProfileFiles,writeProfileFiles,projectRoot} from './build-profile.mjs';

export async function updateProfile({root=projectRoot,token=process.env.GITHUB_TOKEN,fetcher=fetch,now=new Date()}={}) {
  const profile=JSON.parse(await readFile(join(root,'profile.json'),'utf8'));
  const snapshot=await fetchGithubSnapshot(profile.username,{token,fetcher,now});
  const files=buildProfileFiles(profile,snapshot);
  files['data/github.json']=JSON.stringify(snapshot,null,2)+'\n';
  await writeProfileFiles(root,files);
  return {publicRepos:snapshot.publicRepos,stars:snapshot.stars,contributions:snapshot.contributionTotal,calendarDays:snapshot.days.length,updatedAt:snapshot.updatedAt};
}

if(process.argv[1] && resolve(process.argv[1])===fileURLToPath(import.meta.url)){
  updateProfile().then(result=>console.log(JSON.stringify(result,null,2))).catch(error=>{console.error(`Update stopped; upstream data was not published. ${error.message}`);process.exitCode=1;});
}
