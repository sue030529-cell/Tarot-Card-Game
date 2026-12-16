import {writeFileSync} from 'node:fs'
import {deck} from './dist/tarot.js'
const symbols={
6:'<circle cx="86" cy="166" r="49"/><circle cx="154" cy="166" r="49"/><path d="M120 263Q22 193 65 149Q94 125 120 157Q146 125 175 149Q218 193 120 263Z"/>',
15:'<path d="M120 261L48 133H192ZM120 261L120 114M48 133Q20 110 53 75Q50 109 89 119M192 133Q220 110 187 75Q190 109 151 119"/><circle cx="120" cy="172" r="50"/>',
17:'<path fill="#ffdfa0" d="M120 74L131 153L183 117L148 171L212 185L148 197L185 249L131 213L120 290L109 213L55 249L92 197L28 185L92 171L57 117L109 153Z"/>',
19:'<circle cx="120" cy="183" r="55" fill="#eeb958"/><path stroke="#713d2a" d="M81 174Q92 184 103 174M137 174Q148 184 159 174M105 203Q120 212 135 203"/>',
20:'<path d="M57 200L157 147Q180 124 181 98L207 177Q180 154 164 162L62 212ZM88 186Q120 245 157 187L151 164M95 192Q126 231 145 188L140 174M98 193V255H160V210M128 211V244M112 226H144"/>',
21:'<ellipse cx="120" cy="185" rx="70" ry="105"/><circle cx="120" cy="185" r="57"/><ellipse cx="120" cy="185" rx="26" ry="57"/><ellipse cx="120" cy="185" rx="57" ry="23"/><path d="M120 128V242M63 185H177"/>'}
for(let [id,art] of Object.entries(symbols)){
let c=deck[id]
writeFileSync('dist/faces/'+id+'.svg',`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 240 414"><rect width="240" height="414" fill="#181933"/><g stroke="#eac582" fill="none" stroke-width="2"><rect x="7" y="7" width="226" height="400" rx="9"/><path d="M16 54H224M16 329H224M30 54V30H52M188 30H210V54"/>${Array.from({length:48},(_,i)=>'<path transform="rotate('+7.5*i+' 120 183)" d="M120 93v'+(i%2?10:24)+'"/>').join('')}${art}</g><g fill="#ffda97" text-anchor="middle" font-family="serif"><text x="120" y="42" font-size="24">${id}</text><text x="120" y="367" font-size="30">${c.name}</text><text x="120" y="393" font-size="16">${c.english.toUpperCase()}</text></g></svg>`)
}
