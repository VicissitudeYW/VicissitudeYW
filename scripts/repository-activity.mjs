const DAY=86_400_000,WEEK=7*DAY;
const validSha=value=>typeof value==='string' && /^[a-f\d]{40}(?:[a-f\d]{24})?$/.test(value);

export function activityWindow(now){
  const end=new Date(now),midnight=Date.UTC(end.getUTCFullYear(),end.getUTCMonth(),end.getUTCDate());
  if(!Number.isFinite(end.getTime()))throw new Error('Invalid repository activity date');
  return {from:new Date(midnight-end.getUTCDay()*DAY-11*WEEK).toISOString(),to:end.toISOString()};
}

export function validateRepositoryActivity(activity,username,name,updatedAt){
  const range=activityWindow(updatedAt);
  if(!activity || activity.source!==`https://api.github.com/repos/${username}/${name}/commits` || activity.from!==range.from || activity.to!==range.to)throw new Error('Invalid repository activity source or range');
  if(!Array.isArray(activity.counts) || activity.counts.length!==12 || activity.counts.some(n=>!Number.isSafeInteger(n)||n<0) || !Number.isSafeInteger(activity.counts.reduce((n,c)=>n+c,0)))throw new Error('Invalid repository activity counts');
  return activity;
}

export function activitySummary(activity){
  if(!activity)return '';
  return `近12周默认分支提交 ${activity.counts.reduce((n,c)=>n+c,0)} 次（不含合并提交）；每周：${activity.counts.join('、')}`;
}

export async function fetchRepositoryActivity(username,name,{request,now}={}){
  const source=`https://api.github.com/repos/${username}/${name}/commits`,range=activityWindow(now);
  const result={source,...range,counts:Array(12).fill(0)};
  const headResponse=await request(`${source}?per_page=1`,{allowStatuses:[409]});
  if(headResponse.status===409){
    const error=await headResponse.json();
    if(error.message!=='Git Repository is empty.')throw new Error('Repository activity HEAD conflict');
    return result;
  }
  if(headResponse.status!==200)throw new Error('Incomplete repository activity HEAD response');
  const head=await headResponse.json();
  if(!Array.isArray(head) || head.length>1 || (head.length && !validSha(head[0]?.sha)))throw new Error('Invalid repository activity HEAD');
  if(!head.length)return result;
  const seen=new Set(),start=Date.parse(range.from),end=Date.parse(range.to);
  for(let page=1;page<=20;page++){
    const query=new URLSearchParams({sha:head[0].sha,since:range.from,until:range.to,per_page:'100',page:String(page)});
    const response=await request(`${source}?${query}`);
    if(response.status!==200)throw new Error('Incomplete repository activity response');
    const commits=await response.json();
    if(!Array.isArray(commits) || commits.length>100)throw new Error('Invalid repository activity page');
    for(const commit of commits){
      const date=commit?.commit?.committer?.date,time=Date.parse(date);
      if(!validSha(commit?.sha) || seen.has(commit.sha) || !Array.isArray(commit.parents) || commit.parents.some(parent=>!validSha(parent?.sha)) || typeof date!=='string' || !/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(?:\.\d+)?(?:Z|[+-]\d{2}:\d{2})$/.test(date) || !Number.isFinite(time))throw new Error('Invalid or duplicate repository activity commit');
      seen.add(commit.sha);
      if(commit.parents.length<2 && time>=start && time<=end)result.counts[Math.floor((time-start)/WEEK)]++;
    }
    if(commits.length<100)return validateRepositoryActivity(result,username,name,range.to);
  }
  throw new Error('Repository activity pagination exceeded limit; refusing partial counts');
}
