// Papierkram & Termine: liest den Plan, ändert ihn nie und speichert nichts.
const PaperworkV45=(()=>{
 const byId=id=>document.getElementById(id);
 const root=()=>byId('v45Paperwork');
 const ticked=new Set();
 let edited=false;
 const today=()=>{const now=new Date();return new Date(Date.UTC(now.getFullYear(),now.getMonth(),now.getDate())).toISOString().slice(0,10);};
 const say=text=>{byId('v45Status').textContent=text;};
 function periods(){
  return TimeAxes.buildTimeAxes({birthDate:s.date,expectedDueDate:s.expectedDueDate||s.date,schedule:s.schedule,leaveOverrides:s.leaveOverrides}).leavePeriods;
 }
 function renderLetter(force){
  const parent=byId('v45Parent').value,deadline=byId('v45Deadline');
  let own=[],text='',tasks=[];
  try{
   own=periods()[parent]||[];
   text=PaperworkText.leaveLetter({periods:own,sender:byId('v45Sender').value,address:byId('v45Address').value,
    employer:byId('v45Employer').value,childName:byId('v45Child').value,birthDate:s.date,today:today(),
    declareTwoYears:byId('v45TwoYears').checked});
   tasks=applicationGuideForState().tasks.filter(t=>t.parent===parent&&t.id.startsWith('leave-'));
  }catch{own=[];text='';}
  byId('v45LetterForm').hidden=!own.length;
  byId('v45LetterEmpty').hidden=Boolean(own.length);
  const first=tasks.map(t=>t.dueDate).sort()[0];
  const late=Boolean(first)&&first<today();
  deadline.dataset.late=String(late);
  deadline.textContent=!first?'':late?'Die früheste Anmeldefrist wäre der '+PaperworkText.germanDate(first)+' gewesen. Sprecht sofort mit dem Arbeitgeber oder einer Beratungsstelle.':'Spätestens abgeben bis '+PaperworkText.germanDate(first)+' (vorläufig, laut Checkliste).';
  // Eigene Änderungen am Entwurf werden nicht stillschweigend überschrieben.
  if(force||!edited){byId('v45Letter').value=text;edited=false;}
  else say('Der Plan oder die Angaben haben sich geändert. „Entwurf neu erzeugen“ übernimmt das und verwirft eure Textänderungen.');
 }
 function renderDocs(){
  let docs=[];
  try{docs=applicationGuideForState().tasks.find(t=>t.id==='elterngeld')?.documents||[];}catch{}
  const box=byId('v45Docs');
  box.textContent=docs.length?'':'Bitte zuerst ein gültiges Geburtsdatum eintragen.';
  if(!docs.length)return;
  for(const who of ['mother','father']){
   const set=document.createElement('fieldset');set.className='v45-talk';
   const legend=document.createElement('legend');legend.textContent=parentName(who);set.append(legend);
   docs.forEach((text,i)=>{
    const key=who+':'+i,label=document.createElement('label'),input=document.createElement('input');
    label.className='v45-check';input.type='checkbox';input.checked=ticked.has(key);
    input.addEventListener('change',()=>{if(input.checked)ticked.add(key);else ticked.delete(key);});
    label.append(input,document.createTextNode(' '+text));set.append(label);
   });
   box.append(set);
  }
 }
 function refresh(force){
  if(!root()||!root().open)return;
  for(const option of byId('v45Parent').options)option.textContent=parentName(option.value);
  renderLetter(force);renderDocs();
 }
 function saveCalendar(){
  try{
   const all=periods();
   const file=PaperworkText.familyCalendar({
    leave:{mother:{label:parentName('mother'),periods:all.mother||[]},father:{label:parentName('father'),periods:all.father||[]}},
    tasks:applicationGuideForState().tasks,reminderDays:Number(byId('v45Reminder').value),generatedAt:new Date().toISOString()});
   if(!file.events){say('Der Plan enthält noch keine Elternzeit, daher gibt es keine Termine.');return;}
   download(file.content,file.name,file.mime);
   say('Kalenderdatei erstellt: '+file.events+(file.events===1?' Termin, ':' Termine, ')+file.reminders+(file.reminders===1?' Erinnerung.':' Erinnerungen.'));
  }catch{say('Kalenderdatei nicht möglich. Bitte Geburtsdatum und Elternzeit prüfen.');}
 }
 async function copy(){
  const area=byId('v45Letter');
  try{await navigator.clipboard.writeText(area.value);say('Text kopiert.');}
  catch{area.select();let ok=false;try{ok=document.execCommand('copy');}catch{}say(ok?'Text kopiert.':'Kopieren nicht möglich. Bitte den Text markieren oder als Datei speichern.');}
 }
 function print(){
  let sheet=byId('v45PrintSheet');
  if(!sheet){sheet=document.createElement('div');sheet.id='v45PrintSheet';document.body.append(sheet);}
  sheet.textContent=byId('v45Letter').value;
  document.body.classList.add('v45-print-active');
  try{window.print();}catch{document.body.classList.remove('v45-print-active');say('Drucken ist in diesem Browser nicht verfügbar.');}
 }
 function mount(){
  if(!root())return;
  if(PUBLIC_TEST_PREVIEW)root().querySelector('.v45-note').textContent='Öffentliche Testvorschau: bitte nur erfundene Namen und Angaben eintippen.';
  byId('v45Jump')?.addEventListener('click',()=>{root().open=true;refresh(false);root().scrollIntoView?.({behavior:'smooth',block:'start'});root().querySelector('summary').focus({preventScroll:true});});
  root().addEventListener('toggle',()=>{
   say('');
   if(root().open&&!edited){try{const all=periods(),select=byId('v45Parent');if(!all[select.value]?.length)select.value=['mother','father'].find(who=>all[who]?.length)||select.value;}catch{}}
   refresh(false);
  });
  byId('v45Parent').addEventListener('change',()=>{say('');renderLetter(true);});
  for(const id of ['v45Sender','v45Address','v45Employer','v45Child','v45TwoYears'])byId(id).addEventListener('input',()=>renderLetter(false));
  byId('v45Letter').addEventListener('input',()=>{edited=true;});
  byId('v45Reset').addEventListener('click',()=>{say('Entwurf neu erzeugt.');renderLetter(true);});
  byId('v45Copy').addEventListener('click',copy);
  byId('v45Save').addEventListener('click',()=>{download(byId('v45Letter').value,'Elternzeit_Anmeldung_Entwurf.txt','text/plain;charset=utf-8');say('Textdatei gespeichert.');});
  byId('v45Print').addEventListener('click',print);
  byId('v45Calendar').addEventListener('click',saveCalendar);
  window.addEventListener('afterprint',()=>{document.body.classList.remove('v45-print-active');const sheet=byId('v45PrintSheet');if(sheet)sheet.textContent='';});
  byId('btnReset')?.addEventListener('click',()=>{
   for(const id of ['v45Sender','v45Address','v45Employer','v45Child','v45Letter'])byId(id).value='';
   ticked.clear();edited=false;refresh(true);
  });
 }
 // Folgt jeder Planänderung, solange der Bereich geöffnet ist.
 const oldGuide=renderApplicationGuide;
 renderApplicationGuide=function(...args){const result=oldGuide(...args);refresh(false);return result;};
 return {mount,refresh};
})();
