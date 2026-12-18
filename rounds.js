const ROUNDS=5, UNLOCK=3
function finished(){return state.round>ROUNDS}
// Only refill once no legal draw remains. Keep cards locked for later rounds intact.
function refillIfNeeded(){
 if(!state.players||finished()||state.open||decks.some((_,i)=>available(i).length))return
 const forced=requiredKind()
 cards.forEach((deck,i)=>{
  const pile=state.piles[i]
  const pool=shuffled(deck).filter(j=>{
   const card=deck[j]
   if(pile.includes(j)||!eligible(card.text,state.players))return false
   if(forced)return i===1&&card.category===forced
   if(state.round===ROUNDS)return i===1&&(!state.gaia||card.category!=='normal')
   return !i||card.category==='normal'
  })
  if(pool.length>1&&state.lastCard?.[0]===i&&state.lastCard[1]===pool.at(-1))pool.unshift(pool.pop())
  pile.push(...pool)
 })
}
function requiredKind(){
 if(!state.players||finished())return null
 const pending=[]
 if(!state.groupDone)pending.push('grupal')
 if(state.gaia&&state.round>=UNLOCK&&!state.superDone)pending.push('picante')
 return state.players-state.played.length<=pending.length?pending[0]:null
}
function specialCount(kind){
 return state.piles[1].filter(j=>cards[1][j].category===kind).length
}
// Reserve one group per round, the individual guarantees and the whole final round.
function specialBudget(){
 if(!state.gaia)return specialCount('grupal')-(ROUNDS-state.round+Number(!state.groupDone))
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
 const reserve=ROUNDS-(state.round||1)
 const groups=specialCount('grupal'),individuals=specialCount('picante')
 const spare=specialBudget()>0
 return pile.filter(j=>{
  const kind=cards[1][j].category
  if(forced)return kind===forced
  if(kind==='grupal')return !state.groupDone||(groups>reserve&&(spare||state.round===ROUNDS))
  if(kind==='picante')return state.round>=UNLOCK&&(!state.superDone||(individuals>reserve&&(spare||state.round===ROUNDS)))
  return !state.gaia||state.round!==ROUNDS
 })
}
function refreshDecks(){
 $('decks').querySelectorAll('.deck').forEach((b,i)=>updateDeck(b,i))
 random.innerHTML=shuffleIcon+(finished()||!decks.some((_,i)=>available(i).length)?'Nueva partida':'Al azar')
 $('rule').textContent=finished()?'¡Completaron las 5 rondas!':!state.gaia?(requiredKind()?'Turno de SUPERRETO GRUPAL':!state.groupDone?'SUPERRETO GRUPAL pendiente':state.round===ROUNDS?'Ronda final · Retos normales y grupales':'Modo Gaia desactivado'):state.round===ROUNDS?'Ronda final · Solo SUPERRETOS':requiredKind()==='grupal'?'Turno de SUPERRETO GRUPAL':requiredKind()?'Turno de SUPERRETO':!state.groupDone?'SUPERRETO GRUPAL pendiente':''
}
