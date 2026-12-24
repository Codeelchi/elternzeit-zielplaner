const CologneV46=(()=>{
 'use strict';
 function mount(){
  const box=document.getElementById('v46Cologne');if(!box)return;
  const holiday=document.getElementById('v46Holiday'),now=new Date();
  holiday.hidden=!(now>=new Date(2026,11,24)&&now<new Date(2027,0,4));
  document.getElementById('v46Jump')?.addEventListener('click',()=>{
   box.open=true;box.scrollIntoView({block:'start'});box.querySelector('summary').focus({preventScroll:true});
  });
 }
 return Object.freeze({mount});
})();
