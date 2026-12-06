import {readFile,writeFile,mkdir} from 'node:fs/promises';
import {createServer} from 'node:http';
import {join,resolve,extname} from 'node:path';
import {projectRoot} from './build-profile.mjs';

async function makePreview(){
  const readme=await readFile(join(projectRoot,'README.md'),'utf8');
  const content=readme.split('\n').map(line=>line.startsWith('### ')?`<h3>${line.slice(4)}</h3>`:line && !/^\s*</.test(line)?`<p>${line}</p>`:line).join('\n');
  const html=`<!doctype html><html lang="zh-CN"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><base href="../"><title>VicissitudeYW README</title><style>
  *{box-sizing:border-box}:root{--bg:#fff;--fg:#1f2328;--muted:#59636e;--border:#d1d9e0;color-scheme:light}html[data-theme=dark]{--bg:#0d1117;--fg:#e6edf3;--muted:#a1a9b4;--border:#30363d;color-scheme:dark}body{background:var(--bg);color:var(--fg);margin:0;padding:16px;font:16px/1.7 "PingFang SC","PingFang TC",-apple-system,BlinkMacSystemFont,"Microsoft YaHei","Segoe UI",sans-serif}article{max-width:960px;margin:auto;border:1px solid var(--border);border-radius:6px;padding:26px 30px 30px}.filename{font-size:12px;line-height:1.7;margin:0 0 20px;color:var(--muted)}h3{font-size:18px;line-height:1.5;margin:25px 0 12px}p{margin:16px 0}img{max-width:100%;height:auto;box-sizing:content-box;vertical-align:middle}a{color:#0969da;text-decoration:none}a:focus-visible{outline:2px solid #4261d2;outline-offset:4px}sub{font-size:12px;line-height:1.6;color:var(--muted)}@media(max-width:600px){body{padding:8px}article{padding:14px 14px 24px}h3{font-size:17px}.filename{font-size:11px;margin-bottom:15px}}
  </style><article><div class="filename">VicissitudeYW / README.md</div>${content}</article><script>
  const chosen=new URLSearchParams(location.search).get('theme');const theme=chosen||(matchMedia('(prefers-color-scheme: dark)').matches?'dark':'light');document.documentElement.dataset.theme=theme;
  for(const source of document.querySelectorAll('source')){const media=source.getAttribute('media');if(media.includes('prefers-color-scheme'))source.media=theme==='dark'?media.replace(/ ?and ?\\(prefers-color-scheme: dark\\)|\\(prefers-color-scheme: dark\\)/g,'').trim()||'all':'not all';}
  const report=()=>parent.postMessage({type:'profile-height',height:Math.ceil(document.body.getBoundingClientRect().height)},'*');new ResizeObserver(report).observe(document.body);addEventListener('load',report);
  </script></html>`;
  await mkdir(join(projectRoot,'preview'),{recursive:true});
  await writeFile(join(projectRoot,'preview/readme.html'),html);
  await writeFile(join(projectRoot,'preview/index.html'),await readFile(join(projectRoot,'preview/template.html')));
}
await makePreview();
if(process.argv.includes('--build'))console.log('Built preview/index.html and preview/readme.html from the actual README.');
else{
  const server=createServer(async(req,res)=>{
    try{
      const path=decodeURIComponent(new URL(req.url,'http://localhost').pathname);
      if(path==='/'||path==='/preview/'||path==='/preview/index.html'||path==='/preview/readme.html')await makePreview();
      const target=resolve(projectRoot,'.'+(path==='/'?'/preview/index.html':path));
      if(!target.startsWith(resolve(projectRoot)+(/[\\]/.test(projectRoot)?'\\':'/')) || path.includes('/.')){res.writeHead(403);res.end();return;}
      const types={'.html':'text/html; charset=utf-8','.svg':'image/svg+xml; charset=utf-8','.md':'text/plain; charset=utf-8','.json':'application/json; charset=utf-8'};
      const type=types[extname(target)];
      if(!type){res.writeHead(404);res.end();return;}
      res.writeHead(200,{'Content-Type':type,'Cache-Control':'no-store'});res.end(await readFile(target));
    }catch{res.writeHead(404);res.end('Not found');}
  });
  const port=Number(process.env.PROFILE_PORT||4178);
  server.listen(port,'127.0.0.1',()=>console.log(`Profile preview: http://127.0.0.1:${port}/preview/index.html`));
}
