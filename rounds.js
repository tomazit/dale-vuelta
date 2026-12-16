const ROUNDS=5, UNLOCK=3
function finished(){return state.round>ROUNDS}
function remainingTurns(){
 return (ROUNDS-state.round+1)*state.players-state.played.length
}
function requiredSuper(){
 return state.round>=UNLOCK&&!finished()&&!state.superDone&&state.played.length===state.players-1
}
function available(i){
 if(finished())return []
 const pile=state.piles[i]
 if(!i)return requiredSuper()?[]:pile
 if(state.round<UNLOCK||!state.round)return pile.filter(j=>cards[i][j].category==='normal')
 const specials=pile.filter(j=>cards[i][j].category==='picante')
 if(requiredSuper())return specials
 const reserve=ROUNDS-state.round
 return specials.length<=reserve?pile.filter(j=>cards[i][j].category!=='picante'):pile
}
function refreshDecks(){
 $('decks').querySelectorAll('.deck').forEach((b,i)=>updateDeck(b,i))
 random.innerHTML=shuffleIcon+(finished()||!decks.some((_,i)=>available(i).length)?'Nueva partida':'Al azar')
 $('rule').textContent=finished()?'¡Completaron las 5 rondas!':requiredSuper()?'Último turno · SUPERRETO garantizado':state.round<UNLOCK?'SUPERRETOS desde la ronda 3':''
}
