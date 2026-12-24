'use strict';
// Papierkram & Termine: reine Textbausteine. Keine eigene Fristenlogik – Fristen
// kommen ausschließlich aus der bestehenden Antragscheckliste (ApplicationGuide).
const calendar=require('./calendar-export.cjs');
const DAY=86400000;
const REMINDER_DAYS=[7,14,28];
const LEGAL_CHECKED='24.12.2026';

function isoDay(value){
 if(typeof value!=='string'||!/^\d{4}-\d{2}-\d{2}$/.test(value))return false;
 const t=new Date(value+'T00:00:00.000Z');
 return Number.isFinite(t.valueOf())&&t.toISOString().slice(0,10)===value;
}
function germanDate(value){
 if(!isoDay(value))throw new RangeError('Ungültiges Datum.');
 return value.slice(8,10)+'.'+value.slice(5,7)+'.'+value.slice(0,4);
}
function oneLine(value,max=120){return String(value??'').replace(/[\u0000-\u001f\u007f\u2028\u2029]+/g,' ').trim().slice(0,max);}
function checkPeriods(periods){
 if(!Array.isArray(periods)||periods.length>40)throw new RangeError('Ungültige Elternzeitabschnitte.');
 for(const p of periods){
  if(!p||!isoDay(p.startDate)||!isoDay(p.endDate)||p.endDate<p.startDate)throw new RangeError('Ungültiger Elternzeitabschnitt.');
 }
 return periods;
}

/** Entwurf eines Schreibens an den Arbeitgeber. Leere Angaben bleiben als Lücke sichtbar. */
function leaveLetter({periods,sender='',address='',employer='',childName='',birthDate,today,declareTwoYears=true}={}){
 checkPeriods(periods);
 if(!periods.length)return '';
 if(!isoDay(birthDate)||!isoDay(today))throw new RangeError('Geburtsdatum oder heutiges Datum fehlt.');
 const born=birthDate<=today;
 const child=oneLine(childName)?' '+oneLine(childName):'';
 const addressLines=String(address??'').split(/\r\n?|\n/).map(line=>oneLine(line)).filter(Boolean).slice(0,4);
 const lines=[
  oneLine(sender)||'[Vor- und Nachname]',
  ...(addressLines.length?addressLines:['[Straße und Hausnummer]','[PLZ und Ort]']),
  '',
  oneLine(employer)||'[Name und Anschrift des Arbeitgebers]',
  '',
  '[Ort], '+germanDate(today),
  '',
  'Anmeldung von Elternzeit',
  '',
  'Sehr geehrte Damen und Herren,',
  '',
  'für mein Kind'+child+' ('+(born?'geboren am ':'voraussichtlicher Geburtstermin ')+germanDate(birthDate)+') verlange ich Elternzeit für folgende Zeiträume:',
  '',
  ...periods.map(p=>'- vom '+germanDate(p.startDate)+' bis einschließlich '+germanDate(p.endDate)),
  '',
  ...(declareTwoYears?['Für die ersten zwei Jahre ab Beginn der Elternzeit erkläre ich: Ich nehme Elternzeit in den oben genannten Zeiträumen.','']:[]),
  'Bitte bestätigen Sie mir den Zugang dieses Schreibens und bescheinigen Sie mir die Elternzeit.',
  '',
  'Mit freundlichen Grüßen',
  '',
  '',
  '______________________________',
  oneLine(sender)||'[Unterschrift]'
 ];
 return lines.join('\n');
}

/** Kalenderdatei: Elternzeitabschnitte als ganztägige Termine, Anmeldefristen mit Erinnerung. */
function familyCalendar({leave,tasks=[],reminderDays=14,generatedAt}={}){
 if(!REMINDER_DAYS.includes(reminderDays))throw new RangeError('Erinnerung nur 7, 14 oder 28 Tage vorher.');
 const stamp=new Date(generatedAt);
 if(!Number.isFinite(stamp.valueOf()))throw new RangeError('Ungültiges Erstellungsdatum.');
 const time=stamp.toISOString().replace(/[-:]/g,'').replace(/\.\d{3}Z$/,'Z');
 const compact=value=>value.replace(/-/g,'');
 const nextDay=value=>new Date(Date.parse(value+'T00:00:00.000Z')+DAY).toISOString().slice(0,10);
 const lines=['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//Elternzeit-Zielplaner//Familienkalender//DE',
  'CALSCALE:GREGORIAN','METHOD:PUBLISH','X-WR-CALNAME:Familienzeit (Entwurf)'];
 let events=0,reminders=0;
 const event=(uid,start,endExclusive,summary,description,alarm)=>{
  const records=['BEGIN:VEVENT','UID:'+uid+'@elternzeitplaner.invalid','DTSTAMP:'+time,
   'DTSTART;VALUE=DATE:'+compact(start),'DTEND;VALUE=DATE:'+compact(endExclusive),
   'SUMMARY:'+calendar.icalEscape(summary),'DESCRIPTION:'+calendar.icalEscape(description),'TRANSP:TRANSPARENT'];
  if(alarm){
   records.push('BEGIN:VALARM','ACTION:DISPLAY','TRIGGER:-P'+reminderDays+'D','DESCRIPTION:'+calendar.icalEscape(summary),'END:VALARM');
   reminders++;
  }
  records.push('END:VEVENT');
  for(const r of records)lines.push(calendar.fold(r));
  events++;
 };
 for(const [key,entry] of Object.entries(leave||{})){
  if(!/^(father|mother)$/.test(key))throw new RangeError('Unbekannter Elternteil.');
  checkPeriods(entry.periods).forEach((p,i)=>event('leave-'+key+'-'+i+'-'+compact(p.startDate),p.startDate,nextDay(p.endDate),
   'Elternzeit '+oneLine(entry.label,40),'Planungsentwurf aus dem Elternzeitplaner. Noch keine Bestätigung des Arbeitgebers.',false));
 }
 for(const task of tasks){
  if(!task||!/^leave-(father|mother)-\d+$/.test(task.id)||!isoDay(task.dueDate))continue;
  const who=oneLine(leave?.[task.parent]?.label,40);
  event('deadline-'+task.id+'-'+compact(task.dueDate),task.dueDate,nextDay(task.dueDate),
   'Spätestens heute: Elternzeit anmelden'+(who?' ('+who+')':''),
   'Vorläufige Frist aus der Checkliste, bitte selbst bestätigen. Lieber einige Tage früher abgeben und den Zugang bestätigen lassen.',true);
 }
 lines.push('END:VCALENDAR');
 return {mime:'text/calendar;charset=utf-8',name:'Familienzeit_Kalender.ics',content:lines.join('\r\n')+'\r\n',events,reminders};
}

module.exports={leaveLetter,familyCalendar,germanDate,REMINDER_DAYS,LEGAL_CHECKED};
