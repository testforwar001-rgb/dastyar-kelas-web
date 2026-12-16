'use strict';
/* ===== کارنامهٔ توصیفی (نوبت × درس × سطح) ===== */
var descrepSel=null, descrepCtx=null;
var TERM_KEYS=[{key:'mid1',label:'میان‌ترم اول'},{key:'1',label:'نوبت اول'},{key:'mid2',label:'میان‌ترم دوم'},{key:'2',label:'نوبت دوم'}];
function termLabel(term){for(var i=0;i<TERM_KEYS.length;i++)if(String(TERM_KEYS[i].key)===String(term))return TERM_KEYS[i].label;return 'دوره';}
function descrepOf(term,sid){ var key=String(term); if(key==='midterm1')key='mid1';if(key==='midterm2')key='mid2';var t=(db.descrep||{})[key]||{}; return t[sid]||{}; }
function descrepSummaryHtml(sid){
  var out='';
  TERM_KEYS.forEach(function(item){var term=item.key;
    var rec=descrepOf(term,sid), subs=Object.keys(rec);
    if(!subs.length) return;
    out+='<div class="monthttl">'+termLabel(term)+'</div>'+subs.map(function(sub){ return '<div class="kv"><span>'+esc(sub)+'</span>'+lvlTag(rec[sub])+'</div>'; }).join('');
  });
  return out||'<p class="hint">هنوز سطحی در کارنامهٔ این دانش‌آموز ثبت نشده است.</p>';
}
function timetableSubjectList(){var out=[],tt=db.timetable||defaultTimetable();(tt.days||[]).filter(function(d){return d.enabled!==false;}).forEach(function(d){(d.lessons||[]).slice(0,tt.periodCount||5).forEach(function(v){var x=String(v||'').trim();if(x&&out.indexOf(x)<0)out.push(x);});});return out;}
function selectedDescrepSubjects(term){var a=db.descrepSubjects||[],v=(db.descrepSubjectSelection||{})[String(term)];return Array.isArray(v)?v.filter(function(x){return a.indexOf(x)>=0;}):a.slice();}
function initDescrepPendingSelection(){var active=db.descrepSubjects||[],saved=db.descrepSubjectSelection||{},p={};TERM_KEYS.forEach(function(t){var k=String(t.key),v=saved[k];p[k]=Array.isArray(v)?v.filter(function(x){return active.indexOf(x)>=0;}):active.slice();});window.descrepPendingSelection=p;return p;}
function toggleDescrepSubject(term,subject,checked){var p=window.descrepPendingSelection||initDescrepPendingSelection(),k=String(term),a=Array.isArray(p[k])?p[k].slice():[];if(checked&&a.indexOf(subject)<0)a.push(subject);if(!checked)a=a.filter(function(x){return x!==subject;});p[k]=a;render();}
function confirmDescrepSubjectSelection(){var p=window.descrepPendingSelection||initDescrepPendingSelection(),active=Array.isArray(db.descrepSubjects)?db.descrepSubjects:[];db.descrepSubjectSelection=db.descrepSubjectSelection||{};var saved={};TERM_KEYS.forEach(function(t){var k=String(t.key);saved[k]=(Array.isArray(p[k])?p[k]:[]).filter(function(x){return active.indexOf(x)>=0;});});db.descrepSubjectSelection=saved;window.descrepPendingSelection=JSON.parse(JSON.stringify(saved));try{localStorage.setItem(LS_DB,JSON.stringify(db));markDirty();}catch(e){toast('ذخیره‌سازی انجام نشد؛ فضای ذخیره‌سازی دستگاه را بررسی کنید.',true);return;}if(navigator.onLine!==false)maybeAutoSync();render();toast('انتخاب درس‌های هر چهار دوره ذخیره شد.');}
function cancelDescrepSubjectSelection(){window.descrepPendingSelection=null;render();toast('تغییرات انتخاب درس لغو شد.');}
function descrepForm(sid,term){
  var s=studentById(sid); if(!s) return;
  descrepCtx={sid:sid,term:term};
  var rec=descrepOf(term,sid); descrepSel={}; Object.keys(rec).forEach(function(k){ descrepSel[k]=rec[k]; });
  var subs=selectedDescrepSubjects(term);
  var rows=subs.map(function(sub){
    return '<div class="srow"><span class="sname">'+esc(sub)+'</span><span class="lvlchips">'+LEVEL_LIST.map(function(lv){
      return '<button type="button" class="lvlchip lv'+lv+(descrepSel[sub]===lv?' on':'')+'" data-descrep-for="'+esc(sub)+'" data-lvl="'+lv+'" onclick="descrepChip(this)">'+LEVELS[lv]+'</button>';
    }).join('')+'</span>'+fbBtnHtml('d',String(term),sid,sub)+'</div>';
  }).join('');
  openDlg(dlgHead('📋 کارنامهٔ توصیفی — '+termLabel(term))
    +'<div class="chips" style="margin:8px 0">'+TERM_KEYS.map(function(t){return '<button type="button" class="chip'+(String(term)===String(t.key)?' on':'')+'" onclick="switchDescrepTerm(\''+sid+'\',\''+t.key+'\')">'+t.label+'</button>';}).join('')+'</div>'
    +'<p class="hint">'+esc(s.name)+' '+esc(s.family)+' · برای هر درس یک سطح بزنید؛ لمس دوباره = پاک شدن. با بستن پنجره هم خودکار ذخیره می‌شود.</p>'
    +fbAutoBtn('fbAutoSingle')
    +'<div class="scoregrid">'+rows+'</div>'
    +'<div class="btnrow"><button class="btn" onclick="saveDescrep()">💾 ذخیرهٔ کارنامه</button><button class="btn soft" onclick="printDescrep()">🖨 چاپ کارنامه</button></div>'
    +'<div class="btnrow"><button class="btn soft" onclick="closeDlg()">بستن</button></div>');
  var ctx=descrepCtx, sel=descrepSel;
  dlgCommit=function(){
    if(!db.descrep) db.descrep={};
    var t=String(ctx.term);
    if(!db.descrep[t]) db.descrep[t]={};
    db.descrep[t][ctx.sid]=Object.assign({},sel||{});
    saveDb();
  };
}
function switchDescrepTerm(sid,term){persistDescrep();saveDb();descrepForm(sid,term);}
function descrepChip(btn){
  var sub=btn.getAttribute('data-descrep-for'), lv=parseInt(btn.getAttribute('data-lvl'),10);
  if(!descrepSel) descrepSel={};
  if(descrepSel[sub]===lv) delete descrepSel[sub]; else descrepSel[sub]=lv;
  btn.parentNode.querySelectorAll('.lvlchip').forEach(function(c){ c.classList.toggle('on', descrepSel[sub]!==undefined&&parseInt(c.getAttribute('data-lvl'),10)===descrepSel[sub]); });
  if(window.fbRefreshAll) fbRefreshAll();
}
function persistDescrep(){
  if(!descrepCtx) return;
  if(!db.descrep) db.descrep={};
  var t=String(descrepCtx.term);
  if(!db.descrep[t]) db.descrep[t]={};
  db.descrep[t][descrepCtx.sid]=Object.assign({},descrepSel||{});
}
function saveDescrep(){ persistDescrep(); saveDb(); closeDlg(); render(); toast('کارنامه ذخیره شد ✅'); }
/* فهرست درس‌های کارنامه: درس‌های اصلی + درس‌های آزمون‌ها + هر درسی که جایی در کارنامهٔ این نوبت آمده */
function descrepSubjects(term){ return selectedDescrepSubjects(term); }
/* بدنهٔ چاپی کارنامهٔ یک دانش‌آموز — منبع واحد برای چاپ تکی و چاپ گروهی.
   allSubs که باشد (چاپ گروهی) همهٔ درس‌ها می‌آیند و درسِ بدون سطح «—» می‌خورد؛ وگرنه فقط درس‌های ثبت‌شده. */
function descrepFbTableHtml(s,term,subs,rec){
  var any=subs.some(function(sub){ return fbGet('d',String(term),s.id,sub).trim(); });
  return '<table><tr><th>درس</th><th>سطح</th>'+(any?'<th>بازخورد</th>':'')+'</tr>'+subs.map(function(sub){
    return '<tr><td>'+esc(sub)+'</td><td>'+lvlLabel(rec[sub])+'</td>'+(any?'<td style="text-align:right">'+esc(fbGet('d',String(term),s.id,sub).trim())+'</td>':'')+'</tr>';
  }).join('')+'</table>';
}
function descrepDocInner(s,term,allSubs){
  var rec=descrepOf(term,s.id); allSubs=allSubs||selectedDescrepSubjects(term);
  var inner='<table><tr><th>دانش‌آموز</th><td>'+esc(s.name)+' '+esc(s.family)+'</td><th>نام پدر</th><td>'+esc(s.father||'—')+'</td></tr>'
    +'<tr><th>کد دانش‌آموزی</th><td>'+esc(s.code||'—')+'</td><th>کلاس</th><td>۶/۴</td></tr></table>'
    +'<h3 style="margin:14px 0 6px;font-size:14px">کارنامهٔ توصیفی — '+termLabel(term)+'</h3>';
  if(allSubs){
    inner+=descrepFbTableHtml(s,term,allSubs,rec);
  }else{
    var subs=selectedDescrepSubjects(term);
    inner+=(subs.length?descrepFbTableHtml(s,term,subs,rec):'<p>برای این دوره درسی انتخاب نشده است.</p>');
  }
  inner+='<div class="pfoot" style="margin-top:20px">آموزگار کلاس: مریم خانمحمدی · دبستان دخترانه حافظ</div>';
  return inner;
}
function printDescrep(){
  if(!descrepCtx) return;
  persistDescrep(); saveDb();
  var s=studentById(descrepCtx.sid); if(!s) return;
  printDoc('کارنامهٔ توصیفی — '+s.name+' '+s.family, descrepDocInner(s, descrepCtx.term, null));
}

/* ===== ورود گروهی کارنامهٔ توصیفی: همهٔ کلاس، درس‌به‌درس =====
   انتخاب‌های هر درس در حافظه (dscGrpStage) می‌ماند؛ عوض‌کردن درس/نوبت چیزی را پاک نمی‌کند،
   «ذخیره» همه را یکجا در db.descrep می‌نویسد و بستن پنجره هم خودکار ذخیره می‌کند (dlgCommit). */
var dscGrpCtx=null, dscGrpStage=null;
function dscGrpStageFor(term,sub){
  var k=term+'|'+sub;
  if(!dscGrpStage[k]){
    var st={};
    db.students.forEach(function(s){ var v=descrepOf(term,s.id)[sub]; if(v!==null&&v!==undefined&&v!=='') st[s.id]=Number(v); });
    dscGrpStage[k]=st;
  }
  return dscGrpStage[k];
}
function writeDescrepGroupStage(){
  if(!dscGrpStage) return;
  if(!db.descrep) db.descrep={};
  Object.keys(dscGrpStage).forEach(function(k){
    var i=k.indexOf('|'), t=k.slice(0,i), sub=k.slice(i+1), st=dscGrpStage[k];
    if(!db.descrep[t]) db.descrep[t]={};
    db.students.forEach(function(s){
      var rec=db.descrep[t][s.id]||(db.descrep[t][s.id]={});
      if(st[s.id]) rec[sub]=st[s.id]; else delete rec[sub];
    });
  });
}
function descrepGroupForm(term){
  if(!db.students.length){ toast('اول دانش‌آموزان را ثبت کنید',true); return; }
  dscGrpStage={};
  var t=TERM_KEYS.some(function(x){return String(x.key)===String(term);})?String(term):'1', subs=descrepSubjects(t);
  dscGrpCtx={term:t, subject:subs[0]};
  descrepGroupShow();
}
function descrepGroupShow(){
  var term=dscGrpCtx.term, subs=descrepSubjects(term);
  if(subs.indexOf(dscGrpCtx.subject)<0) dscGrpCtx.subject=subs[0];
  var sub=dscGrpCtx.subject, st=dscGrpStageFor(term,sub);
  var rows=db.students.map(function(s){
    return '<div class="srow"><span class="avatar" style="width:32px;height:32px;font-size:13px">'+avatarHtml(s)+'</span><span class="sname">'+esc(s.name)+' '+esc(s.family)+'</span><span class="lvlchips">'+LEVEL_LIST.map(function(lv){
      return '<button type="button" class="lvlchip lv'+lv+(st[s.id]===lv?' on':'')+'" data-dscgrp-for="'+s.id+'" data-lvl="'+lv+'" onclick="dscGrpChip(this)">'+LEVELS[lv]+'</button>';
    }).join('')+'</span>'+fbBtnHtml('g',term,s.id,sub)+'</div>';
  }).join('');
  openDlg(dlgHead('📋 ورود گروهی کارنامه — '+termLabel(term))
    +'<div class="kv"><span>دوره</span><span class="chips">'+TERM_KEYS.map(function(t){return '<button type="button" class="chip'+(String(term)===String(t.key)?' on':'')+'" onclick="dscGrpTerm(\''+t.key+'\')">'+t.label+'</button>';}).join('')+'</span></div>'
    +'<label class="f" for="dscGrpSubject">درس</label><select id="dscGrpSubject" onchange="dscGrpSubject(this.value)">'+subs.map(function(x){ return '<option value="'+esc(x)+'"'+(x===sub?' selected':'')+'>'+esc(x)+'</option>'; }).join('')+'</select>'
    +'<p class="hint">برای هر دانش‌آموز یک سطح بزنید؛ لمس دوباره = پاک شدن. عوض‌کردن درس یا نوبت، انتخاب‌ها را نگه می‌دارد و با بستن پنجره هم خودکار ذخیره می‌شود.</p>'
    +'<p class="hint" id="dscGrpProg">ثبت‌شده: '+fa(Object.keys(st).length)+' از '+fa(db.students.length)+'</p>'
    +fbAutoBtn('fbAutoGroup')
    +'<div class="scoregrid">'+rows+'</div>'
    +'<div class="btnrow"><button class="btn" onclick="saveDescrepGroup()">💾 ذخیرهٔ کارنامه</button><button class="btn soft" onclick="closeDlg()">بستن</button></div>');
  dlgCommit=function(){ writeDescrepGroupStage(); saveDb(); };
}
function dscGrpTerm(t){
  if(!dscGrpCtx) return;
  dscGrpCtx.term=t;
  var subs=descrepSubjects(t);
  if(subs.indexOf(dscGrpCtx.subject)<0) dscGrpCtx.subject=subs[0];
  descrepGroupShow();
}
function dscGrpSubject(v){ if(!dscGrpCtx) return; dscGrpCtx.subject=v; descrepGroupShow(); }
function dscGrpChip(btn){
  var sid=btn.getAttribute('data-dscgrp-for'), lv=parseInt(btn.getAttribute('data-lvl'),10);
  var st=dscGrpStageFor(dscGrpCtx.term,dscGrpCtx.subject);
  if(st[sid]===lv) delete st[sid]; else st[sid]=lv;
  btn.parentNode.querySelectorAll('.lvlchip').forEach(function(c){ c.classList.toggle('on', st[sid]!==undefined&&parseInt(c.getAttribute('data-lvl'),10)===st[sid]); });
  if(window.fbRefreshAll) fbRefreshAll();
  var p=document.getElementById('dscGrpProg');
  if(p) p.textContent='ثبت‌شده: '+fa(Object.keys(st).length)+' از '+fa(db.students.length);
}
function saveDescrepGroup(){
  writeDescrepGroupStage();
  dscGrpStage=null; dscGrpCtx=null;
  saveDb(); closeDlg(); render(); toast('کارنامهٔ گروهی ذخیره شد ✅');
}

/* ===== 📊 عملکرد (گزارش ماهانهٔ عملکرد دانش‌آموز) =====
   برگ عملکرد هر دانش‌آموز، به این ترتیب: مشخصات ← غیبت و حضور ← پرسش‌ها و میانگین ← فعالیت‌ها ← کارنامه.
   ماه، نوبت، تیک بخش‌ها، نوع فعالیت و چیدمان از بخش «عملکرد» صفحهٔ آزمون‌ها می‌آید و در dk_perf_cfg می‌ماند.
   همان برگ در پنجره، چاپ تکی، چاپ گروهی و کارت PNG فایل ZIP استفاده می‌شود. */
var PERF_MONTHS=[{m:7,n:'مهر'},{m:8,n:'آبان'},{m:9,n:'آذر'},{m:10,n:'دی'},{m:11,n:'بهمن'},{m:12,n:'اسفند'},{m:1,n:'فروردین'},{m:2,n:'اردیبهشت'},{m:3,n:'خرداد'}];
function monthName(m){ for(var i=0;i<PERF_MONTHS.length;i++) if(PERF_MONTHS[i].m===m) return PERF_MONTHS[i].n; return ''; }
function jMonthOf(dateStr){ if(!dateStr) return 0; var p=enDigits(String(dateStr)).split('/'); return p.length>=2?(parseInt(p[1],10)||0):0; }
/* بازهٔ عملکرد = اجتماع ماه‌های تیک‌خورده؛ ماهِ ورودی باید در فهرست تیک‌ها باشد */
function inMonths(dateStr,months){ return (months||[]).indexOf(jMonthOf(dateStr))>=0; }
function curJMonth(){ try{ var p=enDigits(new Date().toLocaleDateString('fa-IR')).split('/'); var m=parseInt(p[1],10); if(m>=1&&m<=12) return m; }catch(e){} return 7; }
function perfPeriodLabel(cfg){
  var ms=PERF_MONTHS.filter(function(x){ return (cfg.months||[]).indexOf(x.m)>=0; });
  if(!ms.length) return 'عملکرد: (ماهی انتخاب نشده)';
  if(ms.length===PERF_MONTHS.length) return 'عملکرد کل سال تحصیلی ۱۴۰۵';
  if(ms.length===1) return 'عملکرد ماه '+ms[0].n+' ۱۴۰۵';
  var names=ms.map(function(x){ return x.n; });
  return 'عملکرد: '+names.slice(0,-1).join('، ')+' و '+names[names.length-1]+' ۱۴۰۵';
}
function perfTag(cfg){
  var ms=PERF_MONTHS.filter(function(x){ return (cfg.months||[]).indexOf(x.m)>=0; });
  if(!ms.length) return ' (بدون ماه)';
  if(ms.length===PERF_MONTHS.length) return '';
  return ' ('+ms.map(function(x){ return x.n; }).join('، ')+')';
}
/* کارنامه فقط نوبت‌ها صادر می‌شود، نه ماهانه — پس تیکش پیش‌فرض خاموش است و معلم موقع نوبت روشنش می‌کند. */
function defaultPerfCfg(){ return {term:'1', months:[curJMonth()], layout:'full', actKind:'all', blocks:{id:1,att:1,quiz:1,act:1,beh:1,fb:1,kar:0}}; }
/* چیدمان فشردهٔ «نصف گزارش + نصف کارنامه در یک صفحه» فقط وقتی معنا دارد که کارنامه روشن باشد؛
   کارنامه که خاموش است، برگ عملکرد همهٔ صفحه را برای بخش‌های گزارش می‌گیرد. */
function perfCompact(cfg){ return cfg.layout==='compact'&&!!cfg.blocks.kar; }
function perfCfg(){
  var d=defaultPerfCfg();
  try{
    var c=JSON.parse(localStorage.getItem('dk_perf_cfg')||'null');
    if(c){ ['term','layout','actKind'].forEach(function(k){ if(c[k]!==undefined) d[k]=c[k]; });
      if(Array.isArray(c.months)) d.months=c.months.filter(function(m){ return m>=1&&m<=12; });
      else if(c.month!==undefined) d.months=c.month?[c.month]:PERF_MONTHS.map(function(x){ return x.m; });
      if(c.blocks) Object.keys(d.blocks).forEach(function(k){ if(c.blocks[k]!==undefined) d.blocks[k]=c.blocks[k]; }); }
  }catch(e){}
  return d;
}
function savePerfCfg(c){ try{ localStorage.setItem('dk_perf_cfg', JSON.stringify(c)); }catch(e){} }
function perfSetTerm(t){ var c=perfCfg(); c.term=String(t); savePerfCfg(c); render(); }
function perfSetMonthTick(m,on){ var c=perfCfg(); var i=c.months.indexOf(m); if(on&&i<0) c.months.push(m); if(!on&&i>=0) c.months.splice(i,1); savePerfCfg(c); render(); }
function perfMonthsPreset(p){
  var c=perfCfg();
  if(p==='all') c.months=PERF_MONTHS.map(function(x){ return x.m; });
  else if(p==='q1') c.months=[7,8,9];
  else if(p==='q2') c.months=[10,11,12];
  else if(p==='q3') c.months=[1,2,3];
  else c.months=[];
  savePerfCfg(c); render();
}
function perfSetLayout(v){ var c=perfCfg(); c.layout=v; savePerfCfg(c); render(); }
function perfSetActKind(v){ var c=perfCfg(); c.actKind=v; savePerfCfg(c); render(); }
function perfSetBlock(k,on){ var c=perfCfg(); c.blocks[k]=on?1:0; savePerfCfg(c); render(); }
function isDiscItem(b){ return b.kind==='neg'||b.tag==='بی‌توجهی به قوانین کلاس'; }
function perfBehavior(sid,months){
  var all=studentBehavior(sid).filter(function(b){ return inMonths(b.date,months); });
  return { all:all, disc:all.filter(isDiscItem), pos:all.filter(function(b){ return b.kind==='pos'; }) };
}
function jDayNum(dateStr){ var p=jParse(dateStr); if(!p) return null; var g=j2g(p.y,p.m,p.d); return Math.floor(Date.UTC(g.y,g.m-1,g.d)/86400000); }
function todayDayNum(){ var t=jToday(); var g=j2g(t.y,t.m,t.d); return Math.floor(Date.UTC(g.y,g.m-1,g.d)/86400000); }
function perfAtt(sid,months){
  var ses=attSessions().filter(function(sn){ return inMonths(sn.date,months); });
  var p=0,a=0,l=0,abs=[],late=[];
  ses.forEach(function(sn){ var m=(sn.marks||{})[sid]; if(m==='a'){ a++; abs.push(sn.date); } else if(m==='l'){ l++; late.push(sn.date); } else if(m==='p'){ p++; } });
  var marked=p+a+l;
  return { total:ses.length, marked:marked, p:p, a:a, l:l, pct:marked?Math.round((p+l)/marked*100):null, absDates:abs, lateDates:late };
}
function perfQuizzes(sid,months){
  var qs=quizzesSorted().filter(function(q){ return inMonths(q.date,months); });
  var taken=[];
  qs.forEach(function(q){ var v=qScoreOf(q.id,sid); if(v!==null) taken.push({quiz:q,score:v}); });
  return { total:qs.length, taken:taken.length, takenList:taken, avg:avgOf(taken.map(function(x){ return x.score; })) };
}
function studentGroupActs(sid){
  var out=[];
  groupsOfStudent(sid).forEach(function(g){ groupActs(g.id).forEach(function(a){ out.push({group:g.name, title:a.title, date:a.date||'', score:(a.score===null||a.score===undefined||a.score==='')?null:Number(a.score), note:a.note||''}); }); });
  out.sort(function(x,y){ var ka=dateKey(x.date), kb=dateKey(y.date); if(ka<kb) return 1; if(ka>kb) return -1; return 0; });
  return out;
}
function descrepTableHtml(s,term,compact){
  var rec=descrepOf(term,s.id), subs=selectedDescrepSubjects(term);
  var head='<h3 class="rep-h">📋 کارنامهٔ توصیفی — '+termLabel(term)+'</h3>';
  if(compact){
    /* چیدمان فشرده: کارنامه دو ستونه (درس|سطح|درس|سطح) تا برگ در یک صفحهٔ A4 جا شود */
    var half=Math.ceil(subs.length/2), rows='';
    for(var i=0;i<half;i++){
      var a=subs[i], b=subs[i+half];
      rows+='<tr><td>'+esc(a)+'</td><td>'+lvlTag(rec[a])+'</td>'
        +(b?'<td>'+esc(b)+'</td><td>'+lvlTag(rec[b])+'</td>':'<td></td><td></td>')+'</tr>';
    }
    return head+'<table class="grid kar2"><tr><th>درس</th><th>سطح</th><th>درس</th><th>سطح</th></tr>'+rows+'</table>';
  }
  return head
    +'<table class="grid"><tr><th>درس</th><th>سطح</th></tr>'
    +subs.map(function(sub){ return '<tr><td>'+esc(sub)+'</td><td>'+lvlTag(rec[sub])+'</td></tr>'; }).join('')+'</table>';
}
function perfCapLines(lines,cfg,cap){
  if(perfCompact(cfg)&&lines.length>cap) return lines.slice(0,cap).join('')+'<p style="margin:0">…</p>';
  return lines.join('');
}
function truncTxt(t,n){ t=String(t||''); return t.length>n?t.slice(0,n)+'…':t; }
/* بازخوردهای ثبت‌شدهٔ آموزگار برای یک دانش‌آموز: آزمون‌های بازهٔ انتخاب‌شده + درس‌های کارنامهٔ نوبت انتخاب‌شده */
function perfExamFb(sid,months){
  var out=[];
  examsSorted().forEach(function(e){
    if(!inMonths(e.date,months)) return;
    var t=fbGet('e',e.id,sid).trim(); if(t) out.push({exam:e,text:t,score:scoreOf(e.id,sid)});
  });
  return out;
}
function perfDescFb(sid,term){
  var out=[]; selectedDescrepSubjects(term).forEach(function(sub){ var t=fbGet('d',String(term),sid,sub).trim(); if(t) out.push({sub:sub,text:t}); });
  return out;
}
function perfSheetHtml(s,cfg){
  cfg=cfg||perfCfg();
  var cp=perfCompact(cfg);
  var att=perfAtt(s.id,cfg.months), qz=perfQuizzes(s.id,cfg.months);
  var mTag=perfTag(cfg);
  var ptoday=''; try{ ptoday=new Date().toLocaleDateString('fa-IR'); }catch(e){}
  var h='<div class="rep perf">'
    +'<div class="rep-hero"><div class="l1">دبستان دخترانه حافظ — کلاس ۶/۴ — سال تحصیلی ۱۴۰۵ تا ۱۴۰۶</div><div class="l2">برگ عملکرد دانش‌آموز · '+perfPeriodLabel(cfg)+' · آموزگار: مریم خانمحمدی</div>'+(ptoday?'<div class="l3">تاریخ چاپ: '+esc(ptoday)+'</div>':'')+'</div>';
  if(cfg.blocks.id){
    h+='<h3 class="rep-h">۱) مشخصات دانش‌آموز</h3>'
      +'<div class="rep-id">'+(s.photo?'<img class="rep-photo" src="'+esc(safePhoto(s.photo))+'" alt="">':'')
      +'<div><div class="rep-name">'+esc(s.name)+' '+esc(s.family)+'</div><div class="rep-meta">نام پدر: '+esc(s.father||'—')+' · کد دانش‌آموزی: '+esc(s.code||'—')+'</div></div></div>';
  }
  if(cfg.blocks.att){
    h+='<h3 class="rep-h">۲) حضور و غیاب'+mTag+'</h3>';
    if(att.total){
      h+='<div class="pcards">'
        +'<div class="pcard r"><div class="n">'+fa(att.a)+' </div><div class="l">روز غیبت</div></div>'
        +'<div class="pcard o"><div class="n">'+fa(att.l)+' </div><div class="l">روز تأخیر</div></div>'
        +'<div class="pcard g"><div class="n">'+(att.pct===null?'—':fa(att.pct)+'٪')+'</div><div class="l">درصد حضور</div></div>'
        +'<div class="pcard"><div class="n">'+fa(att.total)+'</div><div class="l">روزهای آموزشی</div></div>'
        +'</div>'
        +(att.absDates.length?'<div class="pdates">تاریخ‌های غیبت: '+att.absDates.map(function(d){ return esc(d); }).join('، ')+'</div>':'')
        +(att.lateDates.length?'<div class="pdates">تاریخ‌های تأخیر: '+att.lateDates.map(function(d){ return esc(d); }).join('، ')+'</div>':'');
    } else h+='<p>در این بازه جلسهٔ حضور و غیابی ثبت نشده است.</p>';
  }
  if(cfg.blocks.quiz){
    h+='<h3 class="rep-h">۳) پرسش‌ها و میانگین'+mTag+'</h3>'
      +'<div class="pcards c3">'
      +'<div class="pcard"><div class="n">'+fa(qz.total)+'</div><div class="l">پرسش و آزمونک برگزارشده</div></div>'
      +'<div class="pcard g"><div class="n">'+fa(qz.taken)+'</div><div class="l">شرکت‌کرده</div></div>'
      +'<div class="pcard"><div class="n" style="font-size:16px">'+faLevel(qz.avg)+'</div><div class="l">میانگین سطح پرسش‌ها</div></div>'
      +'</div>'
      +'<div class="psum">در <b>'+fa(qz.taken)+'</b> پرسش از مجموع <b>'+fa(qz.total)+'</b> پرسش برگزارشده شرکت کرده است · میانگین نمرات پرسش‌ها: <b>'+faLevel(qz.avg)+'</b></div>';
    if(qz.takenList.length){
      var rows=qz.takenList, more=false;
      if(cp&&rows.length>4){ rows=rows.slice(0,4); more=true; }
      h+=rows.map(function(x){ return '<p class="prow">❓ '+esc(cp?truncTxt(x.quiz.title,40):x.quiz.title)+' · '+esc(x.quiz.subject)+' · '+esc(x.quiz.date||'—')+' · '+lvlTag(x.score)+'</p>'; }).join('')
        +(more?'<p class="prow">…</p>':'');
    }
  }
  if(cfg.blocks.act){
    h+='<h3 class="rep-h">۴) فعالیت‌ها'+mTag+'</h3>';
    var entries=[];
    if(cfg.actKind==='all'||cfg.actKind==='special'){
      studentActs(s.id).filter(function(a){ return inMonths(a.date,cfg.months); }).forEach(function(a){ entries.push({d:a.date||'', chip:'ویژه', txt:esc(a.title)+(a.date?' · '+esc(a.date):'')+(a.note?' · '+esc(cp?truncTxt(a.note,60):a.note):'')}); });
    }
    if(cfg.actKind==='all'||cfg.actKind==='group'){
      studentGroupActs(s.id).filter(function(a){ return inMonths(a.date,cfg.months); }).forEach(function(a){ entries.push({d:a.date||'', chip:'گروهی', txt:esc(a.group)+' — '+esc(a.title)+(a.date?' · '+esc(a.date):'')+(a.score!==null?' · سطح: '+lvlLabel(a.score):'')}); });
    }
    if(cfg.actKind==='all'||cfg.actKind==='wall'){
      wallForStudent(s.id).filter(function(w){ return inMonths(w.date,cfg.months); }).forEach(function(w){ entries.push({d:w.date||'', chip:'روزنامه دیواری', txt:'روزنامهٔ «'+esc(w.issueTitle)+'» — '+esc(w.head)}); });
    }
    entries.sort(function(x,y){ var ka=dateKey(x.d), kb=dateKey(y.d); if(ka<kb) return 1; if(ka>kb) return -1; return 0; });
    if(entries.length){
      var show=entries, emore=false;
      if(cp&&show.length>5){ show=show.slice(0,5); emore=true; }
      h+='<div class="pacts">'+show.map(function(e){ return '<div class="pact"><span class="ptag">'+e.chip+'</span>'+e.txt+'</div>'; }).join('')+(emore?'<div class="pact">…</div>':'')+'</div>';
    } else h+='<p>در این بازه فعالیتی ثبت نشده است.</p>';
  }
  if(cfg.blocks.beh){
    var pb=perfBehavior(s.id,cfg.months);
    h+='<h3 class="rep-h">۵) انضباط و رفتار'+mTag+'</h3>'
      +'<div class="psum">تعداد موارد انضباطی در بازه: <b>'+fa(pb.disc.length)+'</b> — و موارد مثبت: <b>'+fa(pb.pos.length)+'</b></div>';
    if(pb.disc.length){
      var dshow=pb.disc, dmore=false;
      if(cp&&dshow.length>3){ dshow=dshow.slice(0,3); dmore=true; }
      h+=dshow.map(function(b){ return '<p class="prow">⚠️ '+esc(b.date||'')+' — '+esc(b.tag)+(b.note?' · '+esc(cp?truncTxt(b.note,60):b.note):'')+'</p>'; }).join('')
        +(dmore?'<p class="prow">…</p>':'');
    } else h+='<p>مورد انضباطی در این بازه ثبت نشده است. 👏</p>';
  }
  if(cfg.blocks.fb){
    var xf=perfExamFb(s.id,cfg.months);
    if(xf.length){
      var fshow=xf, fmore=false;
      if(cp&&fshow.length>3){ fshow=fshow.slice(0,3); fmore=true; }
      h+='<h3 class="rep-h">۶) بازخورد آموزگار'+mTag+'</h3>'
        +fshow.map(function(x){ return '<p class="prow">💬 '+esc(x.exam.subject)+' · '+esc(cp?truncTxt(x.exam.title,28):x.exam.title)+(x.exam.date?' · '+esc(x.exam.date):'')+(x.score!==null?' · '+lvlTag(x.score):'')+' — '+esc(cp?truncTxt(x.text,110):x.text)+'</p>'; }).join('')
        +(fmore?'<p class="prow">…</p>':'');
    }
  }
  if(cfg.blocks.kar){
    h+='<div class="pdivider"><span>نیمهٔ دوم: کارنامه</span></div>'
      +descrepTableHtml(s,cfg.term,cp);
    if(cfg.blocks.fb){
      var df=perfDescFb(s.id,cfg.term), dshow2=df, dmore2=false;
      if(cp&&dshow2.length>4){ dshow2=dshow2.slice(0,4); dmore2=true; }
      if(df.length) h+=dshow2.map(function(x){ return '<p class="prow">💬 <b>'+esc(x.sub)+':</b> '+esc(cp?truncTxt(x.text,90):x.text)+'</p>'; }).join('')+(dmore2?'<p class="prow">…</p>':'');
    }
  }
  if(s.parentNote) h+='<div class="rep-note"><b>توضیحات معلم:</b> '+esc(cp?truncTxt(s.parentNote,140):s.parentNote)+'</div>';
  if(cfg.blocks.kar) h+='<div class="psig"><div><div class="sigline"></div>امضای آموزگار<br>مریم خانمحمدی</div><div><div class="sigline"></div>امضای مدیر</div></div>';
  h+='<div class="rep-foot">با آرزوی موفقیت و سربلندی برای '+esc(s.name)+' عزیز 🌻</div>';
  h+='</div>';
  return h;
}
function perfSheet(id){
  var s=studentById(id); if(!s) return;
  var cfg=perfCfg();
  openDlg(dlgHead('📊 عملکرد — '+esc(s.name)+' '+esc(s.family))
    +'<div class="repPrev">'+perfSheetHtml(s,cfg)+'</div>'
    +'<div class="btnrow"><button class="btn" onclick="printPerf(\''+s.id+'\')">🖨 چاپ عملکرد</button><button class="btn soft" onclick="closeDlg()">بستن</button></div>'
    +'<p class="hint">بازه: '+perfPeriodLabel(cfg)+' · کارنامه: نوبت '+termLabel(cfg.term)+' · چیدمان و بخش‌های گزارش از همین تب عملکرد تنظیم می‌شود.</p>');
}
function perfLoad(s,cfg){
  var att=perfAtt(s.id,cfg.months), qz=perfQuizzes(s.id,cfg.months), pb=perfBehavior(s.id,cfg.months);
  var na=studentActs(s.id).filter(function(a){ return inMonths(a.date,cfg.months); }).length
    +studentGroupActs(s.id).filter(function(a){ return inMonths(a.date,cfg.months); }).length
    +wallForStudent(s.id).filter(function(w){ return inMonths(w.date,cfg.months); }).length;
  var nf=cfg.blocks.fb?Math.min(3,perfExamFb(s.id,cfg.months).length)+(cfg.blocks.kar?Math.min(4,perfDescFb(s.id,cfg.term).length):0):0;
  return att.absDates.length+att.lateDates.length+qz.taken+na+pb.disc.length+nf;
}
function perfPageWrap(s,cfg){
  var cls='perf-page';
  if(perfCompact(cfg)){ cls+=' compact'; var L=perfLoad(s,cfg); if(L>14) cls+=' dense'; if(L>24) cls+=' xdense'; }
  return '<div class="'+cls+' print-page">'+perfSheetHtml(s,cfg)+'</div>';
}
function printPerf(id){
  var s=studentById(id); if(!s) return;
  var cfg=perfCfg();
  printDoc('برگ عملکرد — '+s.name+' '+s.family, perfPageWrap(s,cfg), {noHead:true});
}
/* مخاطب گزارش گروهی عملکرد: پیش‌فرض همهٔ دانش‌آموزان؛ در حالت «انتخاب دانش‌آموزان» فقط تیک‌خورده‌ها.
   انتخاب فقط در همین نشست می‌ماند (با رفرش پاک می‌شود). */
var perfPickOn=false, perfPickSet={};
function perfPickCount(){ return db.students.filter(function(s){ return perfPickSet[s.id]; }).length; }
function perfPickCountTxt(){ return fa(perfPickCount())+' نفر انتخاب شده'; }
function perfPickMode(on){ perfPickOn=!!on; render(); }
function perfPickAll(on){ db.students.forEach(function(s){ if(on) perfPickSet[s.id]=1; else delete perfPickSet[s.id]; }); render(); }
function perfPickToggle(sid,on){
  if(on) perfPickSet[sid]=1; else delete perfPickSet[sid];
  var el=document.getElementById('perfPickCount'); if(el) el.textContent=perfPickCountTxt();
}
function perfBatchStudents(){
  if(!perfPickOn) return db.students.slice();
  return db.students.filter(function(s){ return perfPickSet[s.id]; });
}
function printAllPerf(){
  var list=perfBatchStudents();
  if(!list.length){ toast(perfPickOn?'دانش‌آموزی انتخاب نشده است':'هنوز دانش‌آموزی ثبت نشده است',true); return; }
  var cfg=perfCfg();
  var inner=list.map(function(s){ return perfPageWrap(s,cfg); }).join('');
  printDoc('برگ عملکرد دانش‌آموزان — '+perfPeriodLabel(cfg), inner, {noHead:true});
}

/* ===== ZIP ساده (STORE، بدون فشرده‌سازی) + کارت PNG عملکرد برای فایل ZIP ===== */
var __crcTable=null;
function crc32(bytes){
  if(!__crcTable){ __crcTable=[]; for(var n=0;n<256;n++){ var c=n; for(var k=0;k<8;k++) c=(c&1)?(0xEDB88320^(c>>>1)):(c>>>1); __crcTable[n]=c>>>0; } }
  var crc=0xFFFFFFFF;
  for(var i=0;i<bytes.length;i++) crc=__crcTable[(crc^bytes[i])&0xFF]^(crc>>>8);
  return (crc^0xFFFFFFFF)>>>0;
}
function zipStore(files){
  var enc=new TextEncoder(), chunks=[], central=[], offset=0;
  function u16(v){ return [v&0xFF,(v>>>8)&0xFF]; }
  function u32(v){ return [v&0xFF,(v>>>8)&0xFF,(v>>>16)&0xFF,(v>>>24)&0xFF]; }
  files.forEach(function(f){
    var nameB=enc.encode(f.name), crc=crc32(f.data), size=f.data.length;
    var local=[].concat(u32(0x04034b50),u16(20),u16(0x0800),u16(0),u16(0),u16(0),u32(crc),u32(size),u32(size),u16(nameB.length),u16(0));
    chunks.push(new Uint8Array(local), nameB, f.data);
    central.push({nameB:nameB, crc:crc, size:size, offset:offset});
    offset+=local.length+nameB.length+size;
  });
  var cdStart=offset;
  central.forEach(function(c){
    var rec=[].concat(u32(0x02014b50),u16(20),u16(20),u16(0x0800),u16(0),u16(0),u16(0),u32(c.crc),u32(c.size),u32(c.size),u16(c.nameB.length),u16(0),u16(0),u16(0),u16(0),u32(0),u32(c.offset));
    chunks.push(new Uint8Array(rec), c.nameB);
    offset+=rec.length+c.nameB.length;
  });
  var end=[].concat(u32(0x06054b50),u16(0),u16(0),u16(central.length),u16(central.length),u32(offset-cdStart),u32(cdStart),u16(0));
  chunks.push(new Uint8Array(end));
  return new Blob(chunks,{type:'application/zip'});
}
function perfFileName(s){
  var base=((s.family||'').trim()+'-'+(s.name||'').trim()).replace(/[\/\\:*?"<>|]/g,'').replace(/\s+/g,' ');
  return (base||'student')+'.png';
}
var LV_PILL={4:'#3FA34D',3:'#F5B301',2:'#F08A3C',1:'#C0392B'};
/* کارت PNG از همان برگ چاپی (perfPageWrap) ساخته می‌شود تا محتوای چاپ و ZIP یکسان باشد.
   اگر مرورگر اجازهٔ تبدیل HTML به تصویر را ندهد، همان کارت قدیمی روی بوم (perfPngBlobCanvas) ساخته می‌شود. */
function perfPrintCss(){
  var out='';
  function walk(rules,inPrint){
    for(var i=0;i<rules.length;i++){
      var r=rules[i];
      if(r.type===4){ /* CSSMediaRule */
        var mt=(r.media&&r.media.mediaText)||'';
        if(/print/.test(mt)&&!/not\s+print/.test(mt)) walk(r.cssRules,true);
        else if(!mt||/^all$/.test(mt)) walk(r.cssRules,inPrint);
      } else if(r.type===1||r.type===5||r.type===7){ out+=r.cssText+'\n'; }
    }
  }
  for(var k=0;k<document.styleSheets.length;k++){
    try{ walk(document.styleSheets[k].cssRules,false); }catch(e){}
  }
  return out;
}
function perfHtmlToPngBlob(s,cfg){
  return new Promise(function(resolve,reject){
    var PW=734, SC=2, fr=null;
    function done(v,err){ if(fr&&fr.parentNode) fr.parentNode.removeChild(fr); if(err) reject(err); else resolve(v); }
    try{
      var css=perfPrintCss().replace(/body\.print-measure #printArea\s*\{[^}]*\}/g,'').replace(/body\.print-measure/g,'.pm-root')+'\n.pm-root{display:block;width:'+PW+'px;margin:0;padding:0;background:#fff;direction:rtl}\n#printArea{display:block!important;position:static!important;width:'+PW+'px;margin:0;padding:0;background:#fff;direction:rtl}\nhtml,body{margin:0;background:#fff}';
      if(css.length<3000) return done(null,new Error('css'));
      var theme=document.documentElement.getAttribute('data-theme');
      fr=document.createElement('iframe');
      fr.setAttribute('aria-hidden','true');
      fr.style.cssText='position:fixed;left:-10000px;top:0;width:'+PW+'px;height:1200px;border:0;visibility:hidden';
      document.body.appendChild(fr);
      var d=fr.contentDocument; d.open();
      d.write('<!doctype html><html lang="fa" dir="rtl"'+(theme?' data-theme="'+theme+'"':'')+'><head><meta charset="utf-8"><style>'+css+'</style></head><body><div class="pm-root"><div id="printArea">'+perfPageWrap(s,cfg)+'</div></div></body></html>');
      d.close();
      var tries=0;
      (function waitReady(){
        var area=d.querySelector('.pm-root');
        var imgs=Array.prototype.slice.call(d.images||[]);
        var pending=imgs.some(function(im){ return !im.complete; });
        if(!area||pending){ if(++tries>60) return done(null,new Error('timeout')); return setTimeout(waitReady,50); }
        var H=Math.ceil(area.scrollHeight);
        if(!H||H<50) return done(null,new Error('empty'));
        if(H*SC>16000) SC=Math.max(1,Math.floor(16000/H));
        var xhtml=new XMLSerializer().serializeToString(area).replace(/^<div /,'<div xmlns="http://www.w3.org/1999/xhtml" ');
        var svg='<svg xmlns="http://www.w3.org/2000/svg" width="'+PW*SC+'" height="'+H*SC+'" viewBox="0 0 '+PW+' '+H+'">'
          +'<foreignObject x="0" y="0" width="'+PW+'" height="'+H+'">'
          +'<div xmlns="http://www.w3.org/1999/xhtml"><style>'+css.replace(/<\/style/gi,'<\\/style')+'</style></div>'+xhtml+'</foreignObject></svg>';
        var img=new Image();
        img.onload=function(){
          try{
            var cv=document.createElement('canvas'); cv.width=PW*SC; cv.height=H*SC;
            var g=cv.getContext('2d'); g.fillStyle='#FFFFFF'; g.fillRect(0,0,cv.width,cv.height);
            g.drawImage(img,0,0,cv.width,cv.height);
            cv.toBlob(function(b){ if(b) done(b); else done(null,new Error('blob')); },'image/png');
          }catch(e){ done(null,e); }
        };
        img.onerror=function(){ done(null,new Error('svg')); };
        img.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(svg);
      })();
    }catch(e){ done(null,e); }
  });
}
async function perfPngBlob(s,cfg){
  try{ var b=await perfHtmlToPngBlob(s,cfg); if(b) return b; }catch(e){}
  return perfPngBlobCanvas(s,cfg);
}
function perfPngBlobCanvas(s,cfg){
  return new Promise(async function(resolve){
    try{
      var att=perfAtt(s.id,cfg.months), qz=perfQuizzes(s.id,cfg.months);
      var W=1080,H=1350, cv=document.createElement('canvas'); cv.width=W; cv.height=H;
      var g=cv.getContext('2d');
      g.fillStyle='#FFFDF5'; g.fillRect(0,0,W,H);
      var gr=g.createLinearGradient(0,0,W,0); gr.addColorStop(0,'#F5A623'); gr.addColorStop(1,'#D98E04');
      g.fillStyle=gr; g.fillRect(0,0,W,214);
      g.fillStyle='rgba(255,255,255,0.20)';
      [[64,52,27],[150,168,15],[W-70,58,20],[W-150,172,13],[W/2-330,44,11]].forEach(function(c){ g.beginPath(); g.arc(c[0],c[1],c[2],0,7); g.fill(); });
      g.fillStyle='#4A3205'; g.textAlign='center';
      g.font='800 47px Tahoma'; g.fillText('دبستان دخترانه حافظ', W/2, 80);
      g.font='33px Tahoma'; g.fillText('کلاس ۶/۴ · سال تحصیلی ۱۴۰۵ تا ۱۴۰۶', W/2, 136);
      g.font='29px Tahoma'; g.fillText('برگ عملکرد دانش‌آموز · '+perfPeriodLabel(cfg)+' · نوبت '+termLabel(cfg.term), W/2, 184);
      var cx=W-168, cy=342, r=92;
      g.beginPath(); g.arc(cx,cy,r,0,7); g.fillStyle='#FFF3C4'; g.fill();
      if(s.photo){
        await new Promise(function(res){
          var img=new Image();
          img.onload=function(){ g.save(); g.beginPath(); g.arc(cx,cy,r,0,7); g.clip(); var sc=Math.max(2*r/img.width,2*r/img.height); g.drawImage(img,cx-img.width*sc/2,cy-img.height*sc/2,img.width*sc,img.height*sc); g.restore(); res(); };
          img.onerror=function(){ res(); };
          img.src=s.photo;
        });
      }else{
        g.fillStyle='#9C6603'; g.font='800 74px Tahoma'; g.textAlign='center'; g.fillText((s.name||'؟').charAt(0),cx,cy+26);
      }
      g.beginPath(); g.arc(cx,cy,r,0,7); g.strokeStyle='#F5A623'; g.lineWidth=5; g.stroke();
      g.textAlign='right'; g.fillStyle='#3D2C22';
      g.font='800 56px Tahoma'; g.fillText(s.name+' '+s.family, W-300, 322);
      g.font='30px Tahoma'; g.fillStyle='#9A7B68';
      g.fillText('نام پدر: '+(s.father||'—'), W-300, 372);
      g.fillText('کد دانش‌آموزی: '+(s.code?fa(s.code):'—'), W-300, 418);
      var y=486;
      var stats=[];
      if(cfg.blocks.att){ stats.push({v:fa(att.a), l:'روز غیبت'}); stats.push({v:att.pct===null?'—':fa(att.pct)+'٪', l:'درصد حضور'}); }
      if(cfg.blocks.quiz){ stats.push({v:fa(qz.taken)+' از '+fa(qz.total), l:'پرسش شرکت‌کرده'}); stats.push({v:lvlLabel(qz.avg), l:'میانگین پرسش‌ها'}); }
      if(stats.length){
        var bw=(W-120-(stats.length-1)*20)/stats.length, bh=124;
        stats.forEach(function(st,i){
          var x=60+i*(bw+20);
          g.fillStyle='#FFFFFF'; g.strokeStyle='#F7EBC8'; g.lineWidth=2;
          g.beginPath(); g.roundRect(x,y,bw,bh,18); g.fill(); g.stroke();
          g.fillStyle='#9C6603'; g.font='800 44px Tahoma'; g.textAlign='center'; g.fillText(st.v, x+bw/2, y+62);
          g.fillStyle='#9A7B68'; g.font='26px Tahoma'; g.fillText(st.l, x+bw/2, y+100);
        });
        y+=bh+40;
      }
      if(cfg.blocks.act){
        var sa=studentActs(s.id).filter(function(a){ return inMonths(a.date,cfg.months); }).length;
        var ga=studentGroupActs(s.id).filter(function(a){ return inMonths(a.date,cfg.months); }).length;
        var wn=wallForStudent(s.id).filter(function(w){ return inMonths(w.date,cfg.months); }).length;
        var aparts=[];
        if(cfg.actKind==='all'||cfg.actKind==='special') aparts.push('فعالیت ویژه: '+fa(sa));
        if(cfg.actKind==='all'||cfg.actKind==='group') aparts.push('فعالیت گروهی: '+fa(ga));
        if(cfg.actKind==='all'||cfg.actKind==='wall') aparts.push('روزنامه دیواری: '+fa(wn));
        g.textAlign='right'; g.fillStyle='#3D2C22'; g.font='800 33px Tahoma'; g.fillText('🌻 فعالیت‌ها', W-60, y+10);
        g.font='28px Tahoma'; g.fillStyle='#9A7B68'; g.fillText(aparts.join(' · '), W-60, y+56);
        y+=96;
      }
      if(cfg.blocks.beh){
        var pb=perfBehavior(s.id,cfg.months);
        g.textAlign='right'; g.fillStyle='#3D2C22'; g.font='800 33px Tahoma'; g.fillText('🚦 انضباط و رفتار', W-60, y+10);
        g.font='28px Tahoma'; g.fillStyle='#9A7B68'; g.fillText('موارد انضباطی: '+fa(pb.disc.length)+' · موارد مثبت: '+fa(pb.pos.length), W-60, y+56);
        y+=96;
      }
      if(cfg.blocks.kar){
        var rec=descrepOf(cfg.term,s.id), subs=descrepSubjects(cfg.term);
        g.textAlign='right'; g.fillStyle='#3D2C22'; g.font='800 33px Tahoma'; g.fillText('📋 کارنامهٔ توصیفی — نوبت '+termLabel(cfg.term), W-60, y+10);
        y+=30;
        var rowH=Math.min(56, Math.floor((H-130-y)/Math.max(1,subs.length)));
        subs.forEach(function(sub){
          var lv=rec[sub];
          g.fillStyle='#3D2C22'; g.font='bold 28px Tahoma'; g.textAlign='right'; g.fillText(sub, W-60, y+rowH/2+10);
          var pw=300, px=60, ph=rowH-14, py=y+(rowH-ph)/2;
          g.fillStyle=(lv===null||lv===undefined)?'#EFE9DC':LV_PILL[lv];
          g.beginPath(); g.roundRect(px,py,pw,ph,ph/2); g.fill();
          g.fillStyle=(lv===null||lv===undefined)?'#9A7B68':(lv===3?'#4A3205':'#FFFFFF');
          g.font='800 26px Tahoma'; g.textAlign='center'; g.fillText(lvlLabel(lv), px+pw/2, py+ph/2+9);
          y+=rowH;
        });
      }
      g.fillStyle='#9A7B68'; g.textAlign='center'; g.font='26px Tahoma';
      g.fillText('آموزگار کلاس: مریم خانمحمدی · دبستان دخترانه حافظ', W/2, H-44);
      cv.toBlob(function(b){ resolve(b); },'image/png');
    }catch(e){ resolve(null); }
  });
}
async function downloadPerfZip(){
  var list=perfBatchStudents();
  if(!list.length){ toast(perfPickOn?'دانش‌آموزی انتخاب نشده است':'هنوز دانش‌آموزی ثبت نشده است',true); return; }
  var cfg=perfCfg();
  toast('در حال ساخت عکس عملکردها…');
  try{
    var files=[], used={};
    for(var i=0;i<list.length;i++){
      var s=list[i];
      var b=await perfPngBlob(s,cfg);
      if(!b) throw new Error('png');
      var buf=new Uint8Array(await b.arrayBuffer());
      var nm=perfFileName(s);
      if(used[nm]){ var k=2; while(used[nm.replace('.png','-'+k+'.png')]) k++; nm=nm.replace('.png','-'+k+'.png'); }
      used[nm]=1;
      files.push({name:nm, data:buf});
    }
    var blob=zipStore(files);
    var a=document.createElement('a'); a.href=URL.createObjectURL(blob); a.download='amalkard-nobat'+cfg.term+'.zip'; document.body.appendChild(a); a.click();
    setTimeout(function(){ URL.revokeObjectURL(a.href); a.remove(); },400);
    toast('فایل ZIP عملکردها دانلود شد 🗂');
  }catch(e){ toast('ساخت فایل ZIP انجام نشد',true); }
}
function performanceBulkHtml(){
  var h='<h2 class="sec">📊 عملکرد</h2><p class="guide">ثبت و مرور یکپارچهٔ عملکرد دانش‌آموزان؛ اطلاعات گروهی یا انفرادی در پروندهٔ همان دانش‌آموز نیز نمایش داده می‌شود.</p>';
  h+='<div class="panel"><h3>ثبت گروهی یا انفرادی</h3><div class="btnrow"><button class="btn" onclick="performanceBulkForm(\'behavior\')">🚦 موضوع انضباطی</button><button class="btn" onclick="performanceBulkForm(\'meeting\')">🤝 دیدار با والدین</button><button class="btn" onclick="performanceBulkForm(\'act\')">⭐ کار ویژه</button></div><p class="hint">در فرم بازشده می‌توانید یک دانش‌آموز، چند نفر یا کل کلاس را انتخاب کنید.</p></div>';
  function list(arr,title,field,canDelete){var xs=(arr||[]).slice().sort(function(a,b){return dateKey(b.date||'')>dateKey(a.date||'')?1:-1;}).slice(0,12);return '<div class="panel"><h3>'+title+'</h3>'+(xs.length?xs.map(function(x){var st=studentById(x.studentId);return '<div class="rowitem"><div class="grow"><div class="nm">'+esc(x[field]||'')+'</div><div class="meta">'+esc(st?st.name+' '+st.family:'دانش‌آموز حذف‌شده')+' · '+esc(x.date||'')+(x.note?' · '+esc(x.note):'')+(x.result?' · '+esc(x.result):'')+'</div></div>'+(canDelete?'<button class="iconbtn red beh-del" type="button" title="حذف این موضوع" aria-label="حذف این موضوع" onclick="event.stopPropagation();delBehavior(\''+x.id+'\')">×</button>':'')+'</div>';}).join(''):'<p class="hint">موردی ثبت نشده است.</p>')+'</div>';}
  h+=list(db.behavior,'موضوعات انضباطی','tag',true)+list(db.meetings,'دیدار با والدین','topic')+list(db.acts,'کارهای ویژه','title');
  return h;
}
function viewPerformance(){return performanceBulkHtml()+performanceSectionHtml();}
function performanceBulkForm(type){
  if(!db.students.length){toast('ابتدا دانش‌آموزان را ثبت کنید',true);return;}
  var title=type==='behavior'?'ثبت موضوع انضباطی':type==='meeting'?'ثبت دیدار با والدین':'ثبت کار ویژه';
  var people=db.students.map(function(s){return '<label class="checkline"><input class="perfBulkStudent" type="checkbox" value="'+s.id+'" style="width:auto"> '+esc(s.name)+' '+esc(s.family)+'</label>';}).join('');
  var fields='';
  if(type==='behavior')fields='<label class="f">نوع</label><div class="chips"><label class="chip"><input type="radio" name="pb_kind" value="pos" checked style="width:auto"> مثبت</label><label class="chip"><input type="radio" name="pb_kind" value="neg" style="width:auto"> نیازمند پیگیری</label></div><label class="f" for="pb_tag">عنوان</label><select id="pb_tag">'+BEH_TAGS.map(function(t){return '<option>'+esc(t)+'</option>';}).join('')+'</select><label class="f" for="pb_free">عنوان دلخواه</label><input id="pb_free" placeholder="اختیاری">'+dateField('pb_date','تاریخ',todayJalali())+'<label class="f" for="pb_note">توضیحات</label><textarea id="pb_note" rows="2"></textarea>';
  if(type==='meeting')fields=dateField('pb_date','تاریخ دیدار',todayJalali())+field('pb_topic','موضوع دیدار *','','مثلاً بررسی وضعیت درسی')+'<label class="f" for="pb_result">نتیجه و جمع‌بندی</label><textarea id="pb_result" rows="3"></textarea>';
  if(type==='act')fields=field('pb_title','عنوان کار ویژه *','','مثلاً مشارکت در برنامه مدرسه')+dateField('pb_date','تاریخ',todayJalali())+'<label class="f" for="pb_note">توضیحات</label><textarea id="pb_note" rows="2"></textarea>';
  openDlg(dlgHead(title)+'<div class="btnrow"><button class="btn soft" onclick="document.querySelectorAll(\'.perfBulkStudent\').forEach(function(x){x.checked=true})">انتخاب همه</button><button class="btn soft" onclick="document.querySelectorAll(\'.perfBulkStudent\').forEach(function(x){x.checked=false})">پاک کردن انتخاب</button></div><div class="scoregrid">'+people+'</div>'+fields+'<div class="btnrow"><button class="btn" onclick="savePerformanceBulk(\''+type+'\')">💾 ثبت برای افراد انتخاب‌شده</button><button class="btn soft" onclick="closeDlg()">انصراف</button></div>');
}
function savePerformanceBulk(type){
  var ids=Array.from(document.querySelectorAll('.perfBulkStudent:checked')).map(function(x){return x.value;});if(!ids.length){toast('حداقل یک دانش‌آموز را انتخاب کنید',true);return;}
  var date=document.getElementById('pb_date').value.trim(),base={date:date};
  if(type==='behavior'){base.kind=(document.querySelector('input[name="pb_kind"]:checked')||{}).value||'pos';base.tag=document.getElementById('pb_free').value.trim()||document.getElementById('pb_tag').value;base.note=document.getElementById('pb_note').value.trim();if(!Array.isArray(db.behavior))db.behavior=[];ids.forEach(function(id){db.behavior.push(Object.assign({id:uid(),studentId:id},base));});}
  else if(type==='meeting'){base.topic=document.getElementById('pb_topic').value.trim();base.result=document.getElementById('pb_result').value.trim();if(!base.topic){toast('موضوع دیدار لازم است',true);return;}if(!Array.isArray(db.meetings))db.meetings=[];ids.forEach(function(id){db.meetings.push(Object.assign({id:uid(),studentId:id},base));});}
  else{base.title=document.getElementById('pb_title').value.trim();base.note=document.getElementById('pb_note').value.trim();if(!base.title){toast('عنوان کار ویژه لازم است',true);return;}if(!Array.isArray(db.acts))db.acts=[];ids.forEach(function(id){db.acts.push(Object.assign({id:uid(),studentId:id},base));});}
  saveDb();closeDlg();render();toast('برای '+fa(ids.length)+' دانش‌آموز ثبت شد.');
}
function performanceSectionHtml(){
  var cfg=perfCfg();
  var h='<h2 class="sec">📋 گزارش عملکرد و خروجی‌ها</h2>';
  h+='<div class="panel"><h3>📋 گزارش عملکرد (ماهیانه)</h3>'
    +'<p class="hint">مثل گزارش ماهانهٔ عملکرد: ماه، نوبت کارنامه، بخش‌های گزارش و چیدمان چاپ را انتخاب کنید؛ برگ عملکرد هر دانش‌آموز از کارت او در تب دانش‌آموزان یا از داشبورد خودش باز می‌شود و عملکرد همه را هم می‌توانید یکجا چاپ و دانلود کنید. <b>کارنامه فقط نوبت‌ها</b> صادر می‌شود و چند بار در سال بیشتر نیست، پس تیکش پیش‌فرض خاموش است و در گزارش ماهانه نمی‌آید؛ موقع نوبت روشنش کنید. چیدمان «یک صفحهٔ A4» هم فقط وقتی کارنامه روشن است اعمال می‌شود؛ وگرنه برگ عملکرد همهٔ صفحه را می‌گیرد.</p>'
    +'<div class="kv"><span>دورهٔ کارنامه</span><span class="chips">'+TERM_KEYS.map(function(t){return '<button class="chip'+(String(cfg.term)===String(t.key)?' on':'')+'" onclick="perfSetTerm(\''+t.key+'\')">'+t.label+'</button>';}).join('')+'</span></div>'
    +'<div class="f" style="margin-bottom:2px">ماه‌های گزارش — هر ترکیبی از ماه‌ها را تیک بزنید</div><div class="perfChecks" id="perfMonths">'
    +PERF_MONTHS.map(function(x){ return '<label><input type="checkbox" style="width:auto" id="perfMo_'+x.m+'" '+(cfg.months.indexOf(x.m)>=0?'checked':'')+' onchange="perfSetMonthTick('+x.m+',this.checked)"> '+x.n+'</label>'; }).join('')
    +'</div>'
    +'<div class="btnrow" style="margin:2px 0 4px"><button class="btn soft small" onclick="perfMonthsPreset(\'all\')">همه</button><button class="btn soft small" onclick="perfMonthsPreset(\'q1\')">سه‌ماههٔ اول</button><button class="btn soft small" onclick="perfMonthsPreset(\'q2\')">سه‌ماههٔ دوم</button><button class="btn soft small" onclick="perfMonthsPreset(\'q3\')">سه‌ماههٔ سوم</button><button class="btn soft small" onclick="perfMonthsPreset(\'none\')">هیچکدام</button></div>'
    +'<label class="f" for="perfLayout">چیدمان چاپ</label><select id="perfLayout" onchange="perfSetLayout(this.value)">'
    +'<option value="full"'+(cfg.layout==='full'?' selected':'')+'>کامل</option>'
    +'<option value="compact"'+(cfg.layout==='compact'?' selected':'')+'>یک صفحهٔ A4 (نصف گزارش + نصف کارنامه)</option></select>'
    +'<label class="f" for="perfActKind">نوع فعالیت‌ها در گزارش</label><select id="perfActKind" onchange="perfSetActKind(this.value)">'
    +'<option value="all"'+(cfg.actKind==='all'?' selected':'')+'>همهٔ فعالیت‌ها</option>'
    +'<option value="special"'+(cfg.actKind==='special'?' selected':'')+'>فقط ویژه</option>'
    +'<option value="group"'+(cfg.actKind==='group'?' selected':'')+'>فقط گروهی</option>'
    +'<option value="wall"'+(cfg.actKind==='wall'?' selected':'')+'>فقط روزنامه دیواری</option></select>'
    +'<div class="f" style="margin-bottom:2px">بخش‌های گزارش</div><div class="perfChecks">'
    +'<label><input type="checkbox" style="width:auto" id="perfBlk_id" '+(cfg.blocks.id?'checked':'')+' onchange="perfSetBlock(\'id\',this.checked)"> مشخصات</label>'
    +'<label><input type="checkbox" style="width:auto" id="perfBlk_att" '+(cfg.blocks.att?'checked':'')+' onchange="perfSetBlock(\'att\',this.checked)"> غیبت و حضور</label>'
    +'<label><input type="checkbox" style="width:auto" id="perfBlk_quiz" '+(cfg.blocks.quiz?'checked':'')+' onchange="perfSetBlock(\'quiz\',this.checked)"> پرسش‌ها و میانگین</label>'
    +'<label><input type="checkbox" style="width:auto" id="perfBlk_act" '+(cfg.blocks.act?'checked':'')+' onchange="perfSetBlock(\'act\',this.checked)"> فعالیت‌ها</label>'
    +'<label><input type="checkbox" style="width:auto" id="perfBlk_beh" '+(cfg.blocks.beh?'checked':'')+' onchange="perfSetBlock(\'beh\',this.checked)"> انضباط</label>'
    +'<label><input type="checkbox" style="width:auto" id="perfBlk_fb" '+(cfg.blocks.fb?'checked':'')+' onchange="perfSetBlock(\'fb\',this.checked)"> بازخورد آموزگار</label>'
    +'<label><input type="checkbox" style="width:auto" id="perfBlk_kar" '+(cfg.blocks.kar?'checked':'')+' onchange="perfSetBlock(\'kar\',this.checked)"> کارنامه</label>'
    +'</div>'
    +'<div class="btnrow"><button class="btn soft" onclick="descrepGroupForm(perfCfg().term)">📋 ورود گروهی کارنامه</button></div>'
    +'<div class="kv"><span>مخاطب چاپ و ZIP</span><span class="chips"><button type="button" class="chip'+(!perfPickOn?' on':'')+'" onclick="perfPickMode(false)">همهٔ دانش‌آموزان</button><button type="button" class="chip'+(perfPickOn?' on':'')+'" onclick="perfPickMode(true)">انتخاب دانش‌آموزان</button></span></div>'
    +(perfPickOn
      ?(db.students.length
        ?'<div class="btnrow" style="margin:2px 0 4px"><button class="btn soft small" onclick="perfPickAll(true)">انتخاب همه</button><button class="btn soft small" onclick="perfPickAll(false)">هیچکدام</button><span class="hint" id="perfPickCount">'+perfPickCountTxt()+'</span></div>'
          +'<div class="perfChecks">'
          +db.students.map(function(s){ return '<label><input type="checkbox" style="width:auto" '+(perfPickSet[s.id]?'checked':'')+' onchange="perfPickToggle(\''+s.id+'\',this.checked)"> '+esc(s.name)+' '+esc(s.family)+'</label>'; }).join('')
          +'</div>'
        :'<p class="hint">هنوز دانش‌آموزی ثبت نشده است.</p>')
      :'')
    +'<div class="btnrow"><button class="btn" onclick="printAllPerf()">🖨 چاپ عملکرد</button><button class="btn soft" onclick="downloadPerfZip()">🗂 دانلود ZIP عملکردها</button></div>'
    +'<div class="btnrow"><button class="btn soft" onclick="go(\'dash\')">🏠 داشبورد کلاس</button></div>'
    +'</div>';
  return h;
}

/* ===== پیام آماده برای والدین ===== */
function parentMsgText(s){
  var av=studentAvg(s.id), att=attStats(s.id);
  var t='سلام و وقت بخیر 🌻\n'
    +'گزارش کوتاه «'+s.name+' '+s.family+'» — کلاس ۶/۴ دبستان دخترانه حافظ:\n'
    +'• میانگین سطح: '+faLevel(av)+'\n'
    +'• حضور: '+(att.pct===null?'—':fa(att.pct)+'٪')+' (غیبت: '+fa(att.a)+' جلسه)\n';
  if(s.parentNote) t+='• پیام معلم: '+s.parentNote+'\n';
  t+='با سپاس — مریم خانمحمدی، آموزگار کلاس';
  return t;
}
function parentMsg(id){
  var s=studentById(id); if(!s) return;
  var txt=parentMsgText(s);
  openDlg(dlgHead('💬 پیام آماده برای والدین')
    +'<p class="hint">این متن آمادهٔ ارسال است؛ می‌توانید قبل از فرستادن، ویرایشش کنید.</p>'
    +'<textarea id="pm_text" rows="7">'+esc(txt)+'</textarea>'
    +'<div class="btnrow"><button class="btn" onclick="copyParentMsg()">📋 کپی متن</button><a class="btn soft" style="text-decoration:none" target="_blank" rel="noopener" href="https://wa.me/?text='+encodeURIComponent(txt)+'">📤 ارسال در واتس‌اپ</a></div>'
    +'<div class="btnrow"><button class="btn soft" onclick="closeDlg()">بستن</button></div>');
}
function copyParentMsg(){
  var ta=document.getElementById('pm_text'); if(!ta) return;
  function done(){ toast('متن پیام کپی شد 📋'); }
  function fallback(){ ta.select(); try{ document.execCommand('copy'); done(); }catch(e){ toast('کپی نشد؛ متن را دستی انتخاب و کپی کنید',true); } }
  if(navigator.clipboard&&navigator.clipboard.writeText){ navigator.clipboard.writeText(ta.value).then(done,fallback); }
  else fallback();
}

/* ===== هزینه‌های کلاس ===== */
function costsSorted(){ return (db.costs||[]).slice().sort(function(a,b){ var ka=dateKey(a.date),kb=dateKey(b.date); if(ka<kb) return 1; if(ka>kb) return -1; return 0; }); }
function costsTotal(){ var t=0; (db.costs||[]).forEach(function(c){ t+=Number(c.amount)||0; }); return t; }
function faMoney(v){ return faNum(Math.round(Number(v)||0),0); }
function costRowHtml(c){
  return '<div class="rowitem"><div class="grow"><div class="nm">'+esc(c.title)+'</div><div class="meta">'+esc(c.date||'')+' · مبلغ: '+faMoney(c.amount)+'</div></div>'
    +'<button class="iconbtn" title="ویرایش" onclick="costForm(\''+c.id+'\')">✏️</button>'
    +'<button class="iconbtn red" title="حذف" onclick="delCost(\''+c.id+'\')">🗑</button></div>';
}
function costsHtml(){
  var cs=costsSorted();
  var h='<div class="panel"><h3>💰 هزینه‌های کلاس</h3>'
    +'<div class="kv"><span>جمع کل هزینه‌ها</span><b>'+faMoney(costsTotal())+'</b></div>'
    +'<div class="btnrow" style="margin-top:8px"><button class="btn small" onclick="costForm()">➕ ثبت هزینه</button>'
    +(cs.length?'<button class="btn soft small" onclick="costsDlg()">📋 همهٔ هزینه‌ها ('+fa(cs.length)+')</button>':'')+'</div>';
  if(!cs.length) h+='<p class="hint">هنوز هزینه‌ای ثبت نشده است؛ خرج‌های کلاس (وسایل، چاپ و…) را اینجا ثبت کنید تا جمعشان همیشه معلوم باشد.</p>';
  else h+=cs.slice(0,3).map(function(c){ return costRowHtml(c); }).join('');
  h+='</div>';
  return h;
}
function costsDlg(){
  var cs=costsSorted();
  openDlg(dlgHead('💰 همهٔ هزینه‌های کلاس')
    +'<div class="kv"><span>جمع کل</span><b>'+faMoney(costsTotal())+'</b></div>'
    +(cs.length?cs.map(function(c){ return costRowHtml(c); }).join(''):'<p class="hint">هنوز هزینه‌ای ثبت نشده است.</p>')
    +'<div class="btnrow"><button class="btn soft" onclick="closeDlg()">بستن</button></div>');
}
function costForm(id){
  var c=id?(db.costs||[]).filter(function(x){ return x.id===id; })[0]:null;
  openDlg(dlgHead(c?'✏️ ویرایش هزینه':'➕ ثبت هزینهٔ کلاس')
    +field('c_title','عنوان هزینه *',c?c.title:'','مثلاً: خرید ماژیک و وسایل کلاس')
    +dateField('c_date','تاریخ',c?c.date:'')
    +field('c_amount','مبلغ *',c?String(c.amount):'','فقط عدد بنویسید')
    +'<div class="btnrow"><button class="btn" onclick="saveCost('+(c?'\''+c.id+'\'':'null')+')">💾 ذخیره</button><button class="btn soft" onclick="closeDlg()">انصراف</button></div>');
  dlgCommit=silentFormSave(function(){ saveCost(c?c.id:null); });
}
function saveCost(id){
  var title=document.getElementById('c_title').value.trim();
  var amt=parseFloat(enDigits(document.getElementById('c_amount').value).replace(/[^0-9.]/g,''));
  if(!title){ toast('عنوان هزینه لازم است',true); return; }
  if(isNaN(amt)||amt<0){ toast('مبلغ باید یک عدد درست باشد',true); return; }
  var data={title:title,date:document.getElementById('c_date').value.trim(),amount:amt};
  if(!Array.isArray(db.costs)) db.costs=[];
  if(id){ var c=db.costs.filter(function(x){ return x.id===id; })[0]; if(!c) return; Object.keys(data).forEach(function(k){ c[k]=data[k]; }); }
  else{ data.id=uid(); db.costs.push(data); }
  saveDb(); closeDlg(); render(); toast('ذخیره شد ✅');
}
function delCost(id){ if(!confirm('این هزینه حذف شود؟')) return; db.costs=(db.costs||[]).filter(function(x){ return x.id!==id; }); saveDb(); render(); toast('حذف شد'); }

/* ===== وضعیت دانش‌آموز: محتوای مشترک پاپ‌آپ و کرکرهٔ فهرست ===== */
/* کامل بودن پروفایل: عکس، نام پدر، کد دانش‌آموزی و تلفن ولی باید باشند (یادداشت جزو آن نیست) */
function profileGaps(s){
  var gaps=[];
  if(!s.photo) gaps.push('عکس ندارد');
  if(!s.father) gaps.push('نام پدر ثبت نشده');
  if(!s.code) gaps.push('کد دانش‌آموزی ثبت نشده');
  if(!s.phone) gaps.push('تلفن ولی ثبت نشده');
  return gaps;
}
function studentStatusInner(id,withHero){
  var s=studentById(id); if(!s) return '';
  var av=studentAvg(id), att=attStats(id), es=studentEntries(id);
  var na=needsAttention().filter(function(x){ return x.student.id===id; })[0];
  var mg=groupsOfStudent(id);
  var recent=es.slice(-3).reverse();
  var qes=studentQuizEntries(id), lastQ=qes.length?qes[qes.length-1]:null;
  var myA=studentActs(id), lastA=myA.length?myA[0]:null;
  var badge=(na?'<span class="badge red">💗 نیازمند توجه: '+esc(na.reasons.join('، '))+'</span>':'<span class="badge green">وضعیت کلی خوب است 🌻</span>');
  var h='';
  if(withHero){
    h+='<div class="heroStu" style="margin:0 0 10px">'+heroAvaHtml(s)
      +'<div style="flex:1;min-width:0"><div class="nm2">'+esc(s.name)+' '+esc(s.family)+'</div>'
      +'<div class="meta2">نام پدر: '+esc(s.father||'—')+' · کد دانش‌آموزی: '+esc(s.code||'—')+'</div>'
      +'<div style="margin-top:6px">'+badge+'</div>'
      +'</div></div>';
  } else {
    h+='<div style="margin-bottom:6px">'+badge+'</div>';
  }
  var gaps=profileGaps(s);
  h+='<div class="kv"><span>کامل بودن پروفایل</span>'+(gaps.length?'<span>'+gaps.map(function(g){ return '<span class="badge red">⚠️ '+esc(g)+'</span>'; }).join(' ')+'</span>':'<b>✅ پروفایل کامل است</b>')+'</div>';
  h+='<div class="kv"><span>میانگین کل</span><b>'+faLevel(av)+'</b></div>'
    +'<div class="kv"><span>درصد حضور</span><b>'+(att.pct===null?'—':fa(att.pct)+'٪')+'</b></div>'
    +'<div class="kv"><span>غیبت / تأخیر</span><b>'+fa(att.a)+' / '+fa(att.l)+'</b></div>'
    +'<div class="kv"><span>آزمون شرکت‌کرده</span><b>'+fa(es.length)+'</b></div>';
  if(recent.length) h+='<div class="monthttl">📝 آخرین نمره‌ها</div>'+recent.map(function(x){ return '<div class="kv"><span>'+esc(x.exam.title)+' ('+esc(x.exam.subject)+')</span><b>'+scoreLabel(x.score)+'</b></div>'; }).join('');
  if(lastQ) h+='<div class="kv"><span>❓ آخرین آزمونک: '+esc(lastQ.quiz.title)+'</span><b>'+scoreLabel(lastQ.score)+'</b></div>';
  if(mg.length) h+='<div class="kv"><span>👥 گروه‌ها</span><b>'+mg.map(function(g){ return esc(g.name); }).join('، ')+'</b></div>';
  if(lastA) h+='<div class="kv"><span>⭐ آخرین فعالیت: '+esc(lastA.title)+'</span><b>'+esc(lastA.date||'')+'</b></div>';
  var beh=studentBehavior(id), bp=beh.filter(function(b){ return b.kind==='pos'; }).length;
  if(beh.length) h+='<div class="kv"><span>🚦 رفتار مثبت / منفی</span><b>'+fa(bp)+' / '+fa(beh.length-bp)+'</b></div>';
  var mtgs=studentMeetings(id);
  if(mtgs.length) h+='<div class="kv"><span>🤝 دیدار با اولیاء</span><b>'+fa(mtgs.length)+' دیدار</b></div>';
  h+='<div class="btnrow"><button class="btn" onclick="'+(withHero?'closeDlg();':'')+'openStudent(\''+s.id+'\')">📊 داشبورد کامل</button></div>'
    +'<div class="btnrow"><button class="btn soft" onclick="activityReport(\''+s.id+'\')">🖨 گزارش فعالیت</button><button class="btn soft" onclick="perfSheet(\''+s.id+'\')">📊 عملکرد</button><button class="btn ghost" onclick="studentForm(\''+s.id+'\')">✏️ '+(gaps.length?'تکمیل/ویرایش پروفایل':'ویرایش')+'</button></div>'
    +'<div class="btnrow"><button class="btn soft" onclick="parentMsg(\''+s.id+'\')">💬 پیام آماده برای والدین</button></div>';
  return h;
}
function studentPopup(id){
  var s=studentById(id); if(!s) return;
  openDlg(dlgHead('👧 وضعیت دانش‌آموز')+studentStatusInner(id,true));
}
/* ===== کرکرهٔ فهرست دانش‌آموزان: فقط یک ردیف هم‌زمان باز است ===== */
var openStuAcc=null;
/* فهرست دانش‌آموزان همیشه بسته شروع می‌شود: ورود به تب (go)، تایپ در جستجو و بازگشت از داشبورد، کرکره را می‌بندند */
function backToStuList(){ detailStudent=null; openStuAcc=null; render(); }
window.addEventListener('pageshow',function(e){ if(e&&e.persisted){ openStuAcc=null; if(curTab==='students'&&!detailStudent) render(); } });
function toggleStuAcc(id){
  openStuAcc=(openStuAcc===id)?null:id;
  render();
  if(openStuAcc){ var el=document.querySelector('[data-sturow="'+id+'"]'); if(el&&el.scrollIntoView){ try{ el.scrollIntoView({block:'nearest'}); }catch(e){} } }
}

/* ===== گزارش والدین ===== */
function reportHtml(s){
  var av=studentAvg(s.id), att=attStats(s.id), es=studentEntries(s.id), qs=studentQuizEntries(s.id), rows=subjectAvgs(s.id);
  var today=''; try{ today=new Date().toLocaleDateString('fa-IR'); }catch(e){}
  var h='<div class="rep perf-page print-page compact">'
    +'<div class="rep-hero"><div class="l1">گزارش عملکرد دانش‌آموز</div><div class="l2">پایه ششم · سال تحصیلی</div><div class="l3">گزارش ویژه اولیاء</div></div>'
    +'<div class="rep-id">'+(s.photo?'<img class="rep-photo" src="'+esc(safePhoto(s.photo))+'" alt="">':'')
    +'<div><div class="rep-name">'+esc(s.name)+' '+esc(s.family)+'</div><div class="rep-meta">نام پدر: '+esc(s.father||'—')+' · کد دانش‌آموزی: '+esc(s.code||'—')+'</div></div></div>'
    +'<div class="rep-stats">'
    +'<div class="rep-stat"><div class="v" style="font-size:15px">'+faLevel(av)+'</div><div class="l">میانگین آزمون‌ها</div></div>'
    +'<div class="rep-stat"><div class="v">'+(att.pct===null?'—':fa(att.pct)+'٪')+'</div><div class="l">درصد حضور</div></div>'
    +'<div class="rep-stat"><div class="v">'+fa(es.length)+'</div><div class="l">تعداد آزمون</div></div>'
    +'<div class="rep-stat"><div class="v">'+fa(qs.length)+'</div><div class="l">تعداد آزمونک</div></div>'
    +'</div>';
  if(rows.length) h+='<h3 class="rep-h">📊 وضعیت درس‌ها</h3><table class="grid"><tr><th>درس</th><th class="num">میانگین آزمون</th><th class="num">میانگین کلاس</th></tr>'
    +rows.map(function(x){ return '<tr><td>'+esc(x.subject)+'</td><td class="num">'+faLevel(x.stu)+'</td><td class="num">'+faLevel(x.cls)+'</td></tr>'; }).join('')+'</table>';
  if(es.length) h+='<h3 class="rep-h">📝 نتایج آزمون‌ها</h3><table class="grid"><tr><th>عنوان آزمون</th><th>درس</th><th>تاریخ</th><th class="num">نتیجه</th></tr>'
    +es.map(function(x){ return '<tr><td>'+esc(x.exam.title)+'</td><td>'+esc(x.exam.subject)+'</td><td>'+esc(x.exam.date||'—')+'</td><td class="num"><b>'+scoreLabel(x.score)+'</b></td></tr>'; }).join('')+'</table>';
  if(qs.length) h+='<h3 class="rep-h">❓ نتایج آزمونک‌ها</h3><table class="grid"><tr><th>عنوان آزمونک</th><th>درس</th><th>تاریخ</th><th class="num">نتیجه</th></tr>'
    +qs.map(function(x){ return '<tr><td>'+esc(x.quiz.title)+'</td><td>'+esc(x.quiz.subject)+'</td><td>'+esc(x.quiz.date||'—')+'</td><td class="num"><b>'+scoreLabel(x.score)+'</b></td></tr>'; }).join('')+'</table>';
  var kar='';
  TERM_KEYS.forEach(function(item){var term=item.key;
    var rec=descrepOf(term,s.id), subs=Object.keys(rec);
    if(subs.length) kar+='<h4 style="margin:5px 0">'+termLabel(term)+'</h4><table class="grid"><tr><th>درس</th><th>سطح توصیفی</th></tr>'
      +subs.map(function(sub){ return '<tr><td>'+esc(sub)+'</td><td>'+lvlTag(rec[sub])+'</td></tr>'; }).join('')+'</table>';
  });
  if(kar) h+='<h3 class="rep-h">📋 کارنامهٔ توصیفی</h3>'+kar;
  if(att.total) h+='<h3 class="rep-h">🗓 حضور و غیاب</h3><table class="grid"><tr><th>روزهای ثبت‌شده</th><th>حضور</th><th>غیبت</th><th>تأخیر</th></tr><tr><td>'+fa(att.marked)+'</td><td>'+fa(att.p)+'</td><td>'+fa(att.a)+'</td><td>'+fa(att.l)+'</td></tr></table>';
  if(s.parentNote) h+='<div class="rep-note"><b>✉️ پیام معلم:</b> '+esc(s.parentNote)+'</div>';
  h+='<div class="rep-foot">با آرزوی موفقیت و سربلندی برای '+esc(s.name)+' عزیز 🌻 · تاریخ گزارش: '+esc(today)+'</div></div>';
  return h;
}
function parentReport(id){
  var s=studentById(id); if(!s) return;
  openDlg(dlgHead('📄 گزارش والدین — '+esc(s.name)+' '+esc(s.family))
    +'<div class="repPrev">'+reportHtml(s)+'</div>'
    +'<label class="f" for="pn_text">✉️ پیام معلم برای والدین</label><textarea id="pn_text" rows="3" placeholder="مثلاً: در درس ریاضی پیشرفت خوبی داشته است؛ در خانه روی جدول ضرب بیشتر تمرین شود…">'+esc(s.parentNote||'')+'</textarea>'
    +'<div class="btnrow"><button class="btn ghost" onclick="saveParentNote(\''+s.id+'\')">💾 ذخیرهٔ پیام</button></div>'
    +'<div class="btnrow"><button class="btn" onclick="printParentReport(\''+s.id+'\')">🖨 چاپ / PDF</button><button class="btn" onclick="downloadParentPng(\''+s.id+'\')">🖼 ذخیره تصویر (PNG)</button></div>'
    +'<p class="hint">تصویر گزارش برای ارسال در پیام‌رسان‌ها مناسب است؛ نسخهٔ چاپی برای تحویل کاغذی یا ساخت PDF.</p>');
}
function saveParentNote(id){
  var s=studentById(id); if(!s) return;
  var t=document.getElementById('pn_text'); if(t) s.parentNote=t.value.trim();
  saveDb(); toast('پیام معلم ذخیره شد ✅'); parentReport(id);
}
function printParentReport(id){
  var s=studentById(id); if(!s) return;
  var pa=document.getElementById('printArea');
  pa.innerHTML=reportHtml(s);
  printAfterPreflight();
}
/* ===== گزارش فعالیت دانش‌آموز (کامل و چاپی) ===== */
function activityReportHtml(s){
  var av=studentAvg(s.id), att=attStats(s.id), es=studentEntries(s.id), rows=subjectAvgs(s.id);
  var qes=studentQuizEntries(s.id), qav=studentQuizAvg(s.id), sacts=studentActs(s.id), swn=wallForStudent(s.id);
  var today=''; try{ today=new Date().toLocaleDateString('fa-IR'); }catch(e){}
  function subCount(sub){ var n=0; db.exams.forEach(function(e){ if(e.subject===sub&&scoreOf(e.id,s.id)!==null) n++; }); return n; }
  var h='<div class="rep perf-page print-page compact">'
    +'<div class="rep-hero"><div class="l1">دبستان دخترانه حافظ — کلاس ۶/۴ — سال تحصیلی ۱۴۰۵ تا ۱۴۰۶</div><div class="l2">گزارش فعالیت دانش‌آموز · آموزگار: مریم خانمحمدی</div></div>'
    +'<div class="rep-id">'+(s.photo?'<img class="rep-photo" src="'+esc(safePhoto(s.photo))+'" alt="">':'')
    +'<div><div class="rep-name">'+esc(s.name)+' '+esc(s.family)+'</div><div class="rep-meta">نام پدر: '+esc(s.father||'—')+' · کد دانش‌آموزی: '+esc(s.code||'—')+'</div></div></div>'
    +'<div class="rep-stats">'
    +'<div class="rep-stat"><div class="v" style="font-size:15px">'+faLevel(av)+'</div><div class="l">میانگین کل</div></div>'
    +'<div class="rep-stat"><div class="v">'+(att.pct===null?'—':fa(att.pct)+'٪')+'</div><div class="l">درصد حضور</div></div>'
    +'<div class="rep-stat"><div class="v">'+fa(es.length)+'</div><div class="l">آزمون شرکت‌کرده</div></div>'
    +'<div class="rep-stat"><div class="v">'+fa(att.a)+'</div><div class="l">تعداد غیبت</div></div>'
    +'</div>'
    +'<h3 class="rep-h">📊 خلاصهٔ نمرات — میانگین هر درس</h3>'
    +(rows.length?'<table class="grid"><tr><th>درس</th><th class="num">تعداد آزمون</th><th class="num">میانگین دانش‌آموز</th><th class="num">میانگین کلاس</th></tr>'
      +rows.map(function(r){ return '<tr><td>'+esc(r.subject)+'</td><td class="num">'+fa(subCount(r.subject))+'</td><td class="num"><b>'+faLevel(r.stu)+'</b></td><td class="num">'+faLevel(r.cls)+'</td></tr>'; }).join('')+'</table>'
      :'<p>هنوز نمره‌ای ثبت نشده است.</p>')
    +'<h3 class="rep-h">📝 همهٔ آزمون‌ها و نمره‌ها</h3>'
    +(es.length?'<table class="grid"><tr><th>آزمون</th><th>درس</th><th>تاریخ</th><th class="num">نمره</th><th class="num">میانگین کلاس</th></tr>'
      +es.map(function(x){ return '<tr><td>'+esc(x.exam.title)+'</td><td>'+esc(x.exam.subject)+'</td><td>'+esc(x.exam.date||'—')+'</td><td class="num"><b>'+scoreLabel(x.score)+'</b></td><td class="num">'+faLevel(examAvg(x.exam.id))+'</td></tr>'; }).join('')+'</table>'
      :'<p>هنوز در آزمونی شرکت نکرده است.</p>')
    +'<h3 class="rep-h">📈 روند نمرات</h3>'+sparkSvg(s.id)
    +'<h3 class="rep-h">🗓 حضور و غیاب</h3>'
    +(att.total?'<table class="grid"><tr><th>شاخص</th><th class="num">تعداد</th></tr>'
      +'<tr><td>جلسه‌های ثبت‌شده</td><td class="num">'+fa(att.marked)+'</td></tr>'
      +'<tr><td>روزهای حضور</td><td class="num">'+fa(att.p)+'</td></tr>'
      +'<tr><td>روزهای غیبت</td><td class="num">'+fa(att.a)+'</td></tr>'
      +'<tr><td>روزهای تأخیر</td><td class="num">'+fa(att.l)+'</td></tr>'
      +'<tr><td>درصد حضور</td><td class="num">'+(att.pct===null?'—':fa(att.pct)+'٪')+'</td></tr></table>'
      +(att.absDates.length?'<p style="margin:8px 0 0">تاریخ‌های غیبت: '+att.absDates.map(function(d){ return esc(d); }).join('، ')+'</p>':'')
      +(att.lateDates.length?'<p style="margin:4px 0 0">تاریخ‌های تأخیر: '+att.lateDates.map(function(d){ return esc(d); }).join('، ')+'</p>':'')
      :'<p>هنوز جلسهٔ حضور و غیابی ثبت نشده است.</p>')
    +'<h3 class="rep-h">❓ آزمونک‌ها</h3>'
    +(qes.length?'<table class="grid"><tr><th>آزمونک</th><th>درس</th><th>تاریخ</th><th class="num">نمره</th><th class="num">میانگین کلاس</th></tr>'
      +qes.map(function(x){ return '<tr><td>'+esc(x.quiz.title)+'</td><td>'+esc(x.quiz.subject)+'</td><td>'+esc(x.quiz.date||'—')+'</td><td class="num"><b>'+scoreLabel(x.score)+'</b></td><td class="num">'+faLevel(quizAvg(x.quiz.id))+'</td></tr>'; }).join('')+'</table>'
      +'<p style="margin:6px 0 0">میانگین آزمونک‌ها: <b>'+faLevel(qav)+'</b> (این میانگین جدا از میانگین آزمون‌های رسمی است.)</p>'
      :'<p>هنوز در آزمونکی شرکت نکرده است.</p>')
    +'<h3 class="rep-h">🌻 فعالیت‌ها و یادداشت‌ها</h3>'
    +'<p style="margin:0 0 6px">در '+fa(es.length)+' آزمون از مجموع '+fa(db.exams.length)+' آزمون برگزارشدهٔ کلاس شرکت کرده است.</p>'
    +(sacts.length?'<table class="grid"><tr><th>تاریخ</th><th>فعالیت‌ها و کارهای ویژه</th><th>توضیح</th></tr>'
      +sacts.map(function(a){ return '<tr><td>'+esc(a.date||'—')+'</td><td>'+esc(a.title)+'</td><td>'+esc(a.note||'')+'</td></tr>'; }).join('')+'</table>':'')
    +(swn.length?swn.map(function(w){ return '<p style="margin:0 0 4px">📰 روزنامه دیواری — '+esc(w.issueTitle)+': '+esc(w.head)+'</p>'; }).join(''):'')
    +(s.note?'<div class="rep-note"><b>📌 یادداشت:</b> '+esc(s.note)+'</div>':'')
    +(s.parentNote?'<div class="rep-note"><b>✉️ پیام معلم:</b> '+esc(s.parentNote)+'</div>':'')
    +'<h3 class="rep-h">🚦 رفتار و قوانین کلاسی</h3>'
    +(function(){ var beh=studentBehavior(s.id); if(!beh.length) return '<p>هنوز رفتاری ثبت نشده است.</p>';
      var bp=beh.filter(function(b){ return b.kind==='pos'; }).length;
      return '<p style="margin:0 0 6px">رفتار مثبت: '+fa(bp)+' · رفتار منفی: '+fa(beh.length-bp)+'</p>'
        +'<table class="grid"><tr><th>تاریخ</th><th>نوع</th><th>عنوان</th><th>توضیح</th></tr>'
        +beh.map(function(b){ return '<tr><td>'+esc(b.date||'—')+'</td><td>'+(b.kind==='pos'?'مثبت 🌟':'منفی ⚠️')+'</td><td>'+esc(b.tag)+'</td><td>'+esc(b.note||'')+'</td></tr>'; }).join('')+'</table>'; })()
    +'<h3 class="rep-h">🤝 دیدار با اولیاء</h3>'
    +(function(){ var mt=studentMeetings(s.id); if(!mt.length) return '<p>هنوز دیداری ثبت نشده است.</p>';
      return '<table class="grid"><tr><th>تاریخ</th><th>موضوع</th><th>نتیجه</th></tr>'
        +mt.map(function(m){ return '<tr><td>'+esc(m.date||'—')+'</td><td>'+esc(m.topic)+'</td><td>'+esc(m.result||'')+'</td></tr>'; }).join('')+'</table>'; })()
    +'<h3 class="rep-h">📋 کارنامهٔ توصیفی</h3>'
    +(function(){ var out=''; [1,2].forEach(function(term){ var rec=descrepOf(term,s.id), subs=Object.keys(rec); if(!subs.length) return;
        out+='<p style="margin:6px 0 4px"><b>نوبت '+termLabel(term)+':</b> '+subs.map(function(sub){ return esc(sub)+': '+lvlLabel(rec[sub]); }).join(' · ')+'</p>'; });
      return out||'<p>هنوز سطحی در کارنامه ثبت نشده است.</p>'; })()
    +'<div class="rep-foot">با آرزوی موفقیت و سربلندی برای '+esc(s.name)+' عزیز 🌻 · تاریخ گزارش: '+esc(today)+'</div>'
    +'</div>';
  return h;
}
function activityReport(id){
  var s=studentById(id); if(!s) return;
  openDlg(dlgHead('🖨 گزارش فعالیت — '+esc(s.name)+' '+esc(s.family))
    +'<div class="repPrev">'+activityReportHtml(s)+'</div>'
    +'<div class="btnrow"><button class="btn" onclick="printActivityReport(\''+s.id+'\')">🖨 چاپ / PDF</button><button class="btn soft" onclick="closeDlg()">بستن</button></div>'
    +'<p class="hint">این گزارش کاملِ فعالیت دانش‌آموز است و برای چاپ روی کاغذ A4 آماده شده است.</p>');
}
function printActivityReport(id){
  var s=studentById(id); if(!s) return;
  var pa=document.getElementById('printArea');
  pa.innerHTML=activityReportHtml(s);
  printAfterPreflight();
}
function wrapCanvasLines(g,text,maxW,maxLines){
  var words=String(text||'').split(/\s+/).filter(Boolean), lines=[], cur='', wi=0;
  while(wi<words.length&&lines.length<maxLines){
    var t=cur?cur+' '+words[wi]:words[wi];
    if(g.measureText(t).width>maxW&&cur){ lines.push(cur); cur=''; }
    else{ cur=t; wi++; }
  }
  if(cur&&lines.length<maxLines) lines.push(cur);
  if(wi<words.length&&lines.length) lines[lines.length-1]+='…';
  return lines;
}
async function downloadParentPng(id){
  var s=studentById(id); if(!s) return;
  toast('در حال ساخت تصویر گزارش…');
  try{
    var av=studentAvg(s.id), att=attStats(s.id), es=studentEntries(s.id), qs=studentQuizEntries(s.id);
    var rows=subjectAvgs(s.id), today=''; try{ today=new Date().toLocaleDateString('fa-IR'); }catch(e){}
    var W=1200, pad=54, lineH=42, sections=[];
    sections.push({title:'وضعیت درس‌ها',rows:rows.map(function(x){return [x.subject,faLevel(x.stu),faLevel(x.cls)];}),head:['درس','میانگین دانش‌آموز','میانگین کلاس']});
    if(es.length) sections.push({title:'نتایج آزمون‌ها',rows:es.map(function(x){return [x.exam.title,x.exam.subject,x.exam.date||'—',scoreLabel(x.score)];}),head:['عنوان آزمون','درس','تاریخ','نتیجه']});
    if(qs.length) sections.push({title:'نتایج آزمونک‌ها',rows:qs.map(function(x){return [x.quiz.title,x.quiz.subject,x.quiz.date||'—',scoreLabel(x.score)];}),head:['عنوان آزمونک','درس','تاریخ','نتیجه']});
    TERM_KEYS.forEach(function(item){var term=item.key;
      var rec=descrepOf(term,s.id), subs=Object.keys(rec);
      if(subs.length) sections.push({title:'کارنامه توصیفی — '+termLabel(term),rows:subs.map(function(sub){return [sub,lvlLabel(rec[sub])];}),head:['درس','سطح']});
    });
    if(att.total) sections.push({title:'حضور و غیاب',rows:[['روزهای ثبت‌شده',fa(att.marked)],['حضور',fa(att.p)],['غیبت',fa(att.a)],['تأخیر',fa(att.l)]],head:['شاخص','تعداد']});
    var noteLines=[];
    var measure=document.createElement('canvas').getContext('2d'); measure.font='27px Tahoma';
    if(s.parentNote) noteLines=wrapCanvasLines(measure,s.parentNote,W-2*pad-40,20);
    var totalRows=sections.reduce(function(n,x){return n+x.rows.length+1;},0);
    var H=470+sections.length*76+totalRows*lineH+(noteLines.length?90+noteLines.length*38:0)+100;
    H=Math.max(1050,H);
    var cv=document.createElement('canvas'); cv.width=W; cv.height=H;
    var g=cv.getContext('2d');
    g.fillStyle='#FFFDF5'; g.fillRect(0,0,W,H);
    var gr=g.createLinearGradient(0,0,W,0); gr.addColorStop(0,'#F5A623'); gr.addColorStop(1,'#D98E04');
    g.fillStyle=gr; g.fillRect(0,0,W,190);
    g.fillStyle='#4A3205'; g.textAlign='center'; g.font='800 46px Tahoma'; g.fillText('گزارش عملکرد دانش‌آموز',W/2,75);
    g.font='29px Tahoma'; g.fillText('پایه ششم · گزارش ویژه اولیاء',W/2,128);
    g.font='23px Tahoma'; g.fillText('تاریخ گزارش: '+today,W/2,166);
    var y=242;
    g.textAlign='right'; g.fillStyle='#3D2C22'; g.font='800 38px Tahoma'; g.fillText(s.name+' '+s.family,W-pad,y);
    y+=48; g.font='25px Tahoma'; g.fillStyle='#765F4B'; g.fillText('نام پدر: '+(s.father||'—')+'    کد دانش‌آموزی: '+(s.code?fa(s.code):'—'),W-pad,y);
    y+=40;
    var statItems=[['میانگین آزمون‌ها',av===null?'—':faLevel(av)],['درصد حضور',att.pct===null?'—':fa(att.pct)+'٪'],['تعداد آزمون',fa(es.length)],['تعداد آزمونک',fa(qs.length)]];
    var sw=(W-2*pad-30)/4;
    statItems.forEach(function(st,i){var x=pad+i*(sw+10);g.fillStyle='#FFFFFF';g.strokeStyle='#E8D18D';g.lineWidth=2;g.beginPath();g.roundRect(x,y,sw,92,14);g.fill();g.stroke();g.textAlign='center';g.fillStyle='#9C6603';g.font='800 28px Tahoma';g.fillText(st[1],x+sw/2,y+38);g.fillStyle='#806C54';g.font='21px Tahoma';g.fillText(st[0],x+sw/2,y+72);});
    y+=124;
    sections.forEach(function(sec){
      g.textAlign='right';g.fillStyle='#8A5A00';g.font='800 30px Tahoma';g.fillText(sec.title,W-pad,y);y+=18;
      var cols=sec.head.length, widths=cols===4?[.34,.22,.22,.22]:cols===3?[.44,.28,.28]:[.58,.42];
      function drawRow(cells,header){
        var x=W-pad;
        cells.forEach(function(cell,i){
          var cw=(W-2*pad)*widths[i]; x-=cw;
          g.fillStyle=header?'#F8E9BD':'#FFFFFF';g.fillRect(x,y,cw,lineH);
          g.strokeStyle='#E4D5B5';g.lineWidth=1;g.strokeRect(x,y,cw,lineH);
          g.fillStyle='#3D2C22';g.font=header?'bold 19px Tahoma':'22px Tahoma';g.textAlign='center';
          var txt=String(cell||'—'); if(txt.length>25) txt=txt.slice(0,23)+'…';
          g.fillText(txt,x+cw/2,y+28);
        });
        y+=lineH;
      }
      drawRow(sec.head,true); sec.rows.forEach(function(row){drawRow(row,false);}); y+=20;
    });
    if(noteLines.length){
      g.textAlign='right';g.fillStyle='#8A5A00';g.font='800 29px Tahoma';g.fillText('پیام معلم',W-pad,y);y+=18;
      noteLines.forEach(function(ln){g.fillStyle='#3D2C22';g.font='24px Tahoma';g.fillText(ln,W-pad,y+32);y+=38;}); y+=18;
    }
    g.textAlign='center';g.fillStyle='#806C54';g.font='22px Tahoma';g.fillText('با آرزوی موفقیت و سربلندی 🌻',W/2,H-35);
    cv.toBlob(function(b){
      if(!b){toast('ساخت تصویر انجام نشد',true);return;}
      var a=document.createElement('a');a.href=URL.createObjectURL(b);a.download='gozaresh-'+(s.family||'danesh-amooz')+'.png';document.body.appendChild(a);a.click();
      setTimeout(function(){URL.revokeObjectURL(a.href);a.remove();},500);toast('تصویر کامل گزارش دانلود شد 🖼');
    },'image/png');
  }catch(e){toast('ساخت تصویر انجام نشد: '+(e&&e.message?e.message:''),true);}
}
