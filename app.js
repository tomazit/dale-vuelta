const $=id=>document.getElementById(id)
const names=['Verdad','Reto','Yo nunca nunca']
const colors=['#b99afa','#ff806e','#69dfc1']
const edges=['#896cc7','#c75849','#37ad93']
const panel=$('panel'),game=$('game'),random=$('random')
const icon=path=>'<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round">'+path+'</svg>'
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
function updateDeck(b,i){
 const pile=state.piles[i], n=pile.length
 const spicy=cards[i][pile[n-1]]?.category==='picante'
 b.classList.toggle('hot',spicy)
 if(spicy)b.setAttribute('aria-description','La próxima carta es picante')
 else b.removeAttribute('aria-description')
 b.disabled=!n
 b.querySelector('small').textContent=n?n+(n===1?' carta':' cartas'):'Agotado'
}
function paint(){
 const left=state.piles.map(a=>a.length)
 $('decks').innerHTML=names.map((n,i)=>`<button class="deck" style="--tone:${colors[i]};--edge:${edges[i]}">${flames}${artwork(i)}<strong>${n}</strong><small></small>${i===0?'<em>No seas trolo</em>':''}</button>`).join('')
 document.querySelectorAll('.deck').forEach((b,i)=>{
  updateDeck(b,i)
  b.onclick=()=>draw(i)
 })
 random.innerHTML=shuffleIcon+(left.some(Boolean)?'Al azar':'Nueva partida')
 random.onclick=()=>{
 const active=state.piles.flatMap((a,i)=>a.length?[i]:[])
 if(active.length) draw(active[Math.floor(Math.random()*active.length)])
 else restart()
 }
}
function draw(i){
 if(state.open||!state.piles[i].length)return
 state.open=[i,state.piles[i].pop()]
 save();tone();reveal(true)
}
let revealTimer
function reveal(animate=false){
 const [i,j]=state.open
 game.style.setProperty('--tone',colors[i])
 const {text,category}=cards[i][j]
 const hot=category==='picante'
 const ignite=hot&&animate
 game.classList.toggle('ignite',ignite)
 $('done').disabled=ignite
 game.querySelector('small').textContent=names[i]+(hot?' · 🔥 Picante':' · Normal')
 game.querySelector('p').textContent=text
 game.querySelector('footer').textContent=['Podés elegir no responder',hot?'Solo si todos aceptan. Pueden parar cuando quieran.':'Vale sin alcohol. Podés pasar sin penalización.','Levantá la mano si te pasó'][i]
 game.showModal()
 if(ignite){
  const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches
  revealTimer=setTimeout(()=>{
   game.classList.remove('ignite')
   $('done').disabled=false
   $('done').focus({preventScroll:true})
  },reduced?900:1500)
 }
}
game.oncancel=e=>{e.preventDefault();finish()}
function finish(){
 if(!state.open)return
 clearTimeout(revealTimer)
 const i=state.open[0]
 state.open=null;save();game.close()
 updateDeck(document.querySelectorAll('.deck')[i],i)
 if(!state.piles.some(a=>a.length))paint()
}
$('done').onclick=finish
function modal(title,body){
 panel.innerHTML='<button class="close" aria-label="Cerrar">✕</button><h2>'+title+'</h2>'+body
 panel.querySelector('button').onclick=()=>panel.close()
 if(!panel.open)panel.showModal()
}
$('help').onclick=()=>modal('Cómo jugar','<p>Pasen el iPad en ronda. En tu turno elegí un mazo o tocá «Al azar». Las cartas normales y picantes se mezclan juntas. Si un mazo tiene llamas, la próxima carta es picante.</p><p><b>Verdad</b> · Contestá la pregunta.<br><b>Reto</b> · Cumplí la consigna.<br><b>Yo nunca nunca</b> · Quienes lo hicieron levantan la mano.</p><p>Pedí permiso antes de incluir a alguien. Cualquiera puede pasar sin explicar por qué. Tocá «Listo» para cerrar la carta. La siguiente se saca cuando alguien elige un mazo o toca «Al azar».</p><p>Para instalar en iPad, abrí el juego en Safari y elegí Compartir → Agregar a inicio.</p>')
function restart(){
 state.piles=cards.map(shuffled);state.open=null;save();panel.close();paint()
}
function soundIcon(){
 $('sound').setAttribute('aria-pressed',state.sound)
 $('sound').innerHTML=icon('<path d="M3 9h4l5-4v14l-5-4H3Z"/>'+(state.sound?'<path d="M16 9q3 3 0 6m3-9q6 6 0 12"/>':'<path d="m16 10 5 5m0-5-5 5"/>'))
}
async function init(){
 const res=await fetch('cards.json')
 const data=await res.json()
 cards=['verdad','reto','nunca'].map(key=>
  ['normal','picante'].flatMap(category=>data[key][category].map(text=>({text,category})))
 )
 const fingerprint=value=>JSON.stringify(value).split('').reduce((h,c)=>Math.imul(h,31)+c.charCodeAt(0)|0,0)
 const version=fingerprint(cards)
 let old
 try{old=JSON.parse(localStorage.getItem('dale-vuelta'))}catch{}
 state=old?.version===version?old:{version,piles:cards.map(shuffled),sound:old?.sound??false,open:null}
 // Keep unchanged decks, including games saved before categories existed.
 const hashes=cards.map(fingerprint)
 if(old?.version!==version&&old?.piles){
  cards.forEach((deck,i)=>{
   if(old.hashes?.[i]===hashes[i]||(old.version===-674018140&&i===2)){
    state.piles[i]=old.piles[i]
    if(old.open?.[0]===i)state.open=old.open
   }
  })
 }
 state.hashes=hashes
 save();paint();soundIcon()
 $('sound').onclick=()=>{state.sound=!state.sound;save();soundIcon();tone()}
 $('settings').onclick=()=>{
 const total=cards.flat().length
 modal('Ajustes','<p>Jugadas · '+(total-state.piles.flat().length)+' de '+total+'</p><button id="toggle">Sonido '+(state.sound?'activado':'desactivado')+'</button><button id="reset">Nueva partida</button>')
 $('toggle').onclick=()=>{$('sound').click();$('settings').click()}
 $('reset').onclick=()=>{
 modal('¿Volver a mezclar?','<p>Se pierde el progreso de esta partida. Todas las cartas volverán a estar disponibles.</p><button class="primary" id="yes">Mezclar y empezar</button><button id="no">Cancelar</button>')
 $('yes').onclick=restart;$('no').onclick=()=>panel.close()
 }
 }
 if(state.open)reveal()
}
init().catch(()=>{document.querySelector('h1').textContent='No se pudieron cargar las cartas';random.textContent='Reintentar';random.onclick=()=>location.reload()})
if('serviceWorker'in navigator)navigator.serviceWorker.register('./sw.js')

