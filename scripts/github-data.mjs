import {selectProjects} from './projects.mjs';
import {fetchRepositoryActivity,validateRepositoryActivity} from './repository-activity.mjs';

const DAY = 86_400_000;
const levels = {NONE:0,FIRST_QUARTILE:1,SECOND_QUARTILE:2,THIRD_QUARTILE:3,FOURTH_QUARTILE:4};
const nonnegative = (value, name) => {
  if (!Number.isSafeInteger(value) || value < 0) throw new Error(`Invalid ${name} metric`);
  return value;
};
const attributes = tag => Object.fromEntries([...tag.matchAll(/([\w-]+)\s*=\s*["']([^"']*)["']/g)].map(m=>[m[1],m[2]]));
const dateTime = value => {
  const time=Date.parse(`${value}T00:00:00Z`);
  if (typeof value!=='string' || !/^\d{4}-\d{2}-\d{2}$/.test(value) || !Number.isFinite(time) || new Date(time).toISOString().slice(0,10)!==value) throw new Error('Invalid calendar date');
  return time;
};

export function parsePublicCalendar(html) {
  const heading = html.match(/<h2\b[^>]*id=["']js-contribution-activity-description["'][^>]*>([\s\S]*?)<\/h2>/i)?.[1].replace(/<[^>]+>/g,'').replace(/\s+/g,' ').trim();
  const total = heading?.match(/^([\d,]+) contributions? in (?:the last year|\d{4})/i);
  if (!total) throw new Error('Missing contribution calendar total');
  const labels = new Map([...html.matchAll(/<tool-tip\b([^>]*)>([\s\S]*?)<\/tool-tip>/gi)].map(m=>[attributes(m[1]).for,m[2].replace(/<[^>]+>/g,'').replace(/\s+/g,' ').trim()]));
  const days = [...html.matchAll(/<td\b[^>]*\bdata-date=["'][^"']+["'][^>]*>/gi)].map(m=>{
    const a=attributes(m[0]), label=labels.get(a.id);
    if (!label) throw new Error(`Missing tooltip label for contribution date ${a['data-date']}`);
    const count=label.match(/^(No|[\d,]+) contributions?\b/i);
    if (!count) throw new Error(`Unrecognized contribution tooltip label for ${a['data-date']}`);
    return {date:a['data-date'],count:count[1].toLowerCase()==='no'?0:Number(count[1].replaceAll(',','')),level:Number(a['data-level'])};
  }).sort((a,b)=>a.date.localeCompare(b.date));
  if (!days.length) throw new Error('Missing contribution calendar days');
  const rangeTag=html.match(/<[^>]+\bdata-from=["'][^"']+["'][^>]*>/i)?.[0];
  const result={total:Number(total[1].replaceAll(',','')),days};
  if (rangeTag) {
    const a=attributes(rangeTag);
    if (!a['data-to']) throw new Error('Missing calendar range end');
    result.range={from:a['data-from'].slice(0,10),to:a['data-to'].slice(0,10),kind:'public-calendar'};
  }
  return result;
}

export function parseGraphqlCalendar(calendar) {
  if (!calendar || !Array.isArray(calendar.weeks)) throw new Error('Missing GraphQL contribution calendar');
  const total=nonnegative(calendar.totalContributions,'contributionTotal');
  const days=calendar.weeks.flatMap(week=>{
    if (!Array.isArray(week.contributionDays)) throw new Error('Missing GraphQL calendar days');
    return week.contributionDays.map(day=>{
      if (!(day.contributionLevel in levels)) throw new Error('Unknown contribution level');
      return {date:day.date,count:day.contributionCount,level:levels[day.contributionLevel]};
    });
  }).sort((a,b)=>a.date.localeCompare(b.date));
  return {total,days};
}

export function sumOwnedStars(repos, username) {
  if (!Array.isArray(repos)) throw new Error('Invalid repository list');
  for (const repo of repos) {
    if (!repo || typeof repo.full_name!=='string' || !repo.full_name || typeof repo.owner?.login!=='string' || !repo.owner.login || typeof repo.private!=='boolean' || typeof repo.fork!=='boolean') throw new Error('Invalid repository fields, including fork flag');
    nonnegative(repo.stargazers_count,'repository stars');
  }
  return repos.filter(repo=>repo.owner?.login?.toLowerCase()===username.toLowerCase() && repo.private===false && repo.fork===false)
    .reduce((total,repo)=>total+nonnegative(repo.stargazers_count,'stars'),0);
}

export function validateSnapshot(data) {
  if (!data || !/^[\w-]+$/.test(data.username)) throw new Error('Invalid username');
  if (!Number.isFinite(Date.parse(data.updatedAt))) throw new Error('Invalid snapshot date');
  for (const metric of ['publicRepos','stars','contributionTotal']) nonnegative(data[metric],metric);
  if (!Array.isArray(data.repositories) || data.repositories.length!==data.publicRepos) throw new Error('Incomplete repository metadata');
  const names=new Set();
  for(const repo of data.repositories){
    if(!repo || typeof repo.name!=='string' || !/^[\w.-]+$/.test(repo.name) || ['.','..'].includes(repo.name))throw new Error('Invalid repository name');
    const key=repo.name.toLowerCase();
    if(names.has(key))throw new Error('Duplicate repository metadata');
    names.add(key);
    if(typeof repo.url!=='string' || repo.url!==`https://github.com/${data.username}/${repo.name}`)throw new Error('Invalid repository URL');
    for(const field of ['description','language'])if(repo[field]!==null && typeof repo[field]!=='string')throw new Error(`Invalid repository ${field}`);
    if(repo.pushedAt!==null && (typeof repo.pushedAt!=='string' || !/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(?:\.\d+)?Z$/.test(repo.pushedAt) || !Number.isFinite(Date.parse(repo.pushedAt))))throw new Error('Invalid repository pushed date');
    for(const field of ['fork','archived','disabled'])if(typeof repo[field]!=='boolean')throw new Error(`Invalid repository ${field}`);
    nonnegative(repo.stars,'repository stars');
    if(repo.activity!==undefined)validateRepositoryActivity(repo.activity,data.username,repo.name,data.updatedAt);
  }
  if(data.stars!==data.repositories.filter(repo=>!repo.fork).reduce((total,repo)=>total+repo.stars,0))throw new Error('Repository stars contradict snapshot total');
  if (!Array.isArray(data.days) || data.days.length<365 || data.days.length>372) throw new Error('Incomplete calendar days');
  let previous;
  for (const day of data.days) {
    const time=dateTime(day.date);
    if (previous!==undefined && time-previous!==DAY) throw new Error('Duplicate, missing or unsorted calendar date');
    previous=time;
    nonnegative(day.count,'day count');
    if (!Number.isInteger(day.level) || day.level<0 || day.level>4 || (day.count===0)!==(day.level===0)) throw new Error('Invalid contribution level');
  }
  const range=data.calendarRange;
  if (!range || !['public-calendar','graphql-window'].includes(range.kind)) throw new Error('Missing calendar range');
  const from=dateTime(range.from),to=dateTime(range.to);
  if (data.days[0].date!==range.from || data.days.at(-1).date!==range.to || (to-from)/DAY+1!==data.days.length) throw new Error('Calendar dates do not match the declared range');
  const collected=Date.parse(new Date(data.updatedAt).toISOString().slice(0,10)+'T00:00:00Z');
  if (collected<to || collected-to>DAY) throw new Error('Calendar range end does not match snapshot date');
  const sum=nonnegative(data.days.reduce((total,day)=>total+day.count,0),'contribution sum');
  // Public HTML includes a padded first week; only the last 365 days are
  // unambiguously within the headline period. Explicit GraphQL windows are exact.
  const lower=range.kind==='graphql-window'?sum:data.days.slice(-365).reduce((total,day)=>total+day.count,0);
  if (data.contributionTotal<lower || data.contributionTotal>sum) throw new Error('Contribution total contradicts daily contribution sum');
  for (const source of ['profile','contributions']) {
    const url=new URL(data.sources?.[source]);
    if (url.protocol!=='https:' || !['api.github.com','github.com'].includes(url.hostname)) throw new Error('Invalid GitHub source');
  }
  return data;
}

export async function fetchGithubSnapshot(username,{token=process.env.GITHUB_TOKEN,fetcher=fetch,now=new Date()}={}) {
  if (!/^[\w-]+$/.test(username)) throw new Error('Invalid GitHub username');
  const api=`https://api.github.com/users/${username}`;
  const contributions=`https://github.com/users/${username}/contributions`;
  async function request(url,{allowStatuses=[],...options}={}) {
    const headers={'User-Agent':'VicissitudeYW-Profile-Builder','Accept-Language':'en-US','Accept':url.startsWith('https://api.github.com/')?'application/vnd.github+json':'text/html',...options.headers};
    if (token && new URL(url).hostname==='api.github.com') headers.Authorization=`Bearer ${token}`;
    const response=await fetcher(url,{...options,headers,signal:AbortSignal.timeout(30_000)});
    if (!response.ok && !allowStatuses.includes(response.status)) throw new Error(`GitHub request failed (${response.status}): ${new URL(url).pathname}`);
    return response;
  }
  const user=await (await request(api)).json();
  if (user.login?.toLowerCase()!==username.toLowerCase()) throw new Error('GitHub user mismatch');
  nonnegative(user.public_repos,'publicRepos');
  const repos=[];
  for (let page=1;page<=100;page++) {
    const batch=await (await request(`${api}/repos?type=owner&per_page=100&page=${page}`)).json();
    if (!Array.isArray(batch)) throw new Error('Invalid repository page');
    repos.push(...batch);
    if (batch.length<100) break;
    if (page===100) throw new Error('Repository pagination exceeded limit');
  }
  if (repos.length!==user.public_repos || new Set(repos.map(repo=>repo.full_name)).size!==repos.length || repos.some(repo=>repo.private!==false || repo.owner?.login?.toLowerCase()!==username.toLowerCase())) throw new Error('Incomplete or inconsistent public repository list');
  let calendar,calendarSource=contributions;
  if (token) {
    try {
      const to=now.toISOString(),lastDay=to.slice(0,10),from=new Date(dateTime(lastDay)-364*DAY).toISOString();
      const query='query($login:String!,$from:DateTime!,$to:DateTime!){user(login:$login){contributionsCollection(from:$from,to:$to){contributionCalendar{totalContributions weeks{contributionDays{date contributionCount contributionLevel}}}}}}';
      const result=await (await request('https://api.github.com/graphql',{method:'POST',body:JSON.stringify({query,variables:{login:username,from,to}})})).json();
      if (result.errors) throw new Error('GitHub GraphQL rejected contribution query');
      calendar=parseGraphqlCalendar(result.data?.user?.contributionsCollection?.contributionCalendar);
      calendar.range={from:from.slice(0,10),to:lastDay,kind:'graphql-window'};
      calendar.days=calendar.days.filter(day=>day.date>=calendar.range.from && day.date<=lastDay);
      calendarSource='https://api.github.com/graphql';
    } catch {
      // Public HTML remains a public-only fallback when a workflow token cannot query this user.
      calendar=undefined;
    }
  }
  if (!calendar) calendar=parsePublicCalendar(await (await request(contributions)).text());
  const repositories=repos.map(repo=>{
    if(repo.full_name!==`${username}/${repo.name}`)throw new Error('Invalid repository identity');
    return {name:repo.name,url:repo.html_url,description:repo.description,language:repo.language,stars:repo.stargazers_count,pushedAt:repo.pushed_at,fork:repo.fork,archived:repo.archived,disabled:repo.disabled};
  });
  const activities=await Promise.allSettled(selectProjects(repositories,username).map(async repo=>{
    repo.activity=await fetchRepositoryActivity(username,repo.name,{request,now});
  }));
  const failed=activities.find(result=>result.status==='rejected');
  if(failed)throw failed.reason;
  return validateSnapshot({username,updatedAt:now.toISOString(),publicRepos:user.public_repos,stars:sumOwnedStars(repos,username),repositories,contributionTotal:calendar.total,calendarRange:calendar.range,days:calendar.days,sources:{profile:api,contributions:calendarSource}});
}
