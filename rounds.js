const ROUNDS=5, UNLOCK=3
function finished(){return state.round>ROUNDS}
function remainingTurns(){
 return (ROUNDS-state.round+1)*state.players-state.played.length
}
function requiredKind(){
 if(!state.players||finished())return null
 const pending=[]
 if(!state.groupDone)pending.push('grupal')
 if(state.round>=UNLOCK&&!state.superDone)pending.push('picante')
 return state.players-state.played.length<=pending.length?pending[0]:null
}
function specialCount(kind){
 return state.piles[1].filter(j=>cards[1][j].category===kind).length
}
function available(i){
 if(finished())return []
 const pile=state.piles[i],forced=requiredKind()
 if(!i)return forced?[]:pile
 const reserve=ROUNDS-(state.round||1)
 const groups=specialCount('grupal'),individuals=specialCount('picante')
 return pile.filter(j=>{
  const kind=cards[1][j].category
  if(forced)return kind===forced
  if(kind==='grupal')return !state.groupDone||groups>reserve
  if(kind==='picante')return state.round>=UNLOCK&&(!state.superDone||individuals>reserve)
  return true
 })
}
function refreshDecks(){
 $('decks').querySelectorAll('.deck').forEach((b,i)=>updateDeck(b,i))
 random.innerHTML=shuffleIcon+(finished()||!decks.some((_,i)=>available(i).length)?'Nueva partida':'Al azar')
 $('rule').textContent=finished()?'¡Completaron las 5 rondas!':requiredKind()==='grupal'?'Turno de SUPERRETO GRUPAL':requiredKind()?'Turno de SUPERRETO':!state.groupDone?'SUPERRETO GRUPAL pendiente':''
}
