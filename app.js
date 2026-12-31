const $=id=>document.getElementById(id)
const decks=[
 {key:'verdad',name:'Verdad',color:'#ffe4f6',edge:'#bc76a6'},
 {key:'reto',name:'Reto',color:'#ff60b8',edge:'#e30070'},
 {key:'nunca',name:'Yo nunca nunca',color:'#82f3e6',edge:'#148b96'},
 {key:'probable',name:'Quién es más probable',color:'#c7adff',edge:'#7444c9'}
]
const panel=$('panel'),game=$('game'),random=$('random')
const icon=path=>'<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round">'+path+'</svg>'
$('prevPlayer').innerHTML=icon('<path d="M20 12H4m7-7-7 7 7 7"/>')
$('nextPlayer').innerHTML=icon('<path d="M4 12h16m-7-7 7 7-7 7"/>')
$('prevPlayer').onclick=()=>changeTurn(-1)
$('nextPlayer').onclick=()=>changeTurn(1)
$('settings').innerHTML=icon('<path d="M3 7h4m4 0h10M3 17h10m4 0h4"/><circle cx="9" cy="7" r="2.5"/><circle cx="15" cy="17" r="2.5"/>')
const shuffleIcon=icon('<path d="M3 6h2q3 0 6 6t6 6h4m-3-3 3 3-3 3M3 18h2q2 0 4-3m4-6q2-3 4-3h4m-3-3 3 3-3 3"/>')
let cards,state,volatile=false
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
function superLogo(i){
 const label='SUPER'+decks[i].name.toUpperCase()
 return `<img class="super-logo" src="${label.toLowerCase()}.webp" alt="${label}">`
}
const variants=[['normal','picante'],['normal','picante','grupal'],['normal'],['normal']]
const swapTargets=[1,0,3,2]
const groupTitle=superLogo(1)+'<span class="group-label">GRUPAL</span>'
function updateDeck(b,i){
 const pile=available(i), n=pile.length
 const category=cards[i][pile[n-1]]?.category
 const spicy=category==='picante'
 b.classList.toggle('group',category==='grupal')
 b.classList.toggle('hot',spicy)
 b.querySelector('strong').innerHTML=category==='grupal'?groupTitle:spicy?superLogo(i):decks[i].name
 b.disabled=!n
 b.querySelector('small').textContent=n?n+(n===1?' carta':' cartas'):finished()?'Fin':requiredKind()?'Turno especial':state.piles[i].length?'Reservado':'Agotado'
}
function paint(){
 showTurn()

 $('decks').innerHTML=decks.map(({key,name,color,edge},i)=>`<button class="deck ${key}" style="--tone:${color};--edge:${edge}">${flames}${artwork(i)}${i===1?teamIcon:""}<strong>${name}</strong><small></small>${i===0?'<em>No seas trolo</em>':''}</button>`).join('')
 $('decks').querySelectorAll('.deck').forEach((b,i)=>{
  b.onclick=()=>draw(i)
 })
 refreshDecks()
 random.onclick=()=>{
 const active=state.piles.flatMap((a,i)=>available(i).length?[i]:[])
 if(active.length) draw(active[Math.floor(Math.random()*active.length)],true)
 else showSetup()
 }
}
function draw(i,randomDraw=false,swap=false){
 if(!state.players||state.open||!available(i).length)return
 const j=available(i).at(-1)
 state.piles[i].splice(state.piles[i].indexOf(j),1)
 state.drawn++
 state.lastCard=[i,j]
 state.open=[i,j,resolvePlayers(cards[i][j].text,state.players,state.turn),randomDraw]
 save()
 const motion=!matchMedia('(prefers-reduced-motion: reduce)').matches
 if(swap&&motion&&i<2)swapPreview()
 else if(randomDraw&&motion)shufflePreview()
 else reveal(true)
}
// Cycle through the backs, always landing on the already saved card.
const preview=$('shuffle')
preview.innerHTML=decks.flatMap(({key,name,color,edge},i)=>variants[i].map(category=>{
 const hot=category==='picante',group=category==='grupal'
 return `<div data-kind="${category}" class="deck ${key}${hot?' hot':group?' group':''}" style="--tone:${color};--edge:${edge}">${flames}${artwork(i)}${group?teamIcon:''}<strong>${group?groupTitle:hot?superLogo(i):name}</strong><small>${hot||group?'':'Normal'}</small></div>`
})).join('')
let swapTimer
function swapPreview(){
 const [i,j]=state.open
 const category=cards[i][j].category
 game.classList.remove('ignite')
 game.classList.add('shuffling','swapping')
 game.setAttribute('aria-label','Cambiando a '+decks[i].name)
 preview.classList.toggle('trio',i===1&&state.gaia&&state.round>=UNLOCK)
 for(const back of preview.querySelectorAll('.'+decks[i].key)){
  if(i===1&&(!state.gaia||state.round<UNLOCK)&&back.dataset.kind==='picante')continue
  back.classList.add(back.dataset.kind===category?'chosen':'discarded')
 }
 game.showModal()
 swapTimer=setTimeout(endPreview,1450)
}
let previewFrame
function shufflePreview(){
 const [i,j]=state.open
 const backs=[...preview.children].filter(b=>!state.gaia?(b.classList.contains("reto")?b.dataset.kind!=="picante":state.round!==ROUNDS):state.round===ROUNDS?b.classList.contains('reto')&&b.dataset.kind!=='normal':state.round>=UNLOCK||!b.classList.contains("reto")||b.dataset.kind!=="picante")
 const count=backs.length
 const target=backs.findIndex(b=>b.classList.contains(decks[i].key)&&b.dataset.kind===cards[i][j].category)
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
   const next=backs[step%count]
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
 reveal(cards[state.open[0]][state.open[1]].category==='grupal')
 $('done').focus({preventScroll:true})
}
let revealTimer
function secretKiss(){
 return state.open[2].includes('{secreto}')&&state.open[2].includes('te da un pico')
}
function updatePenalty(){
 const pair=secretKiss()
 const button=$('failed')
 button.hidden=state.open[0]>=2||pair&&!Number.isInteger(state.open[4])
 button.textContent=pair?'No cumplieron':'No cumplió'
 button.setAttribute('aria-label',pair?'No cumplieron, sumar un shot a cada uno':'No cumplió, sumar un shot')
 if(pair&&state.open[4]===true)game.querySelector('footer').textContent='Sorteo anterior sin número guardado. Podés registrar los shots en Ajustes.'
 else if(pair)game.querySelector('footer').textContent='Solo si ambos aceptan. «No cumplieron» suma 1 shot a cada uno. Podés pasar con «Listo».'
}
function reveal(animate=false){
 const [i,j]=state.open
 game.style.setProperty('--tone',decks[i].color)
 const {category}=cards[i][j]
 $('current').textContent='Jugador '+state.turn
 const hot=category==='picante'
 const group=category==='grupal'
 game.classList.toggle('team',group)
 if(group)$('current').textContent='Extra · Sigue el jugador '+state.turn
 const ignite=(hot||group)&&animate
 game.classList.toggle('ignite',ignite)
 $('done').disabled=ignite
 $('swap').hidden=!canSwap()
 $('swap').textContent='Cambiar a '+decks[swapTargets[i]].name
 game.querySelector('article small').innerHTML=group?groupTitle:hot?superLogo(i):decks[i].name+' · Normal'
 game.querySelector('.fire b').innerHTML=group?teamIcon+groupTitle:hot?superLogo(i):''
 game.querySelector('p').textContent=state.open[2].replaceAll('{secreto}','').trim()
 $('secret').hidden=!state.open[2].includes('{secreto}')||!!state.open[4]
 game.querySelector('footer').textContent=group?'Participa toda la ronda · Vale pasar o jugar sin alcohol':i===0?'Podés elegir no responder':''
 updatePenalty()
 game.classList.toggle('shared',i>=2)
 if(i>=2){
  $('current').textContent='Juegan todos · Lee el jugador '+state.turn
  game.querySelector('article small').textContent=i===2?'Yo nunca nunca…':'¿Quién es más probable que…'
  game.querySelector('footer').textContent=i===2?'Quienes lo hicieron levantan la mano.':'A la cuenta de tres, señalen a alguien.'
 }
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
 const [i,j]=state.open
 const group=i===1&&cards[i][j].category==='grupal'
 if(group)state.groupDone=true
 if(i===1&&cards[i][j].category==='picante')state.superDone=true
 state.open=null
 if(!group)completeTurn()
 refillIfNeeded()
 save();game.close();showTurn()
 refreshDecks()
}
function canSwap(){
 if(!state.open?.[3]||requiredKind())return false
 const [i,j]=state.open
 if(i===1&&cards[i][j].category==='grupal')return false
 if(i===1&&cards[i][j].category==='picante'&&specialBudget()<0)return false
 return available(swapTargets[i]).length>0
}
$('swap').onclick=()=>{
 if(!canSwap()||game.classList.contains('shuffling')||$('done').disabled)return
 const i=state.open[0]
 updateDeck($('decks').querySelectorAll('.deck')[i],i)
 state.open=null
 game.close()
 draw(swapTargets[i],false,true)
}
$('failed').onclick=()=>{
 if(!state.open||state.open[0]>=2||$('done').disabled||game.classList.contains('shuffling'))return
 const players=[state.turn]
 if(secretKiss()){
  const partner=state.open[4]
  if(!Number.isInteger(partner)||partner===state.turn||partner<1||partner>state.players)return
  players.push(partner)
 }
 for(const id of players)state.shots[id]=(state.shots[id]||0)+1
 finish()
}
$('done').onclick=()=>{if(!promptMove())finish()}
function modal(title,body){
 panel.innerHTML='<button class="close" aria-label="Cerrar">✕</button><h2>'+title+'</h2>'+body
 panel.querySelector('button').onclick=()=>panel.close()
 if(!panel.open)panel.showModal()
}

let data
const fingerprint=value=>JSON.stringify(value).split('').reduce((h,c)=>Math.imul(h,31)+c.charCodeAt(0)|0,0)
function configureCards(gaia){
 cards=decks.map(({key},i)=>
  (i!==1||gaia?variants[i]:['normal','grupal']).flatMap(category=>data[key][category].map(text=>({text,category})))
 )

}
async function init(){
 const res=await fetch('cards.json')
 data=await res.json()
 let old
 try{old=JSON.parse(localStorage.getItem('dale-vuelta'))}catch{}
 configureCards(old?.gaia??true)
 // Restore only the decks whose contents still match the saved game.
 const hashes=cards.map(fingerprint)
 // Preserve saved truth positions when both categories gain new questions.
 if(old?.piles?.[0]){
  const previous=cards[0].map((_,j)=>j).filter(j=>j<33||(j>=51&&j<71))
  const limited=previous.slice(0,32).filter(j=>j!==1)
  const saved=old.hashes?.[0]
  const matches=indices=>saved===fingerprint(indices.map(j=>cards[0][j]))
  const legacy=saved===-609500631||matches(previous)?previous:
   old.gaia===false&&matches(limited)?limited:null
  if(legacy){
   const pile=old.piles[0].map(j=>legacy[j])
   cards[0].forEach((_,j)=>{
    if(!legacy.includes(j))pile.splice(Math.floor(Math.random()*(pile.length+1)),0,j)
   })
   old.piles[0]=pile
   for(const ref of [old.open,old.lastCard])if(ref?.[0]===0)ref[1]=legacy[ref[1]]
   if(saved===-609500631&&old.open?.[0]===0&&old.open[1]===66)old.open[2]=cards[0][66].text
   old.hashes[0]=hashes[0]
  }
 }
 // Insert the new group cards without replaying previously consumed challenges.
 const prior=cards[1].filter(c=>c.category!=='grupal')
 if(old?.hashes?.[1]===fingerprint(prior)&&old.piles?.[1]){
  const pile=old.piles[1]
  for(let j=prior.length;j<cards[1].length;j++)pile.splice(Math.floor(Math.random()*(pile.length+1)),0,j)
  old.hashes[1]=hashes[1]
 }
 // This translation preserves every card index.
 if(old?.hashes?.[1]===670854520&&hashes[1]===-128935736){
  old.hashes[1]=hashes[1]
  if(old.open?.[0]===1&&old.open[1]===28)old.open[2]=cards[1][28].text
 }
 // Previous deck fingerprints and normal counts before removing index 26.
 const previousCounts={
  "50918629": 44,
  "176475824": 48,
  "1864397064": 53,
  "1941138851": 51,
  "2087016306": 49,
  "-1803839658": 53,
  "-1083573925": 51,
  "-314851412": 49,
  "-1926280696": 48,
  "-1940566541": 44
}
 const savedHash=old?.hashes?.[1]
 const count=previousCounts[savedHash]
 const recent=[401407940,-980035302,1680603749,192561241].includes(savedHash)
 // Map the old positions by category, since each category grew independently.
 const limits={normal:51,picante:22,grupal:8}
 const previous=cards[1].map((_,j)=>j).filter(j=>{
  const {category}=cards[1][j]
  const offset=cards[1].findIndex(c=>c.category===category)
  return j-offset<limits[category]
 })
 // Keep a gap for the retired card in older saved decks.
 const withSpecials=old?.gaia!==false
 if(withSpecials)previous.splice(55,0,null)
 const matches=(indices,hash)=>withSpecials?savedHash===hash:
  savedHash===fingerprint(indices.map(j=>cards[1][j]))
 const legacy=matches(previous,-1071717113)?previous:previous.slice(0,-1)
 const older=count||recent
 if(old?.piles?.[1]&&(older||matches(legacy,134842051))){
  const remap=j=>{
   if(!older)return legacy[j]
   if(count){
    if(j===26)return null
    if(j>=count)j=j-count+52
    else if(j>26)j--
   }
   return j===15?null:previous[j>15?j-1:j]
  }
  const pile=old.piles[1].map(remap).filter(j=>j!=null)
  const retained=new Set(older?previous.slice(0,-2):legacy)
  cards[1].forEach(({category},j)=>{
   const missing=count&&((category==='normal'&&j>=count-2)||(category==='grupal'&&count<49&&!old.gaia))
   if(missing||!retained.has(j))pile.splice(Math.floor(Math.random()*(pile.length+1)),0,j)
  })
  old.piles[1]=pile
  for(const key of ['open','lastCard']){
   const ref=old[key]
   if(ref?.[0]!==1)continue
   const j=remap(ref[1])
   if(j==null)old[key]=null
   else {
    ref[1]=j
    if(key==='open'&&[6,11,28].includes(j))ref[2]=cards[1][j].text
   }
  }
  old.hashes[1]=hashes[1]
 }
 if(old?.piles?.[1]&&savedHash===324777789){
  const removed=96
  const remap=index=>index>removed?index-1:index
  old.piles[1]=old.piles[1].filter(index=>index!==removed).map(remap)
  for(const key of ['open','lastCard']){
   const ref=old[key]
   if(ref?.[0]!==1)continue
   if(ref[1]===removed)old[key]=null
   else ref[1]=remap(ref[1])
  }
  old.hashes[1]=hashes[1]
 }
 const unchanged=i=>hashes[i]===old?.hashes?.[i]&&Array.isArray(old?.piles?.[i])
 state={
  hashes,
  drawn:old?.drawn??0,
  lastCard:old?.lastCard,
  gaia:old?.gaia??true,
  players:old?.players,
  shots:old?.shots??{},
  turn:old?.turn||1,
  piles:cards.map((deck,i)=>unchanged(i)?old.piles[i]:shuffled(deck)),
  open:old?.open&&cards[old.open[0]]&&unchanged(old.open[0])?old.open:null
 }
 if(state.players){initSeats(old);preparePiles()
 if(old?.drawn==null)state.drawn=cards.flat().filter(c=>eligible(c.text,state.players)).length-state.piles.flat().length
 refillIfNeeded()}
 save();paint()
 $('settings').onclick=()=>{

 modal('Ajustes','<p>Cartas sacadas · '+state.drawn+'</p><button id="positions">Posiciones de la ronda</button><button id="shots">Shots por jugador</button><button id="reset">Nueva partida</button><button id="debug">debug</button>')
 $('positions').onclick=()=>{panel.close();editSeats()}
 $('debug').onclick=debugLogin
 $('shots').onclick=showShots
 $('reset').onclick=()=>showSetup()
 }
 if(!state.players)showSetup(true)
 else if(state.open)reveal()
}
init().catch(()=>{document.querySelector('h1').textContent='No se pudieron cargar las cartas';random.textContent='Reintentar';random.onclick=()=>location.reload()})
if('serviceWorker'in navigator)navigator.serviceWorker.register('./sw.js')


const privatePanel=$('giveDevice')
$('secret').onclick=()=>{
 if(!state.open||state.open[4])return
 $('privateHint').textContent='Pasale el dispositivo a otra persona. El jugador '+state.turn+' no debe mirar. El número se muestra una sola vez.'
 $('revealNumber').hidden=false
 $('conceal').textContent='Cancelar'
 privatePanel.showModal()
}
$('revealNumber').onclick=()=>{
 if(!state.open||state.open[4])return
 const number=resolvePlayers('{jugador}',state.players,state.turn)
 state.open[4]=Number(number)
 updatePenalty()
 save()
 $('secret').hidden=true
 $('revealNumber').hidden=true
 $('privateHint').textContent='Ocultá el número antes de devolver el dispositivo.'
 $('result').textContent='Jugador '+number
 $('conceal').textContent='Ocultar número'
 $('conceal').focus()
}
function hideNumber(){
 $('result').textContent=''
 privatePanel.close()
}
$('conceal').onclick=hideNumber
privatePanel.oncancel=e=>{e.preventDefault();hideNumber()}
document.addEventListener('visibilitychange',()=>{if(document.hidden&&privatePanel.open)hideNumber()})
