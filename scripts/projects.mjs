const pushed=repo=>repo.pushedAt===null?-Infinity:Date.parse(repo.pushedAt);
const byActivity=(a,b)=>(pushed(b)-pushed(a)||a.name.localeCompare(b.name,'en'));
const byStars=(a,b)=>b.stars-a.stars||byActivity(a,b);

// Pick two popular originals, then recent originals. Forks only fill vacancies.
export function selectProjects(repositories,username){
  const seen=new Set();
  const eligible=repositories.filter(repo=>{
    const key=repo.name.toLowerCase();
    if(key===username.toLowerCase()||repo.archived||repo.disabled||seen.has(key))return false;
    seen.add(key);return true;
  });
  const originals=eligible.filter(repo=>!repo.fork);
  const selected=originals.toSorted(byStars).slice(0,2);
  for(const repo of originals.toSorted(byActivity)){
    if(selected.length===4)break;
    if(!selected.includes(repo))selected.push(repo);
  }
  for(const repo of eligible.filter(repo=>repo.fork).toSorted(byActivity)){
    if(selected.length===4)break;
    selected.push(repo);
  }
  return selected;
}
