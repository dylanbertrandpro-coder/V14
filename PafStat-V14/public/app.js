const $ = (q) => document.querySelector(q),
  main = $("main"),
  nav = $("nav"),
  dlg = $("dialog"),
  toast = $("#toast");
const paths = {camera:"M2 7H7L9 4H15L17 7H22V20H2ZM16 13A4 4 0 1 1 8 13A4 4 0 1 1 16 13",
  home: "M3 10 12 3 21 10V20Q21 21 20 21H15V14H9V21H4Q3 21 3 20Z",
  user: "M16 7a4 4 0 1 1-8 0 4 4 0 1 1 8 0M4 21a8 7 0 0 1 16 0",
  cup: "M6 3H18V9A6 6 0 0 1 6 9ZM6 5H2Q2 12 7 12M18 5H22Q22 12 17 12M12 15V21M7 21H17",
  bell: "M5 10a7 7 0 0 1 14 0Q19 15 21 17H3Q5 15 5 10M10 20Q12 23 14 20",
  plus: "M12 4V20M4 12H20",
  right: "M9 5 16 12 9 19",
  left: "M15 5 8 12 15 19",
  x: "M5 5 19 19M19 5 5 19",
  calendar:
    "M4 5H20Q21 5 21 7V20Q21 21 19 21H5Q3 21 3 20V7Q3 5 4 5M3 10H21M8 3V7M16 3V7M8 15H11",
  chart: "M5 20V13M12 20V4M19 20V9",
  friends:
    "M13 8a4 4 0 1 1-8 0 4 4 0 1 1 8 0M2 20a7 6 0 0 1 14 0M17 4Q23 8 17 12M18 15Q22 16 22 20",
  more: "M5 12h.2M12 12h.2M19 12h.2",
  lock: "M5 10H19V21H5ZM8 10V7a4 4 0 0 1 8 0V10",
};
const icon = (k) =>
  '<svg aria-hidden="true" viewBox="0 0 24 24"><path d="' +
  paths[k] +
  '"/></svg>';
const b = (act, label, cls = "", attrs = "") =>
  `<button type="button" class="${cls}" data-a="${act}" ${attrs}>${label}</button>`;
const circle = (a, i, t) => b(a, icon(i), "circle", 'aria-label="' + t + '"');
const pad = (n) => String(n).padStart(2, "0"),
  parse = (s) => new Date(s + "T12:00:00Z"),
  iso = (d) => d.toISOString().slice(0, 10);
const today = () =>
    new Date().toLocaleDateString("sv-SE", { timeZone: "Europe/Paris" }),
  time = () =>
    new Date().toLocaleTimeString("fr-FR", {
      timeZone: "Europe/Paris",
      hour: "2-digit",
      minute: "2-digit",
    });
const shift = (s, n) => iso(new Date(+parse(s) + n * 86400000)),
  fmt = (s, opts) =>
    parse(s).toLocaleDateString("fr-FR", { ...opts, timeZone: "UTC" }),
  cap = (s) => s[0].toUpperCase() + s.slice(1);
const full = (s) =>
    cap(
      fmt(s, {
        weekday: "long",
        day: "numeric",
        month: "long",
        year: "numeric",
      }),
    ),
  mon = (s) => cap(fmt(s + "-01", { month: "long", year: "numeric" }));
const dot = (n) => '<i class="dot d' + Math.min(n || 0, 4) + '"></i>';
let data = [],
  me = null,
  social = null,
  page = 0,
  kind = 0,
  month = today().slice(0, 7),
  year = false,
  other = "",
  league = "",
  mode = 0,
  timer,
  selected,
  editing,
  face = 0,
  daySeen = today();
const counts = (k = 0) =>
  data
    .filter((e) => e.k === k)
    .reduce((d, e) => ((d[e.d] = (d[e.d] || 0) + 1), d), {});
const sum = (d) => Object.values(d).reduce((a, b) => a + b, 0);
const avatar = (u = me) => badgePortrait(u)?'<span class="face"><img class="headIcon" alt="" src="'+badgePortrait(u)+'"></span>': 
  `<span class="face f${u?.face || 0}">${u?.name ? u.name[0].toUpperCase() : '<img src="/buddy.svg" alt="">'}</span>`;
const line = (a, t, r = "") =>
  b(a, '<span class="grow">' + t + "</span>" + r + icon("right"), "line");
const tabs = (a, items, sel) =>
  '<div class="tabs">' +
  items.map((s, i) => b(a + ":" + i, s, i == sel ? "on" : "")).join("") +
  "</div>";
function show(title, html) {
  dlg.innerHTML = `<article class="stack"><div class="row between"><h2 class="grow">${title}</h2>${circle("close", "x", "Fermer")}</div>${html}<div role="alert" class="error"></div></article>`;
  if (!dlg.open) dlg.showModal();
  dlg.scrollTop = 0;
}
function msg(t, id) {
  clearTimeout(timer);
  toast.innerHTML = t + (id ? b("undo:" + id, "Annuler") : "");
  toast.style.display = "flex";
  timer = setTimeout(() => (toast.style.display = "none"), 4500);
}
function error(t) {
  if (dlg.open) $(".error").textContent = t;
  else msg(t);
}
function save(next, id) {
  try {
    commitState({...localCopy,log:next});
  } catch {
    error("Échec de l’enregistrement. Vérifie le stockage disponible.");
    return false;
  }
  data = next;
  dlg.close();
  render();
  if (id) {
    navigator.vibrate?.(22);
    const actor=$(".model"),type=next.find(e=>e.id===id)?.k
    if(actor && (type===0||type===1)){
      const words=type===0?["PAF !","PAF !","AAAH !"]:["HOP !","OH !","WOUH !"]
      actor.classList.add(type===0?"pump":"leap")
      if(type===0)punch12(actor);else actor.insertAdjacentHTML("beforeend",'<span aria-hidden="true" class="fx6">'+words.map(w=>'<i>'+w+'</i>').join('')+'</span>')
    }
    msg(type===0?"Paf secoué !":"Du sport 🔞", id);
  }
  if (me) sync();
  return true;
}
const optionsLook=[
['Peau','#ffcc9a','#e99b65','#bd704a','#834630','#532d25','#f1b18a','#c98e71'],
['Coupe','Mèche','Boucles','Rasé','Longue','Chauve','Frange'],
['Cheveux','#2a2029','#683d2b','#dfac5e','#b9512b','#cdc3bc','#977054','#6943cf'],
['Barbe','Courte','Aucune','Moustache','3 jours'],
['Lunettes','Aucune','Vue','Soleil'],
['Vestes','#ff712f','#e83949','#169888','#704acc','#343743','#faf5ed','#2452eb'],['Visage','Ovale','Carré','Fin'],['Sourire','Large','Discret','Malicieux'],['Yeux','#78452b','#58adcf','#71a378','#302037','#ac9139']]
let draft,cat=0
function lookKey(){return 'ps.style.'+"local"}
function look(){
 const vals=[1,0,0,0,0,0,0,0,0,0,0,0]
 try{const a=JSON.parse(localStorage.getItem(lookKey()));return vals.map((v,i)=>Number.isInteger(a[i])&&(i>=9?Math.abs(a[i])<=4:a[i]>=0&&a[i]+1<optionsLook[i].length)?a[i]:v)}catch{return vals}
}
function headArt(a,skin,hair){
 const [,h,,beard,glasses,,shape,smile,eye,gap,nose,width]=a
 const ink='#251931',eyes=optionsLook[8][eye+1]
 const cheeks=['Q72 198 139 211Q148 213 157 211Q224 198 224 148','L79 178Q83 195 113 205Q149 218 185 205Q216 195 219 178L224 148','Q78 183 122 207Q148 222 174 207Q218 183 224 148'][shape]
 const cut=['M73 135L63 97Q43 95 39 69Q51 76 62 70Q43 60 51 35Q68 50 99 30Q152 -2 189 21L186 11Q214 15 213 44Q246 46 236 94L224 135L214 133L209 93Q199 86 193 68Q145 117 86 101L82 134Z','M74 136Q56 129 63 107Q33 97 48 69Q34 42 70 40Q79 12 103 24Q121 0 145 18Q174 -1 189 28Q219 15 230 51Q260 58 239 89Q249 113 220 132L209 105Q188 117 177 89Q156 115 131 93Q106 116 89 98L82 134Z','M73 135Q51 34 148 34Q240 34 223 134L214 133L210 92L191 76Q147 86 106 76L87 92L82 134Z','M71 149Q38 56 93 33Q139 10 162 29Q235 20 238 109L226 158Q208 136 208 102Q180 91 159 58Q144 95 87 108L80 146Z','','M71 138Q39 70 74 46Q98 13 145 29Q219 6 236 78L224 135L213 133L202 81L172 94L176 70L130 99L137 72L84 111L82 135Z'][h]
 return `<g transform="translate(149 212) scale(${[1,.99,.916][shape]} 1) translate(-149 -212)">
 <path fill="${skin}" d="M78 129C46 102 39 169 83 165M219 128C250 101 257 169 215 165"/>
 <path fill="none" stroke="#812c28" stroke-opacity=".44" stroke-width="5" d="M64 139Q68 132 76 151M232 139Q228 132 220 151"/>
 <path fill="url(#skin4)" d="M224 148C238 72 204 43 148 43C92 43 58 72 72 148${cheeks}Z"/>
 <path fill="#952837" stroke="none" opacity=".14" d="M75 132Q76 193 147 208Q84 194 75 157Z"/>
 ${[99,197].map(x=>`<ellipse cx="${x}" cy="157" rx="19" ry="10" stroke="none" fill="url(#blush4)"/>`).join('')}
 ${[112-gap,184+gap].map((x,i)=>`<g transform="translate(${x} 135)">
 <path d="M-17 1Q-15 -19 0 -18Q17 -18 17 1C17 24 -17 24 -17 1" stroke-width="2.4" fill="white"/>
 <ellipse rx="11" ry="14" cy="1" fill="${eyes}" stroke-width="2"/><ellipse fill="#1c1323" rx="6" ry="9"/>
 <circle cx="-4" cy="-6" r="4.3" stroke="none" fill="white"/><circle cx="5" cy="5" r="1.8" stroke="none" fill="white"/>
 <path d="${i?'M-17 -24Q-2 -34 17 -28':'M-17 -28Q-2 -34 17 -24'}" stroke="${hair}" stroke-width="7" fill="none"/>
 </g>`).join('')}
 <path fill="#6d281e" opacity=".32" stroke="none" d="M145 141L137 ${153+nose}Q149 ${165+nose} 160 ${153+nose}Q153 155 145 141"/>
 <path stroke="white" opacity=".47" d="M144 151L149 150"/>
 ${beard===0||beard===3?`<path fill="url(#hair4)" opacity="${beard===3?.38:1}" stroke-width="2" d="M223 144Q210 178 185 178Q148 150 111 178Q86 178 73 144L72 148${cheeks}Z"/>`:''}
 ${beard===2?'<path fill="url(#hair4)" d="M111 175Q128 154 148 165Q168 154 185 175Q161 181 148 173Q135 181 111 175Z"/>':''}
 <g transform="translate(148 176) scale(${1+width*.035} 1)" stroke-width="3">
 ${smile===0?'<path d="M-26 -1Q0 5 26 -3Q4 32 -26 -1Z" fill="#fffdf3"/>':smile===1?'<path d="M-20 1Q0 16 21 0" fill="none"/>':'<path d="M-18 6Q10 10 23 -6" fill="none"/>'}
 </g>
 ${cut?`<path fill="url(#hair4)" d="${cut}"/>`:''}
 ${h===0?'<path stroke="none" fill="white" opacity=".2" d="M60 54Q89 62 129 34Q159 18 179 36Q156 33 136 50Q89 89 60 54M79 90Q156 86 192 41Q172 88 79 90"/>' : h===1?'<path fill="none" stroke="#fff" opacity=".22" stroke-width="8" d="M72 66Q85 42 105 53M113 41Q126 26 141 41M158 57Q180 38 191 60"/>':h!==4?'<path stroke="white" stroke-width="7" fill="none" opacity=".17" d="M89 69Q118 37 169 49"/>':''}
 ${glasses?`<g fill="${glasses===2?'#151c37':'#a1eeff21'}" stroke-width="5">${[111,185].map(x=>`<rect x="${x-29}" y="115" width="58" height="43" rx="17"/><path stroke="white" opacity=".55" d="M${x-17} 134l9 -10"/>`).join('')}<path fill="none" d="M140 130Q148 125 156 130M81 128L72 123M215 128L224 123"/></g>`:''}
 </g>`
}
let artIndex=0
function figure(a,box='0 0 300 620'){
 const serial=++artIndex
const [skin,h,hair,beard,glasses,shirt]=optionsLook.map((o,i)=>o[1].startsWith('#')?o[a[i]+1]:a[i]),ink='#211b37'
return `<svg class="playerArt" viewBox="${box}" aria-hidden="true" style="fill:${skin}" stroke="${ink}" stroke-width="4" stroke-linejoin="round" stroke-linecap="round">
<defs>
 <radialGradient id="skin4" cx=".62" cy=".36" r=".72"><stop stop-color="${skin}"/><stop offset=".64" stop-color="${skin}"/><stop offset="1" stop-color="#863737"/></radialGradient>
 <radialGradient id="blush4"><stop stop-color="#f34843" stop-opacity=".42"/><stop offset="1" stop-color="#f34843" stop-opacity="0"/></radialGradient>
 <linearGradient id="hair4" x1="0" y1="0" x2=".28" y2="1"><stop stop-color="${hair}"/><stop offset=".51" stop-color="${hair}"/><stop offset="1" stop-color="#221425"/></linearGradient>
 <linearGradient id="kit4" x1=".7" y1=".1" x2=".3" y2="1"><stop stop-color="${shirt}"/><stop offset=".55" stop-color="${shirt}"/><stop offset="1" stop-color="#111947"/></linearGradient></defs>
<ellipse class="shadow6" cx="149" cy="598" rx="137" ry="14" fill="#060815" opacity=".58" stroke="none"/><g class="actor"><g class="hip">
${[0,1].map(side=>`<g transform="${side?'translate(298 0) scale(-1 1)':''}">
<path fill="#f3f0e5" d="M66 545L120 548L118 593Q94 608 16 595Q11 577 32 569L57 563Z"/>
<path fill="#24283b" d="M59 553L106 553L95 572L72 569L53 577L35 571Z"/>
<path fill="none" stroke="#525469" d="M19 585Q44 592 118 585M54 565L66 575M63 562L75 573"/>
<path fill="#363b50" d="M150 360H77L46 454L51 470L37 492L48 497L38 540Q70 563 125 555L120 540L139 512L131 506L151 415"/>
<path stroke="none" fill="#171c2f" d="M149 385L149 420L131 507L98 524L124 521L116 546L64 544L60 556L126 556L120 540L139 512L131 507L149 400Z"/>
<path fill="#444a60" d="M62 434L109 440L101 486L51 479Z"/>
<path fill="none" stroke="#737b90" d="M66 441L90 454L104 449"/>
<path fill="#f8f6f1" stroke="none" d="M61 456H78V462H61Z"/>
</g>`).join('')}
</g><g class="upper"><g fill="url(#hair4)">${h===3?'<path d="M66 232Q40 218 55 130Q49 36 148 39Q236 30 242 123L252 226Q175 265 66 232Z"/>':''}</g>
<path fill="url(#kit4)" d="M44 277L19 333Q9 355 65 378L86 352L60 335L84 299M216 279L224 344Q231 377 263 358Q277 346 257 279Z"/>
<path fill="url(#kit4)" d="M70 388L76 313L25 291Q46 229 76 220L130 204H166L224 222Q251 233 271 289L222 309L230 388Z"/>
<path stroke="none" fill="#14102c" opacity=".25" d="M75 310L86 268L92 336L129 354L92 352L95 380H71ZM222 310L207 264L205 380H229Z"/>
<path fill="none" stroke="#fff" stroke-width="8" d="M37 278L72 294M226 290L259 277M104 216Q147 277 193 216"/>
<path d="M119 179V214Q148 248 179 214V179Z"/><path fill="#381831" opacity=".32" stroke="none" d="M120 189V213Q151 229 178 215V191Z"/>
<path fill="#222633" d="M105 234L193 226L211 395L94 393Z"/>
<path fill="url(#kit4)" d="M74 226Q49 189 99 180L148 222L200 180Q247 185 225 230L248 359L226 388L182 393L194 245L149 228L106 247L115 392L65 388L68 346Z"/>
<path fill="none" stroke="#ffffffa8" stroke-width="4" d="M88 208L116 244L126 382M210 206L180 245L172 384"/>
<path fill="none" stroke="#1b192a" stroke-width="6" d="M98 316L77 359M200 316L220 359"/>
<path fill="none" stroke="#fff" d="M124 235V303M171 235V289"/>
<path fill="#fff" stroke="none" d="M73 264H104V274H73Z"/>
<g class="head8">${headArt(a,skin,hair)}</g><g class="handMotion"><path fill="url(#kit4)" d="M263 326Q276 351 255 360Q241 367 226 352L185 309L212 283Z"/>
<path fill="white" d="M204 334L235 302L222 289L191 319Z"/><path stroke="${shirt}" stroke-width="5" d="M199 325L227 297"/>
<path d="M193 320Q160 315 159 293L159 267Q159 257 170 257Q169 247 181 248Q190 239 199 249Q210 245 215 259L223 279Q226 294 213 303Z"/>
<path fill="none" stroke-width="3" d="M170 257L173 273M181 248L186 268M199 249L201 265"/>
<path d="M182 291Q178 276 195 269L209 264Q220 263 222 279L222 286" /><path class="rush" fill="none" stroke="#fff5bf" stroke-width="5" d="M149 259Q135 276 146 301M134 252Q121 273 129 292M217 233Q237 244 239 265M229 225Q247 237 252 253"/></g></g></g></svg>`.replace(/(skin4|blush4|kit4|hair4)/g,m=>m+'_'+serial)
}
const localDemo=false
let headDraft='',shareDraft=false,session=0
const portraitKey=()=>lookKey()+'.portrait'
function savedHead(){try{return localStorage.getItem(portraitKey())||''}catch{return ''}}
function cleanHead(v){return typeof v==='string'&&/^data:image\/(png|webp);base64,[A-Za-z0-9+/]+=*$/.test(v)?v:''}
function badgePortrait(u){
 if(!u||!me)return ''
 return cleanHead(u===me||u===social?.people?.[social.id]?savedHead():u.thumb)
}
function studio(){cat=1;draft=look();shareDraft=!!social?.people?.[social.id]?.thumb;wardrobe()}
function wardrobe(){
 const [title,...list]=optionsLook[cat]
 const names={0:['Porcelaine','Doré','Ambre','Cacao','Ébène','Pêche','Sable'],2:['Noir','Châtain','Blond','Roux','Argent','Noisette','Violet'],5:['Mandarine','Cerise','Émeraude','Prune','Carbone','Ivoire','Cobalt'],8:['Marron','Bleu','Vert','Noir','Miel']}
 show('Personnaliser',`<div class="mirror">${figure(draft)}</div>
 <div class="closet">${optionsLook.map(([t],i)=>b("category:"+i,t,i===cat?"picked":"")).join("")}</div>
 <div class="tray"><strong>${title}</strong>${b('importAvatar','<svg aria-hidden="true" viewBox="0 0 24 24"><path d="M12 16V3M6 9L12 3L18 9M3 15V21H21V15"/></svg>Importer','secondary')}<input type="file" id="avatarFile" accept="image/*" hidden></div>
 <div class="choices">${list.map((v,i)=>{
 const candidate=[...draft];candidate[cat]=i
 const label=names[cat]?.[i]||v
 return b("pick:"+i,figure(candidate,cat===5?'15 172 270 265':'28 0 240 235')+'<span>'+label+'</span>',draft[cat]===i?"picked":"",'aria-label="'+label+'" aria-pressed="'+(draft[cat]===i)+'"')
 }).join("")}</div>
 ${me&&social&&!localDemo?`<label class="row"><input id="shareHead" type="checkbox" ${shareDraft?'checked':''}>Partager le dessin avec mes amis et mes ligues</label>`:'<small>Ton avatar reste sur cet appareil.</small>'}
 ${b("dress","Enregistrer","primary")}`)
 for(const tray of dlg.querySelectorAll('.choices,.closet')){
 const pick=tray.querySelector('.picked');tray.scrollLeft=pick.offsetLeft-tray.offsetLeft-(tray.clientWidth-pick.clientWidth)/2
 }
 $('#avatarFile').onchange=e=>{const file=e.target.files[0];if(file)cropAvatar(file)}
 if($('#shareHead'))$('#shareHead').onchange=e=>shareDraft=e.target.checked
}
async function miniArt(){
 const svg=figure(draft,'29 0 240 240').replace('<svg ','<svg xmlns="http://www.w3.org/2000/svg" width="240" height="240" ').replace('0 0 300 380','29 0 240 240')
 const img=await loadPicture('data:image/svg+xml;charset=utf-8,'+encodeURIComponent(svg))
 const c=canvas(80);c.getContext('2d').drawImage(img,0,0,80,80)
 return c.toDataURL('image/webp',.86)
}
function canvas(size){let c=document.createElement('canvas');c.width=c.height=size;return c}
async function loadPicture(src){const img=new Image();img.src=src;await img.decode();return img}
async function saveLook(el){
 el.disabled=true
 try{
 headDraft=await miniArt();const prev=savedHead(),old=localStorage.getItem(lookKey())
 localStorage.setItem(lookKey(),JSON.stringify(draft))
 if(headDraft)localStorage.setItem(portraitKey(),headDraft);else localStorage.removeItem(portraitKey())
 if(!localDemo&&me&&(shareDraft||social?.people?.[social.id]?.thumb)){
 const thumb=shareDraft&&headDraft?headDraft:''
 if(!await sync('portrait',{thumb})){
 if(prev)localStorage.setItem(portraitKey(),prev);else localStorage.removeItem(portraitKey())
 if(old)localStorage.setItem(lookKey(),old);else localStorage.removeItem(lookKey())
 error("Synchronisation impossible. Vérifie ta connexion puis réessaie.");return
 }}
 dlg.close();render();msg('Avatar enregistré')
 }catch{error("Impossible d’enregistrer le portrait. Vérifie le stockage disponible.")}
 finally{el.disabled=false}
}
async function interpret(view){
 await (localModels ||= initModels())
 const result=await faceapi.detectAllFaces(view,new faceapi.TinyFaceDetectorOptions({inputSize:320,scoreThreshold:.39})).withFaceLandmarks()
 if(!result.length)throw Error('Centre ton visage de face, en pleine lumière, et rapproche-toi un peu.')
 if(result.length>1)throw Error('Plusieurs visages détectés. Recadre la photo sur toi.')
 const pts=result[0].landmarks.positions
 const distance=(i,j)=>Math.hypot(pts[i].x-pts[j].x,pts[i].y-pts[j].y)
 const w=distance(0,16),height=distance(27,8)
 if(w<95)throw Error('Zoome un peu sur ton visage.')
 const ctx=view.getContext('2d',{willReadFrequently:true}),pixels=ctx.getImageData(0,0,640,640).data
 function median(v){return v.sort((a,b)=>a-b)[Math.floor(v.length/2)]}
 function sample(i,j,dx=0,dy=0,r=.035){
 const x=Math.round((pts[i].x+pts[j].x)/2+w*dx),y=Math.round((pts[i].y+pts[j].y)/2+w*dy)
 const d=Math.round(w*r),colors=[[],[],[]]
 for(let a=Math.max(0,x-d);a<=Math.min(639,x+d);a+=2)for(let b=Math.max(0,y-d);b<=Math.min(639,y+d);b+=2)
 for(let t=0;t<3;t++)colors[t].push(pixels[4*(640*b+a)+t])
 return colors.map(c=>c.length?median(c):150)
 }
 const lum=c=>c[0]*.3+c[1]*.6+c[2]*.1
 const skin=[sample(2,31),sample(14,35),sample(21,22,0,-.077)].sort((a,b)=>lum(a)-lum(b))[1]
 const hair=[sample(19,24,0,-.34),sample(17,17,-.05,-.16),sample(26,26,.05,-.16)].sort((a,b)=>lum(a)-lum(b))[1]
 const jaw=distance(4,12)/w,ratio=height/w
 const chin=lum(sample(8,57)),dark=lum(skin)-lum(hair)
 const nearest=(col,n,num)=>optionsLook[n].slice(1,num+1).map(hex=>Math.hypot(...col.map((v,i)=>v-parseInt(hex.slice(1+i*2,3+i*2),16)))).reduce((acc,v,i,arr)=>v<arr[acc]?i:acc,0)
 const long=[sample(5,5,-.29),sample(11,11,.29)].every(c=>Math.abs(lum(c)-lum(hair))<33&&dark>35)
 const style=long?3:Math.abs(dark)<16&&Math.abs(hair[0]-skin[0])<25?4:lum(sample(21,22,0,-.21))<lum(skin)-38?0:2
 const a=[nearest(skin,0,7),style,nearest(hair,2,6),chin<lum(skin)*.71?0:1,0,draft[5],ratio>.84?2:jaw>.77?1:0,distance(48,54)/w>.397||distance(62,66)/w>.026?0:1,draft[8]]
 a.push(Math.max(-4,Math.min(4,Math.round((distance(39,42)/w-.23)*45))),Math.max(-3,Math.min(3,Math.round((distance(27,33)/w-.32)*38))),Math.max(-4,Math.min(4,Math.round((distance(48,54)/w-.38)*50))))
 return a
}
function cropAvatar(initial){
 const ticket=++session
 show('Cadrer la photo',`<div class="snap"><canvas id="crop" width="640" height="640"></canvas><div></div></div>
 <div class="sources">${b('gallery',icon('plus')+'Importer','secondary')}</div>
 <input type="file" id="pickGallery" accept="image/*" hidden>
 <small id="tip">Choisis une photo de toi seul, de face, avec les cheveux et le menton visibles. Réservé aux adultes.</small>
 <div id="sliders" hidden>${['Zoom','Horizontal','Vertical'].map((v,i)=>'<label>'+v+'<input type="range" min="'+(i?'-100':'100')+'" max="'+(i?'100':'360')+'" value="'+(i?'0':'100')+'"></label>').join('')}</div>
 ${b('scan','Créer mon avatar','primary','disabled')}${b('returnStudio','Retour','link')}
 <small>Le visage est analysé sur cet appareil. La photo ne quitte pas ton navigateur.</small>`)
 const view=$('#crop'),sliders=[...$('#sliders').querySelectorAll('input')],ctx=view.getContext('2d',{willReadFrequently:true}),tip=$('#tip'),action=$('[data-a="scan"]')
 let img
 function draw(){
 if(!img)return
 const [z,x,y]=sliders.map(i=>+i.value),k=640*z/100/Math.min(img.width,img.height),w=img.width*k,h=img.height*k
 ctx.fillStyle='#fff';ctx.fillRect(0,0,640,640);ctx.drawImage(img,(640-w)*(x+100)/200,(640-h)*(y+100)/200,w,h)
 }
 ctx.fillStyle='#243977';ctx.fillRect(0,0,640,640);ctx.fillStyle='#a1b5ff';ctx.beginPath();ctx.arc(320,250,123,0,7);ctx.fill();ctx.beginPath();ctx.arc(320,638,224,0,7);ctx.fill()
 sliders.forEach(i=>i.oninput=draw)
 const picker=$('#pickGallery'),button=$('[data-a="gallery"]')
 button.onclick=()=>picker.click()
 picker.onchange=()=>{const file=picker.files[0];if(file)readPhoto(file)}
 async function readPhoto(file){
 picker.value='';img=null;action.disabled=button.disabled=true
 $('#sliders').hidden=true;ctx.clearRect(0,0,640,640);$('.error').textContent=''
 tip.textContent='Chargement de la photo…'
 const url=URL.createObjectURL(file)
 try{
 if(file.size>25000000){tip.textContent='Photo de plus de 25 Mo. Importe une version plus légère.';return}
 if(file.type.includes('svg'))throw Error()
 const source=await loadPicture(url)
 if(!view.isConnected||session!==ticket)return
 const ratio=Math.min(1,1920/Math.max(source.naturalWidth,source.naturalHeight))
 img=document.createElement('canvas')
 img.width=Math.max(1,Math.round(source.naturalWidth*ratio))
 img.height=Math.max(1,Math.round(source.naturalHeight*ratio))
 img.getContext('2d').drawImage(source,0,0,img.width,img.height)
 source.removeAttribute('src')
 sliders.forEach((s,i)=>s.value=i?0:100);draw();$('#sliders').hidden=false
 tip.textContent='Centre ton visage, du haut des cheveux au menton. Réservé aux adultes.'
 action.disabled=false
 }catch{tip.textContent='Photo illisible. Importe une autre image au format JPEG ou PNG.'}
 finally{URL.revokeObjectURL(url);button.disabled=false}
 }
 readPhoto(initial)
 action.onclick=async()=>{
  action.disabled=true;action.textContent="Dessin en cours…"
  dlg.querySelectorAll('.sources button,#sliders input').forEach(e=>e.disabled=true)
  await new Promise(r=>setTimeout(r,60))
  try{
   const next=await interpret(view)
   if(!view.isConnected||session!==ticket)return
   draft=next;cat=1;shareDraft=false;wardrobe()
   $('.tray strong').textContent='Coupe · portrait créé'
  }catch(e){
   if(view.isConnected)error(e.message.startsWith('Centre ')||e.message.startsWith('Plusieurs ')||e.message.startsWith('Zoome ')?e.message:'Analyse indisponible. Essaie une autre photo ou crée ton visage à la main.')
   console.warn(e.message)
  }finally{if(view.isConnected){action.disabled=false;action.textContent="Créer mon avatar";dlg.querySelectorAll('.sources button,#sliders input').forEach(e=>e.disabled=false)}}
 }
}
dlg.addEventListener('close',()=>{session++;if($('#crop'))dlg.innerHTML='';headDraft=''})
function home(){
const s=today(),d=counts(),pairs=counts(1),heart='<svg class="heart" aria-hidden="true" viewBox="0 0 24 24"><path d="M12 21L3 12C-2 5 7 -1 12 6C17 -1 26 5 21 12Z"/></svg>',score=(n,items=d)=>Object.entries(items).reduce((t,[k,v])=>t+(k.startsWith(s.slice(0,n))?v:0),0)
return `<section class="arena">
<div class="mast"><strong>Paf<span>Stat</span></strong>${b("backup",me?cloud:"Local","cloud11",'aria-label="Sauvegarde et récupération"')}${b("alerts",icon("bell")+(social?.alerts.length?'<i class="badge"></i>':''),"round",'aria-label="Notifications"')}${circle("settings","more","Réglages")}</div>
<div class="scores" aria-live="polite">${["Aujourd’hui","Ce mois","Cette année"].map((t,i)=>'<button type="button" data-a="detail14:'+i+'">'+t+'<strong>'+score([10,7,4][i])+'</strong><span class="duoTotal" title="Sport privé" aria-label="Sport privé · '+score([10,7,4][i],pairs)+'">'+heart+score([10,7,4][i],pairs)+'</span></button>' ).join("")}</div>
<div class="stage">${b("outfit",figure(look(),'0 -14 300 389'),"model" ,'aria-label="Personnaliser mon avatar"')}<aside>${b("inviteNow",'<span>'+icon("user")+"<b>+</b></span>Ajout d’ami")}${b("go:2",icon("cup")+"Ligue des Paf")}</aside></div>
<div class="deck"><div class="identity"><div><strong>${me?.name||"Mon avatar"}</strong><div>${full(s)}</div></div></div>
${b("add:0",icon("plus")+"Paf secoué","strike")}${b("add:1",icon("plus")+"Du sport 🔞","second")}</div></section>
<div class="panel"><div class="row between"><h3>7 derniers jours</h3>${b("go:1", "Calendrier" + icon("right"), "link")}</div><div class="week">${Array.from(
    { length: 7 },
    (_, i) => {
      let k = shift(s, i - 6);
      return b(
        "day:" + k,
        "<small>" +
          fmt(k, { weekday: "short" }).slice(0, 3) +
          "</small>" +
          Number(k.slice(-2)) +
          dot(d[k]),
        k === s ? "now" : "",
        'aria-label="' + full(k) + ", " + (d[k] || 0) + '"',
      );
    },
  ).join("")}</div></div>`;
}
let detail14=-1
function range14(){return today().slice(0,[10,7,4][detail14])}
function report14(){
 const key=range14(),d=today(),title=[full(d),mon(d.slice(0,7)),d.slice(0,4)][detail14]
 const entries=data.filter(e=>e.d.startsWith(key)).sort((a,b)=>b.d.localeCompare(a.d)||(b.t||'').localeCompare(a.t||''))
 const paf=entries.filter(e=>e.k===0).length
 const row=e=>line('edit:'+e.id,(e.t||'Heure inconnue')+' · '+(e.k?'Du sport':'Paf secoué'),e.rating?'★ '+e.rating+'/5':'')
 const groups=new Map()
 for(const e of entries){
  const k=e.d.slice(0,detail14===2?7:10)
  if(!groups.has(k))groups.set(k,[])
  groups.get(k).push(e)
 }
 const blocks=[...groups].map(([k,list])=>{
  const n=list.filter(e=>e.k===0).length
  return `<details><summary>${detail14===2?mon(k):fmt(k,{weekday:'short',day:'numeric',month:'short'})}<span>${n} paf${n>1?'s':''} <em>♡ ${list.length-n}</em></span></summary>${list.map(e=>detail14===2?'<small>'+fmt(e.d,{day:'numeric',month:'short'})+'</small>'+row(e):row(e)).join('')}</details>`
 }).join('')
 return `<header class="top9">${circle('back','left','Retour à l’accueil')}<h2 class="grow">Profil du Paf</h2></header>
 ${tabs('detail14',['Aujourd’hui','Ce mois','Cette année'],detail14)}
 <section class="summary14"><div class="bio9">${avatar(me)}<div><strong>${me?.name||'Mon Paf'}</strong><div>${title}</div></div></div>
 <div class="totals14"><div><b>${paf}</b>Pafs secoués</div><div><b>${entries.length-paf}</b>♡ Du sport</div></div></section>
 ${hours12()}
 <section class="log14 panel"><h3>${['Détail de la journée','Détail par jour','Détail par mois'][detail14]}</h3>
 ${entries.length?(detail14===0?entries.map(row).join(''):blocks):'<p>Aucune activité sur cette période.</p>'}</section>`
}
function calendar() {
  if(!other&&detail14>=0)return report14()
  let u = social?.people[other],
    d = u ? u.days : counts(kind),
    y = month.slice(0, 4),
    total = sum(d),
    values = Object.values(d),
    mTotal = Object.keys(d).reduce(
      (n, k) => n + (k.startsWith(year ? y : month) ? d[k] : 0),
      0,
    );
  function grid(m, mini) {
    let start = m + "-01",
      l = new Date(Date.UTC(+y, +m.slice(5), 0)).getUTCDate();
    return (
      '<span style="display:contents"></span>' +
      "<i></i>".repeat((parse(start).getUTCDay() + 6) % 7) +
      Array.from({ length: l }, (_, i) => {
        let k = m + "-" + pad(i + 1);
        return mini
          ? dot(d[k])
          : b(
              "day:" + k,
              i + 1 + dot(d[k]),
              k === today() ? "now" : "",
              (k > today() ? "disabled " : "") +
                'aria-label="' +
                full(k) +
                ", " +
                (d[k] || 0) +
                '"',
            );
      }).join("")
    );
  }
  let years = Array.from({ length: 12 }, (_, i) => {
    let m = y + "-" + pad(i + 1);
    return b(
      "month:" + m,
      fmt(m + "-01", { month: "short" }) +
        "<section>" +
        grid(m, true) +
        "</section>",
    );
  }).join("");
  let best = values.length ? Math.max(...values) : 0;
  let first = Object.keys(d).sort()[0] || today(),
    avg = total / (1 + (parse(today()) - parse(first)) / 86400000);
  return `<header class="top9">${u||league ? circle("back", "left", "Retour") : ""}<h2 class="grow">Profil du Paf</h2>${u ? "" : circle("settings", "more", "Réglages")}</header>
${profile9(u)}
${u ? "" : tabs("kind", ["Pafs secoués", "Sport 🔞 🔒"], kind)}
<div class="panel"><div class="row between">${circle("step:-1", "left", "Précédent")}${b("year", (year ? y : mon(month)) + " ▾")}${circle("step:1", "right", "Suivant")}</div>
${year ? '<div class="year">' + years + "</div>" : '<div class="grid">' + ["L", "M", "M", "J", "V", "S", "D"].map((t) => "<small>" + t + "</small>").join("") + grid(month, false) + "</div>"}
<div class="row between small">${["0", "1", "2", "3", "4+"].map((t, i) => "<span>" + dot(i) + " " + t + "</span>").join("")}${b("year", year ? "Vue mois" : "Vue année", "link")}</div></div>
<div class="stats">${[year ? "Année affichée" : "Mois affiché", "Total", "Record par jour", "Moyenne / jour"].map((s, i) => '<div class="panel"><small>' + s + "</small><strong>" + [mTotal, total, best, avg.toFixed(2).replace(".", ",")][i] + "</strong></div>").join("")}</div>
${u ? '<p class="small">Calendrier partagé · Pafs secoués uniquement</p>' : b("today", "Revenir à aujourd’hui", "secondary")}`;
}
function day(d) {
  selected = d;
  let events = data
    .filter((e) => e.d === d && e.k === kind)
    .sort((a, b) => a.t.localeCompare(b.t));
  if (other)
    return show(
      full(d),
      "<p>Pafs secoués · " + (social.people[other].days[d] || 0) + "</p>",
    );
  show(
    full(d),
    "<div>" +
      (events
        .map((e) =>
          line(
            "edit:" + e.id,
            (e.t||"Heure inconnue") + (e.img ? " · Photo" : ""),
            e.rating ? "★ " + e.rating + "/5" : "",
          ),
        )
        .join("") || "<p>Aucun enregistrement</p>") +
      "</div>" +
      b(
        "edit:new",
        icon("plus") + (kind ? "Du sport 🔞" : "Paf secoué"),
        "primary",
      ),
  );
}
function editor(id) {
  editing = {
    ...(data.find((e) => e.id === id) || {
      id: crypto.randomUUID(),
      d: selected,
      t: time(),
      k: kind,
    }),
  };
  show(
    kind ? "Du sport 🔞" : "Paf secoué",
    `<label>Date<input type="date" id="date" min="1900-01-01" max="${today()}" value="${editing.d}"></label><label>Heure de Paris<input id="time" type="time" value="${editing.t}"></label><div>Évaluation facultative<div id="stars" class="row"></div></div><div id="preview"></div><label class="secondary row">Photo privée facultative<input hidden style="display:none" type="file" id="photo" accept="image/*"></label><small>La photo et l’évaluation restent sur cet appareil.</small>${b("save", "Enregistrer", "primary")}${id === "new" ? "" : b("delete", "Supprimer", "danger")}`,
  );
  stars();
  preview();
  $("#photo").onchange = async (e) => {
    let file = e.target.files[0];
    if (!file) return;
    let btn = $('[data-a="save"]');
    btn.disabled = true;
    try {
      let pic = await createImageBitmap(file),
        c = document.createElement("canvas"),
        s = Math.min(1, 800 / Math.max(pic.width, pic.height));
      c.width = pic.width * s;
      c.height = pic.height * s;
      c.getContext("2d").drawImage(pic, 0, 0, c.width, c.height);
      pic.close();
      if (btn.isConnected) {
        editing.img = c.toDataURL("image/jpeg", 0.72);
        preview();
      }
    } catch {
      error("Image illisible");
    } finally {
      btn.disabled = false;
    }
  };
}
function stars() {
  $("#stars").innerHTML = [1, 2, 3, 4, 5]
    .map((i) =>
      b(
        "rate:" + i,
        "★",
        "star " + (i <= editing.rating ? "gold" : ""),
        'aria-label="' + i + ' sur 5"',
      ),
    )
    .join("");
}
function preview() {
  $("#preview").innerHTML = editing.img
    ? '<img style="max-width:100%;max-height:200px" src="' +
      editing.img +
      '" alt="Photo privée">' +
      b("unphoto", "Retirer la photo", "link")
    : "";
}
const stateKey='pafstat.journal.v11'
let localCopy=null,storageOK=true,backupDb=null
function readState(){
 try{
  const file=localStorage.getItem(stateKey)
  if(file)return JSON.parse(file)
  const log=localStorage.getItem('paf'),player=localStorage.getItem('player')
  if(log!==null||player)return {log:JSON.parse(log||'[]'),player:JSON.parse(player||'null'),base:null}
 }catch{storageOK=false}
 return null
}
function snapshot(s){
 if(!backupDb)return
 try{backupDb.transaction('copies','readwrite').objectStore('copies').put(s,'latest')}catch{}
}
function commitState(s){
 if(!storageOK)throw Error('stockage')
 const blob=JSON.stringify(s)
 localStorage.setItem(stateKey,blob)
 localCopy=s
 data=s.log;me=s.player
 snapshot(s)
}
async function bootJournal(){
 let s=readState()
 try{
  const open=indexedDB.open('pafstat-local',1)
  open.onupgradeneeded=()=>open.result.createObjectStore('copies')
  backupDb=await new Promise((ok,no)=>{open.onsuccess=()=>ok(open.result);open.onerror=open.onblocked=no})
  if(!s){
   const req=backupDb.transaction('copies').objectStore('copies').get('latest')
   s=await new Promise((ok,no)=>{req.onsuccess=()=>ok(req.result);req.onerror=no})
  }
 }catch{}
 s=s||{log:[],player:null,base:null}
 data=s.log;me=s.player;localCopy=s
 try{
  commitState(s)
  localStorage.removeItem('paf');localStorage.removeItem('player')
 }catch{storageOK=false}
 render()
 if(storageOK&&me)status11("En cours")
 if(!storageOK)error('Stockage indisponible. Garde cet onglet ouvert et vérifie l’espace libre.')
 else refresh()
 receive12()
}
window.addEventListener("hashchange",receive12)
let cloud='Local'
function status11(label){
 cloud=label
 const btn=$('[data-a="backup"]')
 if(btn)btn.textContent=label
}
function backupPanel(){
 show('Sauvegarde',`<small>PafStat V14 · ${me?me.name:'Sans profil'} · ${cloud}</small>
 <p>Les pafs sont sauvegardés par jour avec ton profil en ligne. Le sport, les heures, les notes et les photos restent sur cet appareil.</p>
 ${me?b('checkCloud','Synchroniser maintenant','primary')+b('showKey','Afficher mon code privé','secondary')+'<small>Conserve ce code dans ton gestionnaire de mots de passe. Il donne accès au profil et aux ligues. Ne le partage jamais.</small>':
 b('profile','Créer un profil et sauvegarder','primary')+
 '<label>Code privé de récupération<input type="password" id="recovery" autocomplete="off" placeholder="Colle ton code ici"></label>'+
 b('recover','Retrouver mon profil','secondary')+'<small>Le code ami et le pseudo ne donnent pas accès au profil. Si tu as déjà des pafs locaux, tu pourras choisir de les ajouter.</small>'}
 ${b('settings','Réglages','link')}`)
}
function rebuild(log,days){
 const remaining={...days},result=[]
 for(const e of log){
  if(e.k!==0){result.push(e);continue}
  if(remaining[e.d]>0){remaining[e.d]--;result.push(e)}
 }
 for(const [d,n] of Object.entries(remaining)){
  for(let i=0;i<n;i++)result.push({id:crypto.randomUUID(),k:0,d,t:''})
 }
 return result
}
function agrees(a,b){return !!a&&Object.keys(a).length===Object.keys(b).length&&Object.entries(a).every(([d,n])=>b[d]===n)}
async function recover11(button){
 const token=$('#recovery').value.trim().toLowerCase().replace(/^ps11-/,'').replace(/[\s-]/g,'')
 if(!/^[a-f0-9]{64}$/.test(token))return error('Code incomplet ou invalide.')
 button.disabled=true
 try{
 const res=await fetch('/.netlify/functions/social',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({token,protocol:2,op:'sync'}),signal:AbortSignal.timeout(15000)})
 const out=await res.json()
 if(!res.ok||out.protocol!==2)return error(out.error||'Mise à jour nécessaire sur le serveur.')
 if(me||!button.isConnected||!dlg.open)return
 const {days,name,face}=out.people[out.id]
 const extra=sum(counts())
 if(!confirm('Retrouver '+name+' et ses '+sum(days)+' pafs ? '+(extra?'Tes '+extra+' pafs locaux seront ajoutés aux totaux et visibles par les amis et ligues de ce profil. Annule si ce sont des doublons.':'Le sport reste local.')))return
 const target={...days}
 for(const [d,n] of Object.entries(counts()))target[d]=(target[d]||0)+n
 commitState({log:rebuild(data,target),player:{token,name,face},base:days})
 social=out;dlg.close();reset();page=0;render();status11('En cours');sync();if(invite12)showInvite12()
 }catch{error('Restauration impossible. Vérifie la connexion et le stockage.')}
 finally{button.disabled=false}
}

function settings() {
  show(
    "Réglages",
    `<p>Les données privées restent sur cet appareil. Sauvegarde ton code avant de changer de navigateur.</p>${b('backupPanel','Sauvegarde et récupération','primary')}
${me ? line("profile", "Modifier mon profil") + line("alerts", "Notifications") + b("forget", "Supprimer mon profil social", "danger") : b("profile", "Créer mon profil social", "secondary")}
${b("erase", "Effacer mon journal", "danger")}<small>PafStat · Bêta privée 18+ · Heure de Paris</small>`,
  );
}
function profile() {
  face = me?.face || 0;
  show(
    me ? "Mon profil" : "Profil social",
    `<div id="faces" class="row"></div><label>Pseudo<input id="name" maxlength="20" placeholder="Ton pseudo" value="${me?.name || ""}"></label>
${!me ? `<p>Ton pseudo et tes totaux quotidiens de pafs secoués seront synchronisés. Tes amis et tous les membres de tes ligues verront ton calendrier complet, même avant ton arrivée.</p><small>Conserve ton code de récupération après inscription. Utilise un pseudo anonyme. Réservé aux adultes.</small><label class="row"><input type="checkbox" id="consent">J’ai 18 ans ou plus et j’accepte ce partage.</label>` : ""}
${b("register", "Enregistrer", "primary")}`,
  );
  faces();
}
function faces() {
  $("#faces").innerHTML = [0, 1, 2, 3]
    .map((i) =>
      b(
        "face:" + i,
        avatar({ name: "P", face: i }) + (face === i ? "✓" : ""),
        "",
        'aria-label="Couleur ' + (i + 1) + '"',
      ),
    )
    .join("");
}
let invite12='',period12=0,hour12=-1
function shareBtn12(compact=false){
 return b('shareFriend','<svg aria-hidden="true" viewBox="0 0 24 24"><path d="M12 15V2M7 7L12 2L17 7M7 10H4V22H20V10H17"/></svg>'+(compact?'Inviter':'Partager mon code ami'),compact?'invite12':'primary','aria-label="Partager mon code ami"')
}
async function shareFriend12(){
 if(!me)return profile()
 if(!social){
  if(!(await sync()))return retry()
  return addFriend13()
 }
 const code=social.id
 if(!/^[A-F0-9]{10}$/.test(code))return error('Code ami indisponible.')
 const url=location.origin+'/#ami='+code
 const text='Ajoute-moi sur PafStat ! Mon code ami est '+code+'.'
 if(navigator.share){
  try{await navigator.share({text,url});return}
  catch(e){if(e.name==='AbortError')return}
 }
 show('Partager mon code ami','<p>Le partage direct est indisponible ici. Tu peux envoyer cette invitation.</p><textarea id="shareText12" readonly rows="4"></textarea>'+b('copyInvite','Copier l’invitation','primary'))
 $('#shareText12').value=text+' '+url
}
function receive12(){
 const match=location.hash.match(/^#ami=([A-F0-9]{10})$/i)
 if(!match)return
 invite12=match[1].toUpperCase()
 history.replaceState(null,'',location.pathname+location.search)
 showInvite12()
}
function showInvite12(){
 if(!invite12)return
 if(social?.id===invite12){invite12='';return show('Mon code ami','<p>Ce lien est le tien. Envoie-le à un ami.</p>')}
 if(social?.friends.includes(invite12)){invite12='';return show('Déjà amis','<p>Cette personne est déjà dans tes amis.</p>')}
 show('Invitation PafStat','<p>Code ami <strong>'+invite12+'</strong></p><small>Après acceptation, vous verrez chacun les totaux quotidiens de pafs de l’autre, y compris les jours passés. Les heures et le sport restent privés.</small>'+(me?b('sendInvite12','Envoyer une demande','primary'):b('profile','Créer mon profil','primary')+b('backupPanel','Récupérer mon profil','secondary'))+b('dismissInvite12','Plus tard','link'))
}
function timing12(log,k,prefix){
 let x=0,y=0,n=0,missing=0
 const bins=Array(24).fill(0)
 for(const e of log){
  if(e.k!==k||!e.d.startsWith(prefix))continue
  if(!/^(?:[01]\d|2[0-3]):[0-5]\d$/.test(e.t)){missing++;continue}
  const [h,m]=e.t.split(':').map(Number),angle=(60*h+m)*Math.PI/720
  bins[h]++;x+=Math.cos(angle);y+=Math.sin(angle);n++
 }
 const minutes=(Math.round(Math.atan2(y,x)*720/Math.PI)+1440)%1440
 return {bins,n,missing,avg:!n?'—':Math.hypot(x,y)/n<.1?'Variable':pad(Math.floor(minutes/60))+' h '+pad(minutes%60)}
}
function hours12(){
 const prefix=detail14>=0?range14():['',today().slice(0,7),today().slice(0,4)][period12]
 const pair=[0,1].map(k=>timing12(data,k,prefix))
 const tallest=Math.max(1,...pair.flatMap(s=>s.bins))
 const title=['Paf secoué','Du sport']
 const label=h=>pad(h)+' h – '+pad((h+1)%24)+' h'
 const read=h=>label(h)+' · '+pair[0].bins[h]+' paf'+(pair[0].bins[h]>1?'s':'')+' · '+pair[1].bins[h]+' sport'
 return `<section class="clock12"><div class="row between"><h3>Mes horaires</h3><small>${icon('lock')} Privé</small></div>
 ${detail14>=0?'':tabs('period12',['Tout','Ce mois','Cette année'],period12)}
 <div class="avgs12">${pair.map((s,k)=>`<div><b>${title[k]}</b><strong>${s.avg}</strong><small>Heure moyenne · ×${s.n}</small></div>`).join('')}</div>
 <div class="bars12">${pair[0].bins.map((_,h)=>b('hour12:'+h,pair.map(s=>'<i style="height:'+100*s.bins[h]/tallest+'%"></i>').join(''),hour12===h?'focus12':'','aria-label="'+read(h)+'"')).join('')}</div>
 <div class="axis12"><span>0 h</span><span>6 h</span><span>12 h</span><span>18 h</span><span>24 h</span></div>
 <div class="read12" aria-live="polite">${hour12<0?'Touche une barre pour voir le détail.':read(hour12)}</div>
 <small>Heure de Paris · Seulement les horaires connus sur cet appareil.${pair.some(s=>s.missing)?' Entrées sans heure exclues : '+(pair[0].missing+pair[1].missing)+'.':''}${pair.some(s=>s.avg==='Variable')?' Variable signifie que les heures sont trop dispersées pour donner une moyenne fiable.':''}</small></section>`
}
function punch12(actor){
 const stage=actor.closest('.stage'),arm=actor.querySelector('.handMotion')
 const burst=document.createElement('span')
 burst.className='burst12'
 burst.setAttribute('aria-hidden','true')
 burst.innerHTML='<b>PAF !</b><em>+1</em>'
 stage.append(burst)
 setTimeout(()=>burst.remove(),1550)
 if(!arm||matchMedia('(prefers-reduced-motion: reduce)').matches)return
 const start=performance.now()
 function swing(now){
  if(!arm.isConnected)return
  const t=Math.max(0,(now-start)/1440)
  if(t>=1){arm.removeAttribute('transform');return}
  const angle=34*Math.sin(12*Math.PI*t)*Math.min(1,(1-t)*6)
  arm.setAttribute('transform','rotate('+angle+' 248 342)')
  requestAnimationFrame(swing)
 }
 requestAnimationFrame(swing)
}

function addFriend13(){
 show("Ajout d’ami",`<label for="field">Code de ton ami</label><input id="field" placeholder="Saisis son code" autocapitalize="characters" autocomplete="off" maxlength="30">
 ${b("submit:ask","Envoyer une demande","primary")}
 <div class="own13"><small>Mon code ami</small><strong>${social.id}</strong></div>
 ${shareBtn12()}
 <small>Après acceptation, vous verrez vos totaux quotidiens de pafs, y compris les jours passés. Les heures et le sport restent privés.</small>`)
}
function friends(){
 const ids=social?.friends||[],requests=social?.requests||[]
 const head='<header class="top9"><h1>Mes amis</h1><span class="count13">'+ids.length+'</span></header>'
 if(!me)return head+'<p>Crée ton profil pour retrouver tes amis ici.</p>'+b('profile','Créer mon profil','primary')
 if(!social)return head+b('retry','Charger mes amis','primary')
 const incoming=requests.map(([id,n])=>`<div class="row"><strong class="grow">${n}</strong>${b("accept:"+id,"Accepter","link")}${b("reject:"+id,"Refuser","link")}</div>`).join('')
 const dates=Array.from({length:7},(_,i)=>shift(today(),i-6))
 const rows=ids.map(id=>{
  const u=social.people[id],week=dates.map(d=>u.days[d]||0)
  return {id,u,week,total:week.reduce((a,v)=>a+v,0),stats:totals10(u.days)}
 })
 const max=Math.max(1,...rows.flatMap(r=>r.week))
 return head+(incoming?'<section class="panel"><h3>Demandes reçues</h3>'+incoming+'</section>':'')+
 (rows.length?'<div class="friends13"><h3>7 derniers jours</h3>'+rows.map(({u,id,week,total,stats})=>b('person:'+id,`
 <div class="row"><span class="portrait13">${avatar(u)}</span><strong class="grow">${u.name}</strong><span class="open13">Voir profil ›</span></div>
 <div class="week13">${week.map((v,i)=>`<div><b>${v}</b><i style="height:${Math.round(v/max*40)+3}px"></i><small>${fmt(dates[i],{weekday:'short'}).replace('.','')}</small></div>`).join('')}</div>
 <div class="numbers13"><span>7 jours<b>${total}</b></span><span>Ce mois<b>${stats.monthly}</b></span><span>Cette année<b>${stats.annual}</b></span></div>`,'friend13')).join('')+'<small>Seuls les pafs secoués sont partagés.</small></div>':'<section class="panel"><h3>Pas encore d’amis</h3><p>Sur l’accueil, touche « Ajout d’ami » pour saisir ou partager un code.</p></section>')
}
function alerts() {
  show(
    "Notifications",
    !me
      ? "<p>Crée un profil pour recevoir les demandes d’amis et les résultats des ligues dans l’application.</p>" +
          b("profile", "Créer mon profil", "primary")
      : !social
        ? b("retry", "Réessayer", "primary")
        : social.alerts
            .map((s) => '<div class="line">' + s + "</div>")
            .join("") +
          (social.alerts.length
            ? b("clear", "Tout effacer", "link")
            : "<p>Aucune notification</p>") +
          b(
            "friends",
            "Mes amis (" + social.requests.length + " demande(s))",
            "secondary",
          ) +
          b(
            "toggle",
            social.enabled
              ? "Désactiver les notifications"
              : "Activer les notifications",
            "link",
          ),
  );
}
function trophy9(){
 return `<svg class="trophy9" viewBox="0 0 120 124" aria-hidden="true">
 <g fill="none" stroke="#ffb132" stroke-width="8"><path d="M37 24H11Q10 63 48 61M83 24H109Q110 63 72 61"/></g>
 <path fill="#f7952b" d="M53 69H67L70 91L84 96V105H36V96L50 91Z"/>
 <path fill="#ffd658" d="M26 16H94Q93 78 60 78Q27 78 26 16Z"/>
 <path fill="#f89a1b" d="M80 17H94Q92 78 60 78Q83 65 80 17"/>
 <path fill="#fff49d" d="M32 20H44Q42 50 53 67Q34 57 32 20"/>
 <rect x="22" y="12" width="76" height="10" rx="5" fill="#ffef94"/>
 <path fill="#a94a19" d="M60 28L66 39L79 41L69 50L72 63L60 56L48 63L51 50L41 41L54 39Z"/>
 <rect x="31" y="99" width="58" height="15" rx="4" fill="#1d173c"/><rect x="45" y="103" width="30" height="6" rx="2" fill="#ffce46"/>
 <path fill="#fff8d0" d="M14 0L17 7L24 10L17 13L14 20L11 13L4 10L11 7ZM98 66L102 76L112 80L102 84L98 94L94 84L84 80L94 76Z"/></svg>`
}
const rank9=(rows,n)=>rows.filter(r=>r[1]>n).length+1
const place9=r=>r===1?'1ᵉʳ':r+'ᵉ'
const unit9=n=>n+' paf'+(n>1?'s':'')
function awards9(id){
 const results=[]
 for(const g of social?.groups||[]){
  if(!g.members[id])continue
  for(const [month,rows] of Object.entries(g.history)){
   const row=rows.find(([uid])=>uid===id)
   if(row&&row[1]>0)results.push({month,name:g.name,n:row[1],rank:rank9(rows,row[1])})
  }
 }
 return results.sort((a,b)=>b.month.localeCompare(a.month)||a.rank-b.rank)
}
function medal9(rank){return rank<=3?['🥇','🥈','🥉'][rank-1]:place9(rank)}
function profile9(u){
 const id=other||social?.id,results=awards9(id),wins=results.filter(a=>a.rank===1).length,podium=results.filter(a=>a.rank<=3).length
 const name=u?.name||me?.name||'Mon Paf'
 const joke=wins>1?'Poignet de légende':wins?'Champion de la poignée de main':podium?'À deux doigts du titre':'Le poignet qui monte'
 return `<section class="fame9"><div class="bio9">${avatar(u||me)}<div><h1>${name}</h1><span>${joke}</span></div></div>
 <div class="honors9"><div><b>${wins}</b>Titre${wins>1?'s':''}</div><div><b>${podium}</b>Podium${podium>1?'s':''}</div></div></section>
 ${summary10(u?u.days:counts(0))}
 ${u?"":hours12()}
 <details class="history9"><summary>Résultats en ligue <span>${results.length} résultat${results.length>1?'s':''}</span></summary>
 ${results.length?`<small>${u?'Ligues en commun':'Mes ligues'} · Mois terminés avec au moins un paf</small>`+results.map(r=>`<div class="award9"><span>${medal9(r.rank)}</span><div class="grow"><b>${r.name}</b><small>${mon(r.month)} · ${place9(r.rank)}</small></div><b>${unit9(r.n)}</b></div>`).join(''):'<p>La vitrine attend sa première coupe. Les résultats apparaissent à la fin du mois dans les ligues où tu peux les voir.</p>'}
 </details>`
}
function totals10(days,start='',end=today()){
 const months={},year=end.slice(0,4),month=end.slice(0,7)
 let sum=0,annual=0,first=end
 for(const [date,n] of Object.entries(days)){
  if(date<start||date>end||!n)continue
  if(date<first)first=date
  const key=date.slice(0,7)
  months[key]=(months[key]||0)+n
  sum+=n
  if(date.startsWith(year))annual+=n
 }
 const [when,record]=Object.entries(months).sort(([a,x],[b,y])=>y-x||a.localeCompare(b))[0]||['',0]
 return {monthly:months[month]||0,annual,when,record,first,sum,average:(sum/(1+(parse(end)-parse(first))/86400000)).toFixed(2).replace('.',',')}
}
function summary10(days){
 const a=totals10(days)
 return `<div class="summary10">
 <div><small>Ce mois</small><strong>${a.monthly}</strong><span>${mon(today().slice(0,7))}</span></div>
 <div><small>Cette année</small><strong>${a.annual}</strong><span>${today().slice(0,4)}</span></div>
 <div><small>Meilleur mois</small><strong>${a.record}</strong><span>${a.when?mon(a.when):'Aucun record'}</span></div>
 <div><small>Moyenne par jour</small><strong>${a.average}</strong><span>${a.sum?'Depuis le '+fmt(a.first,{dateStyle:'short'}):'Aucun paf'}</span></div>
 </div><p class="note10">Pafs du calendrier personnel · Jours à zéro inclus dans la moyenne.</p>`
}
function board(g,rows,dates={}){
 return rows.map(([id,n])=>{
 const rank=rank9(rows,n),user=social.people[id]
 if(!user)return ''
 const quip=n&&rank===1?(id===social.id?'Tu as secoué ton paf ':'A secoué son paf ')+n+' fois.':''
 const extra=[dates[id]?mon(dates[id]):'',quip].filter(Boolean).join(' · ')
 return b('person:'+id,`<span class="rank9">${n?medal9(rank):'–'}</span>${avatar(user)}<span class="name9">${user.name}${social.id===id?' <em>toi</em>':''}</span><strong>${n}</strong><span class="see9">Voir profil</span>${extra?'<small class="quip10">'+extra+'</small>':''}`,'player9 pos'+(n?rank:0)+(id===social.id?' me9':''))
 }).join('')
}
function headline9(g,rows=g.current){
 const [id,score]=rows[0]||[]
 const leaders=rows.filter(row=>row[1]===score)
 if(!score)return 'Qui va dégainer en premier ?'
 return (leaders.length>1?leaders.length+' ex æquo en tête':social.people[id].name+' en tête')+' · '+unit9(score)
}
function leagues(){
 const groups=social?.groups||[],idx=groups.findIndex(g=>g.code===league),g=groups[idx]
 const banner=(g,i,detail,rows=g.current)=>`<div class="banner9 theme${i%4}"><div><span class="flag9">${detail?[mon(g.month),'Année '+g.month.slice(0,4),'Records mensuels'][mode]:'Ligue privée'} · ${Object.keys(g.members).length} membre${Object.keys(g.members).length>1?'s':''}</span><h2>${g.name}</h2><span class="leader9">${headline9(g,rows)}</span></div>${trophy9()}</div>`
 if(g){
 const seasons=Object.keys(g.history).sort().reverse(),dates={}
 const rows=mode===0?g.current:Object.entries(g.members).map(([id,start])=>{
  const stats=totals10(social.people[id].days,start)
  if(mode===2)dates[id]=stats.when
  return [id,mode===1?stats.annual:stats.record]
 }).sort((a,b)=>b[1]-a[1])
 const table=(title,rows,dates={},help='')=>`<section class="table9"><h3>${title}</h3>${help?'<p class="note10">'+help+'</p>':''}${board(g,rows,dates)||'<p>Aucun participant ce mois-ci.</p>'}</section>`
 return `<header class="top9">${circle('back','left','Retour')}<strong>Mes ligues</strong>${circle('options','more','Options')}</header>
 ${banner(g,idx,true,rows)}
 ${tabs('mode',['Ce mois','Cette année','Meilleur mois'],mode)}
 ${table(['La course au poignet d’or','Classement '+g.month.slice(0,4),'Records sur un mois'][mode],rows,dates,['Pafs de '+mon(g.month).toLowerCase()+'.','Pafs depuis le 1ᵉʳ janvier, à partir de ton entrée dans la ligue.','Le meilleur mois de chaque membre depuis son arrivée, mois en cours inclus.'][mode])}
 <details class="history9"><summary>Depuis l’entrée dans la ligue</summary>${board(g,g.all)}</details>
 <details class="history9"><summary>Classements des mois passés</summary>${seasons.map(m=>table(mon(m),g.history[m])).join('')||'<p>La première coupe se joue à la fin du mois.</p>'}</details>
 ${b('copy:'+g.code,'Copier le code · '+g.code,'secondary')}
 <p class="small rules9">Seuls les pafs depuis l’entrée de chaque joueur comptent. Le sport reste privé. Les égalités partagent la même place.</p>`
 }
 const list=groups.map((g,i)=>b('league:'+g.code,banner(g,i,false),'card9')).join('')
 return `<header class="top9">${circle('back','left','Retour')}<h1>Ligue des Paf</h1></header>
 ${list||'<div class="banner9 theme0"><div><span class="flag9">Saison · '+mon(today().slice(0,7))+'</span><h2>Poignet d’or</h2><span class="leader9">Crée ta ligue ou rejoins tes amis.</span></div>'+trophy9()+'</div>'}
 <div class="stack">${!me?b('profile','Créer mon profil','primary'):!social?b('retry','Actualiser','primary'):b('create',icon('plus')+'Créer une ligue','primary')+b('join','Rejoindre par code','secondary')+b('retry','Actualiser','link')}<small>Ligues privées · 18+ · Tous les membres voient le calendrier des pafs. Le sport reste privé.</small></div>`
}
function render() {
  if (other && !social?.people[other]) other = "";
  main.innerHTML =
    other || page === 1 ? calendar() : page === 2 ? leagues() : page===3 ? friends() : home();
  if (other && social.friends.includes(other))
    main.innerHTML += b("remove:" + other, "Retirer de mes amis", "link");
  nav.innerHTML = ["Accueil", "Profil", "Amis", "Avatar"]
    .map((s, i) =>
      b(
        ["go:0","go:1","friends","outfit"][i],
        "<span>" + icon(["home", "calendar", "friends","user"][i]) + "</span>" + s,
        page === [0,1,3,-1][i] ? "active" : "",
      ),
    )
    .join("");
}
function retry() {
  show(
    "Connexion",
    "<p>Ton journal reste disponible hors ligne.</p>" +
      b("retry", "Réessayer", "primary"),
  );
}
let queue=Promise.resolve()
function sync(op='sync',args={}){
 const run=async()=>{
  if(!localCopy||!storageOK)return false
  const token=me?.token||localStorage.keyPaf
  if(!token||(!me&&op!=='start'))return false
  try{
   const current=counts()
   if(!localCopy.pending&&(!agrees(localCopy.base,current))&&op!=='delete'){
    commitState({...localCopy,pending:{days:current,base:localCopy.base??null,id:crypto.randomUUID()}})
   }
   const batch=op==='delete'?null:localCopy.pending
   if(batch)status11('En cours')
   const body=JSON.stringify({token,op,...args,protocol:2,batch})
   const r=await fetch('/.netlify/functions/social',{method:'POST',headers:{'Content-Type':'application/json'},body,keepalive:body.length<59000,signal:AbortSignal.timeout(15000)})
   const out=await r.json()
   if(!r.ok||(!out.deleted&&out.protocol!==2)){
    status11('À vérifier')
    if(op!=='sync'||dlg.open)error(out.error||'Mets à jour le site avant de synchroniser.')
    return false
   }
   if(out.deleted){
    commitState({log:data,player:null,base:null})
    localStorage.removeItem(portraitKey());localStorage.removeItem('keyPaf')
    social=null;other='';league='';status11('Local');render();return true
   }
   if((me&&me.token!==token)||(batch&&localCopy.pending?.id!==batch.id))return false
   const {name,face,days}=out.people[out.id]
   const sent=batch?.days||current,latest=counts(),target={...days}
   for(const d of new Set([...Object.keys(sent),...Object.keys(latest)])){
    const n=(days[d]||0)+(latest[d]||0)-(sent[d]||0)
    if(n>0)target[d]=n;else delete target[d]
   }
   const changed=!agrees(latest,target)
   const log=changed?rebuild(data,target):data
   if(batch||changed||name!==me?.name||face!==me?.face||!agrees(localCopy.base,days))
    commitState({log,player:{token,name,face},base:days})
   social=out
   localStorage.removeItem('keyPaf')
   status11(agrees(target,days)?'Sauvé':'En cours')
   if(!agrees(target,days))sync()
   if(page!==0||op!=='sync'||other||changed)render()
   else if(out.alerts.length&&!$('.badge'))$('[data-a="alerts"]')?.insertAdjacentHTML('beforeend','<i class="badge"></i>')
   return true
  }catch{
   status11('En attente')
   if(op!=='sync'||dlg.open)error('Sauvegarde en attente. Vérifie le réseau et le stockage.')
   return false
  }
 }
 const result=queue.then(run)
 queue=result.catch(()=>false)
 return result
}
function reset() {
  detail14=-1;hour12=-1;
  other = "";
  kind = 0;
  year = false;
  month = today().slice(0, 7);
  window.scrollTo(0, 0);
}
document.addEventListener("click", async (e) => {
  let el = e.target.closest("button[data-a]");
  if (!el) return;
  let [a, x] = el.dataset.a.split(":");
  if (dlg.open && !["scan"].includes(a)) $(".error").textContent = "";
  switch (a) {
    case "outfit":return studio();
    case "importAvatar":return $("#avatarFile").click();
    case "returnStudio":return wardrobe();
    
    case "gallery":case "scan":return;
    case "category":cat=+x;return wardrobe();
    case "pick":draft[cat]=+x;return wardrobe();
    case "dress":return saveLook(el);
    case "close":
      dlg.close();
      return;
    case "detail14":
      toast.style.display="none"
      reset();league="";page=1;detail14=Number(x)
      if(me)sync()
      break
    case "go":
      toast.style.display = "none";
      reset();
      league = "";
      page = +x;
      if (me && page) sync();
      break;
    case "back":
      if(detail14>=0){reset();page=0}
      else if (other) reset();
      else if(page===1 && league){reset();page=2}
      else {if(page===2&&!league)page=0;league = "";window.scrollTo(0,0)}
      break;
    case "add": {
      let id = crypto.randomUUID();
      save([...data, { id, k: +x, d: today(), t: time() }], id);
      return;
    }
    case "undo":
      if (save(data.filter((v) => v.id !== x))) msg("Ajout annulé");
      return;
    case "kind":
      kind = +x;
      break;
    case "month":
      year = false;
      month = x;
      break;
    case "today":
      month = today().slice(0, 7);
      year = false;
      break;
    case "year":
      year = !year;
      break;
    case "step": {
      let d = parse(month + "-01");
      d.setUTCMonth(d.getUTCMonth() + (year ? 12 : 1) * Number(x));
      if (
        d.getUTCFullYear() >= 1900 &&
        d.getUTCFullYear() <= +today().slice(0, 4)
      )
        month = iso(d).slice(0, 7);
      break;
    }
    case "day":
      return day(x);
    case "edit":
      return editor(x);
    case "rate":
      editing.rating = editing.rating === +x ? 0 : +x;
      return stars();
    case "unphoto":
      delete editing.img;
      return preview();
    case "save": {
      let d = $("#date").value,
        t = $("#time").value;
      if (
        !d ||
        !t ||
        d < "1900-01-01" ||
        d > today() ||
        (d === today() && t > time())
      )
        return error("Vérifie la date et l’heure.");
      month = d.slice(0, 7);
      if (
        save([...data.filter((v) => v.id !== editing.id), { ...editing, d, t }])
      )
        msg("Enregistré");
      return;
    }
    case "delete":
      if (save(data.filter((v) => v.id !== editing.id))) msg("Supprimé");
      return;
    case "backup":
    case "backupPanel":return backupPanel()
    case "showKey":
      if(!me)return
      show("Code privé",'<p>Ce code permet de prendre le contrôle du profil. Enregistre-le dans ton gestionnaire de mots de passe. Ne le partage jamais, même avec le support.</p><input readonly id="key11" aria-label="Code privé">'+b("copyKey","Copier le code","primary"))
      $("#key11").value='PS11-'+me.token
      return
    case "copyKey":
      try{await navigator.clipboard.writeText($("#key11").value);el.textContent="Copié"}catch{$("#key11").select();el.textContent="Sélectionné · Copier"}
      return
    case "checkCloud":
      el.disabled=true
      if(await sync()){backupPanel();$(".error").textContent="";$(".stack small").textContent="PafStat V14 · Totaux vérifiés en ligne"}
      el.disabled=false;return
    case "recover":return recover11(el)
    case "settings":
      return settings();
    case "profile":
      return profile();
    case "face":
      face = +x;
      return faces();
    case "register": {
      if (!me && !$("#consent").checked)
        return error("Confirme ton âge et le partage.");
      if(!storageOK)return error("Stockage indisponible sur ce navigateur.")
      if (!me && !localStorage.keyPaf)
        localStorage.keyPaf = Array.from(
          crypto.getRandomValues(new Uint8Array(32)),
          (i) => i.toString(16).padStart(2, "0"),
        ).join("");
      el.disabled = true;
      let ok = await sync(me ? "rename" : "start", {
        name: $("#name").value,
        face,
      });
      el.disabled = false;
      if (ok) {
        dlg.close();
        if(invite12)showInvite12();else if(a==="register"&&$("#consent"))backupPanel();else msg("Profil enregistré");
      }
      return;
    }
    case "shareFriend":return shareFriend12()
    case "copyInvite":
      try{await navigator.clipboard.writeText($('#shareText12').value);el.textContent='Invitation copiée'}catch{$('#shareText12').select()}
      return
    case "dismissInvite12":invite12='';dlg.close();return
    case "sendInvite12":{
      if(!invite12||!me)return
      el.disabled=true
      if(await sync('ask',{code:invite12})){invite12='';dlg.close();msg('Demande envoyée')}
      el.disabled=false;return
    }
    case "hour12":
    case "period12":
      if(a==='period12'){period12=+x;hour12=-1}else hour12=+x
      if(!other&&$('.clock12'))$('.clock12').outerHTML=hours12()
      return
    case "friends":
      dlg.close();reset();league="";page=3;toast.style.display="none"
      if(me)sync()
      break
    case "alerts":
      if (me) {
        await sync();
      }
      return alerts();
    case "retry":
      dlg.close();
      if (!(await sync())) retry();
      return;
    case "league":
      league = x;
      window.scrollTo(0,0);mode = 0;
      break;
    case "mode":
      mode = +x;
      break;
    case "person":
      dlg.close();
      reset();
      page = x === social.id ? 1 : page;
      other = x === social.id ? "" : x;
      break;
    case "copy":
      try {
        await navigator.clipboard.writeText(x);
        el.textContent = "Copié · " + x;
      } catch {
        prompt("Code à copier", x);
      }
      return;
    case "inviteNow":
      if(!me)return profile();
      if(!social){await sync();if(!social)return retry()}
      return addFriend13();
    case "ask":
    case "join":
    case "create":
      return show(
        {
          ask: "Ajouter un ami",
          join: "Rejoindre une ligue",
          create: "Créer une ligue",
        }[a],
        '<input id="field" placeholder="' +
          (a === "create"
            ? "Nom de la ligue"
            : a === "ask"
              ? "Code ami"
              : "Code de la ligue") +
          '" maxlength="30"><p>Les amis et les membres d’une même ligue voient tout ton calendrier de pafs secoués.</p>' +
          b(
            "submit:" + a,
            a === "ask" ? "Envoyer une demande" : "Valider",
            "primary",
          ),
      );
    case "submit": {
      let previous = social.groups.map((g) => g.code),
        val = $("#field").value.trim();
      el.disabled = true;
      let ok = await sync(x, { name: val, code: val });
      el.disabled = false;
      if (ok) {
        dlg.close();
        if (x === "ask") msg("Demande envoyée");
        else {
          league =
            x === "create"
              ? social.groups.find((g) => !previous.includes(g.code))?.code ||
                ""
              : val.toUpperCase();
          mode = 0;
          render();
        }
      }
      return;
    }
    case "options":
      return show(
        "Ma ligue",
        b("leave:" + league, "Quitter la ligue", "danger"),
      );
    case "accept":
    case "reject":
    case "clear":
    case "toggle":
      if (await sync(a, { code: x }))
        return ["accept", "reject"].includes(a) ? render() : alerts();
      return;
    case "remove":
    case "leave":
    case "forget":
    case "erase": {
      let t = {
        remove: "Retirer cet ami ? Une ligue commune maintient son accès.",
        leave: "Quitter la ligue et retirer tes résultats du palmarès ?",
        forget:
          "Supprimer ton profil, tes amitiés et tes résultats en ligne ? Ton journal reste ici.",
        erase:
          "Effacer définitivement toutes tes entrées et photos ? Les saisons terminées restent figées.",
      }[a];
      if (!confirm(t)) return;
      if (a === "erase") {
        save([]);
        return;
      }
      if (await sync(a === "forget" ? "delete" : a, { code: x })) {
        dlg.close();
        reset();
        league = "";
      }
      break;
    }
  }
  render();
});
dlg.addEventListener("click", (e) => {
  if (e.target === dlg && e.clientY < dlg.getBoundingClientRect().top)
    dlg.close();
});
function refresh() {
  if (document.hidden) return;
  if (daySeen !== today()) {
    daySeen = today();
    render();
  }
  if (me) sync();
}
document.addEventListener("visibilitychange", refresh);
window.addEventListener("online", refresh);
setInterval(refresh, 60000);
bootJournal();
window.addEventListener("pageshow",e=>{if(e.persisted&&localCopy)refresh()})
if ("serviceWorker" in navigator)
  navigator.serviceWorker.register("/sw.js").catch(() => {});
let touch;
main.addEventListener(
  "touchstart",
  (e) => {
    touch = e.target.closest(".grid,.year") ? e.touches[0] : null;
  },
  { passive: true },
);
main.addEventListener(
  "touchend",
  (e) => {
    if (!touch) return;
    let finish = e.changedTouches[0],
      dx = finish.clientX - touch.clientX,
      dy = finish.clientY - touch.clientY;
    touch = null;
    if (Math.abs(dx) > 55 && Math.abs(dx) > Math.abs(dy) * 1.6)
      main.querySelector('[data-a="step:' + (dx < 0 ? 1 : -1) + '"]')?.click();
  },
  { passive: true },
);
window.addEventListener("storage",e=>{
 if(e.key!==stateKey)return
 const next=readState()
 if(!next)return
 if(next.player?.token!==me?.token)social=null
 localCopy=next;data=next.log;me=next.player
 dlg.close();render()
 if(me)sync()
})
