let songs=[]
function parseGame(text){
 const config=JSON.parse(text.replace(/^\uFEFF/,''))
 return names.map((_,i)=>Array.from({length:6},(_,j)=>{
  const id=(i+1)+'_'+(j+1)*100
  const item=config?.[id]
  if(!item)throw Error('Нет задания '+id)
  for(const field of ['file','question','answer','track']){
   if(typeof item[field]!=='string'||!item[field].trim())throw Error(id+' — заполните '+field)
  }
  if(/[/\\]/.test(item.file)||!/\.(mp3|m4a)$/i.test(item.file))throw Error(id+' — укажите имя файла MP3 или M4A без пути')
  for(const field of ['questionStart','answerStart']){
   if(!Number.isFinite(item[field])||item[field]<0)throw Error(id+' — '+field+' должно быть числом секунд от начала трека')
  }
  const duration=item.duration??12
  if(!Number.isFinite(duration)||duration<10||duration>15)throw Error(id+' — duration должно быть от 10 до 15 секунд')
  return {...item,id,duration}
 }))
}
$('load').oncancel=e=>e.preventDefault()
$('retry').onclick=()=>location.reload()
async function readConfig(){
 const response=await fetch('music/game.json?v='+Date.now(),{cache:'no-store'})
 if(!response.ok&&response.status!==0)throw Error('HTTP '+response.status)
 return response.text()
}
async function loadGame(){
 try{
  songs=parseGame(await readConfig())
  render()
 }catch(error){
  $('reason').textContent=location.protocol==='file:' && error instanceof TypeError
   ? 'Откройте «Запустить игру.command» в папке игры. Это позволит читать свежий game.json при каждом обновлении.'
   : 'Проверьте music/game.json. '+error.message
  $('load').showModal()
 }
}
const hosted=location.hostname.endsWith('.github.io')
const localTracks=new Map()
$('localHint').hidden=hosted
$('pickTracks').onclick=()=>$('tracks').click()
$('tracks').onchange=e=>{
 const expected=new Set(songs.flat().map(s=>s.file.normalize()))
 for(const file of e.target.files){
  const name=file.name.normalize()
  if(!expected.has(name))continue
  if(localTracks.has(name))URL.revokeObjectURL(localTracks.get(name))
  localTracks.set(name,URL.createObjectURL(file))
 }
 e.target.value=''
 if(localTracks.size){
  state.source=$('source').value='live'
  save();render()
 }
 $('tracksInfo').textContent='Подключено '+localTracks.size+' из '+expected.size+'. После обновления страницы выберите файлы заново.'
 $('check').click()
}
const key='melody-party-v1'
let state={played:[],volume:.8,source:'auto',reserve:-1}
try{Object.assign(state,JSON.parse(localStorage.getItem(key)))}catch{}
if(hosted)state.source='demo'
state.played=state.played.map(id=>id.replace(/^[A-F]/,c=>(c.charCodeAt(0)-64)+'_'))
const save=()=>{try{localStorage.setItem(key,JSON.stringify(state))}catch{}}
const active=()=>songs.filter((_,i)=>i!==state.reserve).flat()
function render(){
 const board=$('board')
 board.replaceChildren()
 songs.forEach((row,i)=>{
  if(i===state.reserve)return
  const label=document.createElement('div')
  label.className='category';label.innerHTML=icon(i)+'<span>'+names[i]+'</span>'
  tint(label,i);board.append(label)
  row.forEach(song=>{
   const b=document.createElement('button'),points=song.id.split("_")[1]
   b.className='tile';tint(b,i)
   b.disabled=state.played.includes(song.id)
   b.textContent=b.disabled?'✓':points
   b.setAttribute('aria-label',names[i]+' за '+points+(b.disabled?', сыграно':''))
   b.onclick=()=>openRound(song,i);board.append(b)
  })
 })
 const total=active().length,count=board.querySelectorAll(':disabled').length
 $('score').textContent=count+' / '+total
 $('fill').style.width=count/total*100+'%'
 $('mode').textContent=state.source==='demo'?'Деморежим':state.source==='auto'?'Файлы + демозвук':'Только файлы'
 if(hosted&&!localTracks.size)$('mode').textContent='Подключить треки'
 $('mode').style.setProperty('--dot',state.source!=='live'?'#ffcd68':'#3be5b9')
}
function volume(){
 $('volume').value=state.volume
 $('sound').title=state.volume?'Выключить звук':'Включить звук'
 $('sound').innerHTML=glyph('M3 9h4l5-4v14l-5-4H3Z '+(state.volume?'M16 8q4 4 0 8m3-11q7 7 0 14':'M16 9l6 6m0-6-6 6'))
}
let lastVolume=.8
$('volume').oninput=e=>{state.volume=+e.target.value;volume();save()}
$('sound').onclick=()=>{if(state.volume)lastVolume=state.volume;state.volume=state.volume?0:lastVolume;save();volume()}
names.forEach((n,i)=>$('reserve').add(new Option(n,i)))
for(const field of ['source','reserve']){
 $(field).value=state[field]
 $(field).onchange=e=>{state[field]=field==='reserve'?+e.target.value:e.target.value;save();render();$('report').textContent=''}
}
$('settings').onclick=$('mode').onclick=()=>$('prefs').showModal()
document.querySelectorAll('.close').forEach(b=>b.onclick=()=>b.closest('dialog').close())
$('full').onclick=async()=>{
 try{if(document.fullscreenElement)await document.exitFullscreen()
 else await document.documentElement.requestFullscreen()}
 catch{alert('Используйте полноэкранный режим в меню браузера.')}
}
document.onfullscreenchange=()=>$('full').title=document.fullscreenElement?'Выйти из полноэкранного режима':'На весь экран'
$('reset').onclick=$('again').onclick=()=>$('confirm').showModal()
$('no').onclick=()=>$('confirm').close()
$('yes').onclick=()=>{state.played=[];save();render();document.querySelectorAll('dialog[open]').forEach(d=>d.close())}
function path(song){
 return localTracks.get(song.file.normalize()) || (hosted?'':'music/'+encodeURIComponent(song.file))
}
function inspect(song){
 if(!path(song))return Promise.resolve('файл не подключён')
 return new Promise(resolve=>{
  const a=new Audio(),timer=setTimeout(()=>done('нет ответа'),4500)
  function done(s){clearTimeout(timer);a.onloadedmetadata=a.onerror=null;a.removeAttribute('src');a.load();resolve(s)}
  a.onloadedmetadata=()=>{
   const issues=[]
   if(!Number.isFinite(a.duration))return done('неизвестная длительность')
   if(song.questionStart+song.duration>a.duration+.05)issues.push('вопрос')
   if(song.answerStart+song.duration>a.duration+.05)issues.push('ответ')
   done(issues.length?'не хватает времени ('+issues.join(', ')+'), трек '+a.duration.toFixed(1)+' с':'')
  }
  a.onerror=()=>done('нет файла или ошибка чтения')
  a.preload='metadata';a.src=path(song)
 })
}
$('check').onclick=async()=>{
 const files=active(),issues=[]
 $('check').disabled=$('reserve').disabled=true
 for(let i=0;i<files.length;i+=6){
  $('report').textContent='Проверяем файлы… '+i+' / '+files.length
  await Promise.all(files.slice(i,i+6).map(async f=>{const issue=await inspect(f);if(issue)issues.push(f.id+' · '+f.file+' — '+issue)}))
 }
 $('report').textContent='Готово '+(files.length-issues.length)+' из '+files.length+'. '+(issues.length?'Проверьте файлы и длительность.':'Все фрагменты на месте.')+'\n'+issues.sort().join('\n')
 $('check').disabled=$('reserve').disabled=false
}
// A short original bell pattern for rehearsals, generated locally as mono PCM.
function demo(song,part){
 const rate=22050,n=rate*12,buf=new ArrayBuffer(44+n*2),v=new DataView(buf)
 function str(i,t){for(let j=0;j<t.length;j++)v.setUint8(i+j,t.charCodeAt(j))}
 function u(i,x){v.setUint32(i,x,true)}
 str(0,'RIFF');u(4,36+2*n);str(8,'WAVEfmt ');u(16,16);u(20,65537);u(24,rate);u(28,rate*2);u(32,1048578);str(36,'data');u(40,n*2)
 const offset=songs.flat().indexOf(song),scale=[0,2,4,7,9,12,14,16],notes=[0,2,4,3,1,3,5,4,2,1,0,2,4,3,2,0]
 for(let j=0;j<32;j++){
  const pitch=scale[(notes[j%16]+offset%3+(part==='a'?1:0))%8]
  const w=Math.PI*2*220*2**((pitch+offset%7)/12)
  for(let k=0;k<rate*.375;k++){
   const i=Math.floor(j*rate*.375)+k,t=k/rate
   if(i>=n)break
   const env=Math.min(1,t*120,(.375-t)*50)*Math.exp(-6*t)
   v.setInt16(44+2*i,env*(13500*Math.sin(w*t)+4200*Math.sin(2*w*t)+2900*Math.sin(w*t/2)),true)
  }
 }
 return URL.createObjectURL(new Blob([buf],{type:'audio/wav'}))
}
let current,part,audio,url,phase,raf,timeoutId,isDemo
const bars=Array.from({length:63},()=>{let b=document.createElement('i');b.style.height=(12+88*rnd())+'%';$('wave').append(b);return b})
function stop(){
 clearTimeout(timeoutId);cancelAnimationFrame(raf)
 if(audio){const a=audio;audio=null;a.pause();a.removeAttribute('src');a.load()}
 if(url){URL.revokeObjectURL(url);url=null}
}
function display(next,notice=''){
 phase=next
 const answer=part==='a',done=next==='done'
 $('back').textContent=answer?'На поле':'Отмена'
 $('back').classList.toggle('primary',answer)
 $('reveal').hidden=answer||!done
 $('play').disabled=next==='loading'
 $('play').textContent=({playing:'Пауза',paused:'Продолжить',done:'Повторить',error:'Повторить попытку',loading:'Загрузка…'})[next]
 $('status').textContent=notice||[(isDemo?'Демозвук':''),state.volume?'':'Звук выключен',done?(answer?'':'Принимаем ответы'):next==='paused'?'Пауза':''].filter(Boolean).join(' · ')
}
function progress(t,d){
 $('clock').textContent='0:'+String(Math.ceil(Math.max(0,d-t))).padStart(2,'0')
 bars.forEach((b,i)=>b.classList.toggle('lit',i<bars.length*t/d))
}
function start(useDemo=state.source==='demo'){
 stop();isDemo=useDemo
 const a=audio=new Audio()
 const offset=useDemo?0:part==='q'?current.questionStart:current.answerStart
 const length=useDemo?12:current.duration
 const until=offset+length
 let ready=false
 a.volume=state.volume
 a.muted=offset>0
 display('loading');progress(0,length)
 function fail(reason){
  if(audio!==a)return
  if(!useDemo&&state.source==='auto')return start(true)
  stop();display('error',typeof reason==='string'?reason:'Не удалось воспроизвести '+(useDemo?'демозвук':'задание '+current.id))
 }
 function end(){
  if(audio!==a)return
  stop();progress(1,1);display('done')
 }
 function tick(){
  if(audio!==a||phase!=='playing')return
  if(a.currentTime>=until)return end()
  progress(Math.max(0,a.currentTime-offset),length)
  raf=requestAnimationFrame(tick)
 }
 function playing(){
  if(audio!==a||!ready||a.seeking||a.paused||a.readyState<2)return
  clearTimeout(timeoutId);a.muted=false
  display('playing');cancelAnimationFrame(raf);tick()
 }
 a.onloadedmetadata=()=>{
  if(audio!==a)return
  if(a.duration+.05<until)return fail('Для '+current.id+' не хватает записи. Проверьте время начала.')
  ready=true
  if(offset>0)a.currentTime=offset
 }
 a.onerror=fail
 a.onended=()=>ready&&a.currentTime>=until-.1?end():fail()
 a.ontimeupdate=()=>{if(ready&&a.currentTime>=until)end()}
 a.onplaying=a.onseeked=playing
 a.onwaiting=()=>{if(audio===a){clearTimeout(timeoutId);timeoutId=setTimeout(fail,6000)}}
 if(!useDemo&&!path(current))return fail('Подключите треки в настройках')
 a.src=useDemo?(url=demo(current,part)):path(current)
 timeoutId=setTimeout(fail,6000)
 a.play().catch(fail)
}
function openRound(song,i){
 current=song;part='q'
 tint($('round'),i)
 $('badge').innerHTML=icon(i)+names[i]+' · '+song.id.split("_")[1]
 $('caption').textContent='Вопрос';$('prompt').textContent=song.question;$('track').textContent=''
 $('round').showModal();start()
}
$('play').onclick=()=>{
 if(phase==='playing'){clearTimeout(timeoutId);audio.pause();display('paused')}
 else if(phase==='paused'){const a=audio;display('loading');a.play().catch(()=>{if(audio===a)display('error','Попробуйте ещё раз')})}
 else if(phase!=='loading')start()
}
$('reveal').onclick=()=>{
 if(part!=='q'||phase!=='done')return
 part='a';state.played.push(current.id);save();render()
 $('caption').textContent='Правильный ответ';$('prompt').textContent=current.answer
 $('track').textContent=current.track.includes(current.answer)&&current.track.endsWith(' — '+current.answer)?current.track.split(' — ')[0]:current.track
 start()
}
function leave(){
 stop();$('round').close()
 if(active().every(s=>state.played.includes(s.id)))$('finish').showModal()
}
$('back').onclick=leave
$('round').oncancel=e=>{e.preventDefault();leave()}
document.addEventListener('keydown',e=>{
 if(!$('round').open||e.repeat)return
 if(e.code==='Space'){e.preventDefault();$('play').click()}
})
volume();loadGame()
