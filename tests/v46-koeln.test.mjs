import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {JSDOM} from 'jsdom';

const read=p=>readFileSync(new URL('../'+p,import.meta.url),'utf8');
const panel=new JSDOM(read('src/v46-koeln.html')).window.document;

test('every Cologne contact card names a HTTPS source that opens safely',()=>{
  const cards=[...panel.querySelectorAll('#v46Cologne li')];
  assert.ok(cards.length>=7);
  for(const card of cards){
    const source=card.querySelector('a[target="_blank"]');
    assert.ok(source?.href.startsWith('https://'),card.querySelector('h4').textContent);
    assert.equal(source.rel,'noopener noreferrer');
  }
  assert.match(panel.body.textContent,/abgerufen am 24\.12\.2026/);
});

test('the holiday notice is only shown during the published closing days',()=>{
  const run=iso=>{
    const dom=new JSDOM(read('src/v46-koeln.html'),{runScripts:'outside-only'});
    const Real=dom.window.Date;
    dom.window.Date=class extends Real{constructor(...a){super(...(a.length?a:[iso]));}};
    dom.window.eval(read('src/v46-koeln.js')+';CologneV46.mount();');
    return dom.window.document.querySelector('#v46Holiday').hidden;
  };
  assert.equal(run('2026-12-24T12:00:00'),false);
  assert.equal(run('2027-01-03T12:00:00'),false);
  assert.equal(run('2027-01-04T12:00:00'),true);
});
