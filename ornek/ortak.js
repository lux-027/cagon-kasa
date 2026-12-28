var disp=document.getElementById('sd'),flash=document.getElementById('flash'),
    okEl=document.getElementById('ok'),safe=document.getElementById('safe'),
    kol=document.getElementById('kol'),SIFRE='1234',giris='',acildi=false,openFn=null;
function setOpen(fn){openFn=fn}
function guncelle(){if(disp)disp.textContent='\u25cf'.repeat(giris.length)+'\u2013'.repeat(4-giris.length)}
function ac(){if(acildi)return;acildi=true;if(disp)disp.textContent='A\u00c7IK';if(openFn)openFn();
 setTimeout(function(){var sp=document.querySelector('.spill');if(sp)sp.classList.add('on')},700);setTimeout(function(){flash.classList.add('on')},2100);
 setTimeout(function(){flash.classList.remove('on');okEl.classList.add('on')},2600)}
function bas(d){if(acildi)return;giris+=d;
 if(SIFRE.startsWith(giris)){guncelle();if(giris.length===4)setTimeout(ac,250)}
 else{giris='';guncelle();if(disp){disp.setAttribute('fill','#e88');setTimeout(function(){disp.setAttribute('fill','#e3c878')},450)}}}
function del(){if(acildi)return;giris=giris.slice(0,-1);guncelle()}
function clr(){if(acildi)return;giris='';guncelle()}
var kp=document.getElementById('kpad');
if(kp){var L=[['1','2','3'],['4','5','6'],['7','8','9'],['C','0','DEL']];
 for(var r=0;r<4;r++)for(var c=0;c<3;c++){var d=L[r][c],x=120+c*63,y=248+r*44,lab=d==='DEL'?'\u232b':d;
  kp.innerHTML+='<g class="kbtn" data-d="'+d+'"><rect x="'+x+'" y="'+y+'" width="54" height="36" rx="6" fill="#1a2127" stroke="#3a4249"/><rect x="'+x+'" y="'+y+'" width="54" height="7" rx="3.5" fill="rgba(255,255,255,.07)"/><text x="'+(x+27)+'" y="'+(y+24)+'" fill="#e3c878">'+lab+'</text></g>'}
 kp.addEventListener('pointerdown',function(e){var b=e.target.closest('.kbtn');if(!b)return;
  b.classList.add('hit');setTimeout(function(){b.classList.remove('hit')},160);
  var d=b.dataset.d;if(d==='C')clr();else if(d==='DEL')del();else bas(d)})}
var hp=document.getElementById('hpad');
if(hp)hp.addEventListener('click',function(e){var b=e.target.closest('[data-d]');if(!b)return;
 var d=b.dataset.d;if(d==='C')clr();else if(d==='DEL')del();else bas(d)});
document.addEventListener('keydown',function(e){
 if(/^[0-9]$/.test(e.key))bas(e.key);else if(e.key==='Backspace')del()});
