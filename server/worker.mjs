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
const ADMIN_PAGE=GAME_ORIGIN+"/human-cards-unlimited/admin.html";
async function signingKey(secret){
  return crypto.subtle.importKey("raw",encoder.encode(secret),{name:"HMAC",hash:"SHA-256"},false,["sign","verify"]);
}
async function issueAdminToken(secret){
  const payload="admin."+(now()+1800)+"."+random(16);
  const mac=await crypto.subtle.sign("HMAC",await signingKey(secret),encoder.encode(payload));
  return payload+"."+hex(mac);
}
async function validAdminToken(token,secret){
  const match=/^(admin\.(\d{10})\.[0-9a-f]{32})\.([0-9a-f]{64})$/.exec(token);
  if(!match||Number(match[2])<=now())return false;
  const signature=Uint8Array.from(match[3].match(/../g),s=>parseInt(s,16));
  return crypto.subtle.verify("HMAC",await signingKey(secret),signature,encoder.encode(match[1]));
}
async function handle(req,env){
  const url=new URL(req.url),path=url.pathname,db=env.DB;
  const pagesAdmin=req.headers.get("Origin")===GAME_ORIGIN&&path.startsWith("/api/admin/")&&path!=="/api/admin/session";
  if(req.method==="OPTIONS"&&pagesAdmin)return new Response(null,{status:204});
  if(req.method==="GET"&&path==="/admin")return Response.redirect(ADMIN_PAGE,302);
  if(req.method==="GET"&&["/","/account","/admin/login"].includes(path)){
    return new Response(pages[path==="/admin/login"?"admin":"account"],{headers:{"Content-Type":"text/html; charset=utf-8","Cache-Control":"no-store","X-Frame-Options":"DENY","Content-Security-Policy":"default-src 'none'; script-src 'unsafe-inline'; style-src 'unsafe-inline'; connect-src 'self'; frame-ancestors 'none'; base-uri 'none'; form-action 'none'","Referrer-Policy":"no-referrer"}});
  }
  if(path==="/api/config"&&req.method==="GET")return json(await settings(db),200,{"Access-Control-Allow-Origin":GAME_ORIGIN});
  if(req.method!=="GET")requireValue(req.headers.get("Origin")===url.origin||pagesAdmin,403,"来源不匹配");
  if(path.startsWith("/api/admin/")){
    const token=(req.headers.get("Authorization")||"").replace(/^Bearer /,"");
    const master=!!env.ADMIN_KEY&&!pagesAdmin&&req.headers.get("Authorization")==="Bearer "+env.ADMIN_KEY;
    if(path==="/api/admin/session"&&req.method==="POST"&&master)return json({token:await issueAdminToken(env.ADMIN_KEY)});
    if(!master&&!(env.ADMIN_KEY&&await validAdminToken(token,env.ADMIN_KEY))){
      await limit(db,req,"admin",15,600);
      throw new Issue(403,"请重新登录或检查管理员密钥");
    }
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
export default {async fetch(req,env){
  let response;
  try{response=await handle(req,env);}catch(e){response=json({error:e instanceof Issue?e.message:"服务暂时不可用"},e instanceof Issue?e.status:500);}
  const path=new URL(req.url).pathname;
  if(req.headers.get("Origin")===GAME_ORIGIN&&path.startsWith("/api/admin/")&&path!=="/api/admin/session"){
    response.headers.set("Access-Control-Allow-Origin",GAME_ORIGIN);
    response.headers.set("Vary","Origin");
    response.headers.set("Access-Control-Allow-Methods","GET, PUT, OPTIONS");
    response.headers.set("Access-Control-Allow-Headers","Authorization, Content-Type");
  }
  return response;
}};
