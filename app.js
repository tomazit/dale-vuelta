const $=id=>document.getElementById(id)
const decks=[
 {key:'verdad',name:'Verdad',color:'#ffe4f6',edge:'#bc76a6'},
 {key:'reto',name:'Reto',color:'#ff60b8',edge:'#e30070'}
]
const panel=$('panel'),game=$('game'),random=$('random')
const icon=path=>'<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round">'+path+'</svg>'
$('prevPlayer').innerHTML=icon('<path d="M20 12H4m7-7-7 7 7 7"/>')
$('nextPlayer').innerHTML=icon('<path d="M4 12h16m-7-7 7 7-7 7"/>')
$('prevPlayer').onclick=()=>changeTurn(-1)
$('nextPlayer').onclick=()=>changeTurn(1)
$('help').innerHTML=icon('<circle cx="12" cy="12" r="9"/><path d="M9 9a3 3 0 1 1 5 2.2Q12 12 12 13.5M12 17h.01"/>')
$('settings').innerHTML=icon('<path d="M3 7h4m4 0h10M3 17h10m4 0h4"/><circle cx="9" cy="7" r="2.5"/><circle cx="15" cy="17" r="2.5"/>')
const shuffleIcon=icon('<path d="M3 6h2q3 0 6 6t6 6h4m-3-3 3 3-3 3M3 18h2q2 0 4-3m4-6q2-3 4-3h4m-3-3 3 3-3 3"/>')
let cards,state,audio,volatile=false
function shuffled(list){
 const a=list.map((_,i)=>i)
 for(let i=a.length-1;i>0;i--){
  const j=Math.floor(Math.random()*(i+1))
  ;[a[i],a[j]]=[a[j],a[i]]
 }
 return a
}
function save(){
 try{localStorage.setItem('dale-vuelta',JSON.stringify(state))}
 catch{if(!volatile){volatile=true;alert('No se pudo guardar. Podés jugar mientras esta página siga abierta.')}}
}
function tone(){
 if(!state.sound)return
 try{
 audio??=new (window.AudioContext||window.webkitAudioContext)()
 audio.resume()
 const o=audio.createOscillator(),g=audio.createGain(),t=audio.currentTime
 o.frequency.setValueAtTime(540,t);o.frequency.exponentialRampToValueAtTime(800,t+.08)
 g.gain.setValueAtTime(.055,t);g.gain.exponentialRampToValueAtTime(.001,t+.16)
 o.connect(g).connect(audio.destination);o.start();o.stop(t+.17)
 }catch{}
}
function superLogo(i){
 const label='SUPER'+decks[i].name.toUpperCase()
 return `<img class="super-logo" src="${label.toLowerCase()}.webp" alt="${label}">`
}
function updateDeck(b,i){
 const pile=state.piles[i], n=pile.length
 const spicy=cards[i][pile[n-1]]?.category==='picante'
 b.classList.toggle('hot',spicy)
 b.querySelector('strong').innerHTML=spicy?superLogo(i):decks[i].name
 b.disabled=!n
 b.querySelector('small').textContent=n?n+(n===1?' carta':' cartas'):'Agotado'
}
function paint(){
 showTurn()
 const left=state.piles.map(a=>a.length)
 $('decks').innerHTML=decks.map(({key,name,color,edge},i)=>`<button class="deck ${key}" style="--tone:${color};--edge:${edge}">${flames}${artwork(i)}<strong>${name}</strong><small></small>${i===0?'<em>No seas trolo</em>':''}</button>`).join('')
 $('decks').querySelectorAll('.deck').forEach((b,i)=>{
  updateDeck(b,i)
  b.onclick=()=>draw(i)
 })
 random.innerHTML=shuffleIcon+(left.some(Boolean)?'Al azar':'Nueva partida')
 random.onclick=()=>{
 const active=state.piles.flatMap((a,i)=>a.length?[i]:[])
 if(active.length) draw(active[Math.floor(Math.random()*active.length)],true)
 else showSetup()
 }
}
function draw(i,randomDraw=false,swap=false){
 if(!state.players||state.open||!state.piles[i].length)return
 const j=state.piles[i].pop()
 state.open=[i,j,resolvePlayers(cards[i][j].text,state.players,state.turn),randomDraw]
 save();tone()
 const motion=!matchMedia('(prefers-reduced-motion: reduce)').matches
 if(swap&&motion)swapPreview()
 else if(randomDraw&&motion)shufflePreview()
 else reveal(true)
}
// Cycle through the four backs, always landing on the already saved card.
const preview=$('shuffle')
preview.innerHTML=decks.flatMap(({key,name,color,edge},i)=>[false,true].map(hot=>
 `<div class="deck ${key}${hot?' hot':''}" style="--tone:${color};--edge:${edge}">${flames}${artwork(i)}<strong>${hot?superLogo(i):name}</strong><small>${hot?'':'Normal'}</small></div>`
)).join('')
let swapTimer
function swapPreview(){
 const [i,j]=state.open
 const hot=cards[i][j].category==='picante'
 game.classList.remove('ignite')
 game.classList.add('shuffling','swapping')
 game.setAttribute('aria-label','Cambiando a '+decks[i].name)
 for(const variant of [0,1]){
  const back=preview.children[2*i+variant]
  back.classList.add(variant===Number(hot)?'chosen':'discarded')
 }
 game.showModal()
 swapTimer=setTimeout(endPreview,1450)
}
let previewFrame
function shufflePreview(){
 const [i,j]=state.open
 const count=preview.children.length
 const target=i*2+Number(cards[i][j].category==='picante')
 const steps=count*2+target+1
 const duration=1850
 const start=performance.now()
 let previous=-1
 game.classList.remove('ignite')
 game.classList.add('shuffling')
 game.setAttribute('aria-label','Mezclando cartas')
 game.showModal()
 function tick(now){
  const progress=Math.max(0,(now-start)/duration)
  if(progress>=1){endPreview();return}
  // A quadratic timing curve gives the last few backs more time on screen.
  const step=Math.min(previous+1,Math.floor(steps*(Math.sqrt(1+24*progress)-1)/4))
  if(step!==previous){
   const next=preview.children[step%count]
   preview.querySelector('.current')?.classList.remove('current')
   next.classList.add('current')
   previous=step
  }
  previewFrame=requestAnimationFrame(tick)
 }
 tick(start)
}
function endPreview(){
 cancelAnimationFrame(previewFrame)
 clearTimeout(swapTimer)
 game.classList.remove('shuffling','swapping')
 for(const back of preview.children)back.classList.remove('chosen','discarded')
 game.removeAttribute('aria-label')
 preview.querySelector('.current')?.classList.remove('current')
 reveal()
 $('done').focus({preventScroll:true})
}
let revealTimer
function reveal(animate=false){
 const [i,j]=state.open
 game.style.setProperty('--tone',decks[i].color)
 const {category}=cards[i][j]
 $('current').textContent='Jugador '+state.turn
 const hot=category==='picante'
 const ignite=hot&&animate
 game.classList.toggle('ignite',ignite)
 $('done').disabled=ignite
 $('swap').hidden=!canSwap()
 $('swap').textContent='Cambiar a '+decks[1-i].name
 game.querySelector('article small').innerHTML=hot?superLogo(i):decks[i].name+' · Normal'
 game.querySelector('.fire b').innerHTML=hot?superLogo(i):''
 game.querySelector('p').textContent=state.open[2]
 game.querySelector('footer').textContent=['Podés elegir no responder',hot?'Solo si todos aceptan. Pueden parar cuando quieran.':'Vale sin alcohol. Podés pasar sin penalización.'][i]
 if(!game.open)game.showModal()
 if(ignite){
  const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches
  revealTimer=setTimeout(()=>{
   game.classList.remove('ignite')
   $('done').disabled=false
   $('done').focus({preventScroll:true})
  },reduced?900:1500)
 }
}
game.oncancel=e=>{e.preventDefault();game.classList.contains('shuffling')?endPreview():finish()}
function finish(){
 if(!state.open)return
 clearTimeout(revealTimer)
 const i=state.open[0]
 state.open=null
 state.turn=state.turn%state.players+1
 save();game.close();showTurn()
 updateDeck($('decks').querySelectorAll('.deck')[i],i)
 if(!state.piles.some(a=>a.length))paint()
}
function canSwap(){
 return Boolean(state.open?.[3] && state.piles[1-state.open[0]].length)
}
$('swap').onclick=()=>{
 if(!canSwap()||game.classList.contains('shuffling')||$('done').disabled)return
 const i=state.open[0]
 updateDeck($('decks').querySelectorAll('.deck')[i],i)
 state.open=null
 game.close()
 draw(1-i,false,true)
}
$('done').onclick=finish
function modal(title,body){
 panel.innerHTML='<button class="close" aria-label="Cerrar">✕</button><h2>'+title+'</h2>'+body
 panel.querySelector('button').onclick=()=>panel.close()
 if(!panel.open)panel.showModal()
}
$('help').onclick=()=>modal('Cómo jugar','<p>Numérense desde el 1 en orden de ronda. Cada vez que alguien toca «Listo», el turno pasa al número siguiente. Después del último vuelve al 1. Las flechas cambian el turno sin gastar cartas. En tu turno elegí un mazo o tocá «Al azar». Solo «Al azar» permite cambiar una vez al otro mazo si quedan cartas. La primera se descarta y seguís en el mismo turno. Las llamas anuncian una SUPERVERDAD o un SUPERRETO.</p><p><b>Verdad</b> · Contestá la pregunta.<br><b>Reto</b> · Cumplí la consigna.</p><p>Pedí permiso antes de incluir a alguien. Cualquiera puede pasar sin explicar por qué. Tocá «Listo» para cerrar la carta. La siguiente se saca cuando alguien elige un mazo o toca «Al azar».</p><p>Para instalar en iPad, abrí el juego en Safari y elegí Compartir → Agregar a inicio.</p>')

function soundIcon(){
 $('sound').setAttribute('aria-pressed',state.sound)
 $('sound').innerHTML=icon('<path d="M3 9h4l5-4v14l-5-4H3Z"/>'+(state.sound?'<path d="M16 9q3 3 0 6m3-9q6 6 0 12"/>':'<path d="m16 10 5 5m0-5-5 5"/>'))
}
async function init(){
 const res=await fetch('cards.json')
 const data=await res.json()
 cards=decks.map(({key})=>
  ['normal','picante'].flatMap(category=>data[key][category].map(text=>({text,category})))
 )
 const fingerprint=value=>JSON.stringify(value).split('').reduce((h,c)=>Math.imul(h,31)+c.charCodeAt(0)|0,0)
 let old
 try{old=JSON.parse(localStorage.getItem('dale-vuelta'))}catch{}
 // Restore only the decks whose contents still match the saved game.
 const hashes=cards.map(fingerprint)
 const unchanged=i=>hashes[i]===old?.hashes?.[i]&&Array.isArray(old?.piles?.[i])
 state={
  hashes,
  players:old?.players,
  shots:old?.shots??{},
  turn:old?.turn||1,
  piles:cards.map((deck,i)=>unchanged(i)?old.piles[i]:shuffled(deck)),
  sound:old?.sound??false,
  open:old?.open&&cards[old.open[0]]&&unchanged(old.open[0])?old.open:null
 }
 if(state.players)preparePiles()
 save();paint();soundIcon()
 $('sound').onclick=()=>{state.sound=!state.sound;save();soundIcon();tone()}
 $('settings').onclick=()=>{
 const total=cards.flat().filter(card=>playerSlots(card.text).length<state.players).length
 modal('Ajustes','<p>Jugadas · '+(total-state.piles.flat().length)+' de '+total+'</p><button id="shots">Shots por jugador</button><button id="toggle">Sonido '+(state.sound?'activado':'desactivado')+'</button><button id="reset">Nueva partida</button>')
 $('toggle').onclick=()=>{$('sound').click();$('settings').click()}
 $('shots').onclick=showShots
 $('reset').onclick=()=>showSetup()
 }
 if(!state.players)showSetup(true)
 else if(state.open)reveal()
}
init().catch(()=>{document.querySelector('h1').textContent='No se pudieron cargar las cartas';random.textContent='Reintentar';random.onclick=()=>location.reload()})
if('serviceWorker'in navigator)navigator.serviceWorker.register('./sw.js')

