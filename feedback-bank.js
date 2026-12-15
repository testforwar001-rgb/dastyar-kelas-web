'use strict';
/* ===== بانک جمله‌های بازخورد (ارزشیابی توصیفی) + انتخاب با تیک ===== */
var FB_LEVEL={
4:['آفرین! بر تسلطت بر مطالب درسی کاملاً مشهود است.','با دقت و تمرکز مثال‌زدنی به پرسش‌ها پاسخ داده‌ای.','یادگیری عمیق و تلاش ارزشمندت قابل تحسین است.','پاسخ‌هایت نشان می‌دهد مفاهیم درس را به‌خوبی درک کرده‌ای.','آفرین بر تو که آموخته‌هایت را به‌درستی به کار می‌گیری.','با پشتکار و دقت، نتیجه‌های بسیار خوبی به دست آورده‌ای.','توانایی تو در تحلیل و حل مسئله قابل تحسین است.','به پیشرفتت افتخار کن و همین مسیر را ادامه بده.','پاسخ‌هایت منظم، دقیق و سنجیده هستند.','با همین اشتیاق به یادگیری ادامه بده.','دقت و مسئولیت‌پذیری تو در انجام فعالیت‌ها ستودنی است.','آفرین! توانسته‌ای آموخته‌هایت را به‌خوبی نشان دهی.','عملکردت نشان می‌دهد برای یادگیری تلاش ارزشمندی کرده‌ای.','با این انگیزه و پشتکار به مسیر یادگیری ادامه بده.'],
3:['آفرین! مطالب درس را به‌خوبی آموخته‌ای.','تلاش تو نتیجه‌بخش بوده است؛ همین مسیر را ادامه بده.','بیشتر مفاهیم را به‌درستی یاد گرفته‌ای؛ کمی دقت بیشتر، نتیجه‌ات را بهتر می‌کند.','پاسخ‌هایت خوب است و با تمرین بیشتر می‌توانی به تسلط بالاتری برسی.','پیشرفت قابل توجه است؛ به تلاش خود ادامه بده.','توانایی خوبی در انجام فعالیت‌ها داری؛ به خودت اعتماد کن.','با کمی تمرکز بیشتر، می‌توانی پاسخ‌های دقیق‌تری ارائه دهی.','آموخته‌هایت را خوب به کار گرفته‌ای؛ تمرین را فراموش نکن.','مسیر یادگیری‌ات امیدوارکننده است؛ ادامه بده.','بخش زیادی از مطالب را به‌درستی درک کرده‌ای.','تلاش تو ارزشمند است؛ برای رسیدن به تسلط بیشتر تمرین کن.','با مرور نکات مهم، می‌توانی عملکردت را بهتر کنی.','هر روز یک قدم به یادگیری بهتر نزدیک‌تر می‌شوی.'],
2:['بخش مهمی از مطالب را آموخته‌ای؛ برای تثبیت یادگیری، تمرین را ادامه بده.','تلاش تو قابل تقدیر است؛ با مرور بیشتر پیشرفت خواهی کرد.','در مسیر یادگیری قرار داری و با تمرین منظم می‌توانی بهتر شوی.','برخی مفاهیم را به‌خوبی یاد گرفته‌ای؛ لازم است بخش‌های دیگر را بیشتر مرور کنی.','با دقت بیشتر به صورت سؤال‌ها، می‌توانی پاسخ‌های کامل‌تری بنویسی.','قدم‌های خوبی برداشته‌ای؛ ادامه تمرین به تو کمک می‌کند.','با مرور درس و حل چند تمرین بیشتر، نتیجه بهتری خواهی گرفت.','لازم است بعضی نکات را دوباره بررسی کنی تا بهتر در ذهنت بمانند.','تلاش کن پاسخ‌هایت را با دقت بیشتری بررسی کنی.','یادگیری تو در حال شکل‌گیری است؛ ناامید نشو و ادامه بده.','با تمرین مرحله‌به‌مرحله می‌توانی آموخته‌هایت را تقویت کنی.','برای پاسخ‌گویی دقیق‌تر، نکات مهم درس را دوباره بخوان.','به توانایی خودت اعتماد کن و برای یادگیری بیشتر تلاش کن.'],
1:['تو توانایی پیشرفت داری؛ بیایید با تمرین بیشتر این مسیر را ادامه دهیم.','هنوز بعضی از مفاهیم به تمرین بیشتری نیاز دارند؛ از تلاش دوباره نترس.','با مرور درس و حل نمونه‌های ساده‌تر، می‌توانی بهتر یاد بگیری.','لازم است هنگام پاسخ‌گویی، صورت سؤال را با دقت بیشتری بخوانی.','با راهنمایی معلم و تمرین منظم، می‌توانی به نتیجه بهتری برسی.','هر اشتباه فرصتی برای یادگیری است؛ دوباره تلاش کن.','بهتر است این مبحث را یک بار دیگر مرور و تمرین کنی.','برای یادگیری بهتر، از مثال‌های ساده شروع کن و قدم‌به‌قدم پیش برو.','می‌دانم که می‌توانی پیشرفت کنی؛ مهم این است که تمرین را ادامه دهی.','پاسخ‌هایت به دقت بیشتری نیاز دارند؛ عجله نکن و با حوصله کار کن.','برای تثبیت این مفهوم، چند تمرین دیگر را با راهنمایی انجام بده.','تلاش دوباره به تو کمک می‌کند نکات مهم را بهتر یاد بگیری.','لازم است در این بخش بیشتر تمرین کنی؛ من هم در این مسیر همراهت هستم.','هنوز فرصت زیادی برای پیشرفت داری؛ از قدم‌های کوچک شروع کن.']
};
var FB_SHORT={
4:['آفرین بر دقت و تسلطت.','یادگیری‌ات قابل تحسین است.'],
3:['آفرین، همین مسیر را ادامه بده.','با کمی دقت بیشتر، عالی‌تر می‌شوی.'],
2:['با مرور دوباره، پیشرفت خواهی کرد.','تمرین بیشتر، یادگیری‌ات را تثبیت می‌کند.'],
1:['دوباره تمرین کن؛ تو می‌توانی.','با کمک و تمرین، بهتر خواهی شد.']
};
var FB_SUBJECT={
'فارسی':['معنی واژه‌ها را به‌خوبی آموخته‌ای.','درک مطلبت قابل تحسین است.','در پاسخ‌گویی به پرسش‌ها موفق بوده‌ای.','برای درک بهتر متن، بیشتر تمرین کن.','به مفهوم شعر و داستان توجه بیشتری داشته باش.','در تشخیص هم‌خانواده‌ها پیشرفت خوبی داری.','برای یادگیری واژه‌های جدید تلاش کن.','با دقت بیشتر به پرسش‌های متن پاسخ بده.','در روخوانی، روان‌تر از قبل عمل کرده‌ای.','برای تقویت درک مطلب، متن را دوباره بخوان.'],
'املا':['واژه‌ها را با دقت نوشته‌ای.','پیشرفتت در نوشتن املا قابل توجه است.','به نشانه‌های نگارشی توجه خوبی داری.','در نوشتن واژه‌های دشوار بیشتر تمرین کن.','به تفاوت حروف هم‌آوا دقت بیشتری داشته باش.','پیش از پایان کار، نوشته‌ات را بازبینی کن.','با تمرین بیشتر، غلط‌های املایی‌ات کمتر می‌شود.','به شکل صحیح واژه‌ها توجه کن.','در نوشتن کلمات، عجله نکن.','تلاش کن واژه‌های جدید را به خاطر بسپاری.'],
'نگارش':['نوشته‌هایت خلاقانه و زیباست.','جمله‌ها را به‌خوبی می‌سازی.','در مرتب‌نویسی پیشرفت کرده‌ای.','برای گسترش جمله‌ها بیشتر تمرین کن.','ایده‌های خوبی برای نوشتن داری.','به ترتیب و ارتباط جمله‌ها توجه کن.','از واژه‌های متنوع‌تری استفاده کن.','نوشته‌هایت را با دقت بازخوانی کن.','برای کامل‌تر شدن نوشته، جزئیات بیشتری بیاور.','در نشانه‌گذاری جمله‌ها دقت بیشتری داشته باش.'],
'ریاضی':['محاسباتت دقیق و درست است.','در حل مسئله عملکرد خوبی داری.','الگوها را به‌خوبی تشخیص می‌دهی.','روش حل خود را کامل‌تر توضیح بده.','در محاسبات، دقت بیشتری به خرج بده.','برای تسلط بیشتر، تمرین را ادامه بده.','به داده‌های مسئله با دقت توجه کن.','مراحل حل مسئله را منظم بنویس.','درک خوبی از مفهوم درس داری.','برای یادگیری بهتر، از مثال‌های ساده شروع کن.'],
'علوم':['مفاهیم علمی را به‌خوبی درک کرده‌ای.','مشاهده‌هایت دقیق و جالب است.','در پاسخ به پرسش‌های علمی موفق بوده‌ای.','ارتباط علت و معلول را بهتر بررسی کن.','برای نتیجه‌گیری، به شواهد توجه کن.','آزمایش‌ها را با دقت بیشتری بررسی کن.','برای درک بهتر مفاهیم، مثال بزن.','پرسشگری تو ارزشمند است.','بین آموخته‌ها و زندگی روزمره ارتباط برقرار کن.','پاسخ‌هایت را با دلیل کامل‌تر بنویس.'],
'مطالعات اجتماعی':['مفاهیم درس را به‌خوبی آموخته‌ای.','اطلاعات را درست به خاطر سپرده‌ای.','در پاسخ‌گویی به پرسش‌ها موفق بوده‌ای.','برای درک بهتر درس، مثال بزن.','به ارتباط مطالب با زندگی روزمره توجه کن.','نکات مهم درس را دوباره مرور کن.','در توضیح رویدادها دقت بیشتری داشته باش.','نقشه‌ها و تصاویر را با دقت بررسی کن.','دربارهٔ موضوعات درس بیشتر گفت‌وگو کن.','پاسخ‌هایت را کامل‌تر و دقیق‌تر بنویس.'],
'هدیه‌های آسمانی':['پیام درس را به‌خوبی درک کرده‌ای.','در بیان پیام‌های اخلاقی موفق بوده‌ای.','آموخته‌هایت را در زندگی به کار بگیر.','دربارهٔ پیام درس بیشتر فکر کن.','داستان‌های درس را با دقت مرور کن.','در بیان نتیجهٔ داستان تمرین بیشتری داشته باش.','رفتارهای خوب را در زندگی روزمره به کار ببر.','مفاهیم درس را به‌خوبی به خاطر سپرده‌ای.','برای درک بهتر پیام درس، دوباره مطالعه کن.','پاسخ‌هایت را با دقت کامل بنویس.']
};
function fbNorm(s){ return String(s||'').replace(/[‌‏\s]/g,'').replace(/ي/g,'ی').replace(/ك/g,'ک'); }
function fbSubjectKey(name){
  var n=fbNorm(name); if(n.length<3) return '';
  var keys=Object.keys(FB_SUBJECT);
  for(var i=0;i<keys.length;i++){ var k=fbNorm(keys[i]); if(k===n||(n.length>=4&&(k.indexOf(n)===0||n.indexOf(k)===0))) return keys[i]; }
  return '';
}
/* ذخیره: db.fb.e[آزمون][دانش‌آموز]=متن ، db.fb.d[نوبت][دانش‌آموز][درس]=متن */
function fbKind(k){ return k==='e'?'e':'d'; }
function fbGet(kind,a,sid,sub){
  var f=db.fb||{};
  if(fbKind(kind)==='e') return (((f.e||{})[a])||{})[sid]||'';
  return ((((f.d||{})[a])||{})[sid]||{})[sub]||'';
}
function fbSet(kind,a,sid,sub,text){
  if(!db.fb||typeof db.fb!=='object') db.fb={};
  if(!db.fb.e) db.fb.e={}; if(!db.fb.d) db.fb.d={};
  text=String(text||'');
  if(fbKind(kind)==='e'){
    var m=db.fb.e[a]||(db.fb.e[a]={});
    if(text.trim()) m[sid]=text; else { delete m[sid]; if(!Object.keys(m).length) delete db.fb.e[a]; }
  }else{
    var t=db.fb.d[a]||(db.fb.d[a]={}), r=t[sid]||(t[sid]={});
    if(text.trim()) r[sub]=text; else { delete r[sub]; if(!Object.keys(r).length) delete t[sid]; if(!Object.keys(t).length) delete db.fb.d[a]; }
  }
}
function fbLevelOf(kind,a,sid,sub){
  var v=null;
  try{
    if(kind==='e') v=gridSel&&gridSel[sid];
    else if(kind==='d') v=descrepSel&&descrepSel[sub];
    else v=dscGrpStageFor(a,sub)[sid];
  }catch(e){}
  v=Number(v); return v>=1&&v<=4?v:0;
}
function fbBtnHtml(kind,a,sid,sub){
  return '<button type="button" class="iconbtn fbbtn'+(fbGet(kind,a,sid,sub).trim()?' has':'')+'" title="بازخورد" data-fb-kind="'+kind+'" data-fb-a="'+esc(a)+'" data-fb-sid="'+esc(sid)+'" data-fb-sub="'+esc(sub||'')+'" onclick="fbToggle(this)">💬</button><div class="fbp"></div>';
}
var fbLists={}, fbSeq=0;
function fbBuild(panel,btn){
  var kind=btn.getAttribute('data-fb-kind'), a=btn.getAttribute('data-fb-a'), sid=btn.getAttribute('data-fb-sid'), sub=btn.getAttribute('data-fb-sub');
  var lv=fbLevelOf(kind,a,sid,sub), cur=fbGet(kind,a,sid,sub);
  var id=panel.getAttribute('data-id'); if(!id){ id='fb'+(++fbSeq); panel.setAttribute('data-id',id); }
  var list=[], h='';
  function opt(s){ var i=list.length; list.push(s); return '<label class="fbopt"><input type="checkbox" data-i="'+i+'"'+(cur.indexOf(s)>=0?' checked':'')+' onchange="fbPick(this)"><span>'+esc(s)+'</span></label>'; }
  if(lv){
    h+='<div class="fbhd">جمله‌های سطح «'+esc(LEVELS[lv])+'»</div>'+FB_LEVEL[lv].map(opt).join('')
      +'<div class="fbhd">عبارت‌های کوتاه</div>'+FB_SHORT[lv].map(opt).join('');
  }else{
    h+='<div class="hint">برای دیدن جمله‌های پیشنهادی، اول سطح این دانش‌آموز را بزنید. می‌توانید متن را دستی هم بنویسید.</div>';
  }
  var sk=fbSubjectKey(sub);
  if(sk) h+='<div class="fbhd">جمله‌های درس «'+esc(sk)+'»</div>'+FB_SUBJECT[sk].map(opt).join('');
  fbLists[id]=list;
  h+='<textarea class="fbtxt" rows="3" placeholder="متن بازخورد (قابل ویرایش)" oninput="fbInput(this)" onchange="fbSave()">'+esc(cur)+'</textarea>';
  panel.innerHTML=h;
}
function fbToggle(btn){
  var panel=btn.parentNode.querySelector('.fbp'); if(!panel) return;
  var open=!panel.classList.contains('open');
  document.querySelectorAll('.fbp.open').forEach(function(p){ if(p!==panel) p.classList.remove('open'); });
  panel.classList.toggle('open',open);
  if(open) fbBuild(panel,btn);
}
function fbCtx(el){
  var row=el.closest('.fbp'); var btn=row&&row.parentNode.querySelector('.fbbtn'); if(!btn) return null;
  return {panel:row,btn:btn,kind:btn.getAttribute('data-fb-kind'),a:btn.getAttribute('data-fb-a'),sid:btn.getAttribute('data-fb-sid'),sub:btn.getAttribute('data-fb-sub')};
}
function fbStoreText(c,text){ fbSet(c.kind,c.a,c.sid,c.sub,text); c.btn.classList.toggle('has',!!text.trim()); }
function fbPick(cb){
  var c=fbCtx(cb); if(!c) return;
  var s=(fbLists[c.panel.getAttribute('data-id')]||[])[Number(cb.getAttribute('data-i'))]; if(!s) return;
  var ta=c.panel.querySelector('.fbtxt'), t=ta.value;
  if(cb.checked){ if(t.indexOf(s)<0) t=(t.trim()?t.trim()+' ':'')+s; }
  else t=t.split(s).join('').replace(/\s{2,}/g,' ').trim();
  ta.value=t; fbStoreText(c,t); fbSave();
}
function fbInput(ta){ var c=fbCtx(ta); if(c) fbStoreText(c,ta.value); }
function fbSave(){ try{ saveDb(); }catch(e){} }
function fbRefreshAll(){
  document.querySelectorAll('.fbp.open').forEach(function(p){ var b=p.parentNode.querySelector('.fbbtn'); if(b) fbBuild(p,b); });
  document.querySelectorAll('.fbbtn').forEach(function(b){ b.classList.toggle('has',!!fbGet(b.getAttribute('data-fb-kind'),b.getAttribute('data-fb-a'),b.getAttribute('data-fb-sid'),b.getAttribute('data-fb-sub')).trim()); });
}
/* بازخورد خودکار: برای خانه‌های خالی، یک جملهٔ هم‌سطح؛ جمله‌ها تا جای ممکن تکراری نیستند */
function fbAutoFill(items){
  var counters={}, n=0;
  items.forEach(function(it){
    if(!it.level||fbGet(it.kind,it.a,it.sid,it.sub).trim()) return;
    var list=FB_LEVEL[it.level]; if(counters[it.level]===undefined) counters[it.level]=Math.floor(Math.random()*list.length);
    fbSet(it.kind,it.a,it.sid,it.sub,list[counters[it.level]++%list.length]); n++;
  });
  fbSave(); fbRefreshAll();
  toast(n?('بازخورد '+fa(n)+' نفر پر شد ✅ (قابل ویرایش)'):'خانهٔ خالی دارای سطح پیدا نشد',!n);
}
function fbAutoExam(examId){
  var items=[]; db.students.forEach(function(s){ items.push({kind:'e',a:examId,sid:s.id,sub:'',level:fbLevelOf('e',examId,s.id,'')}); }); fbAutoFill(items);
}
function fbAutoGroup(){
  if(!dscGrpCtx) return; var t=dscGrpCtx.term, sub=dscGrpCtx.subject, items=[];
  db.students.forEach(function(s){ items.push({kind:'g',a:t,sid:s.id,sub:sub,level:fbLevelOf('g',t,s.id,sub)}); }); fbAutoFill(items);
}
function fbAutoSingle(){
  if(!descrepCtx) return; var items=[];
  selectedDescrepSubjects(descrepCtx.term).forEach(function(sub){ items.push({kind:'d',a:String(descrepCtx.term),sid:descrepCtx.sid,sub:sub,level:fbLevelOf('d','',descrepCtx.sid,sub)}); }); fbAutoFill(items);
}
function fbAutoBtn(fn){ return '<div class="btnrow"><button type="button" class="btn soft" onclick="'+fn+'()">✨ بازخورد خودکار برای خانه‌های خالی (جملهٔ هم‌سطح)</button></div>'; }
