function initSeats(old){
 state.order=old?.order??Array.from({length:state.players},(_,i)=>i+1)
 state.played=old?.played??[]
 state.round=old?.round??1
 state.groupDone=old?.groupDone??false
 state.superDone=old?.superDone??false
 state.permanent=old?.permanent??null
}
function neighbor(id,step){
 const n=state.players
 return state.order[(state.order.indexOf(id)+step+n)%n]
}
function nextPending(){
 let next=neighbor(state.turn,1)
 while(state.played.includes(next))next=neighbor(next,1)
 return next
}
function completeTurn(){
 if(!state.played.includes(state.turn))state.played.push(state.turn)
 if(state.played.length===state.players){
  if(state.permanent)state.order=state.permanent
  state.permanent=null
  state.played=[]
  state.round++
  state.groupDone=false
  state.superDone=false
  state.turn=state.order[0]
  return
 }
 state.turn=nextPending()
}
let roundTimer
function renderProgress(){
 clearTimeout(roundTimer)
 const filled=state.played.length
 const label=$('roundInfo'),bar=$('track').firstElementChild
 if(finished()){$('seatButton').disabled=true;bar.style.width='100%';label.textContent='Ronda 5/5 · Completa';return}
 $('seatButton').disabled=false
 function show(round,value){
  label.textContent='Ronda '+round+'/5 · '+value+'/'+state.players+' · Sigue '+(state.played.length===state.players-1&&!state.played.includes(state.turn)?(state.permanent||state.order)[0]:nextPending())
  bar.style.width=(100*value/state.players)+'%'
 }
 if(!filled&&state.round>1&&label.dataset.round===String(state.round-1)){
  show(state.round-1,state.players)
  roundTimer=setTimeout(()=>show(state.round,0),650)
 }else show(state.round,filled)
 label.dataset.round=state.round
}
function reposition(order,who,how,target){
 const next=order.slice()
 const a=next.indexOf(who),b=next.indexOf(target)
 if(how==='swap'){next[a]=target;next[b]=who}
 else{
  next.splice(a,1)
  next.splice(next.indexOf(target)+Number(how==='right'),0,who)
 }
 return next
}
function promptMove(){
 const text=state.open?.[2]||''
 if(!/^(Cambiate de lugar|Cambiá de lugar|Sentate a la izquierda)/.test(text))return false
 const target=Number(text.match(/jugador (\d+)/)?.[1])
 editSeats({how:text.startsWith('Sentate')?'left':'swap',target:target||(/Nico/.test(text)?0:neighbor(state.turn,-1)),temporary:text.includes('ronda')})
 return true
}
function editSeats(suggestion){
 const dialog=$('seating'),who=$('who'),dest=$('dest'),move=$('move')
 const options=state.order.map(id=>'<option value="'+id+'">Jugador '+id+'</option>').join('')
 who.innerHTML=options
 dest.innerHTML='<option value="">Elegí un jugador</option>'+options
 who.value=state.turn
 move.value=suggestion?.how||'right'
 dest.value=suggestion?(suggestion.target||''):''
 $('temporary').checked=!!suggestion?.temporary
 $('skipSeat').hidden=!suggestion
 $('seatTitle').textContent=suggestion?'¿Se movieron?':'Posiciones'
 $('seatHint').textContent=suggestion?.target===0?'Elegí al jugador que estaba a la derecha de Nico.':'Orden de izquierda a derecha. El último conecta con el primero.'
 function preview(){
  for(const opt of dest.options)opt.disabled=opt.value===who.value
  if(dest.value===who.value)dest.value=''
  $('applySeat').disabled=!dest.value
  const ids=dest.value?reposition(state.order,+who.value,move.value,+dest.value):state.order
  $('lineup').innerHTML=ids.map(id=>'<b class="'+(id===state.turn?'now':'')+'">'+id+(state.played.includes(id)?'✓':'')+'</b>').join('')
 }
 who.onchange=dest.onchange=move.onchange=preview
 $('seatClose').onclick=()=>dialog.close()
 $('skipSeat').onclick=()=>{dialog.close();finish()}
 $('applySeat').onclick=()=>{
  const apply=order=>reposition(order,+who.value,move.value,+dest.value)
  if($('temporary').checked)state.permanent??=state.order.slice()
  else if(state.permanent)state.permanent=apply(state.permanent)
  state.order=apply(state.order)
  dialog.close()
  if(suggestion)finish()
  else{save();showTurn()}
 }
 preview()
 dialog.showModal()
}
document.getElementById('seatButton').onclick=()=>editSeats()
