(() => {
  "use strict";
  const apiOrigin = "https://cards-control-h47q.uniqueclock8.chatgpt.site";
  const saveKey = "human-archive-pixel-2";
  let settings = null, portal, fetching = false;
  const banner = document.createElement("div");
  banner.id = "server-notice";
  banner.setAttribute("role","status");
  banner.hidden = true;
  const message = document.createElement("span");
  const retry = document.createElement("button");
  retry.textContent = "重试"; retry.type="button";retry.hidden=true;
  banner.append(message,retry); document.body.append(banner);
  function notify(text,failed){
    message.textContent=text;retry.hidden=!failed;banner.hidden=!text;
  }
  async function refresh(){
    if(fetching)return;
    fetching=true;
    try{
      const res=await fetch(apiOrigin+"/api/config",{cache:"no-store",signal:AbortSignal.timeout(10000)});
      if(!res.ok)throw Error();
      const v=await res.json();
      if(typeof v.maintenance!=="boolean"||typeof v.weights!=="object")throw Error();
      settings=v;
      notify([v.maintenance?"维护中，暂时停止开包。":"",v.announcement].filter(Boolean).join(" "),false);
    }catch{if(!settings)notify("暂时无法获取卡池设置。",true);}
    finally{fetching=false;}
  }
  window.cardsPortal={
    allowDraw(){if(!settings){notify("正在连接游戏服务，请稍后开包。",true);refresh();return false;}return !settings.maintenance;},
    weights(key){return settings?.weights?.[key.split(":")[0]]||null;}
  };
  document.getElementById("accountLaunch").onclick=()=>{portal=window.open(apiOrigin+"/account","cards_player_center","width=580,height=660");if(!portal)notify("请允许打开玩家中心窗口。",false);};
  window.addEventListener("message",e=>{
    if(!portal||e.source!==portal||e.origin!==apiOrigin)return;
    if(e.data?.cards==="export"){portal.postMessage({cards:"save",data:localStorage.getItem(saveKey)},apiOrigin);return;}
    if(e.data?.cards==="restore"&&typeof e.data.data==="string"){
      try{
        const parsed=JSON.parse(e.data.data);
        if(!Array.isArray(parsed.keys)||!Number.isSafeInteger(parsed.draws))throw Error();
        localStorage.setItem(saveKey,e.data.data);
        portal.postMessage({cards:"restored"},apiOrigin);
        location.reload();
      }catch{notify("恢复失败，请检查存储空间和存档内容。",false);}
    }
  });
  retry.onclick=refresh;
  refresh();
  window.setInterval(()=>{if(!document.hidden)refresh();},15000);
  window.addEventListener("focus",refresh);
})();