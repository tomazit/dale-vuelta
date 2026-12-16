const ROUNDS=5, UNLOCK=3
function finished(){return state.round>ROUNDS}
function remainingTurns(){
 return (ROUNDS-state.round+1)*state.players-state.played.length
}
function requiredKind(){
 if(!state.gaia||!state.players||finished())return null
 const pending=[]
 if(!state.groupDone)pending.push('grupal')
 if(state.round>=UNLOCK&&!state.superDone)pending.push('picante')
 return state.players-state.played.length<=pending.length?pending[0]:null
}
function specialCount(kind){
 return state.piles[1].filter(j=>cards[1][j].category===kind).length
}
// Reserve one group per round, the individual guarantees and the whole final round.
function specialBudget(){
 const r=state.round||1
 if(r>=ROUNDS)return 0
 const groups=ROUNDS-r-Number(!!state.groupDone)
 const solos=ROUNDS-Math.max(r,UNLOCK)-Number(!!state.superDone)
 return specialCount('grupal')+specialCount('picante')-groups-solos-(state.players||0)
}
function available(i){
 if(finished())return []
 const pile=state.piles[i],forced=requiredKind()
 if(!i)return forced||state.round===ROUNDS?[]:pile
 if(!state.gaia)return state.round===ROUNDS||pile.length>state.players?pile:[]
 const reserve=ROUNDS-(state.round||1)
 const groups=specialCount('grupal'),individuals=specialCount('picante')
 const spare=specialBudget()>0
 return pile.filter(j=>{
  const kind=cards[1][j].category
  if(forced)return kind===forced
  if(kind==='grupal')return !state.groupDone||(groups>reserve&&(spare||state.round===ROUNDS))
  if(kind==='picante')return state.round>=UNLOCK&&(!state.superDone||(individuals>reserve&&(spare||state.round===ROUNDS)))
  return state.round!==ROUNDS
 })
}
function refreshDecks(){
 $('decks').querySelectorAll('.deck').forEach((b,i)=>updateDeck(b,i))
 random.innerHTML=shuffleIcon+(finished()||!decks.some((_,i)=>available(i).length)?'Nueva partida':'Al azar')
 $('rule').textContent=finished()?'¡Completaron las 5 rondas!':!state.gaia?(state.round===ROUNDS?'Ronda final · Solo retos normales':'Modo Gaia desactivado'):state.round===ROUNDS?'Ronda final · Solo SUPERRETOS':requiredKind()==='grupal'?'Turno de SUPERRETO GRUPAL':requiredKind()?'Turno de SUPERRETO':!state.groupDone?'SUPERRETO GRUPAL pendiente':''
}
