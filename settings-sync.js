'use strict';
/* ===== تنظیمات و همگام‌سازی گیت‌هاب ===== */
var PRESET_URL='https://api.github.com/repos/testforwar001-rgb/dastyar-kelas/contents/sync/state.json';
var lastSyncAt=localStorage.getItem('dk_last_sync')||'';
var THEMES=[
  {id:'sunny',name:'آفتابی 🌻',grad:'linear-gradient(135deg,#FFD94D,#F59E0C)'},
  {id:'pink',name:'صورتی 🌸',grad:'linear-gradient(135deg,#FFB3D1,#E84E8A)'},
  {id:'sky',name:'آسمانی 🩵',grad:'linear-gradient(135deg,#8FD4F5,#1B83B8)'},
  {id:'spring',name:'بهاری سبز 🌿',grad:'linear-gradient(135deg,#A5DFAE,#3E9B52)'},
  {id:'purple',name:'بنفش 💜',grad:'linear-gradient(135deg,#CDBBF5,#7E5CC4)'}
];
function currentTheme(){ try{ return localStorage.getItem('dk_theme')||'sunny'; }catch(e){ return 'sunny'; } }
function setTheme(id){
  if(id==='sunny') document.documentElement.removeAttribute('data-theme');
  else document.documentElement.setAttribute('data-theme',id);
  try{ localStorage.setItem('dk_theme',id); }catch(e){}
  render(); toast('تم برنامه عوض شد 🎨');
}
function viewSettings(){
  var cfg=syncCfg();
  var h='<p class="guide">💡 راهنما: اطلاعات روی همین گوشی ذخیره می‌شود. برای نگه‌داری امن و دسترسی از دستگاه دیگر، همگام‌سازی گیت‌هاب را فعال کنید؛ توکن را یک بار وارد کنید تا ذخیره شود (دوباره نمایش داده نمی‌شود).</p>';
  var ct=currentTheme();
  h+='<div class="panel"><h3>🎨 تم برنامه</h3><p class="hint">رنگ و حال‌وهوای برنامه را انتخاب کنید؛ انتخاب شما ذخیره می‌شود و دفعهٔ بعد هم همان می‌ماند. (چاپ گزارش‌ها رنگ‌های خودش را دارد.)</p><div class="themes">'
    +THEMES.map(function(t){ return '<button class="themeBtn'+(ct===t.id?' on':'')+'" onclick="setTheme(\''+t.id+'\')"><span class="dot" style="background:'+t.grad+'"></span>'+t.name+'</button>'; }).join('')
    +'</div></div>';
  h+='<div class="panel"><h3>☁️ همگام‌سازی با گیت‌هاب</h3>'
    +'<label class="f" for="s_url">نشانی همگام‌سازی</label><input id="s_url" dir="ltr" value="'+esc(cfg.url||PRESET_URL)+'">'
    +'<label class="f" for="s_token">توکن گیت‌هاب</label><input id="s_token" type="password" dir="ltr" placeholder="'+(cfg.token?'توکن ذخیره شده است — برای تغییر، دوباره وارد کنید':'توکن را اینجا وارد کنید')+'" autocomplete="off">'
    +'<label class="chk" style="display:flex;gap:8px;align-items:center;margin:8px 0"><input type="checkbox" id="s_nophoto"'+(cfg.noPhotos?' checked':'')+' onchange="setSyncNoPhotos(this.checked)"> <span>عکس دانش‌آموزان در گیت‌هاب ذخیره نشود (فقط روی همین دستگاه بماند)</span></label>'
    +'<div class="btnrow"><button class="btn ghost" onclick="saveCfgOnly()">💾 ذخیرهٔ تنظیمات</button></div>'
    +'<div class="btnrow"><button class="btn" onclick="syncPush()">⬆️ ذخیره در گیت‌هاب</button><button class="btn ghost" onclick="syncPull(false)">⬇️ دریافت از گیت‌هاب</button></div>'
    +'<p class="hint">آخرین همگام‌سازی: '+(lastSyncAt?fa(new Date(lastSyncAt).toLocaleString('fa-IR')):'هنوز انجام نشده')+' · نسخهٔ داده: '+fa(db._rev||0)+'</p>'
    +'<div class="msg" id="syncMsg"></div></div>';
  h+='<div class="panel"><h3>📤 خروجی و چاپ</h3>'
    +'<p class="hint">فهرست دانش‌آموزان، نمرات همهٔ آزمون‌ها، برنامهٔ درسی و حضور و غیاب را در یک فایل اکسل بگیرید، یا فهرست دانش‌آموزان را چاپ کنید. چاپ نمرات هر آزمون از صفحهٔ «آزمون‌ها» و گزارش والدین از داشبورد هر دانش‌آموز انجام می‌شود.</p>'
    +'<div class="btnrow"><button class="btn soft" onclick="exportExcel()">📊 خروجی اکسل</button><button class="btn soft" onclick="printStudents()">🖨 چاپ فهرست دانش‌آموزان</button></div></div>';
  h+='<div class="panel"><h3>🗂 پشتیبان‌گیری دستی</h3>'
    +'<p class="hint">می‌توانید یک فایل پشتیبان از همهٔ اطلاعات بگیرید یا از فایل قبلی بازیابی کنید.</p>'
    +'<div class="btnrow"><button class="btn soft" onclick="exportJson()">⬇️ دانلود پشتیبان</button><button class="btn soft" onclick="document.getElementById(\'importFile\').click()">⬆️ بازیابی از فایل</button></div></div>';
  return h;
}
function syncMsg(txt,ok){ var m=document.getElementById('syncMsg'); if(!m) return; m.textContent=txt; m.className='msg '+(ok?'ok':'err'); }
function readCfgFromForm(){
  var url=(document.getElementById('s_url')||{}).value||PRESET_URL;
  var tokEl=document.getElementById('s_token');
  var cfg=syncCfg(); cfg.url=url.trim();
  if(tokEl&&tokEl.value.trim()) cfg.token=tokEl.value.trim();
  saveSyncCfg(cfg); updateSyncDot(); return cfg;
}
function saveCfgOnly(){ readCfgFromForm(); render(); toast('تنظیمات ذخیره شد ✅'); }
function b64enc(str){ return btoa(unescape(encodeURIComponent(str))); }
function b64dec(b64){ return decodeURIComponent(escape(atob(String(b64).replace(/\s/g,'')))); }
function ghHeaders(cfg){ return { 'Authorization':'Bearer '+cfg.token, 'Accept':'application/vnd.github+json' }; }
/* آیا این متن همان فایل همگام‌سازی است؟ پاسخ‌های فرادادهٔ گیت‌هاب (sha/size بدون db)
   و پاسخ‌های خطا با این بررسی رد می‌شوند تا منبع بعدی امتحان شود. */
function syncTxtOk(txt){
  if(!txt||!txt.trim()) return false;
  var d;
  try{ d=JSON.parse(txt); }catch(e){ return false; }
  return !!(d&&typeof d==='object'&&!Array.isArray(d)&&((d.db&&typeof d.db==='object')||Array.isArray(d.students)||Array.isArray(d.exams)));
}
async function ghGetFile(cfg){
  var errs=[];
  var j=null;
  try{
    var r=await fetch(cfg.url,{headers:ghHeaders(cfg)});
    if(r.status===404) return null;
    if(r.ok){ j=await r.json(); if(j&&(j.content||!j.size)) return j; }
    else if(r.status!==403) throw new Error('پاسخ گیت‌هاب: '+r.status);
  }catch(e){ if(e&&/پاسخ گیت‌هاب/.test(e.message)) throw e; errs.push('فراداده: '+(e&&e.message?e.message:e)); }
  /* فایل بزرگ‌تر از ۱ مگابایت: sha و نشانی‌ها از نوع object گرفته می‌شود و محتوا به‌ترتیب از
     Git Blobs (نشانی git_url فراداده)، نوع raw و download_url امتحان می‌شود. هر منبع فقط وقتی
     پذیرفته می‌شود که بدنه‌اش واقعاً فایل همگام‌سازی باشد؛ پاسخ موفقِ فراداده (بدون db) رد و
     منبع بعدی امتحان می‌شود و ردشدن شبکه‌ای هر منبع هم به منبع بعدی می‌رسد، نه به خطای خام.
     download_url روی میزبان raw است و هدر Authorization به آن پیش‌پرواز CORS می‌خواهد که آن
     میزبان رد می‌کند (Failed to fetch)؛ پس بدون هدر فرستاده می‌شود (نشانی امضاشده خودش توکن دارد). */
  var meta=j;
  try{
    var r2=await fetch(cfg.url,{headers:Object.assign({},ghHeaders(cfg),{'Accept':'application/vnd.github.object+json'})});
    if(r2.status===404) return null;
    if(r2.ok) meta=await r2.json();
    else if(r2.status!==403||!(j&&j.sha)) throw new Error('پاسخ گیت‌هاب: '+r2.status);
  }catch(e){ if(e&&/پاسخ گیت‌هاب/.test(e.message)) throw e; errs.push('فرادادهٔ object: '+(e&&e.message?e.message:e)); }
  if(!meta||!meta.sha) throw new Error('دریافت فرادادهٔ فایل همگام‌سازی انجام نشد'+(errs.length?' ('+errs.join('؛ ')+')':''));
  var rawH=Object.assign({},ghHeaders(cfg),{'Accept':'application/vnd.github.raw+json'});
  var sources=[];
  var blobUrl=meta.git_url||null;
  if(!blobUrl){ var m=/^(.*\/repos\/[^/]+\/[^/]+)\/contents\//.exec(cfg.url); if(m) blobUrl=m[1]+'/git/blobs/'+meta.sha; }
  if(blobUrl) sources.push({name:'بلاب گیت‌هاب',url:blobUrl,headers:rawH});
  sources.push({name:'raw',url:cfg.url,headers:rawH});
  if(meta.download_url) sources.push({name:'نشانی دانلود',url:meta.download_url,headers:null});
  for(var i=0;i<sources.length;i++){
    var s=sources[i];
    try{
      var rs=await fetch(s.url,s.headers?{headers:s.headers}:undefined);
      if(!rs.ok){ errs.push(s.name+': پاسخ گیت‌هاب: '+rs.status); continue; }
      var txt=await rs.text();
      if(!syncTxtOk(txt)){
        /* پاسخ بلاب با پوشش JSON (content base64) هم پذیرفته می‌شود */
        var dec=null;
        try{ var pj=JSON.parse(txt); if(pj&&pj.encoding==='base64'&&pj.content) dec=b64dec(pj.content); }catch(e2){}
        if(dec!==null&&syncTxtOk(dec)) txt=dec;
        else { errs.push(s.name+': پاسخ بدون ساختار فایل همگام‌سازی'); continue; }
      }
      meta.content=b64enc(txt); meta.encoding='base64';
      return meta;
    }catch(e){ errs.push(s.name+': '+(e&&e.message?e.message:e)); }
  }
  throw new Error('دریافت محتوای فایل همگام‌سازی انجام نشد ('+errs.join('؛ ')+')');
}
function parseState(j){
  var txt=j&&j.content?b64dec(j.content):'';
  if(!txt.trim()) throw new Error('فایل همگام‌سازی روی گیت‌هاب خالی یا ناقص دریافت شد (اندازه: '+((j&&j.size)||0)+' بایت). نسخهٔ برنامه را تازه کنید یا فایل sync/state.json را در گیت‌هاب بررسی کنید');
  var data;
  try{ data=JSON.parse(txt); }catch(e){ throw new Error('محتوای فایل همگام‌سازی JSON معتبر نیست'); }
  if(data&&!data.db&&(Array.isArray(data.students)||Array.isArray(data.exams))) data={db:data,rev:data._rev||0,updatedAt:data.updatedAt||''};
  if(!data||!data.db||typeof data.db!=='object') throw new Error('ساختار فایل همگام‌سازی درست نیست');
  if(dbUnsafeId(data.db)!==null) throw new Error('شناسهٔ نامعتبر در فایل همگام‌سازی');
  return data;
}
/* فایل همگام‌سازی با دفتر فنی مشترک است: هنگام ذخیره، بخش‌های دفتر فنی و فیلدهای اضافی پوشش (ext/by) از نسخهٔ روی سرور حفظ می‌شوند و فقط بخش‌های دستیار کلاس به‌روز می‌شوند */
function syncMergedPayload(server){
  var merged={};
  if(server&&server.db&&typeof server.db==='object') Object.keys(server.db).forEach(function(k){ merged[k]=server.db[k]; });
  var mine=dbPayloadSync();
  Object.keys(mine).forEach(function(k){ merged[k]=mine[k]; });
  var payload={};
  if(server&&typeof server==='object') Object.keys(server).forEach(function(k){ payload[k]=server[k]; });
  payload.db=merged; payload.rev=(db._rev||0)+1; payload.updatedAt=new Date().toISOString();
  return payload;
}
function markSynced(){ lastSyncAt=new Date().toISOString(); try{localStorage.setItem('dk_last_sync',lastSyncAt);}catch(e){} syncDirty=false; syncConflict=false; try{localStorage.removeItem('dk_dirty');}catch(e){} updateSyncDot(); }
/* نقطهٔ وضعیت همگام‌سازی در سربرگ + بنر غیرمسدودکنندهٔ تعارض */
function updateSyncDot(){
  var el=document.getElementById('syncStatus'); if(!el) return;
  var cfg=syncCfg(); el.style.display='inline-flex';
  if(navigator.onLine===false){el.className='syncst wait';el.textContent='آفلاین · ذخیره روی دستگاه';return;}
  if(!cfg.token){el.className='syncst wait';el.textContent='ذخیره محلی';return;}
  if(syncConflict){el.className='syncst bad';el.textContent='نیازمند بررسی';}
  else if(syncDirty){el.className='syncst wait';el.textContent='در انتظار همگام‌سازی';}
  else{el.className='syncst ok';el.textContent='همگام ✓';}
}
function showSyncBanner(txt){ var b=document.getElementById('syncBanner'), t=document.getElementById('syncBannerTxt'); if(!b||!t) return; t.textContent=txt; b.classList.add('show'); }
function hideSyncBanner(){ var b=document.getElementById('syncBanner'); if(b) b.classList.remove('show'); }
async function syncPull(silent){ if(syncBusy) return false; syncBusy=true; try{ return await syncPullCore(silent); } finally{ syncBusy=false; } }
async function syncPullCore(silent){
  var cfg=(curTab==='settings')?readCfgFromForm():syncCfg();
  if(!cfg.token){ if(!silent){ syncMsg('اول توکن گیت‌هاب را وارد و ذخیره کنید.',false); toast('توکن وارد نشده است',true);} return false; }
  if(syncDirty){var warn='این دستگاه تغییرات ذخیره‌نشده دارد. برای جلوگیری از پاک‌شدن اطلاعات، دریافت از گیت‌هاب متوقف شد؛ ابتدا ذخیره خودکار را بررسی کنید یا از بخش پشتیبان‌گیری خروجی JSON بگیرید.';if(!silent){syncMsg(warn,false);toast('تغییرات محلی حفظ شدند؛ دریافت متوقف شد.',true);}else showSyncBanner(warn);updateSyncDot();return false;}
  try{
    var j=await ghGetFile(cfg);
    if(!j){ if(!silent) syncMsg('هنوز فایلی روی گیت‌هاب نیست؛ ابتدا «ذخیره در گیت‌هاب» را بزنید.',false); return false; }
    var data=parseState(j);
    var nd=data.db; normalizeDb(nd); if(cfg.noPhotos) syncKeepLocalPhotos(nd); if(lvNeedsMig(nd)) migrateLevels(nd); nd._rev=data.rev||0;
    db=nd; saveDb(); markSynced();
    if(curTab==='settings'){ render(); syncMsg('اطلاعات از گیت‌هاب دریافت و جایگزین شد ✅ (نسخهٔ '+fa(db._rev)+')',true); }
    else { render(); toast('همگام‌سازی انجام شد ✅'); }
    return true;
  }catch(e){
    if(!silent){ syncMsg('دریافت از گیت‌هاب انجام نشد: '+e.message+' — اطلاعات این دستگاه دست نخورده ماند.',false); toast('خطا در همگام‌سازی',true); }
    return false;
  }
}
async function syncPush(){ if(syncBusy) return false; syncBusy=true; try{ return await syncPushCore(); } finally{ syncBusy=false; } }
async function syncPushCore(){
  var cfg=readCfgFromForm();
  if(!cfg.token){ syncMsg('اول توکن گیت‌هاب را وارد و ذخیره کنید.',false); toast('توکن وارد نشده است',true); return false; }
  try{
    var j=await ghGetFile(cfg);
    var sha=null;
    if(j){
      var server=parseState(j);
      if((server.rev||0)!==(db._rev||0)){
        syncMsg('⚠️ نسخهٔ روی گیت‌هاب جدیدتر است (نسخهٔ '+fa(server.rev||0)+' در برابر نسخهٔ این دستگاه '+fa(db._rev||0)+'). برای جلوگیری از پاک شدن اطلاعات، اول «دریافت از گیت‌هاب» را بزنید؛ هیچ چیزی بازنویسی نشد.',false);
        toast('تعارض نسخه — اول دریافت کنید',true); return false;
      }
      sha=j.sha;
    }
    var payload=syncMergedPayload(j?server:null); var newRev=payload.rev;
    var body={message:'dastyar-kelas sync rev '+newRev,content:b64enc(JSON.stringify(payload))};
    if(sha) body.sha=sha;
    var r=await fetch(cfg.url,{method:'PUT',headers:Object.assign({'Content-Type':'application/json'},ghHeaders(cfg)),body:JSON.stringify(body)});
    if(r.status===409||r.status===422){ syncMsg('⚠️ گیت‌هاب از ذخیره جلوگیری کرد (تعارض نسخه). اول «دریافت از گیت‌هاب» را بزنید؛ هیچ چیزی بازنویسی نشد.',false); toast('تعارض نسخه',true); return false; }
    if(!r.ok) throw new Error('پاسخ گیت‌هاب: '+r.status);
    db._rev=newRev; saveDb(); markSynced(); render();
    syncMsg('اطلاعات در گیت‌هاب ذخیره شد ✅ (نسخهٔ '+fa(newRev)+')',true); toast('در گیت‌هاب ذخیره شد ✅');
    return true;
  }catch(e){
    syncMsg('ذخیره در گیت‌هاب انجام نشد: '+e.message+' — اطلاعات این دستگاه سر جایش است.',false); toast('خطا در همگام‌سازی',true);
    return false;
  }
}
/* ===== همگام‌سازی خودکار (همان منطق fail-closed دستی؛ بدون بازنویسی در تعارض) ===== */
async function autoPush(){
  if(syncBusy) return;
  var cfg=syncCfg();
  if(!cfg.token||!cfg.url||!syncDirty){ updateSyncDot(); return; }
  if(navigator.onLine===false){ updateSyncDot(); return; }
  syncBusy=true;
  try{
    var j=await ghGetFile(cfg);
    var sha=null;
    if(j){
      var server=parseState(j);
      if((server.rev||0)!==(db._rev||0)){
        syncConflict=true; updateSyncDot();
        showSyncBanner('⚠️ نسخهٔ روی گیت‌هاب جدیدتر است (نسخهٔ '+fa(server.rev||0)+' در برابر نسخهٔ این دستگاه '+fa(db._rev||0)+'). برای جلوگیری از پاک شدن اطلاعات، اول از بخش تنظیمات «دریافت از گیت‌هاب» را بزنید؛ هیچ چیزی بازنویسی نشد.');
        return;
      }
      sha=j.sha;
    }
    var payload=syncMergedPayload(j?server:null); var newRev=payload.rev;
    var body={message:'dastyar-kelas sync rev '+newRev,content:b64enc(JSON.stringify(payload))};
    if(sha) body.sha=sha;
    var r=await fetch(cfg.url,{method:'PUT',headers:Object.assign({'Content-Type':'application/json'},ghHeaders(cfg)),body:JSON.stringify(body)});
    if(r.status===409||r.status===422){
      syncConflict=true; updateSyncDot();
      showSyncBanner('⚠️ گیت‌هاب از ذخیرهٔ خودکار جلوگیری کرد (تعارض نسخه). اول از بخش تنظیمات «دریافت از گیت‌هاب» را بزنید؛ هیچ چیزی بازنویسی نشد.');
      return;
    }
    if(!r.ok) throw new Error('پاسخ گیت‌هاب: '+r.status);
    db._rev=newRev; saveDb(); markSynced(); hideSyncBanner();
  }catch(e){
    /* آفلاین یا خطای شبکه: پرچم کثیف می‌ماند و در فرصت بعدی دوباره تلاش می‌شود */
    updateSyncDot();
  }finally{ syncBusy=false; }
}
function maybeAutoSync(){
  var cfg=syncCfg();
  if(!cfg.token||!cfg.url||!syncDirty){ updateSyncDot(); return; }
  autoPush();
}
window.addEventListener('online',function(){ updateSyncDot(); maybeAutoSync(); });
window.addEventListener('offline',function(){ updateSyncDot(); });
document.addEventListener('visibilitychange',function(){ if(!document.hidden) maybeAutoSync(); });
/* ===== خروجی اکسل (فایل .xls چندبرگی) ===== */
function exportExcel(){
  var exams=examsSorted();
  var t1='<table border="1"><tr><th>ردیف</th><th>نام</th><th>نام خانوادگی</th><th>نام پدر</th><th>کد دانش‌آموزی</th><th>تلفن ولی</th><th>یادداشت</th></tr>';
  db.students.forEach(function(s,i){
    t1+='<tr><td>'+(i+1)+'</td><td>'+esc(s.name)+'</td><td>'+esc(s.family)+'</td><td>'+esc(s.father||'')+'</td><td>'+esc(s.code||'')+'</td><td>'+esc(s.phone||'')+'</td><td>'+esc(s.note||'')+'</td></tr>';
  });
  t1+='</table>';
  var t2='<table border="1"><tr><th>ردیف</th><th>نام و نام خانوادگی</th>'+exams.map(function(e){ return '<th>'+esc(e.title+' ('+e.subject+')')+'</th>'; }).join('')+'<th>میانگین</th></tr>';
  db.students.forEach(function(s,i){
    t2+='<tr><td>'+(i+1)+'</td><td>'+esc(s.name+' '+s.family)+'</td>';
    exams.forEach(function(e){ var v=scoreOf(e.id,s.id); t2+='<td>'+(v===null?'':lvlLabel(v))+'</td>'; });
    var av=studentAvg(s.id);
    t2+='<td>'+(av===null?'':(lvlLabel(av)+' ('+(Math.round(av*10)/10)+')'))+'</td></tr>';
  });
  t2+='</table>';
  var planRows=db.plan.slice().sort(function(a,b){ var d=MONTHS.indexOf(a.month)-MONTHS.indexOf(b.month); if(d) return d; return (parseInt(enDigits(a.week),10)||0)-(parseInt(enDigits(b.week),10)||0); });
  var t3='<table border="1"><tr><th>ردیف</th><th>ماه</th><th>هفته</th><th>درس</th><th>مبحث</th><th>وضعیت</th></tr>';
  planRows.forEach(function(p,i){
    t3+='<tr><td>'+(i+1)+'</td><td>'+esc(p.month)+'</td><td>'+esc(p.week)+'</td><td>'+esc(p.subject)+'</td><td>'+esc(p.topic)+'</td><td>'+(p.status==='done'?'انجام شد':'انجام نشده')+'</td></tr>';
  });
  t3+='</table>';
  var t4='<table border="1"><tr><th>ردیف</th><th>نام و نام خانوادگی</th><th>جلسات</th><th>حاضر</th><th>غایب</th><th>تأخیر</th><th>درصد حضور</th></tr>';
  db.students.forEach(function(s,i){
    var at=attStats(s.id);
    t4+='<tr><td>'+(i+1)+'</td><td>'+esc(s.name+' '+s.family)+'</td><td>'+at.marked+'</td><td>'+at.p+'</td><td>'+at.a+'</td><td>'+at.l+'</td><td>'+(at.pct===null?'':at.pct)+'</td></tr>';
  });
  t4+='</table>';
  var names=['دانش‌آموزان','نمرات','برنامه درسی','حضور و غیاب'];
  var ws=names.map(function(nm){ return '<x:ExcelWorksheet><x:Name>'+nm+'</x:Name><x:WorksheetOptions><x:DisplayRightToLeft/></x:WorksheetOptions></x:ExcelWorksheet>'; }).join('');
  var html='<html xmlns:o="urn:schemas-microsoft-com:office:office" xmlns:x="urn:schemas-microsoft-com:office:excel" xmlns="http://www.w3.org/TR/REC-html40">'
    +'<head><meta charset="UTF-8"><meta name="ProgId" content="Excel.Sheet">'
    +'<!--[if gte mso 9]><xml><x:ExcelWorkbook><x:ExcelWorksheets>'+ws+'</x:ExcelWorksheets></x:ExcelWorkbook></xml><![endif]-->'
    +'</head><body>'+t1+t2+t3+t4+'</body></html>';
  var blob=new Blob(['\ufeff'+html],{type:'application/vnd.ms-excel'});
  var a=document.createElement('a'); a.href=URL.createObjectURL(blob); a.download='dastyar-kelas.xls'; document.body.appendChild(a); a.click();
  setTimeout(function(){ URL.revokeObjectURL(a.href); a.remove(); },400);
  toast('فایل اکسل دانلود شد 📊');
}
