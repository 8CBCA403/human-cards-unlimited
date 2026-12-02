const pages = {"account":"<!doctype html><html lang=\"zh-CN\"><head><meta charset=\"utf-8\"><meta name=\"viewport\" content=\"width=device-width,initial-scale=1\"><style>\n:root{color-scheme:dark;font:16px/1.6 system-ui,\"Microsoft YaHei\",sans-serif;color:#f3efe6;background:#10151c}*{box-sizing:border-box}body{max-width:800px;margin:4vh auto;padding:18px}header{border-bottom:1px solid #364452;margin-bottom:20px}h1{font-size:2rem}h2{font-size:1.2rem}section{padding:18px;margin:14px 0;background:#1a222b;border:1px solid #344352;border-radius:10px}label{display:block;margin:10px 0}input,select,textarea,button{font:inherit;color:inherit;border:1px solid #607282;border-radius:5px;padding:8px;background:#151c25}input:not([type=checkbox]),textarea{width:100%;max-width:540px;display:block}input[type=checkbox]{width:18px;height:18px}button{cursor:pointer;background:#304153;margin:4px 5px 4px 0}button:hover{background:#465d72}button:disabled{opacity:.6;cursor:default}button.primary{background:#f3bd76;color:#201c18;border-color:#d7a76a}p,small{color:#c5ced3}#msg{position:sticky;bottom:4px;background:#263542;border-radius:5px;padding:8px}#msg:empty{display:none}a{color:#f6c994}.row{display:flex;gap:9px;flex-wrap:wrap}.row label{flex:1;min-width:70px}table{border-collapse:collapse;width:100%}td,th{padding:6px 3px;border-bottom:1px solid #344352;text-align:left}button:focus-visible,input:focus-visible,select:focus-visible{outline:2px solid #ffc775}[hidden]{display:none!important}</style><title>玩家中心 · 无限抽卡</title></head><body><header><h1>玩家中心</h1></header><section id=\"auth\"><label>玩家名<input id=\"name\" autocomplete=\"username\" maxlength=\"32\"></label><label>密码<input id=\"pass\" type=\"password\" autocomplete=\"current-password\" minlength=\"10\" maxlength=\"128\"></label><small>用户名 3–32 位，密码至少 10 位。</small><div><button class=\"primary\" id=\"login\">登录</button><button id=\"register\">注册并登录</button></div></section><section hidden id=\"cloud\"><h2 id=\"player\"></h2><p id=\"summary\"></p><button id=\"upload\" class=\"primary\">备份本机进度到云端</button><button id=\"restore\">恢复云端进度到游戏</button><button id=\"refresh\">刷新存档信息</button><button id=\"logout\">退出账号</button><p id=\"hint\"></p></section><a href=\"https://8cbca403.github.io/human-cards-unlimited/\" target=\"_blank\" rel=\"noopener\">打开游戏</a><p role=\"status\" id=\"msg\"></p><script>\nconst el=id=>document.getElementById(id);\nasync function api(path,method=\"GET\",body,extra={}){const r=await fetch(\"/api/\"+path,{method,headers:{\"Content-Type\":\"application/json\",...extra},body:body===undefined?undefined:JSON.stringify(body),cache:\"no-store\"});const data=await r.json();if(!r.ok)throw Error(data.error||\"请求失败\");return data;}\nfunction act(id,fn){el(id).addEventListener(\"click\",async()=>{const b=el(id);b.disabled=true;el(\"msg\").textContent=\"\";try{await fn();}catch(e){el(\"msg\").textContent=e.message;}finally{b.disabled=false;}});}\nconst date=t=>t?new Date(t*1000).toLocaleString():\"暂无\";\n\nconst origin=\"https://8cbca403.github.io\";let current,waiting=false;const game=window.opener;\nasync function show(){const me=await api(\"me\");el(\"auth\").hidden=!!me.name;el(\"cloud\").hidden=!me.name;if(!me.name)return;el(\"player\").textContent=me.name;current=await api(\"save\");el(\"summary\").textContent=current.revision?\"云端版本 \"+current.revision+\" · \"+date(current.saved):\"还没有云端存档\";el(\"hint\").textContent=game?\"备份和恢复由你手动操作。\":\"请从游戏里的「玩家中心」进入，再备份或恢复进度。\";el(\"upload\").disabled=!game;el(\"restore\").disabled=!game||!current.data;}\nfor(const id of [\"login\",\"register\"])act(id,async()=>{await api(id,\"POST\",{name:el(\"name\").value.trim(),password:el(\"pass\").value});el(\"pass\").value=\"\";await show();});\nact(\"logout\",async()=>{await api(\"logout\",\"POST\",{});current=null;await show();});act(\"refresh\",show);\nact(\"upload\",async()=>{if(!game||!current||waiting)return;if(current.revision&&!confirm(\"用本机进度覆盖当前云端存档？\"))return;waiting=true;game.postMessage({cards:\"export\"},origin);setTimeout(()=>{if(waiting){waiting=false;el(\"msg\").textContent=\"游戏窗口没有响应，请从游戏重新打开玩家中心。\";}},4000);});\nact(\"restore\",async()=>{const latest=await api(\"save\");if(!latest.data)throw Error(\"还没有云端存档\");if(confirm(\"用云端版本 \"+latest.revision+\" 替换当前设备的游戏进度？\"))game.postMessage({cards:\"restore\",data:latest.data},origin);});\nwindow.addEventListener(\"message\",async e=>{if(!game||e.source!==game||e.origin!==origin)return;if(e.data?.cards===\"restored\"){el(\"msg\").textContent=\"已恢复，游戏将重新载入。\";return;}if(e.data?.cards!==\"save\"||!waiting)return;waiting=false;try{if(!e.data.data)throw Error(\"请先开启一包卡牌，再备份\");await api(\"save\",\"PUT\",{data:e.data.data,revision:current.revision});await show();el(\"msg\").textContent=\"云端备份已保存\";}catch(err){el(\"msg\").textContent=err.message;}});\nshow().catch(e=>el(\"msg\").textContent=e.message);\n</script></body></html>","admin":"<!doctype html><html lang=\"zh-CN\"><head><meta charset=\"utf-8\"><meta name=\"viewport\" content=\"width=device-width,initial-scale=1\"><style>\n:root{color-scheme:dark;font:16px/1.6 system-ui,\"Microsoft YaHei\",sans-serif;color:#f3efe6;background:#10151c}*{box-sizing:border-box}body{max-width:800px;margin:4vh auto;padding:18px}header{border-bottom:1px solid #364452;margin-bottom:20px}h1{font-size:2rem}h2{font-size:1.2rem}section{padding:18px;margin:14px 0;background:#1a222b;border:1px solid #344352;border-radius:10px}label{display:block;margin:10px 0}input,select,textarea,button{font:inherit;color:inherit;border:1px solid #607282;border-radius:5px;padding:8px;background:#151c25}input:not([type=checkbox]),textarea{width:100%;max-width:540px;display:block}input[type=checkbox]{width:18px;height:18px}button{cursor:pointer;background:#304153;margin:4px 5px 4px 0}button:hover{background:#465d72}button:disabled{opacity:.6;cursor:default}button.primary{background:#f3bd76;color:#201c18;border-color:#d7a76a}p,small{color:#c5ced3}#msg{position:sticky;bottom:4px;background:#263542;border-radius:5px;padding:8px}#msg:empty{display:none}a{color:#f6c994}.row{display:flex;gap:9px;flex-wrap:wrap}.row label{flex:1;min-width:70px}table{border-collapse:collapse;width:100%}td,th{padding:6px 3px;border-bottom:1px solid #344352;text-align:left}button:focus-visible,input:focus-visible,select:focus-visible{outline:2px solid #ffc775}[hidden]{display:none!important}</style><title>游戏管理 · 无限抽卡</title></head><body><header><h1>游戏管理</h1></header><section id=\"gate\"><label>管理员密钥<input type=\"password\" id=\"key\" autocomplete=\"off\"></label><button class=\"primary\" id=\"unlock\">进入后台</button></section><main hidden id=\"panel\"><section><h2>公告与维护</h2><label>游戏公告<textarea id=\"announcement\" rows=\"3\" maxlength=\"500\"></textarea></label><label><input type=\"checkbox\" id=\"maintenance\"> 开启维护，暂停开包</label></section><section><h2>卡池与抽卡概率</h2><label>卡池 <select id=\"pool\"></select></label><label><input id=\"override\" type=\"checkbox\"> 自定义卡池抽取权重</label><div class=\"row\" id=\"rates\"></div><small>按 N、R、SR、SSR、UR 顺序输入百分比，总计 100%。未自定义的卡池使用游戏默认规则。更改对新生成的卡包生效。</small></section><button class=\"primary\" id=\"publish\">保存设置</button><button id=\"reload\">载入最新设置</button><section><h2>玩家账号</h2><table><thead><tr><th>玩家</th><th>最近云存档</th><th>状态</th></tr></thead><tbody id=\"players\"></tbody></table><button id=\"prev\">上一页</button><button id=\"next\">下一页</button></section><button id=\"lock\">退出后台</button></main><p id=\"msg\" role=\"status\"></p><script>\nconst el=id=>document.getElementById(id);\nasync function api(path,method=\"GET\",body,extra={}){const r=await fetch(\"/api/\"+path,{method,headers:{\"Content-Type\":\"application/json\",...extra},body:body===undefined?undefined:JSON.stringify(body),cache:\"no-store\"});const data=await r.json();if(!r.ok)throw Error(data.error||\"请求失败\");return data;}\nfunction act(id,fn){el(id).addEventListener(\"click\",async()=>{const b=el(id);b.disabled=true;el(\"msg\").textContent=\"\";try{await fn();}catch(e){el(\"msg\").textContent=e.message;}finally{b.disabled=false;}});}\nconst date=t=>t?new Date(t*1000).toLocaleString():\"暂无\";\n\nlet key=\"\",settings,offset=0;const pools={base:\"基础包\",africa:\"非洲包\",asia:\"亚洲包\",europe:\"欧洲包\",americas:\"美洲包\",oceania:\"大洋洲包\",rare:\"稀有包\",gold:\"黄金包\"};\nconst admin=(p,m,b)=>api(\"admin/\"+p,m,b,{Authorization:\"Bearer \"+key});\nfor(const [value,label] of Object.entries(pools))el(\"pool\").add(new Option(label,value));\nfor(const [i,rank] of [\"N\",\"R\",\"SR\",\"SSR\",\"UR\"].entries()){const label=document.createElement(\"label\");label.textContent=rank+\" %\";const input=document.createElement(\"input\");input.id=\"r\"+i;input.type=\"number\";input.min=0;input.max=100;input.step=\".01\";label.append(input);el(\"rates\").append(label);}\nfunction fill(){const values=settings.weights[el(\"pool\").value];el(\"override\").checked=!!values;for(let i=0;i<5;i++){el(\"r\"+i).disabled=!values;el(\"r\"+i).value=values?.[i]??\"\";}}\nfunction edit(){const name=el(\"pool\").value;if(el(\"override\").checked)settings.weights[name]=Array.from({length:5},(_,i)=>Number(el(\"r\"+i).value));else delete settings.weights[name];}\nel(\"rates\").oninput=edit;el(\"pool\").onchange=fill;el(\"override\").onchange=()=>{if(el(\"override\").checked)settings.weights[el(\"pool\").value]=[70,20,8,1.8,.2];else delete settings.weights[el(\"pool\").value];fill();};\nasync function loadConfig(){settings=await api(\"config\");el(\"announcement\").value=settings.announcement;el(\"maintenance\").checked=settings.maintenance;fill();}\nasync function list(){const rows=await admin(\"players?offset=\"+offset);el(\"players\").replaceChildren();for(const row of rows.slice(0,50)){const tr=document.createElement(\"tr\");for(const value of [row.name,date(row.saved)]){const td=document.createElement(\"td\");td.textContent=value;tr.append(td);}const cell=document.createElement(\"td\"),b=document.createElement(\"button\");b.textContent=row.disabled?\"解封\":\"封禁\";b.onclick=async()=>{if(!confirm(b.textContent+\"玩家 \"+row.name+\"？\"))return;try{await admin(\"player\",\"PUT\",{id:row.id,disabled:!row.disabled});await list();}catch(e){el(\"msg\").textContent=e.message;}};cell.append(b);tr.append(cell);el(\"players\").append(tr);}el(\"prev\").hidden=!offset;el(\"next\").hidden=rows.length<=50;if(!rows.length)el(\"players\").innerText=\"暂无玩家\";}\nact(\"unlock\",async()=>{key=el(\"key\").value.trim();await list();await loadConfig();el(\"key\").value=\"\";el(\"gate\").hidden=true;el(\"panel\").hidden=false;});\nact(\"lock\",()=>location.reload());act(\"prev\",async()=>{offset=Math.max(0,offset-50);await list();});act(\"next\",async()=>{offset+=50;await list();});act(\"reload\",loadConfig);\nact(\"publish\",async()=>{edit();for(const values of Object.values(settings.weights)){if(values.some(n=>!Number.isFinite(n)||n<0||n>100)||Math.abs(values.reduce((a,b)=>a+b,0)-100)>.00001)throw Error(\"每个卡池的五档概率总计须为 100%\");}settings=await admin(\"config\",\"PUT\",{...settings,announcement:el(\"announcement\").value,maintenance:el(\"maintenance\").checked});el(\"msg\").textContent=\"设置已发布\";});\n</script></body></html>"};
const GAME_ORIGIN = "https://8cbca403.github.io";
const defaults = { announcement:"", maintenance:false, weights:{} };
const pools = ["base","africa","asia","europe","americas","oceania","rare","gold"];
const encoder = new TextEncoder();
const hex = bytes => Array.from(new Uint8Array(bytes), b=>b.toString(16).padStart(2,"0")).join("");
const random = size => hex(crypto.getRandomValues(new Uint8Array(size)));
const digest = async s => hex(await crypto.subtle.digest("SHA-256",encoder.encode(s)));
const cookie = (token,age) => "__Host-player="+token+"; Max-Age="+age+"; Path=/; Secure; HttpOnly; SameSite=Strict";
const now = () => Math.floor(Date.now()/1000);
class Issue extends Error {constructor(status,message){super(message);this.status=status;}}
function requireValue(condition,status,message){if(!condition)throw new Issue(status,message);}
function json(value,status=200,headers={}){return Response.json(value,{status,headers:{"Cache-Control":"no-store","X-Content-Type-Options":"nosniff",...headers}});}
async function readBody(req,limit){
  requireValue(req.headers.get("Content-Type")?.includes("application/json"),415,"请求格式须为 JSON");
  const reader=req.body?.getReader();requireValue(reader,400,"缺少内容");
  const chunks=[];let n=0;
  for(;;){const {value,done}=await reader.read();if(done)break;n+=value.length;if(n>limit){await reader.cancel();throw new Issue(413,"数据超过大小限制");}chunks.push(value);}
  try {const v=JSON.parse(await new Blob(chunks).text());requireValue(v&&typeof v==="object"&&!Array.isArray(v),400,"无效数据");return v;}catch{throw new Issue(400,"无效 JSON");}
}
async function passwordHash(pass,salt){
  const key=await crypto.subtle.importKey("raw",encoder.encode(pass),"PBKDF2",false,["deriveBits"]);
  return hex(await crypto.subtle.deriveBits({name:"PBKDF2",salt:encoder.encode(salt),iterations:100000,hash:"SHA-256"},key,256));
}
async function limit(db,req,label,max,seconds){
  const window=Math.floor(now()/seconds);
  const key=await digest([req.headers.get("CF-Connecting-IP")||"local",label,window].join("|"));
  const row=await db.prepare("INSERT INTO attempts VALUES (?,1,?) ON CONFLICT(bucket) DO UPDATE SET count=count+1 RETURNING count").bind(key,(window+1)*seconds).first();
  if(row.count===1)await db.prepare("DELETE FROM attempts WHERE expires < ?").bind(now()).run();
  requireValue(row.count<=max,429,"请求过于频繁，请稍后再试");
}
async function session(req,db){
  const token=/\b__Host-player=([a-f0-9]{64})(?:;|$)/.exec(req.headers.get("Cookie")||"")?.[1];
  if(!token)return null;
  return db.prepare("SELECT p.id,p.name FROM sessions s JOIN players p ON p.id=s.player WHERE digest=? AND expires>? AND disabled=0").bind(await digest(token),now()).first();
}
async function settings(db){
  const row=await db.prepare("SELECT json,revision FROM settings WHERE id=1").first();
  return row?{...JSON.parse(row.json),revision:row.revision}:{...defaults,revision:0};
}
function config(body){
  requireValue(typeof body.announcement==="string"&&body.announcement.length<=500&&typeof body.maintenance==="boolean"&&body.weights&&typeof body.weights==="object"&&!Array.isArray(body.weights),400,"配置有误");
  const weights={};
  for(const [pool,values] of Object.entries(body.weights)){
    requireValue(pools.includes(pool)&&Array.isArray(values)&&values.length===5&&values.every(v=>Number.isFinite(v)&&v>=0&&v<=100)&&Math.abs(values.reduce((a,b)=>a+b,0)-100)<0.00001,400,"每个卡池的五档概率之和须为 100%");
    weights[pool]=values;
  }
  return {announcement:body.announcement.trim(),maintenance:body.maintenance,weights};
}
async function handle(req,env){
  const url=new URL(req.url),path=url.pathname,db=env.DB;
  if(req.method==="GET"&&["/","/account","/admin"].includes(path)){
    return new Response(pages[path==="/admin"?"admin":"account"],{headers:{"Content-Type":"text/html; charset=utf-8","Cache-Control":"no-store","X-Frame-Options":"DENY","Content-Security-Policy":"default-src 'none'; script-src 'unsafe-inline'; style-src 'unsafe-inline'; connect-src 'self'; frame-ancestors 'none'; base-uri 'none'; form-action 'none'","Referrer-Policy":"no-referrer"}});
  }
  if(path==="/api/config"&&req.method==="GET")return json(await settings(db),200,{"Access-Control-Allow-Origin":GAME_ORIGIN});
  if(req.method!=="GET")requireValue(req.headers.get("Origin")===url.origin,403,"来源不匹配");
  if(path.startsWith("/api/admin/")){
    if(!env.ADMIN_KEY||req.headers.get("Authorization")!=="Bearer "+env.ADMIN_KEY){await limit(db,req,"admin",15,600);throw new Issue(403,"管理员密钥无效");}
    if(path==="/api/admin/config"&&req.method==="PUT"){
      const body=await readBody(req,16000),v=config(body);
      requireValue(Number.isSafeInteger(body.revision)&&body.revision>=0,400,"缺少配置版本");
      const stmt=body.revision===0?db.prepare("INSERT INTO settings VALUES (1,?,1) ON CONFLICT(id) DO NOTHING").bind(JSON.stringify(v)):db.prepare("UPDATE settings SET json=?, revision=revision+1 WHERE id=1 AND revision=?").bind(JSON.stringify(v),body.revision);
      requireValue((await stmt.run()).meta.changes===1,409,"配置已更新，请重新载入");
      return json(await settings(db));
    }
    if(path==="/api/admin/players"&&req.method==="GET"){
      const offset=Number(url.searchParams.get("offset")||0);requireValue(Number.isSafeInteger(offset)&&offset>=0,400,"页码无效");
      return json((await db.prepare("SELECT p.id,p.name,p.disabled,p.created,s.saved,s.revision FROM players p LEFT JOIN saves s ON s.player=p.id ORDER BY p.created DESC,p.id LIMIT 51 OFFSET ?").bind(offset).all()).results);
    }
    if(path==="/api/admin/player"&&req.method==="PUT"){
      const b=await readBody(req,2048);requireValue(typeof b.id==="string"&&typeof b.disabled==="boolean",400,"参数无效");
      const writes=[db.prepare("UPDATE players SET disabled=? WHERE id=?").bind(+b.disabled,b.id)];
      if(b.disabled)writes.push(db.prepare("DELETE FROM sessions WHERE player=?").bind(b.id));
      const res=await db.batch(writes);requireValue(res[0].meta.changes===1,404,"找不到玩家");return json({ok:true});
    }
  }
  if((path==="/api/register"||path==="/api/login")&&req.method==="POST"){
    await limit(db,req,path,path==="/api/register"?6:30,900);
    const {name,password}=await readBody(req,2048);
    requireValue(typeof name==="string"&&/^[\p{L}\p{N}_-]{3,32}$/u.test(name)&&typeof password==="string"&&password.length>=10&&password.length<=128,400,"用户名需 3–32 位，密码需 10–128 位");
    let user;
    if(path.endsWith("register")){
      const salt=random(16),id=random(16),verifier=await passwordHash(password,salt);
      const insert=await db.prepare("INSERT INTO players VALUES (?,?,?,?,0,?) ON CONFLICT(name) DO NOTHING").bind(id,name,salt,verifier,now()).run();
      requireValue(insert.meta.changes===1,409,"用户名已被使用");user={id,name};
    }else{
      user=await db.prepare("SELECT * FROM players WHERE name=?").bind(name).first();
      const hashed=await passwordHash(password,user?.salt||"00000000000000000000000000000000");
      requireValue(user&&!user.disabled&&user.verifier===hashed,401,"账号或密码无效");
    }
    const token=random(32),age=7*86400;
    await db.batch([db.prepare("DELETE FROM sessions WHERE expires<=?").bind(now()),db.prepare("INSERT INTO sessions VALUES (?,?,?)").bind(await digest(token),user.id,now()+age)]);
    return json({name:user.name},200,{"Set-Cookie":cookie(token,age)});
  }
  if(path==="/api/logout"&&req.method==="POST"){
    const token=/\b__Host-player=([a-f0-9]{64})/.exec(req.headers.get("Cookie")||"")?.[1];
    if(token)await db.prepare("DELETE FROM sessions WHERE digest=?").bind(await digest(token)).run();
    return json({ok:true},200,{"Set-Cookie":cookie("",0)});
  }
  const user=await session(req,db);
  if(path==="/api/me"&&req.method==="GET")return json({name:user?.name||null});
  if(path==="/api/save"){
    requireValue(user,401,"请先登录");
    if(req.method==="GET")return json(await db.prepare("SELECT data,revision,saved FROM saves WHERE player=?").bind(user.id).first()||{data:null,revision:0,saved:null});
    if(req.method==="PUT"){
      const b=await readBody(req,1750000);
      requireValue(typeof b.data==="string"&&Number.isSafeInteger(b.revision)&&b.revision>=0,400,"存档格式无效");
      let parsed;try{parsed=JSON.parse(b.data);}catch{throw new Issue(400,"存档解析失败");}
      requireValue(parsed&&Array.isArray(parsed.keys)&&Number.isSafeInteger(parsed.draws)&&parsed.draws>=0,400,"无法识别此游戏存档");
      const saved=now();
      const stmt=b.revision===0?db.prepare("INSERT INTO saves VALUES (?,?,1,?) ON CONFLICT(player) DO NOTHING").bind(user.id,b.data,saved):db.prepare("UPDATE saves SET data=?,revision=revision+1,saved=? WHERE player=? AND revision=?").bind(b.data,saved,user.id,b.revision);
      requireValue((await stmt.run()).meta.changes===1,409,"云端存档已变动，请重新查看后再上传");
      return json({revision:b.revision+1,saved});
    }
  }
  throw new Issue(404,"找不到此接口");
}
export default {async fetch(req,env){try{return await handle(req,env);}catch(e){return json({error:e instanceof Issue?e.message:"服务暂时不可用"},e instanceof Issue?e.status:500);}}};