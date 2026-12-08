'use strict';
/* ===== شروع ===== */
window.DK={ get db(){return db;}, save:saveDb, render:render, syncPush:syncPush, syncPull:syncPull, go:go, processPhoto:processPhoto, attStats:attStats, classAtt:classAtt,
  voice:{ parse:parseVoice, handle:handleVoiceText, confirm:confirmVoice, today:todayJalali, supported:voiceSupported },
  autoSync:maybeAutoSync, get dirty(){return syncDirty;} };
render();
updateSyncDot();
/* سرویس‌ورکر PWA — فقط روی http(s)؛ فایل تکیِ آفلاین (file://) بدون آن هم کار می‌کند */
if('serviceWorker' in navigator&&/^https?:$/.test(location.protocol)){
  window.addEventListener('load',function(){ navigator.serviceWorker.register('sw.js').catch(function(){}); });
}
(function(){
  var cfg=syncCfg();
  if(cfg.token&&cfg.url){ syncPull(true).then(function(){ maybeAutoSync(); }); }
})();
