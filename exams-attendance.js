'use strict';
/* ===== آزمون‌ها ===== */
function viewExams(){
  var h='<p class="guide">💡 راهنما: هر آزمون را با درس و تاریخ ثبت کنید، بعد با دکمهٔ «ثبت نمرات» نمرهٔ هر دانش‌آموز را وارد کنید. خانهٔ خالی یعنی دانش‌آموز در آن آزمون شرکت نکرده است.</p>';
  h+='<button class="btn block fab" onclick="examForm()">➕ افزودن آزمون</button>';
  h+=voiceBtnHtml();
  if(!db.exams.length) h+='<div class="empty"><span class="big">📝</span>هنوز آزمونی ثبت نشده است.</div>';
  else h+=examsSorted().map(function(e){
    var av=examAvg(e.id), n=examScores(e.id).length;
    return '<div class="rowitem"><div class="grow"><div class="nm">'+esc(e.title)+'</div><div class="meta"><span class="badge">'+esc(e.subject)+'</span> '+esc(e.date||'')+' · '+fa(n)+' نفر · میانگین: '+faLevel(av)+'</div></div>'
      +'<button class="btn small" onclick="scoreGrid(\''+e.id+'\')">ثبت نمرات</button>'
      +'<button class="iconbtn" title="چاپ نمرات" onclick="printExamScores(\''+e.id+'\')">🖨</button>'
      +'<button class="iconbtn" title="ویرایش" onclick="examForm(\''+e.id+'\')">✏️</button>'
      +'<button class="iconbtn red" title="حذف" onclick="delExam(\''+e.id+'\')">🗑</button></div>';
  }).join('');
  h+=quizzesSectionHtml();
  return h;
}
function subjectOptions(sel){
  var opts=SUBJECTS.map(function(s){ return '<option value="'+esc(s)+'"'+(s===sel?' selected':'')+'>'+esc(s)+'</option>'; }).join('');
  if(sel&&SUBJECTS.indexOf(sel)<0) opts+='<option value="'+esc(sel)+'" selected>'+esc(sel)+'</option>';
  return opts;
}
function examForm(id){
  var e=id?examById(id):null;
  openDlg(dlgHead(e?'✏️ ویرایش آزمون':'➕ آزمون جدید')
    +field('e_title','عنوان آزمون *',e?e.title:'','مثلاً: آزمون ماهانهٔ آبان')
    +'<label class="f" for="e_subject">درس</label><select id="e_subject">'+subjectOptions(e?e.subject:'ریاضی')+'</select>'
    +field('e_subfree','یا نام درس دلخواه',e&&(SUBJECTS.indexOf(e.subject)<0)?e.subject:'','اگر در فهرست نیست، اینجا بنویسید')
    +dateField('e_date','تاریخ',e?e.date:'')
    +'<div class="btnrow"><button class="btn" onclick="saveExam('+(e?'\''+e.id+'\'':'null')+')">💾 ذخیره</button><button class="btn soft" onclick="closeDlg()">انصراف</button></div>');
  dlgCommit=silentFormSave(function(){ saveExam(e?e.id:null); });
}
function saveExam(id){
  var title=document.getElementById('e_title').value.trim();
  if(!title){ toast('عنوان آزمون لازم است',true); return; }
  var free=document.getElementById('e_subfree').value.trim();
  var data={title:title,subject:free||document.getElementById('e_subject').value,date:document.getElementById('e_date').value.trim()};
  if(id){ var e=examById(id); Object.keys(data).forEach(function(k){ e[k]=data[k]; }); }
  else{ data.id=uid(); db.exams.push(data); if(!db.scores[data.id]) db.scores[data.id]={}; }
  saveDb(); closeDlg(); render(); toast('ذخیره شد ✅');
}
function delExam(id){
  var e=examById(id); if(!e) return;
  if(!confirm('آزمون «'+e.title+'» و نمره‌هایش حذف شود؟')) return;
  db.exams=db.exams.filter(function(x){return x.id!==id;}); delete db.scores[id]; if(db.fb&&db.fb.e) delete db.fb.e[id];
  saveDb(); render(); toast('حذف شد');
}
/* ===== شبکهٔ ورود سطح: تراشه‌های چهار سطح برای هر دانش‌آموز (لمس دوباره = پاک) ===== */
var gridSel=null;
function lvlChipsHtml(kind,sid,cur){
  return '<span class="lvlchips">'+LEVEL_LIST.map(function(lv){
    return '<button type="button" class="lvlchip lv'+lv+(cur===lv?' on':'')+'" data-'+kind+'-for="'+sid+'" data-lvl="'+lv+'" onclick="gridChip(this,\''+kind+'\')">'+LEVELS[lv]+'</button>';
  }).join('')+'</span>';
}
function gridChip(btn,kind){
  var sid=btn.getAttribute('data-'+kind+'-for'), lv=parseInt(btn.getAttribute('data-lvl'),10);
  if(!gridSel) gridSel={};
  if(gridSel[sid]===lv) delete gridSel[sid]; else gridSel[sid]=lv;
  var wrap=btn.parentNode;
  wrap.querySelectorAll('.lvlchip').forEach(function(c){ c.classList.toggle('on', gridSel[sid]!==undefined&&parseInt(c.getAttribute('data-lvl'),10)===gridSel[sid]); });
  if(window.fbRefreshAll) fbRefreshAll();
}
function scoreGrid(examId){
  var e=examById(examId); if(!e) return;
  if(!db.students.length){ toast('اول دانش‌آموزان را ثبت کنید',true); return; }
  gridSel={};
  db.students.forEach(function(s){ var v=scoreOf(examId,s.id); if(v!==null) gridSel[s.id]=v; });
  var rows=db.students.map(function(s){
    return '<div class="srow"><label style="display:flex;align-items:center;gap:6px"><input class="bulkScorePick" type="checkbox" value="'+s.id+'" style="width:auto"> <span class="sname">'+esc(s.name)+' '+esc(s.family)+'</span></label>'+lvlChipsHtml('score',s.id,gridSel[s.id])+fbBtnHtml('e',examId,s.id,e.subject)+'</div>';
  }).join('');
  openDlg(dlgHead('📝 ثبت سطح‌ها — '+esc(e.title))
    +'<p class="hint">'+esc(e.subject)+' · '+esc(e.date||'')+' · برای هر دانش‌آموز یک سطح بزنید؛ لمس دوبارهٔ همان سطح = شرکت نکرده. با بستن پنجره هم خودکار ذخیره می‌شود.</p>'
    +'<button class="btn soft block voiceBtn" style="margin:0 0 10px" onclick="startVoice()">🎤 فرمان صوتی</button>'
    +'<div class="formgrid" style="margin:8px 0"><div><label class="f" for="bulkScoreLevel">سطح مشترک برای افراد انتخاب‌شده</label><select id="bulkScoreLevel" onchange="bulkApplyGridLevel(\'score\',this.value)"><option value="">انتخاب سطح</option><option value="4">خیلی خوب</option><option value="3">خوب</option><option value="2">قابل قبول</option><option value="1">نیازمند تلاش</option></select></div><div><button class="btn soft" onclick="bulkPickAllScores(true)">انتخاب همه</button> <button class="btn soft" onclick="bulkPickAllScores(false)">لغو انتخاب</button></div></div>'
    +'<div class="btnrow"><button type="button" class="btn soft" onclick="fbAutoExam(\''+examId+'\')">✨ بازخورد خودکار برای خانه‌های خالی (جملهٔ هم‌سطح)</button></div>'
    +'<div class="scoregrid">'+rows+'</div>'
    +'<div class="btnrow"><button class="btn" onclick="saveScores(\''+examId+'\')">💾 ذخیرهٔ نمرات</button><button class="btn soft" onclick="closeDlg()">انصراف</button></div>');
  var sel=gridSel;
  dlgCommit=function(){ writeGridScores(examId,sel); saveDb(); };
}
function bulkPickAllScores(on){document.querySelectorAll('.bulkScorePick').forEach(function(c){c.checked=!!on;});}
function bulkApplyGridLevel(kind,value){var lv=Number(value);if(!lv)return;document.querySelectorAll('.bulkScorePick:checked').forEach(function(c){var sid=c.value;if(!gridSel)gridSel={};gridSel[sid]=lv;var row=c.closest('.srow');if(row)row.querySelectorAll('.lvlchip').forEach(function(b){b.classList.toggle('on',Number(b.getAttribute('data-lvl'))===lv);});});}
function writeGridScores(examId,sel){
  if(!sel) return;
  var m=db.scores[examId]||(db.scores[examId]={});
  db.students.forEach(function(s){ if(sel[s.id]) m[s.id]=sel[s.id]; else delete m[s.id]; });
}
function saveScores(examId){
  writeGridScores(examId,gridSel);
  gridSel=null;
  saveDb(); closeDlg(); render(); toast('سطح‌ها ذخیره شد ✅');
}

/* ===== برنامهٔ درسی ===== */

/* ===== برنامه هفتگی کلاس — یک منبع داده برای صفحه و داشبورد ===== */
function timetableDayKey(){var d=new Date().getDay();return ({6:'sat',0:'sun',1:'mon',2:'tue',3:'wed'})[d]||'';}
function todayScheduleHtml(){
  var key=timetableDayKey(),tt=db.timetable||defaultTimetable();
  if(!key)return '<div class="panel"><h3>🗓 برنامه امروز</h3><p class="hint">امروز در روزهای فعال کلاس تعریف نشده است.</p></div>';
  var day=(tt.days||[]).filter(function(x){return x.key===key;})[0];
  if(!day||day.enabled===false)return '<div class="panel"><h3>🗓 برنامه امروز</h3><p class="hint">برای امروز برنامه‌ای فعال نشده است.</p></div>';
  var rows=(day.lessons||[]).slice(0,tt.periodCount).map(function(x,i){return '<div class="kv"><span>زنگ '+fa(i+1)+'</span><b>'+esc(x||'—')+'</b></div>';}).join('');
  return '<div class="panel"><h3>🗓 برنامه امروز — '+esc(day.name)+'</h3>'+rows+'<button class="btn small soft" style="margin-top:8px" onclick="go(\'timetable\')">ویرایش برنامه کلاس</button></div>';
}
function weeklyPlanReminderHtml(){
  var month='',dayNum=1;
  try{month=new Intl.DateTimeFormat('fa-IR',{month:'long'}).format(new Date());var parts=new Intl.DateTimeFormat('fa-IR',{day:'numeric'}).formatToParts(new Date());parts.forEach(function(p){if(p.type==='day')dayNum=parseInt(enDigits(p.value),10)||1;});}catch(e){}
  var week=Math.max(1,Math.min(5,Math.ceil(dayNum/7)));
  var rows=(db.plan||[]).filter(function(p){return p.status!=='done'&&p.month===month&&String(p.week)===String(week);});
  return '<div class="panel"><h3>📌 یادآوری این هفته</h3>'+(rows.length?rows.map(function(p){return '<div class="kv"><span><b>'+esc(p.subject)+'</b> — '+esc(p.topic)+'</span><button class="btn small soft" onclick="go(\'plan\')">مشاهده</button></div>';}).join(''):'<p class="hint">برای هفته جاری مبحثِ انجام‌نشده‌ای در برنامه درسی ثبت نشده است. چک‌لیست برنامه درسی را بررسی کنید.</p>')+'</div>';
}
function ttCountChange(){
  var old=db.timetable||defaultTimetable();
  var count=Math.max(1,Math.min(8,Number(document.getElementById('tt_count').value)||5));
  var draft=JSON.parse(JSON.stringify(old)); draft.periodCount=count;
  (draft.days||[]).forEach(function(day){
    var lessons=[]; for(var i=0;i<8;i++){ var el=document.getElementById('tt_'+day.key+'_'+i); lessons.push(el?el.value.trim():((day.lessons||[])[i]||'')); }
    day.lessons=lessons; var en=document.getElementById('tt_enabled_'+day.key); if(en) day.enabled=en.checked;
  });
  window.ttDraft=draft; render();
}
function viewTimetable(){
  var tt=window.ttDraft||db.timetable||defaultTimetable();
  var h='<p class="guide">برنامه هفتگی کلاس؛ فقط روز، زنگ و نام درس را مشخص کنید. این جدول مبنای شمارش جلسه‌های هر درس در برنامه درسی است.</p>';
  h+='<div class="panel"><label class="f" for="tt_count">تعداد زنگ در روز</label><select id="tt_count" onchange="ttCountChange()">'+[1,2,3,4,5,6,7,8].map(function(n){return '<option value="'+n+'"'+(tt.periodCount===n?' selected':'')+'>'+fa(n)+' زنگ</option>';}).join('')+'</select>';
  h+='<div style="overflow-x:auto"><table class="grid"><thead><tr><th>روز</th>'+Array.from({length:tt.periodCount},function(_,i){return '<th>زنگ '+fa(i+1)+'</th>';}).join('')+'</tr></thead><tbody>';
  (tt.days||[]).forEach(function(day){h+='<tr><th><label style="display:flex;gap:5px;align-items:center"><input type="checkbox" id="tt_enabled_'+day.key+'" '+(day.enabled!==false?'checked':'')+' style="width:auto">'+esc(day.name)+'</label></th>';for(var i=0;i<tt.periodCount;i++)h+='<td><input id="tt_'+day.key+'_'+i+'" value="'+esc((day.lessons||[])[i]||'')+'" placeholder="درس" style="min-width:90px;width:100%"></td>';h+='</tr>';});
  h+='</tbody></table></div><div class="btnrow"><button class="btn" onclick="saveTimetable()">💾 ذخیره برنامه هفتگی</button><button class="btn soft" onclick="printTimetable()">🖨 چاپ برنامه</button></div></div>';
  h+=viewDescrepSubjectManager();return h;
}
function jsq(v){var s=String(v==null?'':v).replace(/\\/g,'\\\\').replace(/'/g,'\\x27').replace(/\r/g,'\\r').replace(/\n/g,'\\n').replace(/\u2028/g,'\\u2028').replace(/\u2029/g,'\\u2029');return "'"+s.replace(/&/g,'&amp;').replace(/"/g,'&quot;').replace(/</g,'&lt;')+"'";}
function viewDescrepSubjectManager(){var active=db.descrepSubjects||[],archived=db.descrepArchivedSubjects||[],term=String(window.descrepManageTerm||'1');if(!window.descrepPendingSelection)initDescrepPendingSelection();var pending=window.descrepPendingSelection,chosen=Array.isArray(pending[term])?pending[term].filter(function(x){return active.indexOf(x)>=0;}):active.slice();var h='<div class="panel"><h3>📚 مدیریت درس‌های کارنامه</h3><p class="hint">فهرست درس‌ها برای همه دانش‌آموزان مشترک است و مستقل از خانه‌های برنامه هفتگی مدیریت می‌شود. حذف درس، سوابق قبلی را پاک نمی‌کند.</p><div class="formgrid"><label class="f" for="descrepNewSubject">نام درس جدید</label><input id="descrepNewSubject" placeholder="مثلاً هنر یا تفکر و پژوهش"><button class="btn" onclick="addDescrepSubject()">افزودن درس</button></div><div class="chips" style="margin:12px 0">'+TERM_KEYS.map(function(t){return '<button type="button" class="chip'+(term===String(t.key)?' on':'')+'" onclick="setDescrepManageTerm('+jsq(t.key)+')">'+t.label+'</button>';}).join('')+'</div><p class="hint">درس‌های فعال در کارنامه '+termLabel(term)+'؛ انتخاب هر درس برای همه دانش‌آموزان و ورود گروهی و چاپ اعمال می‌شود.</p>';
h+=active.length?'<div class="formgrid">'+active.map(function(sub){return '<div class="kv"><label class="f"><input type="checkbox" style="width:auto" '+(chosen.indexOf(sub)>=0?'checked':'')+' onchange="toggleDescrepSubject('+jsq(term)+','+jsq(sub)+',this.checked)"> '+esc(sub)+'</label><button class="btn small soft" onclick="archiveDescrepSubject('+jsq(sub)+')">حذف از فهرست فعال</button></div>';}).join('')+'</div>':'<p class="hint">هنوز درسی به فهرست اضافه نشده است.</p>';
if(archived.length)h+='<details style="margin-top:12px"><summary>درس‌های بایگانی‌شده ('+fa(archived.length)+')</summary>'+archived.map(function(sub){return '<div class="kv"><span>'+esc(sub)+'</span><button class="btn small soft" onclick="restoreDescrepSubject('+jsq(sub)+')">بازگردانی</button></div>';}).join('')+'</details>';
h+='<div class="btnrow"><button class="btn soft" onclick="selectAllDescrepSubjects('+jsq(term)+',true)">انتخاب همه</button><button class="btn soft" onclick="selectAllDescrepSubjects('+jsq(term)+',false)">لغو انتخاب همه</button></div><div class="btnrow"><button class="btn" onclick="confirmDescrepSubjectSelection()">✓ تأیید و ذخیرهٔ انتخاب‌ها</button><button class="btn soft" onclick="cancelDescrepSubjectSelection()">انصراف از تغییرات</button></div></div>';return h;}
function setDescrepManageTerm(term){window.descrepManageTerm=String(term);render();}
function addDescrepSubject(){var el=document.getElementById('descrepNewSubject'),name=String(el&&el.value||'').trim();if(!name){toast('نام درس را وارد کنید',true);return;}if(!db.descrepSubjects)db.descrepSubjects=[];if(db.descrepSubjects.indexOf(name)>=0){toast('این درس در فهرست فعال وجود دارد',true);return;}db.descrepArchivedSubjects=(db.descrepArchivedSubjects||[]).filter(function(x){return x!==name;});db.descrepSubjects.push(name);db.descrepSubjectSelection=db.descrepSubjectSelection||{};TERM_KEYS.forEach(function(t){var k=String(t.key);if(!Array.isArray(db.descrepSubjectSelection[k]))db.descrepSubjectSelection[k]=(db.descrepSubjects||[]).filter(function(x){return x!==name;});db.descrepSubjectSelection[k].push(name);});window.descrepPendingSelection=null;saveDb();render();toast('درس به فهرست مشترک اضافه شد و برای همهٔ نوبت‌ها انتخاب شد.');}
function archiveDescrepSubject(name){if(!confirm('درس «'+name+'» از فهرست فعال کارنامه خارج شود؟ سوابق قبلی آن حفظ می‌شود.'))return;db.descrepSubjects=(db.descrepSubjects||[]).filter(function(x){return x!==name;});if(!db.descrepArchivedSubjects)db.descrepArchivedSubjects=[];if(db.descrepArchivedSubjects.indexOf(name)<0)db.descrepArchivedSubjects.push(name);Object.keys(db.descrepSubjectSelection||{}).forEach(function(k){db.descrepSubjectSelection[k]=(db.descrepSubjectSelection[k]||[]).filter(function(x){return x!==name;});});saveDb();render();toast('درس بایگانی شد؛ سوابق آن باقی است.');}
function restoreDescrepSubject(name){db.descrepArchivedSubjects=(db.descrepArchivedSubjects||[]).filter(function(x){return x!==name;});if(!db.descrepSubjects)db.descrepSubjects=[];if(db.descrepSubjects.indexOf(name)<0)db.descrepSubjects.push(name);TERM_KEYS.forEach(function(t){var k=String(t.key);if(Array.isArray(db.descrepSubjectSelection[k])&&db.descrepSubjectSelection[k].indexOf(name)<0)db.descrepSubjectSelection[k].push(name);});saveDb();render();toast('درس به فهرست فعال بازگشت.');}
function selectAllDescrepSubjects(term,checked){if(!window.descrepPendingSelection)initDescrepPendingSelection();window.descrepPendingSelection[String(term)]=checked?(db.descrepSubjects||[]).slice():[];render();}
function timetableCounts(tt){var out={};(tt.days||[]).filter(function(d){return d.enabled!==false;}).forEach(function(d){(d.lessons||[]).slice(0,tt.periodCount||5).forEach(function(x){var k=String(x||'').trim();if(k)out[k]=(out[k]||0)+1;});});return out;}
function saveTimetable(){
  var old=db.timetable||defaultTimetable(),count=Math.max(1,Math.min(8,Number(document.getElementById('tt_count').value)||5));
  var next={periodCount:count,startTime:old.startTime||'07:30',periodMinutes:old.periodMinutes||50,breakAfter:old.breakAfter||2,breakMinutes:old.breakMinutes===undefined?10:old.breakMinutes,days:[]};
  (old.days||defaultTimetable().days).forEach(function(day){var lessons=[];for(var i=0;i<8;i++){var el=document.getElementById('tt_'+day.key+'_'+i);lessons.push(el?el.value.trim():(day.lessons||[])[i]||'');}var en=document.getElementById('tt_enabled_'+day.key);next.days.push({key:day.key,name:day.name,enabled:!!(en&&en.checked),lessons:lessons});});
  var a=timetableCounts(old),b=timetableCounts(next),diff=[];Object.keys(a).concat(Object.keys(b)).filter(function(k,i,ar){return ar.indexOf(k)===i;}).forEach(function(k){if((a[k]||0)!==(b[k]||0)){var weeks=(db.plan||[]).filter(function(p){return p.subject===k;}).map(function(p){return p.month+'، هفتهٔ '+fa(p.week);}).filter(function(x,i,ar){return ar.indexOf(x)===i;});diff.push(k+': '+fa(a[k]||0)+' به '+fa(b[k]||0)+' جلسه در هفته'+(weeks.length?'؛ طرح درس ثبت‌شده در '+weeks.join(' / '):''));}});
  if(diff.length&&db.plan&&db.plan.length&&!confirm('تغییر برنامه هفتگی روی جلسه‌های طرح درس این موارد اثر می‌گذارد:\n'+diff.join('\n')+'\n\nجلسه‌های قبلی و محتوای آن‌ها حذف نمی‌شوند؛ موارد خارج از تعداد جدید حفظ می‌شوند و باید بازبینی شوند. فقط پس از تأیید شما برنامه تغییر می‌کند. ادامه می‌دهید؟'))return;
  window.ttDraft=null;db.timetable=next;saveDb();render();toast('برنامه هفتگی ذخیره شد؛ محتوای طرح درس حفظ شد.');
}
function printTimetable(){
  var tt=db.timetable||defaultTimetable(),rows='';
  (tt.days||[]).filter(function(d){return d.enabled!==false;}).forEach(function(d){rows+='<tr><th>'+esc(d.name)+'</th>';for(var i=0;i<tt.periodCount;i++)rows+='<td>'+esc((d.lessons||[])[i]||'—')+'</td>';rows+='</tr>';});
  var head='<tr><th>روز</th>'+Array.from({length:tt.periodCount},function(_,i){return '<th>زنگ '+fa(i+1)+'</th>';}).join('')+'</tr>';
  printDoc('برنامه هفتگی کلاس','<table><thead>'+head+'</thead><tbody>'+rows+'</tbody></table>');
}

var planSubject='ریاضی', planMonth='مهر', planWeek='1';
function planWeeklyCount(subject){var n=0,tt=db.timetable||defaultTimetable();(tt.days||[]).filter(function(d){return d.enabled!==false;}).forEach(function(d){(d.lessons||[]).slice(0,tt.periodCount).forEach(function(x){if(String(x||'').trim()===subject)n++;});});return n;}
function planFormForSlot(month,week,subject,sessionNo){planMonth=month;planWeek=String(week);planSubject=subject;planForm(null,{month:month,week:String(week),subject:subject,sessionNo:sessionNo});}
function viewPlan(){
  var subs=SUBJECTS.slice();(db.plan||[]).forEach(function(p){if(subs.indexOf(p.subject)<0)subs.push(p.subject);});
  var h='<p class="guide">برای هر درس، ماه و هفته را انتخاب کنید. تعداد جلسه‌های قابل برنامه‌ریزی مستقیماً از برنامه هفتگی خوانده می‌شود. محتوای جلسات قبلی با تغییر برنامه حذف نمی‌شود.</p>';
  h+='<div class="panel"><label class="f" for="planSubject">درس</label><select id="planSubject" onchange="planSubject=this.value;render()">'+subs.map(function(x){return '<option value="'+esc(x)+'"'+(x===planSubject?' selected':'')+'>'+esc(x)+'</option>';}).join('')+'</select>';
  h+='<div class="formgrid"><div><label class="f" for="planMonth">ماه</label><select id="planMonth" onchange="planMonth=this.value;render()">'+MONTHS.map(function(x){return '<option value="'+esc(x)+'"'+(x===planMonth?' selected':'')+'>'+esc(x)+'</option>';}).join('')+'</select></div><div><label class="f" for="planWeek">هفته</label><select id="planWeek" onchange="planWeek=this.value;render()">'+[1,2,3,4,5].map(function(x){return '<option value="'+x+'"'+(String(x)===String(planWeek)?' selected':'')+'>هفتهٔ '+fa(x)+'</option>';}).join('')+'</select></div></div>';
  h+='<div class="hint">جلسه‌های هفتگی این درس طبق برنامه کلاس: '+fa(planWeeklyCount(planSubject))+' جلسه</div></div>';
  var count=planWeeklyCount(planSubject);
  h+='<div class="panel"><h3>📚 طرح درس '+esc(planSubject)+' — '+esc(planMonth)+'، هفتهٔ '+fa(planWeek)+'</h3>';
  if(!count)h+='<p class="hint">برای این درس در برنامه هفتگی زنگی ثبت نشده است؛ ابتدا برنامه هفتگی را تنظیم کنید.</p>';
  for(var n=1;n<=count;n++){
    var rows=db.plan.filter(function(p){return p.subject===planSubject&&p.month===planMonth&&String(p.week)===String(planWeek)&&Number(p.sessionNo||1)===n;});
    h+='<div class="panel" style="padding:9px;margin:8px 0"><b>جلسهٔ '+fa(n)+'</b>';
    h+=rows.length?rows.map(function(p){return planRow(p);}).join(''):'<p class="hint">برای این جلسه هنوز طرح درسی ثبت نشده است.</p><button class="btn small" onclick="planFormForSlot('+jsq(planMonth)+','+jsq(planWeek)+','+jsq(planSubject)+','+(Number(n)||0)+')">➕ ثبت محتوای جلسه</button>';
    h+='</div>';
  }
  var archived=db.plan.filter(function(p){return p.subject===planSubject&&p.month===planMonth&&String(p.week)===String(planWeek)&&Number(p.sessionNo||1)>count;});
  if(archived.length)h+='<div class="panel"><h3>جلسه‌های حفظ‌شده از برنامه قبلی</h3>'+archived.map(function(p){return planRow(p);}).join('')+'</div>';
  h+='</div>';
  return h;
}
function planRow(p){
  var done=p.status==='done',arch=Number(p.sessionNo||1)>planWeeklyCount(p.subject);
  return '<div class="rowitem"><div class="grow"><div class="nm'+(done?' done-topic':'')+'">'+esc(p.topic)+'</div><div class="meta"><span class="badge">'+esc(p.subject)+'</span> هفتهٔ '+fa(p.week)+' · جلسهٔ '+fa(p.sessionNo||1)+' · '+(done?'<span class="badge green">انجام شد</span>':'در پیش')+(arch?' · <span class="badge red">جلسهٔ حفظ‌شده؛ نیازمند بازبینی</span>':'')+'</div>'+(p.sourceOutline?'<div class="hint">رئوس مطالب هفته: '+esc(p.sourceOutline)+'</div>':'')+(p.objectives?'<div class="hint">هدف‌ها: '+esc(p.objectives)+'</div>':'')+(p.materials?'<div class="hint">وسایل: '+esc(p.materials)+'</div>':'')+'</div>'
    +'<button class="btn small '+(done?'soft':'')+'" onclick="togglePlan(\''+p.id+'\')">'+(done?'↩ برگردان':'✔ انجام شد')+'</button>'
    +'<button class="iconbtn" title="ویرایش" onclick="planForm(\''+p.id+'\')">✏️</button>'
    +'<button class="iconbtn red" title="حذف" onclick="delPlan(\''+p.id+'\')">🗑</button></div>';
}
function planForm(id,slot){
  var p=id?db.plan.filter(function(x){return x.id===id;})[0]:null;
  var mo=p?p.month:(slot?slot.month:planMonth), wk=p?p.week:(slot?slot.week:planWeek), sub=p?p.subject:(slot?slot.subject:planSubject), sn=p?Number(p.sessionNo||1):(slot?Number(slot.sessionNo)||1:1);
  var mOpts=MONTHS.map(function(m){ return '<option value="'+esc(m)+'"'+(mo===m?' selected':'')+'>'+esc(m)+'</option>'; }).join('');
  openDlg(dlgHead(p?'✏️ ویرایش جلسهٔ طرح درس':'➕ ثبت جلسهٔ طرح درس')
    +'<label class="f" for="p_month">ماه</label><select id="p_month">'+mOpts+'</select>'
    +'<label class="f" for="p_week">هفته</label><select id="p_week">'+[1,2,3,4,5].map(function(w){ return '<option value="'+w+'"'+(String(wk)===String(w)?' selected':'')+'>هفتهٔ '+fa(w)+'</option>'; }).join('')+'</select>'
    +'<label class="f" for="p_subject">درس</label><select id="p_subject" onchange="planRefreshSessions(this.value)">'+subjectOptions(sub)+'</select>'
    +'<label class="f" for="p_session">جلسهٔ هفته</label><select id="p_session">'+Array.from({length:Math.max(1,planWeeklyCount(sub),sn)},function(_,i){var n=i+1;return '<option value="'+n+'"'+(sn===n?' selected':'')+'>'+('جلسهٔ '+fa(n)+(n>planWeeklyCount(sub)?' — حفظ‌شده از برنامهٔ قبلی':''))+'</option>';}).join('')+'</select>'
    +field('p_topic','رئوس مطالب / موضوع جلسه *',p?p.topic:'','موضوع یا محتوای جلسه')
    +'<label class="f" for="p_objectives">هدف‌ها</label><textarea id="p_objectives" rows="2">'+esc(p?p.objectives||'':'')+'</textarea>'
    +'<label class="f" for="p_materials">وسایل و منابع</label><textarea id="p_materials" rows="2">'+esc(p?p.materials||'':'')+'</textarea>'
    +'<div class="btnrow"><button class="btn" onclick="savePlan('+(p?'\''+p.id+'\'':'null')+')">💾 ذخیره</button><button class="btn soft" onclick="closeDlg()">انصراف</button></div>');
  dlgCommit=silentFormSave(function(){ savePlan(p?p.id:null); });
}
function planRefreshSessions(subject){var el=document.getElementById('p_session');if(!el)return;var old=Number(el.value)||1,max=Math.max(1,planWeeklyCount(subject),old);el.innerHTML=Array.from({length:max},function(_,i){var n=i+1;return '<option value="'+n+'"'+(n===old?' selected':'')+'>'+('جلسهٔ '+fa(n)+(n>planWeeklyCount(subject)?' — حفظ‌شده از برنامهٔ قبلی':''))+'</option>';}).join('');}
function savePlan(id){
  var topic=document.getElementById('p_topic').value.trim();
  if(!topic){ toast('نام مبحث لازم است',true); return; }
  var data={month:document.getElementById('p_month').value,week:document.getElementById('p_week').value,subject:document.getElementById('p_subject').value,sessionNo:Number(document.getElementById('p_session').value)||1,topic:topic,objectives:document.getElementById('p_objectives').value.trim(),materials:document.getElementById('p_materials').value.trim()};
  planSubject=data.subject;planMonth=data.month;planWeek=String(data.week);
  if(id){ var p=db.plan.filter(function(x){return x.id===id;})[0]; Object.keys(data).forEach(function(k){ p[k]=data[k]; }); }
  else{ data.id=uid(); data.status='todo'; db.plan.push(data); }
  saveDb(); closeDlg(); render(); toast('ذخیره شد ✅');
}
function togglePlan(id){ var p=db.plan.filter(function(x){return x.id===id;})[0]; if(!p) return; p.status=(p.status==='done')?'todo':'done'; saveDb(); render(); }
function delPlan(id){ if(!confirm('این مبحث حذف شود؟')) return; db.plan=db.plan.filter(function(x){return x.id!==id;}); saveDb(); render(); toast('حذف شد'); }

/* ===== حضور و غیاب ===== */
function viewAttendance(){
  var h='<p class="guide">💡 راهنما: روی کادر تاریخ بزنید و روز را از تقویم شمسی انتخاب کنید تا فهرست کلاس برای همان روز بیاید؛ برای هر دانش‌آموز وضعیت حاضر، غایب یا تأخیر را مشخص کنید — هر وضعیت همان لحظه خودکار ذخیره می‌شود. پیش‌فرض همه حاضرند.</p>';
  h+=voiceBtnHtml();
  h+='<div class="panel"><h3>🗓 جلسهٔ حضور و غیاب</h3>'
    +'<label class="f" for="att_date">تاریخ جلسه</label><input id="att_date" class="calField" readonly value="'+esc(attDate)+'" placeholder="📅 برای انتخاب تاریخ بزنید" onclick="openCal(\'att_date\',\'loadAttDay\')">'
    +'<div class="btnrow"><button class="btn" onclick="loadAttDay()">نمایش فهرست کلاس</button></div>';
  if(attMarks){
    if(!db.students.length) h+='<p class="hint" style="margin-top:10px">هنوز دانش‌آموزی ثبت نشده است.</p>';
    else{
      h+='<div class="scoregrid" style="margin-top:8px">'+db.students.map(function(s){
        var m=attMarks[s.id]||'p';
        return '<div class="srow"><span class="sname">'+esc(s.name)+' '+esc(s.family)+'</span><span class="attchips">'
          +'<button class="attchip'+(m==='p'?' on-p':'')+'" data-att="'+s.id+':p">حاضر</button>'
          +'<button class="attchip'+(m==='a'?' on-a':'')+'" data-att="'+s.id+':a">غایب</button>'
          +'<button class="attchip'+(m==='l'?' on-l':'')+'" data-att="'+s.id+':l">تأخیر</button>'
          +'</span></div>';
      }).join('')+'</div>'
      +'<div class="btnrow"><button class="btn" onclick="saveAttDay()">💾 ثبت حضور و غیاب</button></div>';
    }
  }
  h+='</div>';
  var ses=attSessions();
  h+='<h2 class="sec">جلسه‌های ثبت‌شده ('+fa(ses.length)+')</h2>';
  if(!ses.length) h+='<div class="empty"><span class="big">🗓</span>هنوز جلسه‌ای ثبت نشده است.</div>';
  else h+=ses.slice().reverse().map(function(sn){
    var p=0,a=0,l=0; Object.keys(sn.marks||{}).forEach(function(k){ var m=sn.marks[k]; if(m==='a')a++; else if(m==='l')l++; else p++; });
    return '<div class="rowitem"><div class="grow"><div class="nm">'+esc(sn.date)+'</div><div class="meta">حاضر: '+fa(p)+' · غایب: '+fa(a)+' · تأخیر: '+fa(l)+'</div></div>'
      +'<button class="iconbtn" title="ویرایش" onclick="editAttSession(\''+sn.id+'\')">✏️</button>'
      +'<button class="iconbtn red" title="حذف" onclick="delAttSession(\''+sn.id+'\')">🗑</button></div>';
  }).join('');
  return h;
}
function loadAttDay(){
  var inp=document.getElementById('att_date');
  var d=inp?inp.value.trim():'';
  if(!d){ toast('تاریخ جلسه را بنویسید',true); return; }
  attDate=d;
  var ex=attSessions().filter(function(sn){ return sn.date===d; })[0];
  attMarks={};
  db.students.forEach(function(s){ attMarks[s.id]=(ex&&ex.marks&&ex.marks[s.id])||'p'; });
  render();
}
function editAttSession(id){
  var sn=(db.attendance||[]).filter(function(x){ return x.id===id; })[0]; if(!sn) return;
  attDate=sn.date; attMarks={};
  db.students.forEach(function(s){ attMarks[s.id]=(sn.marks&&sn.marks[s.id])||'p'; });
  render(); scrollMainTop();
}
/* وضعیت‌های حضور و غیاب همان لحظهٔ لمس ذخیره می‌شوند تا با رفتن از صفحه یا رفرش نپرند */
function commitAttSilent(){
  if(!attDate||!attMarks) return;
  if(!Array.isArray(db.attendance)) db.attendance=[];
  var ex=db.attendance.filter(function(sn){ return sn.date===attDate; })[0];
  if(ex) ex.marks=Object.assign({},attMarks);
  else db.attendance.push({id:uid(),date:attDate,marks:Object.assign({},attMarks)});
  saveDb();
}
function saveAttDay(){
  if(!attDate||!attMarks){ toast('اول تاریخ را وارد کنید و فهرست را نمایش دهید',true); return; }
  commitAttSilent();
  render(); toast('حضور و غیاب ثبت شد ✅');
}
function delAttSession(id){
  if(!confirm('این جلسهٔ حضور و غیاب حذف شود؟')) return;
  db.attendance=(db.attendance||[]).filter(function(x){ return x.id!==id; });
  saveDb(); render(); toast('حذف شد');
}

/* ===== تقویم شمسی (تبدیل و انتخاب تاریخ) ===== */
var JMONTHS=['فروردین','اردیبهشت','خرداد','تیر','مرداد','شهریور','مهر','آبان','آذر','دی','بهمن','اسفند'];
function g2j(gy,gm,gd){
  var gdm=[0,31,59,90,120,151,181,212,243,273,304,334];
  var jy=(gy<=1600)?0:979;
  gy-=(gy<=1600)?621:1600;
  var gy2=(gm>2)?(gy+1):gy;
  var days=(365*gy)+Math.floor((gy2+3)/4)-Math.floor((gy2+99)/100)+Math.floor((gy2+399)/400)-80+gd+gdm[gm-1];
  jy+=33*Math.floor(days/12053); days%=12053;
  jy+=4*Math.floor(days/1461); days%=1461;
  jy+=Math.floor((days-1)/365);
  if(days>365) days=(days-1)%365;
  var jm=(days<186)?1+Math.floor(days/31):7+Math.floor((days-186)/30);
  var jd=1+((days<186)?(days%31):((days-186)%30));
  return {y:jy,m:jm,d:jd};
}
function j2g(jy,jm,jd){
  var gy=(jy<=979)?621:1600;
  jy-=(jy<=979)?0:979;
  var days=(365*jy)+Math.floor(jy/33)*8+Math.floor((jy%33+3)/4)+78+jd+((jm<7)?((jm-1)*31):(((jm-7)*30)+186));
  gy+=400*Math.floor(days/146097); days%=146097;
  if(days>36524){ gy+=100*Math.floor(--days/36524); days%=36524; if(days>=365) days++; }
  gy+=4*Math.floor(days/1461); days%=1461;
  if(days>365){ gy+=Math.floor((days-1)/365); days=(days-1)%365; }
  var gd=days+1, sal=[0,31,((gy%4===0&&gy%100!==0)||gy%400===0)?29:28,31,30,31,30,31,31,30,31,30,31], gm=0;
  for(gm=0;gm<13&&gd>sal[gm];gm++) gd-=sal[gm];
  return {y:gy,m:gm,d:gd};
}
function jIsLeap(y){ var a=j2g(y,1,1), b=j2g(y+1,1,1); return (Date.UTC(b.y,b.m-1,b.d)-Date.UTC(a.y,a.m-1,a.d))/86400000===366; }
function jMonthLen(y,m){ if(m<=6) return 31; if(m<=11) return 30; return jIsLeap(y)?30:29; }
function jWeekday(y,m,d){ var g=j2g(y,m,d); return new Date(g.y,g.m-1,g.d).getDay(); }
function pad2(n){ return (n<10?'0':'')+n; }
function jFmt(y,m,d){ return fa(y+'/'+pad2(m)+'/'+pad2(d)); }
function jParse(s){ var t=enDigits(s||'').split('/'); if(t.length!==3) return null; var y=+t[0],m=+t[1],d=+t[2]; if(!y||!(m>=1&&m<=12)||!(d>=1&&d<=31)) return null; return {y:y,m:m,d:d}; }
function jToday(){ var n=new Date(); return g2j(n.getFullYear(),n.getMonth()+1,n.getDate()); }
function dateField(id,label,val){ return '<label class="f" for="'+id+'">'+label+'</label><input id="'+id+'" class="calField" readonly value="'+esc(val||'')+'" placeholder="📅 برای انتخاب تاریخ بزنید" onclick="openCal(\''+id+'\')">'; }
var calTarget=null, calCb=null, calY=1405, calM=1, calSel=null;
function openCal(inputId,cb){
  var inp=document.getElementById(inputId); if(!inp) return;
  calTarget=inputId; calCb=(typeof cb==='function')?cb:(cb?window[cb]:null);
  var cur=jParse(inp.value), base=cur||jToday();
  calY=base.y; calM=base.m; calSel=cur;
  renderCal();
  document.getElementById('calWrap').classList.add('open');
}
function closeCal(){ var w=document.getElementById('calWrap'); if(w) w.classList.remove('open'); calTarget=null; calCb=null; }
function calNav(dm){ calM+=dm; if(calM<1){ calM=12; calY--; } if(calM>12){ calM=1; calY++; } renderCal(); }
function renderCal(){
  var t=jToday(), len=jMonthLen(calY,calM), firstCol=(jWeekday(calY,calM,1)+1)%7, cells='';
  ['شنبه','یکشنبه','دوشنبه','سه‌شنبه','چهارشنبه','پنجشنبه','جمعه'].forEach(function(w){ cells+='<div class="wd">'+w+'</div>'; });
  for(var i=0;i<firstCol;i++) cells+='<div class="calDay empty"></div>';
  for(var d=1;d<=len;d++){
    var cls='calDay';
    if(calY===t.y&&calM===t.m&&d===t.d) cls+=' today';
    if(calSel&&calSel.y===calY&&calSel.m===calM&&calSel.d===d) cls+=' sel';
    cells+='<button class="'+cls+'" onclick="pickCal('+d+')">'+fa(d)+'</button>';
  }
  document.getElementById('calSheet').innerHTML='<div class="sheetwrap"><button class="btn soft small x" onclick="closeCal()">✕</button><h3>📅 انتخاب تاریخ</h3>'
    +'<div class="calNav"><button class="btn soft small" onclick="calNav(-1)">ماه قبل</button><div class="ttl">'+JMONTHS[calM-1]+' '+fa(calY)+'</div><button class="btn soft small" onclick="calNav(1)">ماه بعد</button></div>'
    +'<div class="calGrid">'+cells+'</div>'
    +'<div class="btnrow"><button class="btn soft" onclick="closeCal()">انصراف</button></div></div>';
}
function pickCal(d){
  var inp=document.getElementById(calTarget), cb=calCb;
  if(inp) inp.value=jFmt(calY,calM,d);
  closeCal();
  if(cb) cb();
}
