import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createRequire} from 'node:module';
import {JSDOM,VirtualConsole} from 'jsdom';
const require=createRequire(import.meta.url);
const P=require('../src/v45-paperwork.cjs');
const html=readFileSync(new URL('../index.html',import.meta.url),'utf8');
const periods=[{startDate:'2027-07-28',endDate:'2028-07-27'}];
const base={periods,birthDate:'2027-05-28',today:'2026-12-24'};

test('letter names the periods, marks gaps and distinguishes due date from birth',()=>{
 const letter=P.leaveLetter(base);
 assert.match(letter,/vom 28\.07\.2027 bis einschließlich 27\.07\.2028/);
 assert.match(letter,/voraussichtlicher Geburtstermin 28\.05\.2027/);
 assert.match(letter,/\[Vor- und Nachname\]/);
 assert.match(letter,/ersten zwei Jahre/);
 assert.match(P.leaveLetter({...base,today:'2027-06-01',declareTwoYears:false}),/geboren am 28\.05\.2027/);
 assert.doesNotMatch(P.leaveLetter({...base,declareTwoYears:false}),/ersten zwei Jahre/);
});
test('no periods never invents a letter and broken periods are rejected',()=>{
 assert.equal(P.leaveLetter({...base,periods:[]}),'');
 assert.throws(()=>P.leaveLetter({...base,periods:[{startDate:'2027-02-30',endDate:'2027-03-01'}]}),RangeError);
 assert.throws(()=>P.leaveLetter({...base,periods:[{startDate:'2027-03-02',endDate:'2027-03-01'}]}),RangeError);
});
test('single-line fields cannot inject extra letter paragraphs',()=>{
 const letter=P.leaveLetter({...base,sender:'A\n\nHiermit kündige ich'});
 assert.match(letter,/^A Hiermit kündige ich\n/);
});
test('calendar uses exclusive end dates, escaped labels, folded lines and one alarm per deadline',()=>{
 const file=P.familyCalendar({leave:{father:{label:'Sam; A,B\r\nBEGIN:VEVENT '+'ü'.repeat(60),periods}},
  tasks:[{id:'leave-father-0',parent:'father',dueDate:'2027-06-09'},{id:'elterngeld',dueDate:'2027-08-27'}],
  reminderDays:28,generatedAt:'2026-12-24T00:00:00Z'});
 assert.equal(file.events,2);assert.equal(file.reminders,1);
 assert.match(file.content,/DTEND;VALUE=DATE:20280728/);
 assert.match(file.content,/TRIGGER:-P28D/);
 assert.equal(file.content.match(/^BEGIN:VEVENT/gm).length,2);
 assert.match(file.content.replace(/\r\n /g,''),/Sam\\; A\\,B BEGIN:VEVENT/);
 for(const line of file.content.split('\r\n'))assert.ok(Buffer.byteLength(line)<=75,line);
 assert.throws(()=>P.familyCalendar({leave:{},reminderDays:3,generatedAt:'2026-12-24T00:00:00Z'}),RangeError);
});
test('panel follows the plan, preselects the parent with leave and stores nothing',()=>{
 const errors=[],vc=new VirtualConsole();vc.on('jsdomError',e=>errors.push(e.message));
 const dom=new JSDOM(html,{url:'https://example.invalid/',runScripts:'dangerously',pretendToBeVisual:true,virtualConsole:vc,
  beforeParse(w){w.scrollTo=()=>{};w.confirm=()=>true;w.alert=()=>{};}});
 const w=dom.window,d=w.document,ui=w.__elternzeitTest,$=id=>d.getElementById(id);
 d.querySelector('[data-v38-template="classic"]').click();
 const before=JSON.stringify(ui.getState());
 $('v45Paperwork').open=true;$('v45Paperwork').dispatchEvent(new w.Event('toggle'));
 assert.equal($('v45Parent').value,'father');
 assert.match($('v45Letter').value,/verlange ich Elternzeit/);
 const type=(id,value)=>{$(id).value=value;$(id).dispatchEvent(new w.Event('input',{bubbles:true}));};
 type('v45Sender','Alex Muster');
 assert.match($('v45Letter').value,/^Alex Muster/);
 type('v45Letter','Mein eigener Text');type('v45Employer','Firma');
 assert.equal($('v45Letter').value,'Mein eigener Text');
 $('v45Reset').click();assert.match($('v45Letter').value,/Firma/);
 assert.ok(d.querySelectorAll('#v45Docs input').length>=2);
 assert.equal(JSON.stringify(ui.getState()),before);
 assert.equal(w.localStorage.length,0);
 assert.doesNotMatch(JSON.stringify(ui.getState()),/Alex Muster/);
 $('btnReset').click();
 assert.equal($('v45Sender').value,'');
 assert.deepEqual(errors,[]);w.close();
});
