function debugLogin(){
 modal('debug', '<form id="access"><label for="key">Contraseña</label><input id="key" type="password" required autocomplete="off" autocapitalize="none"><div role="alert" id="error"></div><button class="primary">Entrar</button></form><button id="back">Volver a ajustes</button>')
 $('back').onclick=()=>$('settings').click()
 $('key').focus()
 $('access').onsubmit=async e=>{
  e.preventDefault()
  const field=$('key')
  const bytes=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(field.value))
  if(!panel.open||field!==$('key'))return
  field.value=''
  if(Array.from(new Uint8Array(bytes),n=>n.toString(16).padStart(2,'0')).join('')!=='78df14b94bc0818edeb85b059d2740a0793de5f3b80b3e6cc299a533dfb8c6c0'){
   $('error').textContent='Contraseña incorrecta'
   field.focus()
   return
  }
  showCatalog()
 }
}
function showCatalog(){
 const titles=[['Verdades','SUPERVERDADES'],['Retos','SUPERRETOS','SUPERRETOS GRUPALES'],[decks[2].name],[decks[3].name]]
 modal('Cartas · '+cards.flat().filter(cardEnabled).length,'<div id="catalog"></div><button id="back">Volver a ajustes</button>')
 $('back').onclick=()=>$('settings').click()
 variants.forEach((types,i)=>types.forEach((category,j)=>{
  if(i===1&&!state.gaia&&category==='picante')return
  const block=document.createElement('details')
  const title=document.createElement('summary')
  const list=document.createElement('ol')
  for(const card of cards[i].filter(c=>cardEnabled(c)&&c.category===category)){
   const row=document.createElement('li')
   row.textContent=card.text.replaceAll('{jugador}','X').replaceAll('{pasos}','X lugares')
    .replace(/\{(?:derecha|izquierda|enfrente|dosIzquierda)\}/g,'X').replaceAll('{rondaMasDos}','actual + 2 (máximo 5)').replaceAll('{secreto}','(Sorteo secreto)')
   list.append(row)
  }
  title.textContent=titles[i][j]+' · '+list.childElementCount
  block.append(title,list)
  $('catalog').append(block)
 }))
 panel.scrollTop=0
 panel.querySelector('.close').focus()
}
$('panel').addEventListener('close',()=>{
 if(!panel.open&&($('catalog')||$('access')))panel.replaceChildren()
})
