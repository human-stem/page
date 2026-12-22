(() => {
'use strict';
const HS=window.HS=window.HS||{};
function montar(svg){
const INK='var(--tono)';
const balance=new URLSearchParams(location.search).get('balance')==='1' ? document.createElement('small') : null;
if(balance){balance.className='balance-pet';svg.after(balance)}
/* ── Mundo ─────────────────────────────────────────────
   Una mesa en y=150. El material corre a la altura y=108.
   s es la distancia a lo largo del recorrido desde la salida del cortador. */
const MESA=150, Y=108, X0=216;
const B0=120, R=6, LMAX=B0*R;      // la botella da LMAX de tira
const SN=304, K=2.5;               // la tira se vuelve filamento a mitad del bloque; 2.5 veces más largo
const SA=484;                      // fin del tramo recto (x=700)
const SP={x:840,y:92,r:56,hub:16}; // bobina
const LS=SA+147;                   // distancia hasta la bobina
const WF=3.5;                      // área por unidad de filamento enrollado
const XG=642, GR=7;                // rueda de arrastre

/* Un solo número, p (0…5), describe todo el proceso. Cada paso es un entero. */
const U=[0,150,292,372,615,1160];
const INICIO=[.38,.25,.3,.22,0];   // en qué parte de cada tramo empieza a fluir el material
/* La cámara va pegada al frente del material. Por paso: cuánto se adelanta el centro respecto al frente (negativo: el frente queda a la derecha), altura y acercamiento. */
const CAM=[[-104,124,1.35],[-116,118,1.05],[24,114,1.38],[-90,112,1.24],[-62,104,1.07],[6,95,1.6]];

const lim=(x,a=0,b=1)=>Math.min(b,Math.max(a,x));
const tramo=(a,b,x)=>{const t=lim((x-a)/(b-a));return t*t*t*(t*(6*t-15)+10)};
function frente(u){
 if(u<=SN) return X0+u;
 const q=cantidades(u);return punto(Math.min(q.cabeza,LS),radio(q.enr))[0];
}
function estado(p){
 const carga=tramo(5,6,p), acercar=tramo(6,7,p), salida=tramo(8.6,9,p);
 const altura=42*tramo(6,7,p)+46*tramo(7,8,p)+17*tramo(8,8.66,p);
 p=Math.min(p,5);
 const i=Math.min(4,Math.floor(p)), f=p-i;
 const u=U[i]+(U[i+1]-U[i])*tramo(INICIO[i],1,f);
 // el encuadre se ajusta antes de que el material fluya; mientras fluye, la cámara lo acompaña
 const c=tramo(0,Math.max(.25,INICIO[i]),f), A=CAM[i], B=CAM[i+1];
 const plano={u,cx:frente(u)+A[0]+(B[0]-A[0])*c,cy:A[1]+(B[1]-A[1])*c,cs:A[2]+(B[2]-A[2])*c,
  cor:tramo(0,.3,p),base:tramo(.16,.42,p),boq:tramo(1,1.28,p),cal:tramo(1.15,1.95,p),
  rod:tramo(2,2.28,p),bob:tramo(3,3.25,p)};
 plano.cx+=(957-plano.cx)*carga+93*acercar;
 plano.cy+=(79-plano.cy)*carga+4*acercar;
 plano.cs+=(1.01-plano.cs)*carga+.15*acercar+.05*salida;
 return {...plano,carga,altura,salida};
}


svg.innerHTML=`
<defs>
 <clipPath id="sobreMesa"><rect x="-500" y="-400" width="2000" height="${MESA+400}"/></clipPath>
 <clipPath id="antesCorte"><rect x="-500" y="0" width="696" height="200"/></clipPath>
 <pattern id="vetas" width="40" height="6" patternUnits="userSpaceOnUse"><path d="M0 2.5 C10 1.5 18 3.5 40 2.5" fill="none" stroke="#c9a978" stroke-width=".5"/></pattern>
</defs>
<g id="mundo">
 <rect x="-300" y="${MESA}" width="1500" height="8" fill="#d2e6ee"/>
 <line x1="-300" y1="${MESA}" x2="1200" y2="${MESA}" stroke="${INK}" stroke-opacity=".35" stroke-width=".9"/>
 <g fill="#000">
  <ellipse id="sBot" cy="${MESA+.8}" rx="80" ry="2.2" fill-opacity=".08"/>
  <ellipse id="sCor" cx="206" cy="${MESA+.8}" rx="34" ry="2" fill-opacity=".08"/>
  <ellipse id="sBoq" cx="548" cy="${MESA+.8}" rx="54" ry="2" fill-opacity=".08"/>
  <ellipse id="sRod" cx="642" cy="${MESA+.8}" rx="26" ry="2" fill-opacity=".08"/>
  <ellipse id="sBob" cx="840" cy="${MESA+.8}" rx="40" ry="2.2" fill-opacity=".08"/>
 </g>

 <!-- soporte de la bobina -->
 <g clip-path="url(#sobreMesa)"><g id="gSoporte">
  <path d="M812 150 L834 96 H846 L868 150" fill="#dfe7ea" stroke="${INK}" stroke-width="1" stroke-linejoin="round"/>
  <path d="M822 150 L838 110 H842 L858 150 Z" fill="#c9d6db"/>
 </g></g>

 <!-- botella -->
 <g id="botella">
  <g clip-path="url(#antesCorte)">
   <rect id="cuerpo" y="106" height="44" fill="#f1f9fb" stroke="${INK}" stroke-width="1.2"/>
   <g id="paredes" stroke="${INK}" stroke-opacity=".22" stroke-width=".6"><line id="pa" y1="108.3" y2="108.3"/><line id="pb" y1="147.7" y2="147.7"/></g>
   <g id="ranuras" fill="none" stroke="${INK}" stroke-opacity=".3" stroke-width=".7"></g>
   <rect id="brillo" y="111.5" height="2.6" rx="1.3" fill="#fff"/>
   <rect id="brillo2" y="141.5" height="1.2" rx=".6" fill="#fff" fill-opacity=".8"/>
  </g>
  <path id="borde" fill="none" stroke="${INK}" stroke-width="1" stroke-opacity=".7"/>
  <path id="hombro" fill="#f1f9fb" stroke="${INK}" stroke-width="1.2" stroke-linejoin="round"/>
  <path id="anilloH" fill="none" stroke="${INK}" stroke-opacity=".3" stroke-width=".7"/>
  <rect id="collar" y="115.5" width="2.6" height="25" rx="1" fill="#e6f3f6" stroke="${INK}" stroke-width=".9"/>
  <path id="rosca" fill="none" stroke="${INK}" stroke-width=".7" stroke-opacity=".55"/>
 </g>

 <!-- tira y filamento -->
 <g id="tira"><rect id="tiraR" y="${Y-3}" height="6" fill="#f5fbfc" stroke="${INK}" stroke-width=".9"/><rect id="tiraB" y="${Y-1.6}" height="1" fill="#fff"/></g>
 <path id="fil" fill="none" stroke="#2f80a4" stroke-width="2.3" stroke-linecap="round"/>
 <path id="filB" fill="none" stroke="#bfe3ef" stroke-width=".7" stroke-linecap="round"/>

 <!-- cortador de botellas: tabla, escuadra, arandelas, navaja y tuerca de mariposa -->
 <g clip-path="url(#sobreMesa)"><g id="gCor">
  <path d="M244 138 L248 ${MESA} H294 L298 138" fill="#eef3f5" stroke="${INK}" stroke-width=".9" stroke-linejoin="round"/>
  <rect x="172" y="143" width="66" height="7" rx="1.2" fill="#e8d3ad" stroke="${INK}" stroke-width=".9"/>
  <rect x="172" y="143" width="66" height="7" fill="url(#vetas)"/>
  <g fill="#cfd8dc" stroke="${INK}" stroke-width=".6"><circle cx="180" cy="146.5" r="1.6"/><circle cx="230" cy="146.5" r="1.6"/></g>
  <path d="M179 145.6 L181 147.4 M229 145.6 L231 147.4" stroke="${INK}" stroke-width=".5"/>
  <path d="M199 143 V113 H214 V143" fill="#dde5e8" stroke="${INK}" stroke-width="1" stroke-linejoin="round"/>
  <line x1="202" y1="116" x2="202" y2="141" stroke="#fff" stroke-width="1"/>
  <rect x="205.6" y="86" width="2.2" height="58" fill="#b7c3c8" stroke="${INK}" stroke-width=".5"/>
  <g stroke="${INK}" stroke-width=".55">
   <rect x="200" y="111" width="14" height="2" rx=".6" fill="#f3f6f7"/>
   <rect x="200" y="97" width="14" height="2" rx=".6" fill="#f3f6f7"/><rect x="200" y="99" width="14" height="2" rx=".6" fill="#e4eaec"/><rect x="200" y="101" width="14" height="2" rx=".6" fill="#f3f6f7"/>
  </g>
  <path d="M188 104.8 L194 103.2 H214 V104.8 Z" fill="#c8d1d5" stroke="#4f5e65" stroke-width=".6" stroke-linejoin="round"/>
  <path d="M199 103.4 L197.6 104.8 M205 103.3 L203.6 104.8 M211 103.3 L209.6 104.8" stroke="#8b989e" stroke-width=".4"/>
  <path d="M202 93 H211.4 L212.6 95 H200.8 Z" fill="#cfd8dc" stroke="${INK}" stroke-width=".6"/>
  <path d="M206.7 93 C203 92 199 89.5 199.4 87.4 C202 87.6 205 89.6 206.7 91 C208.4 89.6 211.4 87.6 214 87.4 C214.4 89.5 210.4 92 206.7 93 Z" fill="#dfe6e9" stroke="${INK}" stroke-width=".7" stroke-linejoin="round"/>
  <g transform="translate(222 125)"><circle r="6" fill="#e9eef0" stroke="${INK}" stroke-width=".8"/><circle r="4" fill="none" stroke="${INK}" stroke-width=".4"/><circle r="2" fill="#cfd8dc" stroke="${INK}" stroke-width=".5"/></g>
 </g></g>
 <path id="base" fill="#f1f9fb" stroke="${INK}" stroke-width="1.2" stroke-linejoin="round"/>

 <!-- bloque calefactor con boquilla de latón y controlador -->
 <g clip-path="url(#sobreMesa)"><g id="gBoq">
  <rect x="512" y="146" width="28" height="4" rx="1" fill="#dfe7ea" stroke="${INK}" stroke-width=".8"/>
  <rect x="518" y="126" width="16" height="20" fill="#d7dfe2" stroke="${INK}" stroke-width=".8"/>
  <path d="M521.5 127 V145 M530.5 127 V145" stroke="#b1bec3" stroke-width=".8"/>
  <rect x="508" y="121" width="36" height="5" rx="1" fill="#e3e9eb" stroke="${INK}" stroke-width=".8"/>
  <rect x="497" y="102" width="7" height="12" rx="1.2" fill="#fbfdfd" stroke="${INK}" stroke-width=".8"/>
  <rect id="bloque" x="504" y="95" width="32" height="26" rx="1.6" stroke="${INK}" stroke-width="1.1"/>
  <g fill="#fff" stroke="${INK}" stroke-width=".55"><circle cx="509" cy="99.5" r="1.5"/><circle cx="531" cy="99.5" r="1.5"/></g>
  <circle cx="512" cy="115" r="3.6" fill="#c9d1d4" stroke="${INK}" stroke-width=".7"/><circle cx="512" cy="115" r="1.5" fill="#9aa7ad"/>
  <circle cx="528" cy="115.5" r="1.4" fill="#e9eef0" stroke="${INK}" stroke-width=".5"/>
  <path d="M536 101 H541.5 L542.6 103 V113 L541.5 115 H536 Z" fill="#d8ad55" stroke="#7a5b1c" stroke-width=".7" stroke-linejoin="round"/>
  <path d="M536 104.5 H542.6 M536 111.5 H542.6" stroke="#a88334" stroke-width=".5"/>
  <path d="M542.6 103.8 L548 106.6 V109.4 L542.6 112.2 Z" fill="#e2bb68" stroke="#7a5b1c" stroke-width=".7" stroke-linejoin="round"/>
  <path d="M510 118 C504 128 500 138 504 ${MESA}" fill="none" stroke="#c4473b" stroke-width="1"/>
  <path d="M513.5 118 C509 129 507 139 510 ${MESA}" fill="none" stroke="#2c3338" stroke-width="1"/>
  <path d="M528.5 117 C536 126 552 131 560 140" fill="none" stroke="#8a969b" stroke-width=".6"/>
  <g transform="translate(556 124)">
   <rect width="40" height="26" rx="2.5" fill="#26333b" stroke="${INK}" stroke-width=".8"/>
   <rect x="5" y="4.5" width="30" height="11" rx="1" fill="#1a0f0d"/>
   <text id="temp" x="20" y="13.3" text-anchor="middle" fill="#ff6a45" font-size="8.4" font-family="ui-monospace,Menlo,Consolas,monospace" font-weight="700">25°</text>
   <g fill="#9fb0b7"><circle cx="11" cy="20.5" r="1.6"/><circle cx="20" cy="20.5" r="1.6"/><circle cx="29" cy="20.5" r="1.6"/></g>
  </g>
 </g></g>

 <!-- jalador: motor paso a paso, rueda dentada y rodamiento con resorte -->
 <g clip-path="url(#sobreMesa)"><g id="gRod">
  <rect x="620" y="146" width="44" height="4" rx="1" fill="#dfe7ea" stroke="${INK}" stroke-width=".8"/>
  <rect x="630" y="131" width="24" height="15" fill="#d7dfe2" stroke="${INK}" stroke-width=".8"/>
  <rect x="625" y="98" width="34" height="34" rx="3" fill="#3b4b54" stroke="${INK}" stroke-width=".8"/>
  <rect x="627.5" y="100.5" width="29" height="29" rx="2" fill="none" stroke="#56686f" stroke-width=".8"/>
  <g fill="#8c9ba1"><circle cx="629.5" cy="102.5" r="1.3"/><circle cx="654.5" cy="102.5" r="1.3"/><circle cx="629.5" cy="127.5" r="1.3"/><circle cx="654.5" cy="127.5" r="1.3"/></g>
  <path d="M630 95 L655 91.6" stroke="#cfd8dc" stroke-width="3.4" stroke-linecap="round"/>
  <circle cx="630" cy="95" r="1.4" fill="#8c9ba1"/>
  <rect x="650" y="80" width="8" height="3" rx=".8" fill="#cfd8dc" stroke="${INK}" stroke-width=".5"/>
  <path d="M654 83 l-2 1.4 l4 1.4 l-4 1.4 l4 1.4 l-4 1.4 l2 .8" fill="none" stroke="#8c9ba1" stroke-width=".8" stroke-linejoin="round"/>
  <g id="rueda" transform="translate(${XG} ${Y+GR})"><g id="dientes"></g><circle r="4.6" fill="#d8ad55" stroke="#7a5b1c" stroke-width=".5"/><circle r="1.4" fill="#5c4618"/></g>
  <g id="loco" transform="translate(${XG} ${Y-6.6})"><circle r="6.6" fill="#e9eef0" stroke="${INK}" stroke-width=".7"/><g id="marcaLoco"><circle r="4.2" fill="none" stroke="${INK}" stroke-width=".4"/><path d="M0 -4.2 V-6" stroke="${INK}" stroke-width=".6"/></g><circle r="1.6" fill="#cfd8dc" stroke="${INK}" stroke-width=".4"/></g>
 </g></g>

 <!-- bobina -->
 <g clip-path="url(#sobreMesa)"><g id="gBob">
  <circle id="enrollado" cx="${SP.x}" cy="${SP.y}" fill="#a3d2e2"/>
  <g id="vueltas" fill="none" stroke="#6eaac0" stroke-width=".45"></g>
  <g id="giro">
   <path id="ala" fill="#f6f9fa" fill-opacity=".93" fill-rule="evenodd" stroke="${INK}" stroke-width="1.1"/>
   <circle cx="${SP.x}" cy="${SP.y}" r="${SP.r-2.5}" fill="none" stroke="${INK}" stroke-opacity=".3" stroke-width=".5"/>
   <circle cx="${SP.x}" cy="${SP.y}" r="${SP.hub}" fill="#eef3f5" stroke="${INK}" stroke-width="1"/>
   <circle cx="${SP.x}" cy="${SP.y}" r="${SP.hub-5}" fill="none" stroke="${INK}" stroke-opacity=".35" stroke-width=".5"/>
   <circle cx="${SP.x}" cy="${SP.y}" r="4" fill="#cfd8dc" stroke="${INK}" stroke-width=".7"/>
   <rect x="${SP.x-1}" y="${SP.y-14}" width="2" height="6" rx="1" fill="#b7c3c8"/>
  </g>
 </g></g>
<g clip-path="url(#sobreMesa)">
 <g id="impresora" transform="translate(1050 0)" stroke="currentColor" fill="#dde4e7" stroke-width="1">
  <ellipse cy="150" rx="92" ry="3" fill="currentColor" opacity=".1" stroke="none"/>
  <path fill="#3b4b54" d="M-78 145V6H78V145H69V15H-69V145Z"/>
  <path d="M-73 15V138M73 15V138M-69 10H69" stroke="#b7c3c8"/>
  <rect x="-84" y="141" width="168" height="9" rx="2"/>
  <rect x="-63" y="135" width="126" height="6" fill="#3b4b54"/>
  <path d="M-63 135H63" stroke="#d8ad55" stroke-width="2"/>
  <rect x="48" y="143" width="20" height="5" rx="1" fill="#26333b"/>
  <path id="avance" d="M50 145.5h16" stroke="#a3d2e2" stroke-width="2" pathLength="1" stroke-dasharray="1"/>
  <g transform="translate(0 135)">
   <clipPath id="capasPet"><rect id="limitePet" x="-55" width="95" height="106"/></clipPath>
   <g clip-path="url(#capasPet)"><g fill="#a3d2e2" stroke="currentColor" stroke-width="1.15" stroke-linejoin="round">
  <path d="M-17 0v-12l-7-17v-20q0-6 6-6h35q6 0 6 6v22l-7 15V0Z"/>
  <path d="M-17-12h33M-17-6h33M-12-43l5 22h12l9-22Z" fill="#e4f2f7"/>
  <g transform="translate(-20 -27) rotate(-39)">
   <rect x="-5" y="-21" width="10" height="23" rx="4"/><rect x="-5" y="-36" width="10" height="16" rx="4"/>
   <circle cy="-20" r="2" fill="white"/>
  </g>
  <g transform="translate(-18 -52)">
   <rect x="-5" y="-44" width="10" height="47" rx="5"/>
   <path d="M-5 -14h10M-5 -29h10" stroke-width="2"/>
   <circle r="3.3" fill="#f5fbfc"/><circle r="1.2" fill="currentColor"/>
  </g>
  <g transform="translate(-6 -52)">
   <rect x="-5" y="-53" width="10" height="56" rx="5"/>
   <path d="M-5 -17h10M-5 -35h10" stroke-width="2"/>
   <circle r="3.3" fill="#f5fbfc"/><circle r="1.2" fill="currentColor"/>
  </g>
  <g transform="translate(6 -52)">
   <rect x="-5" y="-48" width="10" height="51" rx="5"/>
   <path d="M-5 -16h10M-5 -32h10" stroke-width="2"/>
   <circle r="3.3" fill="#f5fbfc"/><circle r="1.2" fill="currentColor"/>
  </g>
  <g transform="translate(18 -52)">
   <rect x="-5" y="-37" width="10" height="40" rx="5"/>
   <path d="M-5 -12h10M-5 -24h10" stroke-width="2"/>
   <circle r="3.3" fill="#f5fbfc"/><circle r="1.2" fill="currentColor"/>
  </g>
 </g></g>
  </g>
  <g id="ejePet">
   <rect x="-79" y="-20" width="158" height="6" rx="1"/>
   <path d="M-68-17H68" stroke="#9aa7ad"/>
   <g id="cabezalPet">
    <rect x="-11" y="-24" width="22" height="17" rx="2" fill="#3b4b54"/>
    <circle cy="-16" r="6" fill="#cfd8dc"/><circle cy="-16" r="3" fill="#3b4b54"/>
    <path d="M-4-7H4V-4L0 0L-4-4Z" fill="#d8ad55"/>
   </g>
  </g>
 </g>
</g>
<path id="alimentacion" stroke="#2f80a4" stroke-width="2.3" fill="none" pathLength="1" stroke-dasharray="1"/>
</g>`;
const $=id=>svg.querySelector('#'+id);
const NS='http://www.w3.org/2000/svg';
const nuevo=(tag,at,padre)=>{const e=document.createElementNS(NS,tag);for(const k in at)e.setAttribute(k,at[k]);padre.append(e);return e};

// ranuras del panel de etiqueta (se mueven con la botella)
const ranuras=[14,17.5,B0-17.5,B0-14,B0/2].map(()=>nuevo('path',{},$('ranuras')));
// dientes de la rueda
for(let i=0;i<14;i++){const a=i/14*Math.PI*2;nuevo('rect',{x:-.9,y:-GR,width:1.8,height:2.6,rx:.4,fill:'#c79a43',transform:`rotate(${a*180/Math.PI})`},$('dientes'))}
nuevo('circle',{r:GR-1.6,fill:'#d8ad55',stroke:'#7a5b1c','stroke-width':.5},$('dientes'));
// ala de la bobina con seis ventanas
{const {x,y,r}=SP;let d=`M${x+r} ${y} A${r} ${r} 0 1 0 ${x-r} ${y} A${r} ${r} 0 1 0 ${x+r} ${y} Z`;
 for(let i=0;i<6;i++){const a0=i*Math.PI/3+.16,a1=(i+1)*Math.PI/3-.16,r0=22,r1=48;
  const P=(rr,a)=>`${x+rr*Math.cos(a)} ${y+rr*Math.sin(a)}`;
  d+=` M${P(r0,a0)} L${P(r1,a0)} A${r1} ${r1} 0 0 1 ${P(r1,a1)} L${P(r0,a1)} A${r0} ${r0} 0 0 0 ${P(r0,a0)} Z`}
 $('ala').setAttribute('d',d)}

const mezcla=(a,b,t)=>{const p=h=>[1,3,5].map(i=>parseInt(h.substr(i,2),16));const A=p(a),B=p(b);
 return '#'+A.map((v,i)=>Math.round(v+(B[i]-v)*t).toString(16).padStart(2,'0')).join('')};
const radio=enr=>Math.sqrt(SP.hub*SP.hub+enr*WF/Math.PI);
function cantidades(u){
 const cola=Math.max(0,u-LMAX);
 const cabeza=SN+K*Math.max(0,u-SN), colaF=SN+K*Math.max(0,cola-SN);
 return {cuerpo:Math.max(0,B0-u/R),tiraA:cola,tiraB:Math.min(u,SN),cabeza,colaF,
  enr:Math.max(0,cabeza-LS)-Math.max(0,colaF-LS)};
}
// recorrido del filamento: recto hasta x=700, luego una curva con algo de comba hasta la parte alta de la bobina
function curva(r){const A=[X0+SA,Y],T=[SP.x-6,SP.y-r+.5],C=[(A[0]+T[0])/2,Math.max(A[1],T[1])+7];return {A,T,C}}
function punto(s,r){
 if(s<=SA) return [X0+s,Y];
 const {A,T,C}=curva(r),L=Math.hypot(T[0]-A[0],T[1]-A[1])*1.03,t=lim((s-SA)/L),m=1-t;
 return [m*m*A[0]+2*m*t*C[0]+t*t*T[0],m*m*A[1]+2*m*t*C[1]+t*t*T[1]];
}

function pintar(S){
 const q=cantidades(S.u);
 // La misma altura dirige el recorte, el cabezal y el consumo de la bobina.
 const h=S.altura, impreso=h/105;
 const gastado=(.08*S.carga+.92*impreso)*q.enr;
 q.enr-=gastado;
 const x=(h<12?15:h<55?22:18)*Math.sin(h*1.3)*(1-S.salida)+48*S.salida;
 const y=135-h-4*S.salida;
 $('impresora').setAttribute('transform','translate(1050 '+(1-S.carga)*152+')');
 $('limitePet').setAttribute('y',-h);
 $('ejePet').setAttribute('transform','translate(0 '+y+')');
 $('cabezalPet').setAttribute('transform','translate('+x+' 0)');
 $('avance').setAttribute('stroke-dashoffset',1-impreso);
 const feed=$('alimentacion');
 feed.style.display=S.carga?'':'none';
 feed.setAttribute('d',`M840 ${92-radio(q.enr)} Q965 0 ${1050+x} ${y-24+(1-S.carga)*152}`);
 feed.setAttribute('stroke-dashoffset',1-tramo(.45,1,S.carga));
 $('mundo').setAttribute('transform',`translate(${180-S.cx*S.cs} ${100-S.cy*S.cs}) scale(${S.cs})`);
 // botella: el plano de corte queda fijo en x=196 y la botella avanza hacia el cortador
 const xR=196,xL=xR-q.cuerpo;
 $('cuerpo').setAttribute('x',xL);$('cuerpo').setAttribute('width',q.cuerpo);
 ['pa','pb'].forEach(id=>{$(id).setAttribute('x1',xL+1);$(id).setAttribute('x2',xR)});
 [14,17.5,B0-17.5,B0-14,B0/2].forEach((d,i)=>{const x=xL+d;ranuras[i].setAttribute('d',x<xR?`M${x} 106.6 Q${x+1.2} 128 ${x} 149.4`:'')});
 $('brillo').setAttribute('x',xL+5);$('brillo').setAttribute('width',Math.max(0,q.cuerpo-9));
 $('brillo2').setAttribute('x',xL+8);$('brillo2').setAttribute('width',Math.max(0,q.cuerpo-16));
 // el corte en espiral deja el borde inclinado lo que mide la tira
 const corte=S.base>.5&&q.cuerpo>0;
 $('borde').setAttribute('d',corte?`M${xR} 106 L${xR-6} 150`:'');
 $('hombro').setAttribute('d',`M${xL} 106 C${xL-13} 106 ${xL-19} 119.5 ${xL-27} 119.5 H${xL-49} Q${xL-50.4} 128 ${xL-49} 136.5 H${xL-27} C${xL-19} 136.5 ${xL-13} 150 ${xL} 150 Z`);
 $('anilloH').setAttribute('d',`M${xL-8} 107.6 Q${xL-6.5} 128 ${xL-8} 148.4`);
 $('collar').setAttribute('x',xL-39.6);
 $('rosca').setAttribute('d',`M${xL-42} 120 L${xL-44} 136 M${xL-45} 120 L${xL-47} 136`);
 $('sBot').setAttribute('cx',xL+q.cuerpo/2-14);$('sBot').setAttribute('rx',q.cuerpo/2+30);
 // base petaloide: se separa y cae a la bandeja
 const b=S.base,bx=196+(271-196)*b,by=128+(149-128)*b-34*Math.sin(Math.PI*b);
 $('base').setAttribute('d','M0 -22 C5 -22 7 -18 8.2 -13 C10.4 -11 10.4 -6 8.6 -4 C10.6 -1.6 10.6 2.6 8.6 5 C10.4 7 10.4 11.6 8.2 13.6 C7 18 5 22 0 22 Z');
 $('base').setAttribute('transform',`translate(${bx} ${by}) rotate(${-90*b})`);
 // tira
 const largo=Math.max(0,q.tiraB-q.tiraA);
 for(const id of ['tiraR','tiraB']){$(id).setAttribute('x',X0+q.tiraA);$(id).setAttribute('width',largo)}
 $('tiraB').setAttribute('width',Math.max(0,largo-2));
 $('tira').style.display=largo>.2?'':'none';
 // filamento
 const r=radio(q.enr), a=Math.max(SN,q.colaF), z=Math.min(q.cabeza,LS);
 if(z>a+.2){const n=Math.max(2,Math.ceil((z-a)/6)),pts=[];for(let i=0;i<=n;i++)pts.push(punto(a+(z-a)*i/n,r));
  const d='M'+pts.map(p=>p[0].toFixed(2)+' '+p[1].toFixed(2)).join(' L');$('fil').setAttribute('d',d);$('filB').setAttribute('d',d);
  $('fil').style.display=$('filB').style.display=''}
 else { for(const id of ['fil','filB']){$(id).style.display='none';$(id).setAttribute('d','')} }
 // herramientas: suben desde la mesa
 const subir=(id,v,h)=>$(id).setAttribute('transform',`translate(0 ${(1-v)*h})`);
 subir('gCor',S.cor,70);subir('gBoq',S.boq,64);subir('gRod',S.rod,76);subir('gBob',S.bob,152);subir('gSoporte',S.bob,62);
 [['sCor',S.cor],['sBoq',S.boq],['sRod',S.rod],['sBob',S.bob]].forEach(([id,v])=>$(id).setAttribute('opacity',v));
 // calor: el aluminio se entibia y el controlador sube a 220 °C
 $('bloque').setAttribute('fill',mezcla('#dde4e7','#ecd2bd',S.cal));
 $('temp').textContent=Math.round(25+195*S.cal)+'°';
 // la rueda y el rodamiento giran lo que avanza el filamento entre ellos
 const pasa=Math.max(0,q.cabeza-(XG-X0))-Math.max(0,q.colaF-(XG-X0)), ang=pasa/GR*180/Math.PI;
 $('rueda').setAttribute('transform',`translate(${XG} ${Y+GR}) rotate(${ang})`);
 $('marcaLoco').setAttribute('transform',`rotate(${-ang*GR/6.6})`);
 // bobina
 $('enrollado').setAttribute('r',r);$('enrollado').style.display=q.enr>.5?'':'none';
 const v=$('vueltas');v.textContent='';
 for(let rr=SP.hub+2.2;rr<r-.6;rr+=2.2)nuevo('circle',{cx:SP.x,cy:SP.y,r:rr},v);
 $('giro').setAttribute('transform',`rotate(${-q.enr/((SP.hub+r)/2)*180/Math.PI} ${SP.x} ${SP.y})`);
 // balance
 const bot=q.cuerpo/B0*100, fil=Math.max(0,z-a)/K/LMAX*100, bob=q.enr/K/LMAX*100;
 if(balance) balance.textContent=`botella ${bot.toFixed(0)}% · tira ${Math.max(0,100-bot-fil-bob-gastado/K/LMAX*100).toFixed(0)}% · filamento ${fil.toFixed(0)}% · bobina ${bob.toFixed(0)}%` + (S.carga ? ` · impresora ${(gastado/K/LMAX*100).toFixed(0)}%` : "");
}

/* ── Movimiento: un resorte con amortiguamiento crítico lleva p hacia el paso elegido.
   Si se pulsa a medio camino, sigue desde donde va, sin saltos de velocidad. */
const reducir=matchMedia('(prefers-reduced-motion: reduce)');
let p=0,vel=0,meta=0,anim=0,antes=0;
const W=3.3;
function pausa(){
 cancelAnimationFrame(anim);
 anim=0;
}
function continuar(){
 if(!anim && p!==meta) ir(meta,false);
}
function correr(ahora){
 const dt=Math.min(.05,(ahora-antes)/1000);antes=ahora;
 const acc=W*W*(meta-p)-2*W*vel; vel+=acc*dt; p+=vel*dt;
 if(Math.abs(meta-p)<4e-4&&Math.abs(vel)<4e-3){p=meta;vel=0;anim=0}
 pintar(estado(p));
 if(anim) anim=requestAnimationFrame(correr);
}
function ir(n,salto){
 meta=n;
 if(salto||reducir.matches){cancelAnimationFrame(anim);anim=0;p=n;vel=0;pintar(estado(p));return}
 if(!anim){antes=performance.now();anim=requestAnimationFrame(correr)}
}


Object.assign(HS.escenaPet,{ir,pausa,continuar});
ir(0,true);
}
HS.escenaPet={montar};
})();
