'use strict';
/* ===== دانش‌آموزان ===== */
/* فیلتر و رندر کرکرهٔ دانش‌آموز — فهرست دانش‌آموزان فقط یک جا هست: همین تب دانش‌آموزان. */
function filterStudents(q){
  var t=(q||'').trim(), qq=enDigits(t);
  return db.students.filter(function(s){ var full=(s.name+' '+s.family); return !qq||enDigits(full).indexOf(qq)>=0||full.indexOf(t)>=0; });
}
function stuAccRowHtml(s){
  var av=studentAvg(s.id), open=openStuAcc===s.id;
  var row='<div class="rowitem'+(open?' accOpen':'')+'" data-sturow="'+s.id+'" onclick="toggleStuAcc(\''+s.id+'\')"><div class="avatar">'+avatarHtml(s)+'</div><div class="grow"><div class="nm">'+esc(s.name)+' '+esc(s.family)+'</div><div class="meta">'+(s.father?'نام پدر: '+esc(s.father)+' · ':'')+'میانگین: '+faLevel(av)+'</div></div><button class="iconbtn" title="ویرایش" onclick="event.stopPropagation();studentForm(\''+s.id+'\')">✏️</button><span class="accArrow'+(open?' open':'')+'">▾</span></div>';
  if(open) row+='<div class="stuAcc">'+studentStatusInner(s.id,false)+'</div>';
  return row;
}
function viewStudents(){
  var h='<p class="guide">💡 راهنما: نام دانش‌آموزان کلاس را اینجا ثبت کنید. روی نام هر دانش‌آموز بزنید تا وضعیتش همان‌جا باز شود؛ از کادر جستجو هم می‌توانید سریع پیدایش کنید.</p>';
  h+='<div class="searchbar"><input id="stuSearch" type="search" placeholder="🔍 جستجوی نام دانش‌آموز…" value="'+esc(studentQuery)+'"></div>';
  h+='<button class="btn block fab" onclick="studentForm()">➕ افزودن دانش‌آموز</button>';
  h+='<div class="btnrow" style="margin:0 0 12px"><button class="btn soft" onclick="printStudents()">🖨 چاپ فهرست</button><button class="btn soft" onclick="exportExcel()">📊 خروجی اکسل</button></div>';
  var list=filterStudents(studentQuery);
  if(!db.students.length) h+='<div class="empty"><span class="big">👧</span>هنوز دانش‌آموزی ثبت نشده است.<br>با دکمهٔ بالا، اولین دانش‌آموز را اضافه کنید.</div>';
  else if(!list.length) h+='<div class="empty">دانش‌آموزی با این نام پیدا نشد.</div>';
  else h+=list.map(stuAccRowHtml).join('');
  return h;
}
function openStudent(id){ detailStudent=id; if(curTab!=='students'){curTab='students';} render(); scrollMainTop(); }
function studentTrendInner(id){
  var subs=['همه']; db.exams.forEach(function(e){ if(subs.indexOf(e.subject)<0) subs.push(e.subject); });
  var chips=subs.map(function(x){ return '<button class="chip'+(stuSubject===x?' on':'')+'" data-stuchip="'+esc(x)+'">'+esc(x)+'</button>'; }).join('');
  var ex=examsSorted().filter(function(e){ return stuSubject==='همه'||e.subject===stuSubject; });
  var pts=ex.map(function(e){ return {e:e,v:scoreOf(e.id,id),ca:examAvg(e.id)}; }).filter(function(p){ return p.v!==null; });
  var head='<div class="chips">'+chips+'</div>';
  if(pts.length<2) return head+'<p class="hint">برای نمایش نمودار روند، دست‌کم نمرات دو آزمون لازم است.</p>';
  var W=320,H=150,pl=34,pr=10,pt=14,pb=24, iw=W-pl-pr, ih=H-pt-pb;
  var min=4,max=0; pts.forEach(function(p){ if(p.v<min)min=p.v; if(p.v>max)max=p.v; if(p.ca!==null){ if(p.ca<min)min=p.ca; if(p.ca>max)max=p.ca; } });
  min=Math.max(0,Math.floor(min-0.5)); max=Math.min(4,Math.ceil(max+0.5)); if(max-min<1){ max=min+1; }
  function X(i){ return pl+iw*(pts.length===1?0.5:i/(pts.length-1)); }
  function Y(v){ return pt+ih-(v-min)/(max-min)*ih; }
  var grid=''; for(var g=0;g<=2;g++){ var v=min+(max-min)*g/2, y=Y(v); grid+='<line x1="'+pl+'" y1="'+y+'" x2="'+(W-pr)+'" y2="'+y+'" stroke="#F7EBC8" stroke-width="1"/><text x="'+(pl-4)+'" y="'+(y+3)+'" font-size="9.5" text-anchor="end" fill="#9A7B68">'+faMean(v)+'</text>'; }
  var line=pts.map(function(p,i){ return X(i).toFixed(1)+','+Y(p.v).toFixed(1); }).join(' ');
  var caline=pts.map(function(p,i){ return p.ca===null?null:X(i).toFixed(1)+','+Y(p.ca).toFixed(1); }).filter(Boolean).join(' ');
  var dots=pts.map(function(p,i){ return '<circle cx="'+X(i)+'" cy="'+Y(p.v)+'" r="4" fill="var(--chart-student)"/><text x="'+X(i)+'" y="'+(Y(p.v)-8)+'" font-size="10.5" text-anchor="middle" fill="var(--chart-student)" font-weight="bold">'+fa(p.v)+'</text><text x="'+X(i)+'" y="'+(H-6)+'" font-size="9.5" text-anchor="middle" fill="#9A7B68">'+esc(p.e.date||'')+'</text>'; }).join('');
  var svg='<svg class="chart" viewBox="0 0 '+W+' '+H+'" role="img">'+grid
    +(caline?'<polyline points="'+caline+'" fill="none" stroke="var(--chart-class)" stroke-width="2" stroke-dasharray="5 4" stroke-linejoin="round"/>':'')
    +'<polyline points="'+line+'" fill="none" stroke="var(--chart-student)" stroke-width="2.5" stroke-linejoin="round" stroke-linecap="round"/>'+dots+'</svg>';
  return head+'<div class="legend"><span><i style="background:var(--chart-student)"></i>نمرهٔ دانش‌آموز</span><span><i style="background:var(--chart-class)"></i>میانگین کلاس در همان آزمون</span></div>'+svg;
}
function viewStudentDetail(id){
  var s=studentById(id); if(!s) return '<div class="empty">دانش‌آموز پیدا نشد.</div>';
  var es=studentEntries(id), av=studentAvg(id), ca=allScoresAvg(), att=attStats(id);
  var na=needsAttention().filter(function(x){ return x.student.id===id; })[0];
  var diff=(av!==null&&ca!==null)?Math.round((av-ca)*100)/100:null;
  var h='<button class="btn soft small" onclick="backToStuList()">← بازگشت به فهرست</button>';
  h+='<div class="heroStu">'+heroAvaHtml(s)
    +'<div style="flex:1;min-width:0"><div class="nm2">'+esc(s.name)+' '+esc(s.family)+'</div>'
    +'<div class="meta2">نام پدر: '+esc(s.father||'—')+' · کد دانش‌آموزی: '+esc(s.code||'—')+'</div>'
    +'<div class="meta2">تلفن ولی: '+esc(s.phone||'—')+(s.note?' · 📌 '+esc(s.note):'')+'</div>'
    +(function(){ var mg=groupsOfStudent(id); return mg.length?'<div class="meta2">👥 گروه‌ها: '+mg.map(function(g){ return esc(g.name); }).join('، ')+'</div>':''; })()
    +(na?'<div style="margin-top:6px"><span class="badge red">💗 نیازمند توجه: '+esc(na.reasons.join('، '))+'</span></div>':'<div style="margin-top:6px"><span class="badge green">وضعیت کلی خوب است 🌻</span></div>')
    +'</div></div>';
  h+='<div class="btnrow" style="margin:0 0 8px"><button class="btn" onclick="activityReport(\''+s.id+'\')">🖨 گزارش فعالیت</button><button class="btn soft" onclick="perfSheet(\''+s.id+'\')">📊 عملکرد</button><button class="btn soft" onclick="parentReport(\''+s.id+'\')">📄 گزارش والدین</button></div>';
  h+='<div class="btnrow" style="margin:0 0 8px"><button class="btn soft" onclick="parentMsg(\''+s.id+'\')">💬 پیام آماده برای والدین</button><button class="btn soft" onclick="descrepForm(\''+s.id+'\',1)">📋 کارنامهٔ توصیفی</button></div>';
  h+='<div class="btnrow" style="margin:0 0 12px"><button class="btn ghost" onclick="studentForm(\''+s.id+'\')">✏️ ویرایش</button><button class="btn danger" onclick="delStudent(\''+s.id+'\')">🗑 حذف</button></div>';
  var diffTxt='—', diffCls='';
  if(diff!==null){ if(diff>0){ diffTxt='▲ '+faMean(diff)+' بالاتر از کلاس'; diffCls='good'; } else if(diff<0){ diffTxt='▼ '+faMean(Math.abs(diff))+' پایین‌تر از کلاس'; diffCls='bad'; } else { diffTxt='هم‌سطح میانگین کلاس'; } }
  h+='<div class="stats">'
    +'<div class="stat"><div class="v '+statusOf(av)+'" style="font-size:17px">'+faLevel(av)+'</div><div class="l">میانگین کل</div></div>'
    +'<div class="stat"><div class="v sm '+diffCls+'">'+diffTxt+'</div><div class="l">جایگاه نسبت به کلاس</div></div>'
    +'<div class="stat"><div class="v '+(att.pct===null?'':att.pct>=90?'good':att.pct>=75?'mid':'bad')+'">'+(att.pct===null?'—':fa(att.pct)+'٪')+'</div><div class="l">درصد حضور</div></div>'
    +'<div class="stat"><div class="v '+(att.a?'bad':'')+'">'+fa(att.a)+'</div><div class="l">تعداد غیبت</div></div>'
    +'<div class="stat"><div class="v">'+fa(es.length)+'</div><div class="l">آزمون شرکت‌کرده</div></div>'
    +'</div>';
  var rows=subjectAvgs(id);
  h+='<div class="panel"><h3>📊 میانگین در هر درس</h3>';
  if(!rows.length) h+='<p class="hint">هنوز نمره‌ای ثبت نشده است.</p>';
  else h+='<div class="legend"><span><i style="background:var(--chart-student)"></i>'+esc(s.name)+'</span><span><i style="background:var(--chart-class)"></i>میانگین کلاس</span></div>'+subjectBarsSvg(rows,true);
  h+='</div>';
  h+='<div class="panel"><h3>📈 روند نمرات</h3>'+studentTrendInner(id)+'</div>';
  h+='<div class="panel"><h3>📝 همهٔ نمره‌ها</h3>';
  if(!es.length) h+='<p class="hint">هنوز برای این دانش‌آموز نمره‌ای ثبت نشده است.</p>';
  else{
    h+='<table class="grid"><tr><th>آزمون</th><th>درس</th><th>تاریخ</th><th class="num">سطح</th><th class="num">میانگین کلاس</th></tr>'
      +es.map(function(x){ return '<tr><td>'+esc(x.exam.title)+'</td><td>'+esc(x.exam.subject)+'</td><td>'+esc(x.exam.date||'')+'</td><td class="num">'+lvlTag(x.score)+'</td><td class="num">'+faLevel(examAvg(x.exam.id))+'</td></tr>'; }).join('')+'</table>';
  }
  h+='</div>';
  var qes2=studentQuizEntries(id), qav2=studentQuizAvg(id);
  h+='<div class="panel"><h3>❓ آزمونک‌ها</h3>';
  if(!qes2.length) h+='<p class="hint">هنوز در آزمونکی شرکت نکرده است.</p>';
  else{
    h+='<table class="grid"><tr><th>آزمونک</th><th>درس</th><th>تاریخ</th><th class="num">سطح</th></tr>'
      +qes2.map(function(x){ return '<tr><td>'+esc(x.quiz.title)+'</td><td>'+esc(x.quiz.subject)+'</td><td>'+esc(x.quiz.date||'')+'</td><td class="num">'+lvlTag(x.score)+'</td></tr>'; }).join('')+'</table>'
      +'<div class="kv" style="margin-top:6px"><span>میانگین آزمونک‌ها (جدا از میانگین آزمون‌های رسمی)</span><b>'+faLevel(qav2)+'</b></div>';
  }
  h+='</div>';
  h+='<div class="panel"><h3>🗓 حضور و غیاب</h3>';
  if(!att.total) h+='<p class="hint">هنوز جلسهٔ حضور و غیابی ثبت نشده است.</p>';
  else{
    h+='<div class="ringwrap">'+ringSvg(att.pct)+'<div class="grow2">'
      +'<div class="kv"><span>جلسه‌های ثبت‌شده</span><b>'+fa(att.marked)+'</b></div>'
      +'<div class="kv"><span>حاضر</span><b>'+fa(att.p)+'</b></div>'
      +'<div class="kv"><span>غایب</span><b>'+fa(att.a)+'</b></div>'
      +'<div class="kv"><span>تأخیر</span><b>'+fa(att.l)+'</b></div>'
      +'</div></div>';
    if(att.absDates.length) h+='<div style="margin-top:8px"><span class="hint">تاریخ‌های غیبت: </span>'+att.absDates.map(function(d){ return '<span class="badge red">'+esc(d)+'</span>'; }).join(' ')+'</div>';
    if(att.lateDates.length) h+='<div style="margin-top:6px"><span class="hint">تاریخ‌های تأخیر: </span>'+att.lateDates.map(function(d){ return '<span class="badge">'+esc(d)+'</span>'; }).join(' ')+'</div>';
  }
  h+='</div>';
  h+='<div class="panel"><h3>⭐ فعالیت‌ها و کارهای ویژه</h3>'
    +'<button class="btn small" style="margin-bottom:8px" onclick="studentActForm(\''+id+'\')">➕ ثبت فعالیت</button>';
  var myActs=studentActs(id);
  if(!myActs.length) h+='<p class="hint">هنوز فعالیتی ثبت نشده است؛ کارهای ویژهٔ خارج از روال کلاس (کار اضافی، مراسم، موفقیت‌ها…) را اینجا ثبت کنید.</p>';
  else h+=myActs.map(function(a){ return actRowHtml(a); }).join('');
  var wn2=wallForStudent(id);
  if(wn2.length) h+='<div class="monthttl">📰 روزنامه دیواری</div>'+wn2.map(function(w){ return '<div class="rowitem"><div class="grow"><div class="nm">'+esc(w.head)+'</div><div class="meta">روزنامه دیواری — '+esc(w.issueTitle)+(w.date?' · '+esc(w.date):'')+(w.note?' · '+esc(w.note):'')+'</div></div></div>'; }).join('');
  h+='</div>';
  /* ===== رفتار و قوانین کلاسی ===== */
  var myBeh=studentBehavior(id), behPos=myBeh.filter(function(b){ return b.kind==='pos'; }), behNeg=myBeh.filter(function(b){ return b.kind!=='pos'; });
  h+='<div class="panel"><h3>🚦 رفتار و قوانین کلاسی</h3>'
    +'<button class="btn small" style="margin-bottom:8px" onclick="behaviorForm(\''+id+'\')">➕ ثبت رفتار</button>'
    +'<div class="kv"><span>رفتار مثبت / منفی ثبت‌شده</span><b>'+fa(behPos.length)+' / '+fa(behNeg.length)+'</b></div>'
    +'<div class="monthttl">🌟 نقاط قوت ('+fa(behPos.length)+')</div>';
  if(behPos.length) h+=behPos.map(function(b){ return behaviorRowHtml(b); }).join('');
  else h+='<p class="hint">هنوز نقطهٔ قوتی ثبت نشده است.</p>';
  h+='<div class="monthttl">⚠️ موارد انضباطی ('+fa(behNeg.length)+')</div>';
  if(behNeg.length) h+=behNeg.map(function(b){ return behaviorRowHtml(b); }).join('');
  else h+='<p class="hint">مورد انضباطی ثبت نشده است. 👏</p>';
  h+='</div>';
  /* ===== دیدار با اولیاء ===== */
  var myMeet=studentMeetings(id);
  h+='<div class="panel"><h3>🤝 دیدار با اولیاء</h3>'
    +'<button class="btn small" style="margin-bottom:8px" onclick="meetingForm(\''+id+'\')">➕ ثبت دیدار</button>';
  if(!myMeet.length) h+='<p class="hint">هنوز دیداری با اولیای این دانش‌آموز ثبت نشده است.</p>';
  else h+=myMeet.map(function(m){ return meetingRowHtml(m); }).join('');
  h+='</div>';
  /* ===== کارنامهٔ توصیفی ===== */
  h+='<div class="panel"><h3>📋 کارنامهٔ توصیفی</h3>'
    +'<p class="hint">سطح هر درس برای نوبت اول و دوم را در کارنامهٔ توصیفی ثبت کنید و همان‌جا نسخهٔ چاپی بگیرید.</p>'
    +'<div class="btnrow"><button class="btn soft" onclick="descrepForm(\''+id+'\',1)">نوبت اول</button><button class="btn soft" onclick="descrepForm(\''+id+'\',2)">نوبت دوم</button></div>'
    +descrepSummaryHtml(id)
    +'</div>';
  return h;
}
function processPhoto(dataUrl){
  return new Promise(function(res,rej){
    var img=new Image();
    img.onload=function(){
      try{
        var sc=Math.min(1,256/Math.max(img.width,img.height));
        var w=Math.max(1,Math.round(img.width*sc)), h=Math.max(1,Math.round(img.height*sc));
        var cv=document.createElement('canvas'); cv.width=w; cv.height=h;
        cv.getContext('2d').drawImage(img,0,0,w,h);
        res(cv.toDataURL('image/jpeg',0.8));
      }catch(e){ rej(e); }
    };
    img.onerror=function(){ rej(new Error('bad image')); };
    img.src=dataUrl;
  });
}
var heroPhotoFor=null;
function pickStudentPhoto(id){ heroPhotoFor=id; var f=document.getElementById('heroPhotoFile'); if(f){ f.value=''; f.click(); } }
function onHeroPhoto(input){
  var f=input.files&&input.files[0]; if(!f||!heroPhotoFor) return;
  var sid=heroPhotoFor;
  var rd=new FileReader();
  rd.onload=function(){
    processPhoto(rd.result).then(function(d){
      var s=studentById(sid); if(!s) return;
      s.photo=d; saveDb(); render(); toast('عکس پروفایل ثبت شد ✅');
    }).catch(function(){ toast('این فایل، عکس معتبری نیست',true); });
  };
  rd.readAsDataURL(f);
}
function heroAvaHtml(s){
  return '<div style="display:flex;flex-direction:column;align-items:center;gap:6px;flex:none">'
    +'<div class="avaWrap" onclick="pickStudentPhoto(\''+s.id+'\')" title="افزودن یا تغییر عکس"><div class="bigava">'+avatarHtml(s)+'</div><span class="cambadge">📷</span></div>'
    +'<button class="btn soft small" onclick="pickStudentPhoto(\''+s.id+'\')">'+(s.photo?'📷 تغییر عکس':'📷 افزودن عکس')+'</button></div>';
}
function onPhotoPick(input){
  var f=input.files&&input.files[0]; if(!f) return;
  var rd=new FileReader();
  rd.onload=function(){
    processPhoto(rd.result).then(function(d){
      formPhoto=d;
      var p=document.getElementById('f_photoPrev'); if(p){ p.src=d; p.style.display='block'; }
      var rm=document.getElementById('f_photoRm'); if(rm) rm.style.display='inline-flex';
      toast('عکس آماده شد ✅');
    }).catch(function(){ toast('این فایل، عکس معتبری نیست',true); });
  };
  rd.readAsDataURL(f);
}
function removePhoto(){
  formPhoto='';
  var p=document.getElementById('f_photoPrev'); if(p){ p.removeAttribute('src'); p.style.display='none'; }
  var fi=document.getElementById('f_photo'); if(fi) fi.value='';
  var rm=document.getElementById('f_photoRm'); if(rm) rm.style.display='none';
}
function studentForm(id){
  var s=id?studentById(id):null;
  formPhoto=s?(s.photo||''):'';
  openDlg(dlgHead(s?'✏️ ویرایش دانش‌آموز':'➕ دانش‌آموز جدید')
    +field('f_name','نام *',s?s.name:'','مثلاً: سارا')
    +field('f_family','نام خانوادگی *',s?s.family:'','مثلاً: محمدی')
    +field('f_code','کد دانش‌آموزی',s?s.code:'','کد دانش‌آموزی دانش‌آموز')
    +field('f_father','نام پدر',s?s.father:'')
    +field('f_phone','شماره تماس ولی',s?s.phone:'','۰۹۱۲…','tel')
    +'<label class="f">عکس دانش‌آموز</label><div class="photobox"><img id="f_photoPrev" alt="عکس دانش‌آموز" '+(formPhoto?'src="'+formPhoto+'"':'style="display:none"')+'><div><input type="file" id="f_photo" accept="image/*" onchange="onPhotoPick(this)" style="border:none;padding:4px 0"><button type="button" class="btn soft small" id="f_photoRm" style="'+(formPhoto?'':'display:none')+'" onclick="removePhoto()">حذف عکس</button></div></div>'
    +'<label class="f" for="f_note">یادداشت</label><textarea id="f_note" rows="2" placeholder="نکته‌ای دربارهٔ دانش‌آموز…">'+esc(s?s.note||'':'')+'</textarea>'
    +'<div class="btnrow"><button class="btn" onclick="saveStudent('+(s?'\''+s.id+'\'':'null')+')">💾 ذخیره</button><button class="btn soft" onclick="closeDlg()">انصراف</button></div>');
  dlgCommit=silentFormSave(function(){ saveStudent(s?s.id:null); });
  setTimeout(function(){ var i=document.getElementById('f_name'); if(i) i.focus(); },60);
}
function saveStudent(id){
  var name=document.getElementById('f_name').value.trim(), fam=document.getElementById('f_family').value.trim();
  if(!name||!fam){ toast('نام و نام خانوادگی لازم است',true); return; }
  var data={name:name,family:fam,code:document.getElementById('f_code').value.trim(),father:document.getElementById('f_father').value.trim(),phone:document.getElementById('f_phone').value.trim(),note:document.getElementById('f_note').value.trim(),photo:formPhoto};
  if(id){ var s=studentById(id); Object.keys(data).forEach(function(k){ s[k]=data[k]; }); }
  else{ data.id=uid(); db.students.push(data); }
  saveDb(); closeDlg(); render(); toast('ذخیره شد ✅');
}
function delStudent(id){
  var s=studentById(id); if(!s) return;
  if(!confirm('«'+s.name+' '+s.family+'» و همهٔ نمره‌هایش حذف شود؟')) return;
  db.students=db.students.filter(function(x){return x.id!==id;});
  Object.keys(db.scores).forEach(function(eid){ if(db.scores[eid]) delete db.scores[eid][id]; });
  if(db.fb){ Object.keys(db.fb.e||{}).forEach(function(k){ delete db.fb.e[k][id]; }); Object.keys(db.fb.d||{}).forEach(function(k){ delete db.fb.d[k][id]; }); }
  Object.keys(db.qscores||{}).forEach(function(qid){ if(db.qscores[qid]) delete db.qscores[qid][id]; });
  (db.attendance||[]).forEach(function(sn){ if(sn.marks) delete sn.marks[id]; });
  (db.groups||[]).forEach(function(g){ if(g.memberIds) g.memberIds=g.memberIds.filter(function(m){ return m!==id; }); });
  db.acts=(db.acts||[]).filter(function(x){ return x.studentId!==id; });
  db.behavior=(db.behavior||[]).filter(function(x){ return x.studentId!==id; });
  db.meetings=(db.meetings||[]).filter(function(x){ return x.studentId!==id; });
  if(db.descrep){ Object.keys(db.descrep).forEach(function(t){ if(db.descrep[t]) delete db.descrep[t][id]; }); }
  if(typeof openStuAcc!=='undefined'&&openStuAcc===id) openStuAcc=null;
  (db.wallnews||[]).forEach(function(w){ (w.items||[]).forEach(function(it){ if(it.studentIds) it.studentIds=it.studentIds.filter(function(m){ return m!==id; }); }); });
  detailStudent=null; saveDb(); render(); toast('حذف شد');
}
