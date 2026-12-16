const suits=[
'<path d="M-81 0Q0-100 81 0Q0 100-81 0Z" fill="#fff7e7"/><circle r="43" fill="var(--tone)"/><circle r="25" fill="currentColor"/><circle cx="9" cy="-10" r="9" fill="white" stroke="none"/><path class="rays" d="M0-64v-18M-35-57l-9-17M35-57l9-17M0 64v18M-35 57l-9 17M35 57l9 17" fill="none"/>',
'<path d="M14-88L-62 13H-9L-24 88 66-23H9L35-88Z" fill="#fff3c7"/><path class="rays" d="M-54-30l-17-10M-37-51l-14-20M49 24l21 11M33 48l14 19" fill="none"/>',
'<path d="M-23 15C-23-42 82-42 82 15Q82 37 61 48L67 72 33 57Q-23 57-23 15Z" fill="var(--tone)"/><path d="M-82-15C-82-81 44-81 44-15Q44 33-17 33L-60 54-53 25Q-82 11-82-15Z" fill="#fffaeb"/><g fill="currentColor" stroke="none"><circle cx="-44" cy="-14" r="7"/><circle cx="-19" cy="-14" r="7"/><circle cx="6" cy="-14" r="7"/></g>'
]
function artwork(i){
const spark='<path d="M0-16Q2-2 13 0Q2 2 0 16Q-2 2-13 0Q-2-2 0-16"/>'
const corner='<g transform="translate(40 43) scale(.18)" stroke="currentColor" stroke-width="12">'+suits[i]+'</g>'
return `<svg viewBox="0 0 300 420" aria-hidden="true" fill="currentColor" stroke-linejoin="round" stroke-linecap="round">
<g fill="none" stroke="currentColor" opacity=".21">${Array.from({length:15},(_,j)=>`<circle cx="305" cy="-35" r="${100+j*6}"/><circle cx="-5" cy="455" r="${100+j*6}"/>`).join('')}</g>
<rect x="11" y="11" width="278" height="398" rx="16" fill="none" stroke="currentColor" stroke-width="1.5" opacity=".7"/>
${corner}<g transform="translate(300 420) rotate(180)">${corner}</g>
<g transform="translate(150 163)">
<g transform="translate(-88 -57)">${spark}</g><g transform="translate(89 54) scale(.82)">${spark}</g><g transform="translate(74 -65) scale(.6)">${spark}</g><g transform="translate(-77 67) scale(.48)">${spark}</g>
<circle cx="-106" cy="28" r="3"/><circle cx="104" cy="-27" r="3"/>
<g stroke="currentColor" stroke-width="7"><g transform="translate(4 7)">${suits[i].split('<path class="rays" d="M-54')[0].split('<path class="rays" d="M0-64')[0]}</g>${suits[i]}</g></g></svg>`
}



const flames = '<svg class="blaze" aria-hidden="true" viewBox="0 0 300 420">'+
 '<path fill="#ff5625" d="M0 250Q10 289 26 292Q17 315 44 335Q61 349 50 370Q79 361 69 338Q99 356 95 387Q122 389 118 370Q150 381 145 400Q177 389 176 369Q189 376 188 389Q222 381 213 341Q238 354 230 371Q267 345 248 316Q269 321 268 342Q290 305 278 286Q294 292 300 316V420H0Z"/>'+
 '<path fill="#ffb527" d="M0 323Q24 338 19 369Q47 366 37 341Q69 369 57 389Q89 381 82 362Q97 371 103 399Q123 389 126 381Q167 422 201 383Q212 396 212 401Q254 389 252 355Q273 372 262 390Q291 370 300 335V420H0Z"/>'+
 '<path fill="#fff298" d="M0 378Q25 408 36 374Q61 430 79 391Q134 430 164 402Q214 424 236 390Q245 398 242 403Q280 408 300 378V420H0Z"/></svg>'
