// Each distinct placeholder gets a different player for the whole card.
const playerSlots=text=>[...new Set(text.match(/\{jugador(?:[1-9]\d*)?\}/g)||[])]
function eligible(text,count){
 return playerSlots(text).length<count && (count>=3||!/{dosIzquierda}|{secreto}/.test(text))
}
function resolvePlayers(text,count,turn){
 if(text.includes('derecha de Nico')&&state.nico){
  const right=neighbor(state.nico,1)
  if(turn===state.nico)return 'Nico, jugá toda la ronda de la mano del jugador '+right+', que está a tu derecha.'
  if(turn===right)return 'Ya estás a la derecha de Nico (jugador '+state.nico+'). Jugá toda la ronda de su mano.'
  return 'Cambiá de lugar con el jugador '+right+', que está a la derecha de Nico (jugador '+state.nico+'). Jugá toda la ronda de la mano de Nico.'
 }
 const offset=steps=>state.order[(state.order.indexOf(turn)+steps+count)%count]
 text=text.replaceAll('{derecha}',offset(1))
          .replaceAll('{rondaMasDos}',Math.min(ROUNDS,state.round+2))
          .replaceAll('{izquierda}',offset(-1))
          .replaceAll('{enfrente}',offset(Math.floor(count/2)))
          .replaceAll('{dosIzquierda}',offset(-2))
 if(text.includes('{pasos}')){
  const n=1+Math.floor(Math.random()*(count-1))
  text=text.replaceAll('{pasos}',n===1?'un lugar':n+' lugares')
 }
 const picked=new Map()
 const used=[turn]
 for(const slot of playerSlots(text)){
  if(used.length>=count)throw Error('Faltan jugadores para esta carta')
  // Pick a rank among the remaining numbers, skipping those already assigned.
  let number=1+Math.floor(Math.random()*(count-used.length))
  for(const taken of used)if(number>=taken)number++
  used.push(number)
  used.sort((a,b)=>a-b)
  picked.set(slot,number)
 }
 for(const [slot,number] of picked)text=text.replaceAll(slot,String(number))
 return text
}

// Keep the card in its shuffled position while Nico is absent.
function cardEnabled(card){
 return state.nico!==0||!card.text.includes('derecha de Nico')
}
function nicoOptions(count){
 return '<option value="">Elegí el número de Nico</option><option value="0">Nico no juega</option>'+Array.from({length:count},(_,i)=>'<option value="'+(i+1)+'">Jugador '+(i+1)+'</option>').join('')
}
function editNico(){
 modal('Número de Nico','<select aria-label="Número de Nico" id="nicoEdit">'+nicoOptions(state.players)+'</select><button class="primary" id="saveNico">Guardar</button>')
 $('nicoEdit').value=state.nico??''
 $('saveNico').onclick=()=>{
  if(!$('nicoEdit').value)return
  state.nico=Number($('nicoEdit').value)
  refillIfNeeded();refreshDecks()
  save();panel.close()
 }
}
function showSetup(resume=false){
 const setup=$('setup'),input=$('count')
 const gaia=$('gaia')
 gaia.checked=true
 gaia.onchange=refresh
 const valid=()=>Number.isSafeInteger(input.valueAsNumber)&&input.valueAsNumber<=23&&input.valueAsNumber>=2
 function refresh(){
  const n=input.valueAsNumber
  $('nicoBox').hidden=$('nico').disabled=!gaia.checked
  const selected=$('nico').value
  $('nico').innerHTML=nicoOptions(valid()?n:0)
  $('nico').value=selected||''
  $('less').disabled=!valid()||n===2
  $('more').disabled=!valid()||n===23
  $('start').disabled=!valid()
  $('order').textContent=valid()&&!gaia.checked?'Todas las verdades y SUPERVERDADES, incluidas las sexuales, siguen disponibles. Solo se desactivan los SUPERRETOS individuales. Hay un SUPERRETO GRUPAL garantizado por ronda. En la quinta hay retos normales y grupales.':valid()?'Numérense del 1 al '+n+' en el orden de la ronda. En cada una de las 5 rondas hay un SUPERRETO GRUPAL garantizado. Desde la tercera, también uno individual. En la quinta solo hay SUPERRETOS.':'Ingresá un número entero entre 2 y 23.'
 }
 panel.close()
 input.value=state.players||15
 input.oninput=refresh
 input.onclick=()=>input.select()
 $('less').onclick=()=>{input.stepDown();refresh()}
 $('more').onclick=()=>{input.stepUp();refresh()}
 $('cancel').hidden=resume
 $('cancel').onclick=()=>setup.close()
 setup.oncancel=e=>{if(resume)e.preventDefault()}
 const progress=state.piles.some((pile,i)=>pile.length<cards[i].length)
 $('setupTitle').textContent=resume&&progress?'Configurar partida':'Nueva partida'
 $('start').textContent=resume&&progress?'Continuar':'Empezar'
 $('warning').textContent=!resume&&(progress||Object.values(state.shots).some(Boolean))?'Al empezar se mezclan los mazos y se reinician los turnos y los shots.':''
 $('playersForm').onsubmit=e=>{
  e.preventDefault()
  if(!valid())return
  state.players=input.valueAsNumber
  state.gaia=gaia.checked
  configureCards(state.gaia)
  state.hashes=cards.map(fingerprint)
  state.nico=state.gaia?Number($('nico').value):null
  state.drawn=0
  state.lastCard=null
  state.turn=1
  initSeats()
  if(!resume||!state.gaia){
   state.shots={}
   state.open=null
   state.piles=cards.map(shuffled)
  }
  setup.close()
  preparePiles()
  save();paint()
  if(state.open)reveal()
 }
 $('nico').innerHTML=''
 refresh()
 setup.showModal()
}
function preparePiles(){
 state.piles=state.piles.map((pile,i)=>pile.filter(j=>eligible(cards[i][j].text,state.players)))
 if(state.open&&!state.open[2]){
  const [i,j]=state.open
  const text=cards[i][j].text
  if(!eligible(text,state.players))state.open=null
  else state.open[2]=resolvePlayers(text,state.players,state.turn)
 }
}
function showTurn(){
 const active=state.players&&!finished()&&state.piles.some(pile=>pile.length)
 $('prevPlayer').hidden=$('nextPlayer').hidden=!active
 if(!state.players){$('turn').textContent='';return}
 renderProgress()
 $('turn').textContent=active||state.open
  ?'Jugador '+state.turn+' de '+state.players:'Partida terminada'
}

function changeTurn(direction){
 if(!state.players||finished()||state.open||!state.piles.some(pile=>pile.length))return
 do{state.turn=neighbor(state.turn,direction)}while(state.played.includes(state.turn))
 save()
 showTurn()
}

function showShots(){
 modal('Shots', '<div id="shotList" role="list" aria-label="Shots por jugador"></div><div id="served" role="status"></div><button id="backSettings">Volver a ajustes</button>')
 const list=$('shotList')
 function total(){
  const sum=Object.values(state.shots).reduce((a,b)=>a+b,0)
  $('served').textContent='Uriel sirvió la cantidad '+sum+(sum===1?' shot':' shots')
 }
 function addRow(i){
  const row=document.createElement('div')
  row.setAttribute('role','listitem')
  row.innerHTML=`<strong>Jugador ${i}</strong><button aria-label="Restar un shot al jugador ${i}">−</button><output></output><button aria-label="Sumar un shot al jugador ${i}">+</button>`
  const [minus,plus]=row.querySelectorAll('button')
  const count=row.querySelector('output')
  function render(){
   count.value=state.shots[i]||0
   minus.disabled=!state.shots[i]
  }
  function change(delta){
   state.shots[i]=Math.max(0,(state.shots[i]||0)+delta)
   render();total();save()
  }
  minus.onclick=()=>change(-1)
  plus.onclick=()=>change(1)
  render()
  list.append(row)
 }
 // Load additional rows on scroll for very large groups.
 function more(){
  const end=Math.min(state.players,list.childElementCount+100)
  for(let i=list.childElementCount+1;i<=end;i++)addRow(i)
 }
 list.onscroll=()=>{if(list.scrollHeight-list.scrollTop-list.clientHeight<150)more()}
 more();total()
 $('backSettings').onclick=()=>$('settings').click()
}
