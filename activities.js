'use strict';
/* ===== گروه‌ها و فعالیت‌های گروهی ===== */
function groupById(id){ var gs=db.groups||[]; for(var i=0;i<gs.length;i++) if(gs[i].id===id) return gs[i]; return null; }
function groupActs(gid){ return (db.gacts||[]).filter(function(a){ return a.groupId===gid; }).slice().sort(function(a,b){ var ka=dateKey(a.date),kb=dateKey(b.date); if(ka<kb) return -1; if(ka>kb) return 1; return 0; }); }
function groupAvg(gid){ var sc=groupActs(gid).filter(function(a){ return a.score!==null&&a.score!==undefined&&a.score!==''; }); if(!sc.length) return null; var t=0; sc.forEach(function(a){ t+=Number(a.score); }); return Math.round(t/sc.length*100)/100; }
function groupsOfStudent(sid){ return (db.groups||[]).filter(function(g){ return (g.memberIds||[]).indexOf(sid)>=0; }); }
function openGroup(id){ detailGroup=id; render(); scrollMainTop(); }
function viewGroups(){
  var h='<p class="guide">💡 راهنما: برای کارهای گروهی اول گروه بسازید و اعضای هر گروه را انتخاب کنید؛ بعد برای هر گروه فعالیت ثبت کنید و در صورت نیاز نمره بدهید. روزنامهٔ دیواری کلاس هم در همین صفحه است.</p>';
  h+='<h2 class="sec">👥 گروه‌ها</h2>';
  h+='<button class="btn block fab" onclick="groupForm()">➕ گروه جدید</button>';
  var gs=db.groups||[];
  if(!gs.length) h+='<div class="empty"><span class="big">👥</span>هنوز گروهی ساخته نشده است.</div>';
  else h+=gs.map(function(g){
    var acts=groupActs(g.id), last=acts.length?acts[acts.length-1]:null, av=groupAvg(g.id);
    return '<div class="rowitem" onclick="openGroup(\''+g.id+'\')"><div class="grow"><div class="nm">👥 '+esc(g.name)+'</div><div class="meta">'+fa((g.memberIds||[]).length)+' عضو · '+fa(acts.length)+' فعالیت'+(av!==null?' · میانگین فعالیت‌ها: '+faLevel(av):'')+(last?' · آخرین فعالیت: '+esc(last.title)+' ('+esc(last.date||'')+')':'')+'</div></div>'
      +'<button class="iconbtn" title="ویرایش" onclick="event.stopPropagation();groupForm(\''+g.id+'\')">✏️</button>'
      +'<button class="iconbtn red" title="حذف" onclick="event.stopPropagation();delGroup(\''+g.id+'\')">🗑</button></div>';
  }).join('');
  h+=wallSectionHtml();
  return h;
}
function viewGroupDetail(id){
  var g=groupById(id); if(!g) return '<div class="empty">گروه پیدا نشد.</div>';
  var acts=groupActs(id), av=groupAvg(id);
  var h='<button class="btn soft small" onclick="detailGroup=null;render()">← بازگشت به فهرست گروه‌ها</button>';
  h+='<div class="heroStu"><div class="bigava">👥</div><div style="flex:1;min-width:0"><div class="nm2">'+esc(g.name)+'</div>'
    +'<div class="meta2">'+fa((g.memberIds||[]).length)+' عضو · '+fa(acts.length)+' فعالیت ثبت‌شده</div>'
    +(g.note?'<div class="meta2">📌 '+esc(g.note)+'</div>':'')
    +'</div></div>';
  h+='<div class="btnrow" style="margin:0 0 12px"><button class="btn" onclick="gactForm(\''+g.id+'\')">➕ ثبت فعالیت گروه</button><button class="btn ghost" onclick="groupForm(\''+g.id+'\')">✏️ ویرایش گروه</button><button class="btn danger" onclick="delGroup(\''+g.id+'\')">🗑 حذف گروه</button></div>';
  h+='<div class="stats">'
    +'<div class="stat"><div class="v" style="font-size:17px">'+faLevel(av)+'</div><div class="l">میانگین سطح فعالیت‌ها</div></div>'
    +'<div class="stat"><div class="v">'+fa(acts.length)+'</div><div class="l">تعداد فعالیت</div></div>'
    +'<div class="stat"><div class="v">'+fa((g.memberIds||[]).length)+'</div><div class="l">تعداد اعضا</div></div>'
    +'</div>';
  h+='<div class="panel"><h3>👧 اعضای گروه</h3>';
  var mem=(g.memberIds||[]).map(function(mid){ return studentById(mid); }).filter(Boolean);
  if(!mem.length) h+='<p class="hint">هنوز عضوی انتخاب نشده است؛ از «ویرایش گروه» اعضا را اضافه کنید.</p>';
  else h+=mem.map(function(s){ return '<div class="rowitem" onclick="studentPopup(\''+s.id+'\')"><div class="avatar">'+avatarHtml(s)+'</div><div class="grow"><div class="nm">'+esc(s.name)+' '+esc(s.family)+'</div><div class="meta">نام پدر: '+esc(s.father||'—')+' · میانگین: '+faLevel(studentAvg(s.id))+'</div></div></div>'; }).join('');
  h+='</div>';
  h+='<div class="panel"><h3>⭐ فعالیت‌های گروه</h3>';
  if(!acts.length) h+='<p class="hint">هنوز فعالیتی برای این گروه ثبت نشده است.</p>';
  else h+=acts.slice().reverse().map(function(a){
    return '<div class="rowitem"><div class="grow"><div class="nm">'+esc(a.title)+'</div><div class="meta">'+esc(a.date||'')+((a.score!==null&&a.score!==undefined&&a.score!=='')?' · سطح: '+scoreLabel(a.score):' · بدون نمره')+(a.note?' · '+esc(a.note):'')+'</div></div>'
      +'<button class="iconbtn" title="ویرایش" onclick="gactForm(\''+g.id+'\',\''+a.id+'\')">✏️</button>'
      +'<button class="iconbtn red" title="حذف" onclick="delGact(\''+a.id+'\')">🗑</button></div>';
  }).join('');
  h+='</div>';
  return h;
}
function groupForm(id){
  var g=id?groupById(id):null;
  var mem=g?(g.memberIds||[]):[];
  openDlg(dlgHead(g?'✏️ ویرایش گروه':'➕ گروه جدید')
    +field('g_name','نام گروه *',g?g.name:'','مثلاً: گروه خورشید')
    +'<label class="f" for="g_note">یادداشت</label><textarea id="g_note" rows="2" placeholder="توضیحی دربارهٔ گروه…">'+esc(g?g.note||'':'')+'</textarea>'
    +'<label class="f">اعضای گروه (هر دانش‌آموز می‌تواند در چند گروه باشد)</label>'
    +(db.students.length?'<div class="scoregrid">'+db.students.map(function(s){ return '<div class="srow"><span class="sname">'+esc(s.name)+' '+esc(s.family)+'</span><input type="checkbox" class="gmem" value="'+s.id+'" style="width:auto;flex:none" '+(mem.indexOf(s.id)>=0?'checked':'')+'></div>'; }).join('')+'</div>':'<p class="hint">هنوز دانش‌آموزی ثبت نشده است.</p>')
    +'<div class="btnrow"><button class="btn" onclick="saveGroup('+(g?'\''+g.id+'\'':'null')+')">💾 ذخیره</button><button class="btn soft" onclick="closeDlg()">انصراف</button></div>');
  dlgCommit=silentFormSave(function(){ saveGroup(g?g.id:null); });
}
function saveGroup(id){
  var name=document.getElementById('g_name').value.trim();
  if(!name){ toast('نام گروه لازم است',true); return; }
  var mem=[]; document.querySelectorAll('.gmem').forEach(function(c){ if(c.checked) mem.push(c.value); });
  var note=document.getElementById('g_note').value.trim();
  if(!Array.isArray(db.groups)) db.groups=[];
  if(id){ var g=groupById(id); if(!g) return; g.name=name; g.note=note; g.memberIds=mem; }
  else{ db.groups.push({id:uid(),name:name,memberIds:mem,note:note}); }
  saveDb(); closeDlg(); render(); toast('ذخیره شد ✅');
}
function delGroup(id){
  var g=groupById(id); if(!g) return;
  if(!confirm('گروه «'+g.name+'» و همهٔ فعالیت‌هایش حذف شود؟')) return;
  db.groups=(db.groups||[]).filter(function(x){ return x.id!==id; });
  db.gacts=(db.gacts||[]).filter(function(x){ return x.groupId!==id; });
  if(detailGroup===id) detailGroup=null;
  saveDb(); render(); toast('حذف شد');
}
function gactForm(gid,aid){
  var a=aid?(db.gacts||[]).filter(function(x){ return x.id===aid; })[0]:null;
  openDlg(dlgHead(a?'✏️ ویرایش فعالیت گروه':'➕ ثبت فعالیت گروه')
    +field('ga_title','عنوان فعالیت *',a?a.title:'','مثلاً: ارائهٔ گروهی درس علوم')
    +dateField('ga_date','تاریخ',a?a.date:'')
    +'<label class="f" for="ga_score">سطح فعالیت (اختیاری)</label><select id="ga_score"><option value="">بدون نمره</option>'+LEVEL_LIST.map(function(lv){ return '<option value="'+lv+'"'+(a&&a.score===lv?' selected':'')+'>'+LEVELS[lv]+'</option>'; }).join('')+'</select>'
    +'<label class="f" for="ga_note">یادداشت</label><textarea id="ga_note" rows="2" placeholder="توضیح فعالیت…">'+esc(a?a.note||'':'')+'</textarea>'
    +'<div class="btnrow"><button class="btn" onclick="saveGact(\''+gid+'\','+(a?'\''+a.id+'\'':'null')+')">💾 ذخیره</button><button class="btn soft" onclick="closeDlg()">انصراف</button></div>');
  dlgCommit=silentFormSave(function(){ saveGact(gid,a?a.id:null); });
}
function saveGact(gid,aid){
  var title=document.getElementById('ga_title').value.trim();
  if(!title){ toast('عنوان فعالیت لازم است',true); return; }
  var raw=document.getElementById('ga_score').value, score=(raw===''?null:parseInt(raw,10));
  var data={groupId:gid,date:document.getElementById('ga_date').value.trim(),title:title,score:score,note:document.getElementById('ga_note').value.trim()};
  if(!Array.isArray(db.gacts)) db.gacts=[];
  if(aid){ var a=(db.gacts||[]).filter(function(x){ return x.id===aid; })[0]; if(!a) return; Object.keys(data).forEach(function(k){ a[k]=data[k]; }); }
  else{ data.id=uid(); db.gacts.push(data); }
  saveDb(); closeDlg(); render(); toast('ذخیره شد ✅');
}
function delGact(id){ if(!confirm('این فعالیت حذف شود؟')) return; db.gacts=(db.gacts||[]).filter(function(x){ return x.id!==id; }); saveDb(); render(); toast('حذف شد'); }

/* ===== روزنامهٔ دیواری کلاس ===== */
function wallById(id){ var ws=db.wallnews||[]; for(var i=0;i<ws.length;i++) if(ws[i].id===id) return ws[i]; return null; }
function wallSorted(){ return (db.wallnews||[]).slice().sort(function(a,b){ var ka=dateKey(a.date),kb=dateKey(b.date); if(ka<kb) return -1; if(ka>kb) return 1; return 0; }); }
function wallForStudent(sid){
  var out=[];
  (db.wallnews||[]).forEach(function(w){ (w.items||[]).forEach(function(it){ if((it.studentIds||[]).indexOf(sid)>=0) out.push({issueTitle:w.title,date:w.date,head:it.head,note:it.note||''}); }); });
  return out;
}
function wallSectionHtml(){
  var h='<h2 class="sec">📰 روزنامه دیواری</h2>';
  h+='<button class="btn block fab" onclick="wallForm()">➕ شمارهٔ جدید</button>';
  var ws=wallSorted();
  if(!ws.length) h+='<div class="empty"><span class="big">📰</span>هنوز شماره‌ای از روزنامه دیواری ساخته نشده است.</div>';
  else h+=ws.slice().reverse().map(function(w){
    return '<div class="rowitem" onclick="openWall(\''+w.id+'\')"><div class="grow"><div class="nm">📰 '+esc(w.title)+'</div><div class="meta">'+esc(w.date||'')+' · '+fa((w.items||[]).length)+' بخش · '+(w.status==='done'?'<span class="badge green">منتشر شد</span>':'<span class="badge">در حال آماده‌سازی</span>')+'</div></div>'
      +'<button class="iconbtn" title="ویرایش" onclick="event.stopPropagation();wallForm(\''+w.id+'\')">✏️</button>'
      +'<button class="iconbtn red" title="حذف" onclick="event.stopPropagation();delWall(\''+w.id+'\')">🗑</button></div>';
  }).join('');
  return h;
}
function openWall(id){ detailWall=id; render(); scrollMainTop(); }
function viewWallDetail(id){
  var w=wallById(id); if(!w) return '<div class="empty">این شماره پیدا نشد.</div>';
  var h='<button class="btn soft small" onclick="detailWall=null;render()">← بازگشت به گروه‌ها و روزنامه دیواری</button>';
  h+='<div class="heroStu"><div class="bigava">📰</div><div style="flex:1;min-width:0"><div class="nm2">'+esc(w.title)+'</div>'
    +'<div class="meta2">'+esc(w.date||'')+' · '+fa((w.items||[]).length)+' بخش · '+(w.status==='done'?'منتشر شد ✅':'در حال آماده‌سازی')+'</div></div></div>';
  h+='<div class="btnrow" style="margin:0 0 12px"><button class="btn" onclick="wallItemForm(\''+w.id+'\')">➕ افزودن بخش</button>'
    +(w.status==='done'?'<button class="btn ghost" onclick="toggleWallStatus(\''+w.id+'\')">↩ برگردان به آماده‌سازی</button>':'<button class="btn ghost" onclick="toggleWallStatus(\''+w.id+'\')">✅ منتشر شد</button>')
    +'<button class="btn danger" onclick="delWall(\''+w.id+'\')">🗑 حذف شماره</button></div>';
  h+='<div class="panel"><h3>🧩 بخش‌های این شماره</h3>';
  if(!(w.items||[]).length) h+='<p class="hint">هنوز بخشی اضافه نشده است؛ با «افزودن بخش» عنوان هر قسمت و نام مشارکت‌کننده‌ها را بنویسید.</p>';
  else h+=(w.items||[]).map(function(it){
    var names=(it.studentIds||[]).map(function(sid){ var s=studentById(sid); return s?esc(s.name+' '+s.family):''; }).filter(Boolean);
    var whoLine=[it.who?esc(it.who):''].concat(names).filter(Boolean).join('، ');
    return '<div class="rowitem"><div class="grow"><div class="nm">'+esc(it.head)+'</div><div class="meta">'+(whoLine?'مشارکت: '+whoLine:'')+(it.note?' · '+esc(it.note):'')+'</div></div>'
      +'<button class="iconbtn" title="ویرایش" onclick="wallItemForm(\''+w.id+'\',\''+it.id+'\')">✏️</button>'
      +'<button class="iconbtn red" title="حذف" onclick="delWallItem(\''+w.id+'\',\''+it.id+'\')">🗑</button></div>';
  }).join('');
  h+='</div>';
  return h;
}
function wallForm(id){
  var w=id?wallById(id):null;
  openDlg(dlgHead(w?'✏️ ویرایش شماره':'➕ شمارهٔ جدید روزنامه دیواری')
    +field('w_title','عنوان / موضوع شماره *',w?w.title:'','مثلاً: شمارهٔ ۳ — هفتهٔ کتاب')
    +dateField('w_date','تاریخ',w?w.date:'')
    +'<div class="btnrow"><button class="btn" onclick="saveWall('+(w?'\''+w.id+'\'':'null')+')">💾 ذخیره</button><button class="btn soft" onclick="closeDlg()">انصراف</button></div>');
  dlgCommit=silentFormSave(function(){ saveWall(w?w.id:null); });
}
function saveWall(id){
  var title=document.getElementById('w_title').value.trim();
  if(!title){ toast('عنوان شماره لازم است',true); return; }
  var date=document.getElementById('w_date').value.trim();
  if(!Array.isArray(db.wallnews)) db.wallnews=[];
  if(id){ var w=wallById(id); if(!w) return; w.title=title; w.date=date; }
  else{ var nw={id:uid(),date:date,title:title,items:[],status:'prep'}; db.wallnews.push(nw); detailWall=nw.id; }
  saveDb(); closeDlg(); render(); toast('ذخیره شد ✅');
}
function delWall(id){
  var w=wallById(id); if(!w) return;
  if(!confirm('شمارهٔ «'+w.title+'» روزنامه دیواری حذف شود؟')) return;
  db.wallnews=(db.wallnews||[]).filter(function(x){ return x.id!==id; });
  if(detailWall===id) detailWall=null;
  saveDb(); render(); toast('حذف شد');
}
function toggleWallStatus(id){ var w=wallById(id); if(!w) return; w.status=(w.status==='done')?'prep':'done'; saveDb(); render(); toast(w.status==='done'?'منتشر شد ✅':'به آماده‌سازی برگشت'); }
function wallItemForm(wid,iid){
  var w=wallById(wid); if(!w) return;
  var it=iid?(w.items||[]).filter(function(x){ return x.id===iid; })[0]:null;
  var sel=it?(it.studentIds||[]):[];
  openDlg(dlgHead(it?'✏️ ویرایش بخش':'➕ بخش جدید — '+esc(w.title))
    +field('wi_head','عنوان بخش *',it?it.head:'','مثلاً: شعر و ادبیات')
    +field('wi_who','نام مشارکت‌کننده (متن آزاد)',it?it.who:'','مثلاً: گروه خورشید')
    +'<label class="f">دانش‌آموزان مشارکت‌کننده</label>'
    +(db.students.length?'<div class="scoregrid">'+db.students.map(function(s){ return '<div class="srow"><span class="sname">'+esc(s.name)+' '+esc(s.family)+'</span><input type="checkbox" class="wimem" value="'+s.id+'" style="width:auto;flex:none" '+(sel.indexOf(s.id)>=0?'checked':'')+'></div>'; }).join('')+'</div>':'<p class="hint">هنوز دانش‌آموزی ثبت نشده است.</p>')
    +'<label class="f" for="wi_note">یادداشت</label><textarea id="wi_note" rows="2" placeholder="توضیح بخش…">'+esc(it?it.note||'':'')+'</textarea>'
    +'<div class="btnrow"><button class="btn" onclick="saveWallItem(\''+wid+'\','+(it?'\''+it.id+'\'':'null')+')">💾 ذخیره</button><button class="btn soft" onclick="closeDlg()">انصراف</button></div>');
  dlgCommit=silentFormSave(function(){ saveWallItem(wid,it?it.id:null); });
}
function saveWallItem(wid,iid){
  var w=wallById(wid); if(!w) return;
  var head=document.getElementById('wi_head').value.trim();
  if(!head){ toast('عنوان بخش لازم است',true); return; }
  var mem=[]; document.querySelectorAll('.wimem').forEach(function(c){ if(c.checked) mem.push(c.value); });
  var data={head:head,who:document.getElementById('wi_who').value.trim(),studentIds:mem,note:document.getElementById('wi_note').value.trim()};
  if(!Array.isArray(w.items)) w.items=[];
  if(iid){ var it=w.items.filter(function(x){ return x.id===iid; })[0]; if(!it) return; Object.keys(data).forEach(function(k){ it[k]=data[k]; }); }
  else{ data.id=uid(); w.items.push(data); }
  saveDb(); closeDlg(); render(); toast('ذخیره شد ✅');
}
function delWallItem(wid,iid){ if(!confirm('این بخش حذف شود؟')) return; var w=wallById(wid); if(!w) return; w.items=(w.items||[]).filter(function(x){ return x.id!==iid; }); saveDb(); render(); toast('حذف شد'); }

/* ===== آزمونک‌ها ===== */
function quizById(id){ var qs=db.quizzes||[]; for(var i=0;i<qs.length;i++) if(qs[i].id===id) return qs[i]; return null; }
function quizzesSorted(){ return (db.quizzes||[]).slice().sort(function(a,b){ var ka=dateKey(a.date),kb=dateKey(b.date); if(ka<kb) return -1; if(ka>kb) return 1; return 0; }); }
function qScoreOf(qid,sid){ var m=(db.qscores||{})[qid]; if(!m) return null; var v=m[sid]; return (v===null||v===undefined||v==='')?null:Number(v); }
function quizScores(qid){ var out=[]; db.students.forEach(function(s){ var v=qScoreOf(qid,s.id); if(v!==null) out.push(v); }); return out; }
function quizAvg(qid){ return avgOf(quizScores(qid)); }
function studentQuizEntries(sid){ var out=[]; quizzesSorted().forEach(function(q){ var v=qScoreOf(q.id,sid); if(v!==null) out.push({quiz:q,score:v}); }); return out; }
function studentQuizAvg(sid){ return avgOf(studentQuizEntries(sid).map(function(x){ return x.score; })); }
function quizzesSectionHtml(){
  var h='<h2 class="sec">آزمونک‌ها</h2>';
  h+='<p class="guide">💡 آزمونک‌ها و سؤال‌های کلاسی اینجاست؛ با «ثبت نتایج» همهٔ کلاس در یک صفحه نمره می‌گیرند و نتیجه خودکار در کارتابل هر دانش‌آموز می‌نشیند. این نمره‌ها در میانگین آزمون‌های رسمی حساب نمی‌شوند.</p>';
  h+='<button class="btn block fab" onclick="quizForm()">➕ آزمونک جدید</button>';
  var qs=quizzesSorted();
  if(!qs.length) h+='<div class="empty"><span class="big">❓</span>هنوز آزمونکی ثبت نشده است.</div>';
  else h+=qs.map(function(q){
    var n=quizScores(q.id).length, av=quizAvg(q.id);
    return '<div class="rowitem"><div class="grow"><div class="nm">'+esc(q.title)+'</div><div class="meta"><span class="badge">'+esc(q.subject)+'</span> '+esc(q.date||'')+' · '+fa(n)+' نفر شرکت کرده · میانگین: '+faLevel(av)+'</div></div>'
      +'<button class="btn small" onclick="quizGrid(\''+q.id+'\')">ثبت نتایج</button>'
      +'<button class="iconbtn" title="ویرایش" onclick="quizForm(\''+q.id+'\')">✏️</button>'
      +'<button class="iconbtn red" title="حذف" onclick="delQuiz(\''+q.id+'\')">🗑</button></div>';
  }).join('');
  return h;
}
function quizForm(id){
  var q=id?quizById(id):null;
  openDlg(dlgHead(q?'✏️ ویرایش آزمونک':'➕ آزمونک جدید')
    +field('q_title','عنوان آزمونک *',q?q.title:'','مثلاً: آزمونک ضرب فصل ۳')
    +'<label class="f" for="q_subject">درس</label><select id="q_subject">'+subjectOptions(q?q.subject:'ریاضی')+'</select>'
    +field('q_subfree','یا نام درس دلخواه',q&&(SUBJECTS.indexOf(q.subject)<0)?q.subject:'','اگر در فهرست نیست، اینجا بنویسید')
    +dateField('q_date','تاریخ',q?q.date:'')
    +'<div class="btnrow"><button class="btn" onclick="saveQuiz('+(q?'\''+q.id+'\'':'null')+')">💾 ذخیره</button><button class="btn soft" onclick="closeDlg()">انصراف</button></div>');
  dlgCommit=silentFormSave(function(){ saveQuiz(q?q.id:null); });
}
function saveQuiz(id){
  var title=document.getElementById('q_title').value.trim();
  if(!title){ toast('عنوان آزمونک لازم است',true); return; }
  var free=document.getElementById('q_subfree').value.trim();
  var data={title:title,subject:free||document.getElementById('q_subject').value,date:document.getElementById('q_date').value.trim()};
  if(!Array.isArray(db.quizzes)) db.quizzes=[];
  if(!db.qscores) db.qscores={};
  if(id){ var q=quizById(id); if(!q) return; Object.keys(data).forEach(function(k){ q[k]=data[k]; }); }
  else{ data.id=uid(); db.quizzes.push(data); if(!db.qscores[data.id]) db.qscores[data.id]={}; }
  saveDb(); closeDlg(); render(); toast('ذخیره شد ✅');
}
function delQuiz(id){
  var q=quizById(id); if(!q) return;
  if(!confirm('آزمونک «'+q.title+'» و نتایجش حذف شود؟')) return;
  db.quizzes=(db.quizzes||[]).filter(function(x){ return x.id!==id; });
  if(db.qscores) delete db.qscores[id];
  saveDb(); render(); toast('حذف شد');
}
function quizGrid(qid){
  var q=quizById(qid); if(!q) return;
  if(!db.students.length){ toast('اول دانش‌آموزان را ثبت کنید',true); return; }
  gridSel={};
  db.students.forEach(function(s){ var v=qScoreOf(qid,s.id); if(v!==null) gridSel[s.id]=v; });
  var rows=db.students.map(function(s){
    return '<div class="srow"><label style="display:flex;align-items:center;gap:6px"><input class="bulkScorePick" type="checkbox" value="'+s.id+'" style="width:auto"> <span class="sname">'+esc(s.name)+' '+esc(s.family)+'</span></label>'+lvlChipsHtml('qscore',s.id,gridSel[s.id])+'</div>';
  }).join('');
  openDlg(dlgHead('❓ ثبت نتایج — '+esc(q.title))
    +'<p class="hint">'+esc(q.subject)+' · '+esc(q.date||'')+' · برای هر دانش‌آموز یک سطح بزنید؛ لمس دوبارهٔ همان سطح = شرکت نکرده. با بستن پنجره هم خودکار ذخیره می‌شود.</p>'
    +'<div class="formgrid" style="margin:8px 0"><div><label class="f" for="bulkScoreLevel">سطح مشترک برای افراد انتخاب‌شده</label><select id="bulkScoreLevel" onchange="bulkApplyGridLevel(\'qscore\',this.value)"><option value="">انتخاب سطح</option><option value="4">خیلی خوب</option><option value="3">خوب</option><option value="2">قابل قبول</option><option value="1">نیازمند تلاش</option></select></div><div><button class="btn soft" onclick="bulkPickAllScores(true)">انتخاب همه</button> <button class="btn soft" onclick="bulkPickAllScores(false)">لغو انتخاب</button></div></div>'
    +'<div class="scoregrid">'+rows+'</div>'
    +'<div class="btnrow"><button class="btn" onclick="saveQuizScores(\''+qid+'\')">💾 ذخیرهٔ نتایج همه</button><button class="btn soft" onclick="closeDlg()">انصراف</button></div>');
  var sel=gridSel;
  dlgCommit=function(){ writeQuizScores(qid,sel); saveDb(); };
}
function writeQuizScores(qid,sel){
  if(!sel) return;
  if(!db.qscores) db.qscores={};
  var m=db.qscores[qid]||(db.qscores[qid]={});
  db.students.forEach(function(s){ if(sel[s.id]) m[s.id]=sel[s.id]; else delete m[s.id]; });
}
function saveQuizScores(qid){
  writeQuizScores(qid,gridSel);
  gridSel=null;
  saveDb(); closeDlg(); render(); toast('نتایج آزمونک ذخیره شد ✅');
}

/* ===== فعالیت‌های ویژهٔ دانش‌آموز (خارج از روال کلاس) ===== */
function studentActs(sid){ return (db.acts||[]).filter(function(a){ return a.studentId===sid; }).slice().sort(function(a,b){ var ka=dateKey(a.date),kb=dateKey(b.date); if(ka<kb) return 1; if(ka>kb) return -1; return 0; }); }
function actRowHtml(a){
  return '<div class="rowitem"><div class="grow"><div class="nm">'+esc(a.title)+'</div><div class="meta">'+esc(a.date||'')+(a.note?' · '+esc(a.note):'')+'</div></div>'
    +'<button class="iconbtn" title="ویرایش" onclick="studentActForm(\''+a.studentId+'\',\''+a.id+'\')">✏️</button>'
    +'<button class="iconbtn red" title="حذف" onclick="delStudentAct(\''+a.id+'\')">🗑</button></div>';
}
function studentActForm(sid,aid){
  var s=studentById(sid); if(!s) return;
  var a=aid?(db.acts||[]).filter(function(x){ return x.id===aid; })[0]:null;
  openDlg(dlgHead((a?'✏️ ویرایش فعالیت':'➕ ثبت فعالیت')+' — '+esc(s.name)+' '+esc(s.family))
    +field('sa_title','عنوان فعالیت *',a?a.title:'','مثلاً: کمک در برگزاری مراسم صبحگاه')
    +dateField('sa_date','تاریخ',a?a.date:'')
    +'<label class="f" for="sa_note">توضیحات</label><textarea id="sa_note" rows="3" placeholder="چه کاری انجام داد…">'+esc(a?a.note||'':'')+'</textarea>'
    +'<div class="btnrow"><button class="btn" onclick="saveStudentAct(\''+sid+'\','+(a?'\''+a.id+'\'':'null')+')">💾 ذخیره</button><button class="btn soft" onclick="closeDlg()">انصراف</button></div>');
  dlgCommit=silentFormSave(function(){ saveStudentAct(sid,a?a.id:null); });
}
function saveStudentAct(sid,aid){
  var title=document.getElementById('sa_title').value.trim();
  if(!title){ toast('عنوان فعالیت لازم است',true); return; }
  var data={studentId:sid,date:document.getElementById('sa_date').value.trim(),title:title,note:document.getElementById('sa_note').value.trim()};
  if(!Array.isArray(db.acts)) db.acts=[];
  if(aid){ var a=(db.acts||[]).filter(function(x){ return x.id===aid; })[0]; if(!a) return; Object.keys(data).forEach(function(k){ a[k]=data[k]; }); }
  else{ data.id=uid(); db.acts.push(data); }
  saveDb(); closeDlg(); render(); toast('ذخیره شد ✅');
}
function delStudentAct(id){ if(!confirm('این فعالیت حذف شود؟')) return; db.acts=(db.acts||[]).filter(function(x){ return x.id!==id; }); saveDb(); render(); toast('حذف شد'); }

/* ===== ثبت رفتار و قوانین کلاسی ===== */
var BEH_TAGS=['نظم و انضباط','همکاری با دوستان','کمک به همکلاسی‌ها','تلاش و پشتکار','رفتار مثبت','بی‌توجهی به قوانین کلاس','ایجاد بی‌نظمی','دیر رسیدن به کلاس'];
var behKindSel='pos';
function studentBehavior(sid){ return (db.behavior||[]).filter(function(b){ return b.studentId===sid; }).slice().sort(function(a,b){ var ka=dateKey(a.date),kb=dateKey(b.date); if(ka<kb) return 1; if(ka>kb) return -1; return 0; }); }
function behaviorRowHtml(b){
  return '<div class="rowitem"><div class="grow"><div class="nm">'+(b.kind==='pos'?'🌟 ':'⚠️ ')+esc(b.tag)+'</div><div class="meta">'+esc(b.date||'')+(b.note?' · '+esc(b.note):'')+'</div></div>'
    +'<button class="iconbtn" title="ویرایش" onclick="behaviorForm(\''+b.studentId+'\',\''+b.id+'\')">✏️</button>'
    +(b.kind==='pos'?'':'<button class="iconbtn red beh-del" type="button" title="حذف این مورد" aria-label="حذف این مورد" onclick="delBehavior(\''+b.id+'\')">×</button>')+'</div>';
}
function behKindPick(btn){ behKindSel=btn.getAttribute('data-beh-kind'); document.querySelectorAll('#behKind .chip').forEach(function(c){ c.classList.toggle('on',c===btn); }); }
function behaviorForm(sid,bid){
  var s=studentById(sid); if(!s) return;
  var b=bid?(db.behavior||[]).filter(function(x){ return x.id===bid; })[0]:null;
  behKindSel=b?b.kind:'pos';
  openDlg(dlgHead((b?'✏️ ویرایش رفتار':'➕ ثبت رفتار')+' — '+esc(s.name)+' '+esc(s.family))
    +'<label class="f">نوع رفتار</label><div class="chips" id="behKind">'
    +'<button type="button" class="chip'+(behKindSel==='pos'?' on':'')+'" data-beh-kind="pos" onclick="behKindPick(this)">🌟 مثبت</button>'
    +'<button type="button" class="chip'+(behKindSel==='neg'?' on':'')+'" data-beh-kind="neg" onclick="behKindPick(this)">⚠️ منفی</button></div>'
    +'<label class="f" for="beh_tag">عنوان / برچسب</label><select id="beh_tag">'+BEH_TAGS.map(function(t){ return '<option value="'+esc(t)+'"'+(b&&b.tag===t?' selected':'')+'>'+esc(t)+'</option>'; }).join('')+'</select>'
    +field('beh_tagfree','یا برچسب دلخواه',b&&(BEH_TAGS.indexOf(b.tag)<0)?b.tag:'','اگر در فهرست نیست، اینجا بنویسید')
    +dateField('beh_date','تاریخ',b?b.date:'')
    +'<label class="f" for="beh_note">توضیحات</label><textarea id="beh_note" rows="2" placeholder="چه اتفاقی افتاد…">'+esc(b?b.note||'':'')+'</textarea>'
    +'<div class="btnrow"><button class="btn" onclick="saveBehavior(\''+sid+'\','+(b?'\''+b.id+'\'':'null')+')">💾 ذخیره</button><button class="btn soft" onclick="closeDlg()">انصراف</button></div>');
  dlgCommit=silentFormSave(function(){ saveBehavior(sid,b?b.id:null); });
}
function saveBehavior(sid,bid){
  var free=document.getElementById('beh_tagfree').value.trim();
  var data={studentId:sid,kind:behKindSel,tag:free||document.getElementById('beh_tag').value,date:document.getElementById('beh_date').value.trim(),note:document.getElementById('beh_note').value.trim()};
  if(!Array.isArray(db.behavior)) db.behavior=[];
  if(bid){ var b=db.behavior.filter(function(x){ return x.id===bid; })[0]; if(!b) return; Object.keys(data).forEach(function(k){ b[k]=data[k]; }); }
  else{ data.id=uid(); db.behavior.push(data); }
  saveDb(); closeDlg(); render(); toast('ذخیره شد ✅');
}
function delBehavior(id){ if(!confirm('این رفتار حذف شود؟')) return; db.behavior=(db.behavior||[]).filter(function(x){ return x.id!==id; }); saveDb(); render(); toast('حذف شد'); }

/* ===== دیدار با اولیاء ===== */
function studentMeetings(sid){ return (db.meetings||[]).filter(function(m){ return m.studentId===sid; }).slice().sort(function(a,b){ var ka=dateKey(a.date),kb=dateKey(b.date); if(ka<kb) return 1; if(ka>kb) return -1; return 0; }); }
function meetingRowHtml(m){
  return '<div class="rowitem"><div class="grow"><div class="nm">'+esc(m.topic)+'</div><div class="meta">'+esc(m.date||'')+(m.result?' · نتیجه: '+esc(m.result):'')+'</div></div>'
    +'<button class="iconbtn" title="ویرایش" onclick="meetingForm(\''+m.studentId+'\',\''+m.id+'\')">✏️</button>'
    +'<button class="iconbtn red" title="حذف" onclick="delMeeting(\''+m.id+'\')">🗑</button></div>';
}
function meetingForm(sid,mid){
  var s=studentById(sid); if(!s) return;
  var m=mid?(db.meetings||[]).filter(function(x){ return x.id===mid; })[0]:null;
  openDlg(dlgHead((m?'✏️ ویرایش دیدار':'➕ ثبت دیدار با اولیاء')+' — '+esc(s.name)+' '+esc(s.family))
    +dateField('mt_date','تاریخ دیدار',m?m.date:'')
    +field('mt_topic','موضوع دیدار *',m?m.topic:'','مثلاً: بررسی پیشرفت درسی')
    +'<label class="f" for="mt_result">نتیجه و جمع‌بندی</label><textarea id="mt_result" rows="3" placeholder="چه قرار شد و چه نتیجه‌ای داشت…">'+esc(m?m.result||'':'')+'</textarea>'
    +'<div class="btnrow"><button class="btn" onclick="saveMeeting(\''+sid+'\','+(m?'\''+m.id+'\'':'null')+')">💾 ذخیره</button><button class="btn soft" onclick="closeDlg()">انصراف</button></div>');
  dlgCommit=silentFormSave(function(){ saveMeeting(sid,m?m.id:null); });
}
function saveMeeting(sid,mid){
  var topic=document.getElementById('mt_topic').value.trim();
  if(!topic){ toast('موضوع دیدار لازم است',true); return; }
  var data={studentId:sid,date:document.getElementById('mt_date').value.trim(),topic:topic,result:document.getElementById('mt_result').value.trim()};
  if(!Array.isArray(db.meetings)) db.meetings=[];
  if(mid){ var m=db.meetings.filter(function(x){ return x.id===mid; })[0]; if(!m) return; Object.keys(data).forEach(function(k){ m[k]=data[k]; }); }
  else{ data.id=uid(); db.meetings.push(data); }
  saveDb(); closeDlg(); render(); toast('ذخیره شد ✅');
}
function delMeeting(id){ if(!confirm('این دیدار حذف شود؟')) return; db.meetings=(db.meetings||[]).filter(function(x){ return x.id!==id; }); saveDb(); render(); toast('حذف شد'); }
