const $=id=>document.getElementById(id)
const names=['Хиты 2026 года','Хиты 80-х и 90-х','Кринж','Музыка из фильмов','Новый год','Кавер']
const colors=[['#b574ff','#702bcf'],['#ff689d','#ce236e'],['#ff9855','#ea492e'],['#589eff','#2853d6'],['#21d4b0','#00857c'],['#f5bc40','#ca7112']]
function tint(el,i){['--hi','--lo'].forEach((key,j)=>el.style.setProperty(key,colors[i][j]))}
const art=[
'<g transform="rotate(10 32 32)"><path fill="#722ad0" d="M22 18L56 7v40H44V26l-15 5v21H17V18Z"/><path fill="url(#g0)" d="M17 16L54 4v39H44V21l-18 6v23h-9Z"/><ellipse cx="15" cy="50" rx="12" ry="9" fill="#ecadff"/><ellipse cx="43" cy="43" rx="12" ry="9" fill="#e298ff"/></g><path fill="#fff3ac" d="M8 3l2 6 6 2-6 2-2 6-2-6-6-2 6-2Z"/>',
'<g transform="rotate(-12 32 32)"><rect x="2" y="12" width="60" height="43" rx="7" fill="url(#g1)"/><rect x="7" y="17" width="50" height="26" rx="3" fill="#fff2bd"/><path stroke="#f74986" stroke-width="5" d="M7 25h50"/><rect x="11" y="26" width="42" height="14" rx="7" fill="#36204e"/><path stroke="#bc6592" stroke-width="5" d="M20 33h24"/><g stroke="white" stroke-width="3" fill="#472455"><circle cx="19" cy="33" r="5"/><circle cx="45" cy="33" r="5"/></g><path fill="#9c1952" d="M13 55l4-9h30l4 9Z"/></g>',
'<path fill="url(#g2)" d="M32 62C6 62 1 36 15 21q0 11 6 12Q18 19 34 1q-2 13 10 23 5 5 4 11 5-6 4-13C69 50 48 62 32 62Z"/><path fill="#ffda50" d="M31 61Q12 56 24 37l4 6 6-19q3 10 9 18 7 15-12 19"/><path fill="#fff6bb" d="M32 61q-9-5 1-17 10 13-1 17"/>',
'<g transform="rotate(-8 32 32)"><rect x="5" y="22" width="54" height="36" rx="5" fill="url(#g3)"/><path fill="#fff" d="M26 32l15 9-15 9Z"/><path fill="#1b2451" d="M5 20h54v10H5z"/><path stroke="#fff" stroke-width="8" d="M10 30l7-10m8 10 7-10m8 10 7-10"/><g transform="rotate(-12 5 20)"><path fill="#1b2451" d="M5 10h54v10H5z"/><path stroke="white" stroke-width="8" d="M10 10l7 10m8-10 7 10m8-10 7 10"/></g></g>',
'<path stroke="#ffac59" stroke-width="8" d="M32 50v13"/><path fill="url(#g4)" d="M32 7 13 31h9L9 44h10L4 57h56L45 44h10L42 31h9Z"/><path fill="#ffe26d" d="M32 0l3 7 8 1-6 5 2 8-7-4-7 4 2-8-6-5 8-1Z"/><circle cx="28" cy="28" r="3" fill="white"/><circle cx="39" cy="39" r="4" fill="#ff525e"/><circle cx="22" cy="49" r="4" fill="#ffd45c"/><circle cx="45" cy="51" r="3" fill="white"/>',
'<g transform="rotate(39 32 32)"><path fill="url(#g5)" d="M20 24h24l-5 37H25Z"/><circle cx="32" cy="19" r="18" fill="url(#g5)"/><path d="M16 20h32M22 34h20" stroke="#99541e" stroke-width="4"/><path stroke="#754126" stroke-width="4" stroke-linecap="round" d="M32 41v6"/><path stroke="#fff6bc" stroke-width="4" stroke-linecap="round" d="M22 13q2-5 8-6"/></g>']
function icon(i){return '<svg viewBox="0 0 64 64" aria-hidden="true">'+art[i]+'</svg>'}
let seed=147
function rnd(){seed=seed*16807%2147483647;return seed/2147483647}
let sky='<defs>'+colors.map(([a,b],i)=>'<linearGradient id="g'+i+'" x2=".3" y2="1"><stop stop-color="#fff5da"/><stop offset=".35" stop-color="'+a+'"/><stop offset="1" stop-color="'+b+'"/></linearGradient>').join('')+'<radialGradient id="glow"><stop stop-color="#ffd686" stop-opacity=".85"/><stop offset="1" stop-color="#fe9428" stop-opacity="0"/></radialGradient></defs>'
for(let i=0;i<330;i++){
 const x=rnd()*1600,y=rnd()*900
 sky+='<g transform="translate('+x+' '+y+')" opacity="'+(.25+rnd()*.7)+'">'+(i%12?'<circle r="'+(.5+rnd()*1.7)+'" fill="white"/>':'<path d="M0 -8Q1 0 6 0Q0 1 0 8Q-1 0-6 0Q0-1 0-8" fill="#ffe59e"/>')+'</g>'
}
for(let side=0;side<2;side++){
 sky+='<g transform="'+(side?'translate(1600 0) scale(-.73 1)':'scale(.73 1)')+'"><path d="M-20 74Q194 161 490 -32" fill="none" stroke="#8274ad" stroke-width="3"/>'
 for(let i=0;i<10;i++){
 const t=(i+.48)/10,x=-20+428*t+82*t*t,y=74+174*t-280*t*t
 sky+='<g transform="translate('+x+' '+y+') rotate('+(rnd()*40-20)+')"><circle cy="15" r="43" fill="url(#glow)"/><rect x="-5" y="-2" width="10" height="11" rx="2" fill="#b08b60"/><ellipse cy="17" rx="7" ry="11" fill="#ffde83"/><ellipse cy="16" rx="4" ry="8" fill="#fffee1"/></g>'
 }
 sky+='</g>'
}
$('sky').innerHTML='<svg viewBox="0 0 1600 900" preserveAspectRatio="none">'+sky+'</svg>'
const eq='<svg viewBox="0 0 100 80" aria-hidden="true">'+[12,28,49,72,37,55,23,11].map((h,i)=>'<rect rx="4" x="'+(i*12+4)+'" y="'+(40-h/2)+'" width="8" height="'+h+'" fill="'+['#9c7fff','#b378ff','#df83ff','#ff85b4','#ff9f91','#ffbb77','#ffdb81','#fff4ba'][i]+'"/>').join('')+'</svg>'
const title=document.querySelector('h1')
title.insertAdjacentHTML('afterbegin',eq);title.insertAdjacentHTML('beforeend',eq);title.lastChild.style.transform='scaleX(-1)'
function glyph(path){return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round"><path d="'+path+'"/></svg>'}
$('settings').innerHTML=glyph('M3 6h4m4 0h10M3 12h10m4 0h4M3 18h4m4 0h10M7 6a2 2 0 1 0 4 0 2 2 0 1 0-4 0M13 12a2 2 0 1 0 4 0 2 2 0 1 0-4 0M7 18a2 2 0 1 0 4 0 2 2 0 1 0-4 0')
$('full').innerHTML=glyph('M3 9V3h6m6 0h6v6m0 6v6h-6m-6 0H3v-6')
