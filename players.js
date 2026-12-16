// Each distinct placeholder gets a different player for the whole card.
const playerSlots=text=>[...new Set(text.match(/\{jugador(?:[1-9]\d*)?\}/g)||[])]
function resolvePlayers(text,count,turn){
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

function showSetup(resume=false){
 const setup=$('setup'),input=$('count')
 const valid=()=>Number.isSafeInteger(input.valueAsNumber)&&input.valueAsNumber>=2
 function refresh(){
  const n=input.valueAsNumber
  $('less').disabled=!valid()||n===2
  $('more').disabled=!valid()||n===Number.MAX_SAFE_INTEGER
  $('start').disabled=!valid()
  $('order').textContent=valid()?'Numérense del 1 al '+n+' en el orden de la ronda. Empieza el jugador 1.':'Ingresá un número entero de 2 o más.'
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
 $('warning').textContent=!resume&&progress?'Al empezar se mezclan los dos mazos y se reemplaza la partida anterior.':''
 $('playersForm').onsubmit=e=>{
  e.preventDefault()
  if(!valid())return
  state.players=input.valueAsNumber
  state.turn=1
  if(!resume){
   state.open=null
   state.piles=cards.map(shuffled)
  }
  setup.close()
  preparePiles()
  save();paint()
  if(state.open)reveal()
 }
 refresh()
 setup.showModal()
}
function preparePiles(){
 state.piles=state.piles.map((pile,i)=>pile.filter(j=>playerSlots(cards[i][j].text).length<state.players))
 if(state.open&&!state.open[2]){
  const [i,j]=state.open
  const text=cards[i][j].text
  if(playerSlots(text).length>=state.players)state.open=null
  else state.open[2]=resolvePlayers(text,state.players,state.turn)
 }
}
function showTurn(){
 const active=state.players&&state.piles.some(pile=>pile.length)
 $('prevPlayer').hidden=$('nextPlayer').hidden=!active
 if(!state.players){$('turn').textContent='';return}
 $('turn').textContent=active||state.open
  ?'Jugador '+state.turn+' de '+state.players:'Partida terminada'
}

function changeTurn(direction){
 if(!state.players||state.open||!state.piles.some(pile=>pile.length))return
 if(direction<0)state.turn=state.turn===1?state.players:state.turn-1
 else state.turn=state.turn%state.players+1
 save()
 showTurn()
}
