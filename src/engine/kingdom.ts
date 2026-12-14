// Mesin 3D kerajaan (Three.js). Dipindahkan dari versi standalone, jadi diberi ts-nocheck.
// @ts-nocheck
import * as THREE from "three";
import { ME, UI, D, SEC, SONGS, PHOTO } from "../data/content";
const S=ME.stations,$=id=>document.getElementById(id),seen=new Set();
let openI=-1,lang='en',qTab=0;
const cur=i=>Object.assign({},S[i],D[lang][i]);
function applyLang(){const u=UI[lang];document.documentElement.lang=lang==='jp'?'ja':lang;
  $('rl').textContent=u.role;$('hint').textContent=(document.body.classList.contains('touch')||matchMedia('(pointer:coarse)').matches)&&u.hintT?u.hintT:u.hint;$('introt').textContent=u.intro;$('tag').textContent=u.tag;$('g-t').textContent=u.gT;$('g-l').innerHTML=u.gS.map(x=>`<li>${x}</li>`).join('');$('g-go').textContent=u.gGo;$('g-skip').textContent=u.gSkip;updateNext();$('kick').textContent=u.kick;$('cls').textContent=u.cls;$('chips').replaceChildren(...u.chips.map(c=>{const l=document.createElement('li');l.textContent=c;return l}));$('go').textContent=u.go;$('x').setAttribute('aria-label',u.close);
  document.querySelectorAll('#seg-lang button').forEach(e=>e.classList.toggle('on',e.dataset.l===lang));
  $('st-t').textContent=u.st;$('st-gyro').textContent=u.gyro;document.querySelector('#seg-gyro [data-y="1"]').textContent=u.on;document.querySelector('#seg-gyro [data-y="0"]').textContent=u.off;
  document.querySelectorAll('#seg-gyro button').forEach(b=>b.classList.toggle('on',(b.dataset.y==='1')===gyroOn));
  const nm=lang==='jp'?'横尾 有屋':'Ariya Yokoo';$('nm').textContent=nm;$('in').textContent=nm;$('st-lang').textContent=u.lang;$('st-gfx').textContent=u.gfx;$('st-welcome').textContent=u.welc;$('backt').textContent=u.back;
  document.querySelector('#seg-gfx [data-g="low"]').textContent=u.low;document.querySelector('#seg-gfx [data-g="high"]').textContent=u.high;
  $('st-desc').textContent=gfx==='low'?u.dlow:u.dhigh;
  navBuild();labels();
  if(lang==='jp'&&document.fonts)document.fonts.load('32px DotGothic16',D.jp.map(x=>x.label).join('')).then(labels).catch(()=>{});
  if(openI>-1)render(openI);else if(secOpen)showSecret();const sq=SEC[lang];$('sechipt').textContent=sq.chip;$('sa-t').textContent=sq.all;$('sa-q').textContent=sq.q;$('sa-yes').textContent=sq.yes;$('sa-no').textContent=sq.no}

$('nm').textContent=ME.name;$('in').textContent=ME.name;
let introOff=false;const start=()=>{if(introOff)return;introOff=true;$('intro').classList.add('off');startEnter()};
$('go').onclick=start;$('intro').addEventListener('wheel',start,{passive:true});let ty0=0;$('intro').addEventListener('touchstart',e=>{ty0=e.touches[0].clientY},{passive:true});$('intro').addEventListener('touchend',e=>{if(ty0-e.changedTouches[0].clientY>50)start()});addEventListener('keydown',e=>{if(e.key==='Enter')start()});
/* onboarding di dalam kota: kartu quest + tombol "selanjutnya" di HUD */
var guided=false;
function updateNext(){const u=UI[lang],b=$('next');if(!b)return;const i=S.findIndex((_,k)=>!seen.has(k));if(i<0){b.textContent=u.done;b.classList.add('done');b.onclick=null}else{b.classList.remove('done');b.textContent=u.nx+' '+cur(i).label+' →';b.onclick=()=>{hideGuide();goTo(i)}}}
/* kartu quest tampil di tengah sebagai jendela wajib: semua kontrol lain terkunci sampai salah satu tombolnya ditekan */
let guideOn=false,guideAt=0;const LOCK=()=>['c','nav','back','gear','sechip','settings','joy'].map($).concat([...document.querySelectorAll('.hud')]).filter(Boolean);
function lockUI(on){LOCK().forEach(el=>{if(on)el.setAttribute('inert','');else el.removeAttribute('inert')});document.body.classList.toggle('guiding',on);$('guidebd').classList.toggle('on',on)}
function showGuide(){if(guided)return;guided=true;guideOn=true;guideAt=performance.now();for(const k in keys)keys[k]=false;joy.x=joy.y=0;target=null;drag=null;closeS();lockUI(true);$('guide').classList.add('on');setTimeout(()=>{try{$('g-go').focus({preventScroll:true})}catch(_){}},350)}
function hideGuide(){guideOn=false;for(const k in keys)keys[k]=false;lockUI(false);$('guide').classList.remove('on')}
/* tap untuk melewati animasi gerbang tidak boleh ikut menekan tombol kartu yang baru muncul */
const guideReady=()=>performance.now()-guideAt>600;
$('g-go').onclick=()=>{if(!guideReady())return;hideGuide();goTo(0);navFade();navNudge()};$('g-skip').onclick=()=>{if(!guideReady())return;hideGuide();navFade();navNudge()};
/* kontak: semua baris berupa link -> tampil sebagai tombol besar dengan ikon */
/* logo asli tiap aplikasi (path SVG dari simple-icons, CC0) */
const SIP={"gmail": "M24 5.457v13.909c0 .904-.732 1.636-1.636 1.636h-3.819V11.73L12 16.64l-6.545-4.91v9.273H1.636A1.636 1.636 0 0 1 0 19.366V5.457c0-2.023 2.309-3.178 3.927-1.964L5.455 4.64 12 9.548l6.545-4.91 1.528-1.145C21.69 2.28 24 3.434 24 5.457z", "instagram": "M7.0301.084c-1.2768.0602-2.1487.264-2.911.5634-.7888.3075-1.4575.72-2.1228 1.3877-.6652.6677-1.075 1.3368-1.3802 2.127-.2954.7638-.4956 1.6365-.552 2.914-.0564 1.2775-.0689 1.6882-.0626 4.947.0062 3.2586.0206 3.6671.0825 4.9473.061 1.2765.264 2.1482.5635 2.9107.308.7889.72 1.4573 1.388 2.1228.6679.6655 1.3365 1.0743 2.1285 1.38.7632.295 1.6361.4961 2.9134.552 1.2773.056 1.6884.069 4.9462.0627 3.2578-.0062 3.668-.0207 4.9478-.0814 1.28-.0607 2.147-.2652 2.9098-.5633.7889-.3086 1.4578-.72 2.1228-1.3881.665-.6682 1.0745-1.3378 1.3795-2.1284.2957-.7632.4966-1.636.552-2.9124.056-1.2809.0692-1.6898.063-4.948-.0063-3.2583-.021-3.6668-.0817-4.9465-.0607-1.2797-.264-2.1487-.5633-2.9117-.3084-.7889-.72-1.4568-1.3876-2.1228C21.2982 1.33 20.628.9208 19.8378.6165 19.074.321 18.2017.1197 16.9244.0645 15.6471.0093 15.236-.005 11.977.0014 8.718.0076 8.31.0215 7.0301.0839m.1402 21.6932c-1.17-.0509-1.8053-.2453-2.2287-.408-.5606-.216-.96-.4771-1.3819-.895-.422-.4178-.6811-.8186-.9-1.378-.1644-.4234-.3624-1.058-.4171-2.228-.0595-1.2645-.072-1.6442-.079-4.848-.007-3.2037.0053-3.583.0607-4.848.05-1.169.2456-1.805.408-2.2282.216-.5613.4762-.96.895-1.3816.4188-.4217.8184-.6814 1.3783-.9003.423-.1651 1.0575-.3614 2.227-.4171 1.2655-.06 1.6447-.072 4.848-.079 3.2033-.007 3.5835.005 4.8495.0608 1.169.0508 1.8053.2445 2.228.408.5608.216.96.4754 1.3816.895.4217.4194.6816.8176.9005 1.3787.1653.4217.3617 1.056.4169 2.2263.0602 1.2655.0739 1.645.0796 4.848.0058 3.203-.0055 3.5834-.061 4.848-.051 1.17-.245 1.8055-.408 2.2294-.216.5604-.4763.96-.8954 1.3814-.419.4215-.8181.6811-1.3783.9-.4224.1649-1.0577.3617-2.2262.4174-1.2656.0595-1.6448.072-4.8493.079-3.2045.007-3.5825-.006-4.848-.0608M16.953 5.5864A1.44 1.44 0 1 0 18.39 4.144a1.44 1.44 0 0 0-1.437 1.4424M5.8385 12.012c.0067 3.4032 2.7706 6.1557 6.173 6.1493 3.4026-.0065 6.157-2.7701 6.1506-6.1733-.0065-3.4032-2.771-6.1565-6.174-6.1498-3.403.0067-6.156 2.771-6.1496 6.1738M8 12.0077a4 4 0 1 1 4.008 3.9921A3.9996 3.9996 0 0 1 8 12.0077", "tiktok": "M12.525.02c1.31-.02 2.61-.01 3.91-.02.08 1.53.63 3.09 1.75 4.17 1.12 1.11 2.7 1.62 4.24 1.79v4.03c-1.44-.05-2.89-.35-4.2-.97-.57-.26-1.1-.59-1.62-.93-.01 2.92.01 5.84-.02 8.75-.08 1.4-.54 2.79-1.35 3.94-1.31 1.92-3.58 3.17-5.91 3.21-1.43.08-2.86-.31-4.08-1.03-2.02-1.19-3.44-3.37-3.65-5.71-.02-.5-.03-1-.01-1.49.18-1.9 1.12-3.72 2.58-4.96 1.66-1.44 3.98-2.13 6.15-1.72.02 1.48-.04 2.96-.04 4.44-.99-.32-2.15-.23-3.02.37-.63.41-1.11 1.04-1.36 1.75-.21.51-.15 1.07-.14 1.61.24 1.64 1.82 3.02 3.5 2.87 1.12-.01 2.19-.66 2.77-1.61.19-.33.4-.67.41-1.06.1-1.79.06-3.57.07-5.36.01-4.03-.01-8.05.02-12.07z", "github": "M12 .297c-6.63 0-12 5.373-12 12 0 5.303 3.438 9.8 8.205 11.385.6.113.82-.258.82-.577 0-.285-.01-1.04-.015-2.04-3.338.724-4.042-1.61-4.042-1.61C4.422 18.07 3.633 17.7 3.633 17.7c-1.087-.744.084-.729.084-.729 1.205.084 1.838 1.236 1.838 1.236 1.07 1.835 2.809 1.305 3.495.998.108-.776.417-1.305.76-1.605-2.665-.3-5.466-1.332-5.466-5.93 0-1.31.465-2.38 1.235-3.22-.135-.303-.54-1.523.105-3.176 0 0 1.005-.322 3.3 1.23.96-.267 1.98-.399 3-.405 1.02.006 2.04.138 3 .405 2.28-1.552 3.285-1.23 3.285-1.23.645 1.653.24 2.873.12 3.176.765.84 1.23 1.91 1.23 3.22 0 4.61-2.805 5.625-5.475 5.92.42.36.81 1.096.81 2.22 0 1.606-.015 2.896-.015 3.286 0 .315.21.69.825.57C20.565 22.092 24 17.592 24 12.297c0-6.627-5.373-12-12-12"};
const ICK={email:'gmail',gmail:'gmail',instagram:'instagram',tiktok:'tiktok',github:'github'};
const icon=n=>{const k=ICK[String(n).toLowerCase()];if(!k)return `<span class="ci ci-x" aria-hidden="true">🔗</span>`;return `<span class="ci ci-${k}" aria-hidden="true"><svg viewBox="0 0 24 24" width="22" height="22"><path d="${SIP[k]}"/></svg></span>`};
const isContact=b=>b.length>0&&b.every(a=>/^<a\s/.test(a[1]));
const linkOf=v=>{const m=/href="([^"]+)"[^>]*>([\s\S]*?)<\/a>/.exec(v);return m?{href:m[1],text:m[2]}:null};
function contactHTML(b,l=lang){return `<div class="cgrid">`+b.map(a=>{const k=linkOf(a[1]);if(!k)return '';const em=/^[^\s@<>]+@[^\s@<>]+\.[a-z]{2,}$/i.test(k.text)?k.text:'';return (em?`<div class="crow">`:'')+`<a class="cbtn" href="${k.href}" target="_blank" rel="noopener">${icon(a[0])}<span class="ct"><b>${a[0]}</b><span class="h">${k.text}</span></span><span class="go" aria-hidden="true">↗</span></a>`+(em?`<button type="button" class="ccopy" data-copy="${em}" data-ok="${UI[l].copyOk}" aria-label="${UI[l].copy}: ${em}"><span aria-hidden="true">📋</span> <span class="cl">${UI[l].copy}</span></button></div>`:'')}).join('')+`</div>`}
/* salin email: Clipboard API, dengan cadangan execCommand untuk browser dalam aplikasi (Instagram dll.) */
function copyText(t){if(navigator.clipboard&&window.isSecureContext)return navigator.clipboard.writeText(t).catch(()=>legacyCopy(t));return legacyCopy(t)}
function legacyCopy(t){return new Promise((ok,no)=>{const x=document.createElement('textarea');x.value=t;x.setAttribute('readonly','');x.style.cssText='position:fixed;top:0;left:0;opacity:0';document.body.appendChild(x);x.select();x.setSelectionRange(0,t.length);let r=false;try{r=document.execCommand('copy')}catch(_){}x.remove();r?ok():no()})}
document.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('[data-copy]');if(!b)return;e.preventDefault();copyText(b.dataset.copy).then(()=>{const c=b.querySelector('.cl'),o=c.textContent;b.classList.add('ok');c.textContent=b.dataset.ok;try{toast(UI[lang].copied)}catch(_){}setTimeout(()=>{b.classList.remove('ok');c.textContent=o},1800)}).catch(()=>{try{window.prompt(UI[lang].copy,b.dataset.copy)}catch(_){}})});
/* proyek: kartu dengan deskripsi dan tag tech stack; baris GitHub jadi tombol */
function projHTML(p,l=lang){return p.map(a=>{const k=linkOf(a[1]);if(k)return `<a class="cbtn pjgh" href="${k.href}" target="_blank" rel="noopener">${icon('github')}<span class="ct"><b>${UI[l].ghAll}</b><span class="h">${k.text}</span></span><span class="go" aria-hidden="true">↗</span></a>`;
  const parts=String(a[1]).split(' · '),stack=parts.length>1?parts.pop().split(/,\s*|、/).filter(Boolean):[];
  return `<article class="pj"><b>${a[0]}</b><p>${parts.join(' · ')}</p><div>${stack.map(t=>`<span class="tg">${t}</span>`).join('')}</div></article>`}).join('')}
/* inventory: dikelompokkan per kategori ([judul,[item...]]), tetap mendukung daftar datar */
const itemsHTML=it=>Array.isArray(it[0])?it.map(g=>`<div class="ig"><h3>${g[0]}</h3><div>${g[1].map(t=>`<span class="tag">${t}</span>`).join('')}</div></div>`).join(''):`<div>${it.map(a=>`<span class="tag">${a}</span>`).join('')}</div>`;
/* skill: angka diganti level (Novice..Master); angka di data hanya dipakai untuk menentukan level */
const tierOf=a=>typeof a[3]==='number'?Math.max(0,Math.min(4,a[3])):a[1]>=97?4:a[1]>=94?3:a[1]>=90?2:a[1]>=75?1:0;
function skillsHTML(sk){const u=UI[lang];return sk.map(a=>{const t=tierOf(a),lv=u.lv[t];return `<div class="sk"><span>${a[0]}</span><div class="b" role="img" aria-label="${lv}"><i style="width:${(t+1)*20}%"></i></div><span class="lv">${lv}</span>${a[2]?`<small>${a[2]}</small>`:""}</div>`}).join("")+`<p class="lvnote">${u.lvNote}</p>`}
function render(i){const wasOpen=$('panel').classList.contains('on');if(!wasOpen)rememberOpener();$('panel').classList.remove('sec');
  const s=cur(i);let h=`<h2>${s.title}</h2><p class="say">“${s.say}”</p>`+(s.html||"");
  if(s.boxes)h+=isContact(s.boxes)?contactHTML(s.boxes):s.boxes.map(a=>`<div class="q"><b>${a[0]}</b><span class="v">${a[1]}</span>${a[2]?`<small>${a[2]}</small>`:""}</div>`).join("");
  if(s.skills)h+=skillsHTML(s.skills);
  if(s.tabs)h+=`<div class="seg">${s.tabs.map((t,k)=>`<button data-tab="${k}" class="${k===qTab?'on':''}">${t}</button>`).join('')}</div>`;
  if(s.projects&&qTab===1)h+=projHTML(s.projects);
  if(s.quests&&(!s.tabs||qTab===0))h+=s.quests.map(a=>`<div class="q"><b>${a[0]}</b><small>${a[1]}</small></div>`).join("");
  if(s.timeline)h+=s.timeline.map(a=>`<div class="tl"><b>${a[1]}</b><br><span class="yr">${a[0]}</span><br><small>${a[2]}</small></div>`).join("");
  if(s.hobbies)h+=s.hobbies.map(a=>`<div class="q"><b>${a[0]}</b><small>${a[1]}</small></div>`).join("");
  if(s.items)h+=itemsHTML(s.items);
  if(s.games)h+=`<h3>${s.gamesT}</h3>`+s.games.map(a=>`<div class="q"><b>${a[0]}</b>${a[1]?`<small>${a[1]}</small>`:""}</div>`).join("");
  $('pc').innerHTML=h;$('panel').setAttribute('aria-label',s.title);$('panel').classList.add('on');$('panel').scrollTop=0;if(!wasOpen)focusPanel();$('pc').querySelectorAll('[data-tab]').forEach(b=>b.onclick=()=>{qTab=+b.dataset.tab;render(i)});
  seen.add(i);updateNext();openI=i;secOpen=false;updateChip();
  if(typeof coins!=='undefined'&&coins[i])grab(coins[i]);
}
/* fokus keyboard/pembaca layar ikut panel: ke tombol X saat dibuka, kembali ke tombol asal saat ditutup */
let opener=null;
function rememberOpener(){const a=document.activeElement;opener=a&&a!==document.body&&a.tagName==='BUTTON'?a:null}
function focusPanel(){setTimeout(()=>{try{$('x').focus({preventScroll:true})}catch(_){}},80)}
function restoreFocus(){const o=opener,a=document.activeElement;opener=null;if(o&&o.isConnected&&!o.closest('[inert]')&&(!a||a===document.body||$('panel').contains(a)))try{o.focus({preventScroll:true})}catch(_){}}
const closeP=()=>{const was=$('panel').classList.contains('on');openI=-1;qTab=0;secOpen=false;$('panel').classList.remove('on','sec');if(typeof updateChip==='function')updateChip();if(was)restoreFocus()};
$('x').onclick=closeP;addEventListener('keydown',e=>{if(e.key==='Escape')closeP()});
function navBuild(){$('nav').innerHTML='';S.forEach((s,i)=>{const b=document.createElement('button'),sub=(UI[lang].navSub||[])[i]||'';b.innerHTML=`<span>${cur(i).label}</span>`+(sub?`<small>${sub}</small>`:'');b.setAttribute('aria-label',cur(i).label+(sub?', '+sub:''));b.onclick=()=>goTo(i);$('nav').appendChild(b)});navFade()}
/* menu bawah yang bisa digeser: tepi dipudarkan selama masih ada tombol tersembunyi di sisi itu */
function navFade(){const n=$('nav');if(!n)return;const m=n.scrollWidth-n.clientWidth;n.classList.toggle('fl',m>2&&n.scrollLeft>4);n.classList.toggle('fr',m>2&&n.scrollLeft<m-4)}
function navNudge(){const n=$('nav');if(!n||matchMedia('(prefers-reduced-motion: reduce)').matches||n.scrollWidth-n.clientWidth<=2||n.scrollLeft>4)return;setTimeout(()=>{n.scrollBy({left:72,behavior:'smooth'});setTimeout(()=>n.scrollBy({left:-72,behavior:'smooth'}),560)},400)}
$('nav').addEventListener('scroll',navFade,{passive:true});addEventListener('resize',navFade);

/* ====== 3D ====== */
/* fallback kalau WebGL tidak tersedia: tampilkan profil versi teks, mesin 3D berhenti di sini */
const hasGL=()=>{try{const c=document.createElement('canvas');return !!(window.WebGLRenderingContext&&(c.getContext('webgl')||c.getContext('experimental-webgl')))}catch(_){return false}};
const NOGL={en:"The 3D kingdom can’t run on this device or browser, so here is the text version. For the full experience, open it in Chrome or Safari on a newer device.",id:"Kerajaan 3D tidak bisa berjalan di perangkat atau browser ini, jadi ini versi teksnya. Untuk pengalaman lengkap, buka di Chrome atau Safari pada perangkat yang lebih baru.",jp:"この端末またはブラウザでは3Dの王国を表示できないため、テキスト版を表示しています。新しい端末のChromeまたはSafariでお試しください。"};
function noGL(){const b=document.body;b.classList.add('nogl');let w=$('nogl');if(!w){w=document.createElement('main');w.id='nogl';b.appendChild(w)}
  const L=(a,f)=>(a||[]).map(f).join(''),Q=a=>`<div class="q"><b>${a[0]}</b>${a[1]?`<small>${a[1]}</small>`:''}</div>`;
  const draw=l=>{const u=UI[l];
    w.innerHTML=`<header class="card"><p class="kick">${u.kick}</p><h1>${ME.name}</h1><p class="cls">${u.cls}</p><p>${u.intro}</p><ul class="chips">${L(u.chips,c=>`<li>${c}</li>`)}</ul><p class="ng">${NOGL[l]}</p><div class="seg" role="group" aria-label="Language">${['en','id','jp'].map(k=>`<button data-l="${k}" class="${k===l?'on':''}">${k.toUpperCase()}</button>`).join('')}</div><a class="gh" href="https://github.com/Akira2007123" target="_blank" rel="noopener">GitHub ↗</a></header>`+
      D[l].map(s=>`<section class="card"><h2>${s.title}</h2><p class="say">“${s.say}”</p>`+
        (s.boxes&&isContact(s.boxes)?contactHTML(s.boxes,l):L(s.boxes,a=>`<div class="q"><b>${a[0]}</b><span class="v">${a[1]}</span>${a[2]?`<small>${a[2]}</small>`:''}</div>`))+
        L(s.skills,a=>`<div class="q"><b>${a[0]} · ${UI[l].lv[tierOf(a)]}</b>${a[2]?`<small>${a[2]}</small>`:''}</div>`)+(s.skills?`<p class="lvnote">${UI[l].lvNote}</p>`:'')+
        L(s.quests,Q)+(s.projects?projHTML(s.projects,l):'')+L(s.hobbies,Q)+
        L(s.timeline,a=>`<div class="q"><b>${a[1]}</b><span class="v">${a[0]}</span>${a[2]?`<small>${a[2]}</small>`:''}</div>`)+
        (s.items?itemsHTML(s.items):'')+
        (s.games?`<h3>${s.gamesT}</h3>`+L(s.games,Q):'')+`</section>`).join('');
    document.documentElement.lang=l==='jp'?'ja':l;w.querySelectorAll('[data-l]').forEach(x=>x.onclick=()=>draw(x.dataset.l))};
  draw(lang);throw new Error('WebGL tidak tersedia: menampilkan versi teks')}
const cv=$('c');if(!hasGL())noGL();
const R=(()=>{try{return new THREE.WebGLRenderer({canvas:cv,antialias:true,powerPreference:'high-performance'})}catch(_){noGL()}})();
/* tanpa cek error shader yang sinkron: driver (terutama ANGLE di Windows) bisa mengompilasi shader secara paralel */
R.debug.checkShaderErrors=false;
R.setPixelRatio(Math.min(devicePixelRatio,2));
R.toneMapping=THREE.ACESFilmicToneMapping;R.shadowMap.enabled=true;R.shadowMap.type=THREE.PCFSoftShadowMap;
const AN=R.capabilities.getMaxAnisotropy();
const sc=new THREE.Scene(),cam=new THREE.PerspectiveCamera(42,1,.1,800);
const cssv=n=>getComputedStyle(document.documentElement).getPropertyValue(n).trim();
const isDark=()=>cssv('--bg')==='#14122b';
const mb=a=>()=>{a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
const rn=mb(20261209);
function vn(x,y){const xi=Math.floor(x),yi=Math.floor(y),xf=x-xi,yf=y-yi,h=(i,j)=>{const n=Math.sin(i*127.1+j*311.7)*43758.5453;return n-Math.floor(n)},u=xf*xf*(3-2*xf),v=yf*yf*(3-2*yf);return h(xi,yi)*(1-u)*(1-v)+h(xi+1,yi)*u*(1-v)+h(xi,yi+1)*(1-u)*v+h(xi+1,yi+1)*u*v}
const fbm=(x,y)=>vn(x,y)*.5+vn(x*2.1,y*2.1)*.25+vn(x*4.3,y*4.3)*.125+vn(x*8.7,y*8.7)*.0625;
const sm=(a,b,x)=>{x=Math.min(1,Math.max(0,(x-a)/(b-a)));return x*x*(3-2*x)};
function ctex(w,h,fn,rx=1,ry=1){const c=document.createElement('canvas');c.width=w;c.height=h;fn(c.getContext('2d'),w,h);const t=new THREE.CanvasTexture(c);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(rx,ry);t.anisotropy=AN;return t}

/* tekstur prosedural */
const TXs=ctex(256,256,(g,w,h)=>{g.fillStyle='#8a8a8a';g.fillRect(0,0,w,h);const rh=32,rw=64;for(let y=0;y<h;y+=rh){const off=(y/rh)%2?rw/2:0;for(let x=-rw;x<w+rw;x+=rw){const v=150+Math.floor(rn()*70);g.fillStyle=`rgb(${v},${v},${v-5})`;g.fillRect(x+off+2,y+2,rw-4,rh-4)}}
  for(let i=0;i<2500;i++){const v=rn()*255;g.fillStyle=`rgba(${v},${v},${v},.12)`;g.fillRect(rn()*w,rn()*h,2,2)}},2,2);
const TXw=ctex(256,256,(g,w,h)=>{for(let x=0;x<w;x+=32){const v=150+rn()*60;g.fillStyle=`rgb(${v},${v*.92},${v*.8})`;g.fillRect(x,0,32,h);g.fillStyle='rgba(0,0,0,.35)';g.fillRect(x,0,2,h);for(let i=0;i<14;i++){g.strokeStyle=`rgba(0,0,0,${.05+rn()*.1})`;g.beginPath();const px=x+4+rn()*24;g.moveTo(px,0);g.bezierCurveTo(px+3,h*.3,px-3,h*.6,px+rn()*4-2,h);g.stroke()}}});
const TXt=ctex(256,256,(g,w,h)=>{g.fillStyle='#666';g.fillRect(0,0,w,h);const th=24,tw=32;for(let y=0,r=0;y<h+th;y+=th*.7,r++){const o=r%2?tw/2:0;for(let x=-tw;x<w+tw;x+=tw){const v=150+rn()*80;g.fillStyle=`rgb(${v},${v},${v})`;g.beginPath();g.moveTo(x+o,y);g.lineTo(x+tw+o,y);g.lineTo(x+tw+o,y+th*.6);g.arc(x+tw/2+o,y+th*.6,tw/2,0,Math.PI);g.closePath();g.fill();g.strokeStyle='rgba(0,0,0,.4)';g.stroke()}}},3,3);
const TXg=ctex(512,512,(g,w,h)=>{g.fillStyle='#b9d49a';g.fillRect(0,0,w,h);for(let i=0;i<9000;i++){const l=150+rn()*90,gg=l+rn()*20;g.strokeStyle=`rgba(${l*.7|0},${gg|0},${l*.45|0},.35)`;const x=rn()*w,y=rn()*h;g.beginPath();g.moveTo(x,y);g.lineTo(x+rn()*4-2,y-3-rn()*6);g.stroke()}},16,16);
const TXc=ctex(512,512,(g,w,h)=>{g.fillStyle='#4b4a48';g.fillRect(0,0,w,h);for(let i=0;i<420;i++){const x=rn()*w,y=rn()*h,r=14+rn()*12,v=120+rn()*90;g.fillStyle=`rgb(${v},${v-4},${v-10})`;g.beginPath();g.ellipse(x,y,r,r*.8,rn()*3,0,6.3);g.fill();g.strokeStyle='rgba(0,0,0,.4)';g.stroke()}},3,3);
const TXb=ctex(64,64,(g,w,h)=>{for(let i=0;i<9;i++){const x=6+i*6+rn()*3,t=h*(.3+rn()*.6);g.fillStyle=`hsl(${85+rn()*25},55%,${32+rn()*22}%)`;g.beginPath();g.moveTo(x-2,h);g.quadraticCurveTo(x,h-t*.6,x+(rn()*10-5),h-t);g.quadraticCurveTo(x+2,h-t*.5,x+2,h);g.fill()}});
const STONE=[0x8a8a96,0xb9b2a5,0xcfc7b8,0xc9c2b4,0xd8cdb4,0xbbb3a0,0x6a6a76,0xf3ecd8],
 WOOD=[0x8a5a3a,0x6b4528,0x7a4a2a,0x9a6b3f,0xa87a4a,0x4a2f1b,0xc79a5b,0xe0b86a,0xd9a441],
 TILE=[0xa8321f,0x7a3b2a,0x8a3b2a,0x2f6f9f];
const M=c=>{const m=new THREE.MeshStandardMaterial({color:c,roughness:.92,metalness:0});
  const k=STONE.includes(c)?TXs:WOOD.includes(c)?TXw:TILE.includes(c)?TXt:null;
  if(k){m.map=k;m.bumpMap=k;m.bumpScale=.9;if(k===TXw)m.roughness=.8}return m};
const EM=c=>new THREE.MeshStandardMaterial({color:c,emissive:c,emissiveIntensity:.9,roughness:.5});
const winM=new THREE.MeshStandardMaterial({color:0xffcf7a,emissive:0xffb347,emissiveIntensity:.08,roughness:.4});
const bx=(g,w,h,d,c,x,y,z,m)=>{const o=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),m||M(c));o.position.set(x,y,z);g.add(o);return o};
const cy=(g,rt,rb,h,c,x,y,z,s=8)=>{const o=new THREE.Mesh(new THREE.CylinderGeometry(rt,rb,h,s),M(c));o.position.set(x,y,z);g.add(o);return o};
const cn=(g,r,h,c,x,y,z,s=8)=>{const o=new THREE.Mesh(new THREE.ConeGeometry(r,h,s),M(c));o.position.set(x,y,z);g.add(o);return o};

const FLG=[ctex(64,40,g=>{g.fillStyle='#e70011';g.fillRect(0,0,64,20);g.fillStyle='#ffffff';g.fillRect(0,20,64,20)}),ctex(64,40,g=>{g.fillStyle='#ffffff';g.fillRect(0,0,64,40);g.fillStyle='#bc002d';g.beginPath();g.arc(32,20,11,0,6.3);g.fill()})];
const flags=[],trees=[],sway=[];
function flagsAt(g,x,y,z){cy(g,.03,.03,1.35,0x333333,x,y+.68,z,6);
  [[FLG[1],1.05]].forEach((a,i)=>{const geo=new THREE.PlaneGeometry(.62,.4,10,1);geo.translate(.34,0,0);const m=new THREE.Mesh(geo,new THREE.MeshStandardMaterial({map:a[0],side:THREE.DoubleSide,roughness:.9}));m.position.set(x,y+a[1],z);g.add(m);flags.push({geo,p:i*1.7+x})})}
/* cahaya, langit, kabut */
const hemi=new THREE.HemisphereLight(0xbfd8ff,0x56683a,.75),sun=new THREE.DirectionalLight(0xffe4b8,1.7);
sun.position.set(-14,18,18);sun.target.position.set(0,0,8);sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);
const sk=sun.shadow.camera;sk.left=-28;sk.right=28;sk.top=28;sk.bottom=-28;sk.near=2;sk.far=80;sun.shadow.bias=-.0005;sun.shadow.normalBias=.04;
sc.add(hemi,sun,sun.target);
const skyM=new THREE.MeshBasicMaterial({side:THREE.BackSide,fog:false,depthWrite:false});
sc.add(new THREE.Mesh(new THREE.SphereGeometry(500,48,24),skyM));
const starTex=ctex(32,32,g=>{const r=g.createRadialGradient(16,16,0,16,16,16);r.addColorStop(0,'rgba(255,255,255,1)');r.addColorStop(.35,'rgba(255,255,255,.8)');r.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=r;g.fillRect(0,0,32,32)});
function mkStars(n,size){const p=new Float32Array(n*3);for(let i=0;i<n;i++){const el=.03+rn()*1.2,az=rn()*6.2832,r=480;p[i*3]=Math.cos(el)*Math.cos(az)*r;p[i*3+1]=Math.sin(el)*r;p[i*3+2]=Math.cos(el)*Math.sin(az)*r}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(p,3));const m=new THREE.Points(g,new THREE.PointsMaterial({map:starTex,size,sizeAttenuation:false,transparent:true,depthWrite:false,fog:false,color:0xffffff}));sc.add(m);return m}
const starsA=mkStars(450,4),starsB=mkStars(70,7);
const moonT=ctex(512,512,g=>{const c=256,R=190,c2=document.createElement('canvas');c2.width=c2.height=512;const m=c2.getContext('2d');
  const gl=g.createRadialGradient(c,c,R*.9,c,c,256);gl.addColorStop(0,'rgba(210,222,255,.28)');gl.addColorStop(1,'rgba(210,222,255,0)');g.fillStyle=gl;g.fillRect(0,0,512,512);
  g.fillStyle='rgba(70,80,120,.5)';g.beginPath();g.arc(c,c,R,0,6.2832);g.fill();
  m.save();m.beginPath();m.arc(c,c,R,0,6.2832);m.clip();
  const bg=m.createRadialGradient(c+40,c-30,20,c,c,R);bg.addColorStop(0,'#f4efe0');bg.addColorStop(.75,'#d9d3bf');bg.addColorStop(1,'#a9a490');m.fillStyle=bg;m.fillRect(0,0,512,512);
  for(let i=0;i<9;i++){const x=c+(rn()-.5)*R*1.3,y=c+(rn()-.5)*R*1.3,r=30+rn()*55,mg=m.createRadialGradient(x,y,0,x,y,r);mg.addColorStop(0,'rgba(95,100,112,.5)');mg.addColorStop(1,'rgba(95,100,112,0)');m.fillStyle=mg;m.fillRect(x-r,y-r,r*2,r*2)}
  for(let i=0;i<140;i++){const a=rn()*6.2832,d=Math.sqrt(rn())*R*.93,x=c+Math.cos(a)*d,y=c+Math.sin(a)*d,r=2+Math.pow(rn(),2.2)*26;
    m.fillStyle='rgba(55,58,68,.42)';m.beginPath();m.arc(x,y,r,0,6.2832);m.fill();
    m.fillStyle='rgba(235,232,215,.55)';m.beginPath();m.arc(x+r*.18,y+r*.18,r*.82,0,6.2832);m.fill();
    m.fillStyle='rgba(60,63,74,.5)';m.beginPath();m.arc(x-r*.12,y-r*.12,r*.68,0,6.2832);m.fill();
    m.strokeStyle='rgba(255,255,245,.35)';m.lineWidth=1.2;m.beginPath();m.arc(x,y,r,0,6.2832);m.stroke()}
  m.restore();m.globalCompositeOperation='destination-in';const mk=m.createLinearGradient(c-14,0,c+34,0);mk.addColorStop(0,'rgba(0,0,0,0)');mk.addColorStop(1,'rgba(0,0,0,1)');m.fillStyle=mk;m.fillRect(0,0,512,512);
  g.drawImage(c2,0,0)});
const moon=new THREE.Sprite(new THREE.SpriteMaterial({map:moonT,transparent:true,depthWrite:false,fog:false}));moon.position.set(-60,52,-300);moon.scale.set(58,58,1);sc.add(moon);
const mtM=new THREE.MeshBasicMaterial({side:THREE.BackSide,transparent:true,depthWrite:false});
const mtn=new THREE.Mesh(new THREE.CylinderGeometry(260,260,60,96,1,true),mtM);mtn.position.y=2;sc.add(mtn);
const seaM=new THREE.MeshBasicMaterial();
const sea=new THREE.Mesh(new THREE.CircleGeometry(650,48),seaM);sea.rotation.x=-Math.PI/2;sea.position.y=-18;sc.add(sea);
function skyTex(d){return ctex(1024,512,(g,w,h)=>{const gr=g.createLinearGradient(0,0,0,h);
  if(d){[[0,'#03040e'],[.3,'#0a1030'],[.46,'#33295f'],[.5,'#6b4a78'],[.52,'#2d2a5c'],[1,'#1b1a3a']].forEach(a=>gr.addColorStop(a[0],a[1]))}
  else{[[0,'#2c6cb8'],[.3,'#5f9fd8'],[.46,'#b9d8ef'],[.5,'#ffe7c2'],[.52,'#cfe0ec'],[1,'#cfe0ec']].forEach(a=>gr.addColorStop(a[0],a[1]))}
  g.fillStyle=gr;g.fillRect(0,0,w,h);
  const sx=w*.8,sy=h*(d?.4:.43),rg=g.createRadialGradient(sx,sy,0,sx,sy,d?110:210);
  rg.addColorStop(0,d?'rgba(255,252,240,1)':'rgba(255,250,225,1)');rg.addColorStop(.08,d?'rgba(235,238,255,.95)':'rgba(255,238,185,.9)');rg.addColorStop(.13,d?'rgba(170,180,255,.28)':'rgba(255,215,140,.5)');rg.addColorStop(1,'rgba(255,255,255,0)');
  if(!d){g.fillStyle=rg;g.fillRect(0,0,w,h)}
  
  for(let i=0;i<46;i++){const x=rn()*w,y=h*(.2+rn()*.26),r=30+rn()*60,c=g.createRadialGradient(x,y,0,x,y,r);c.addColorStop(0,d?'rgba(110,100,170,.22)':'rgba(255,255,255,.5)');c.addColorStop(1,'rgba(255,255,255,0)');g.save();g.translate(x,y);g.scale(2.2,.55);g.translate(-x,-y);g.fillStyle=c;g.fillRect(x-r,y-r,r*2,r*2);g.restore()}})}
function mtnTex(d){return ctex(2048,256,(g,w,h)=>{[[.62,d?'#26305f':'#a9bdd3',3,7],[.42,d?'#161d44':'#8aa3bd',5,13]].forEach(a=>{g.fillStyle=a[1];g.beginPath();g.moveTo(0,h);for(let x=0;x<=w;x+=4){const q=x/w*6.2832,n=fbm(Math.cos(q)*a[2]+a[3],Math.sin(q)*a[2]+a[3]);g.lineTo(x,Math.max(0,h*(1-a[0]*(.3+n*1.1))))}g.lineTo(w,h);g.closePath();g.fill()})})}

/* terrain pulau + jalan masuk + kolam */
const PX=-6.5,PZ=22,PRX=4.6,PRZ=3.4;
const pe=(x,z)=>Math.hypot((x-PX)/PRX,(z-PZ)/PRZ);
const inl=(x,z)=>Math.min(Math.hypot(x,z)-15.4,Math.max(Math.abs(x)-10.5,z-34,10-z));
const th=(x,z)=>{const r=Math.hypot(x,z),d=inl(x,z);let y=(fbm(x*.3+10,z*.3)-.45)*.4*sm(2.5,6,r)+Math.max(0,fbm(x*.18+40,z*.18)-.35)*3*sm(9.5,14,r)*(1-sm(8,12,z));
  y-=(1-sm(.55,1.2,pe(x,z)));if(d>0)y=-.4-Math.min(d,1)*30;return y};
const SA=S.map((_,i)=>i/S.length*6.28-1.57),SP=SA.map(a=>[Math.cos(a)*7,Math.sin(a)*7]);
const nearSt=(x,z,d)=>SP.some(p=>Math.hypot(x-p[0],z-p[1])<d);
const TG=new THREE.PlaneGeometry(52,72,130,180);TG.rotateX(-Math.PI/2);TG.translate(0,0,10);
{const tp=TG.attributes.position,tc=new Float32Array(tp.count*3),cG=new THREE.Color(),c1=new THREE.Color(0x5f9a45),c2=new THREE.Color(0x3d7a3a),c3=new THREE.Color(0x8a7a52),c4=new THREE.Color(0x6e6a64),c5=new THREE.Color(0x9a8f7a),c6=new THREE.Color(0x5a4a38);
 for(let i=0;i<tp.count;i++){const x=tp.getX(i),z=tp.getZ(i),d=inl(x,z);tp.setY(i,th(x,z));
  cG.copy(c1).lerp(c2,fbm(x*.7,z*.7));
  let pd=9;SA.forEach(a=>{const dx=Math.cos(a),dz=Math.sin(a),t=x*dx+z*dz;if(t>2&&t<7)pd=Math.min(pd,Math.abs(x*dz-z*dx))});
  cG.lerp(c3,(1-sm(.5,1.1,pd))*.85);
  if(z>10.5)cG.lerp(c5,(1-sm(1,1.7,Math.abs(x)))*.9);
  cG.lerp(c6,(1-sm(.7,1.3,pe(x,z)))*.9);cG.lerp(c4,sm(-1.6,0,d)*.9);
  tc[i*3]=cG.r;tc[i*3+1]=cG.g;tc[i*3+2]=cG.b}
 TG.setAttribute('color',new THREE.BufferAttribute(tc,3));TG.computeVertexNormals()}
const ground=new THREE.Mesh(TG,new THREE.MeshStandardMaterial({vertexColors:true,map:TXg,roughness:1}));ground.userData.terrain=true;sc.add(ground);
const plaza=new THREE.Mesh(new THREE.CylinderGeometry(3.4,3.5,.3,48),new THREE.MeshStandardMaterial({color:0xd8d0c4,map:TXc,bumpMap:TXc,bumpScale:1.5,roughness:.95}));plaza.position.set(0,.01,2);sc.add(plaza);

/* vegetasi */
function blob(r,jit,col,seed){const g=new THREE.IcosahedronGeometry(r,2),p=g.attributes.position;for(let i=0;i<p.count;i++){const k=1+(vn(p.getX(i)*2.3+seed,p.getY(i)*2.3+p.getZ(i)*2.7)-.5)*jit;p.setXYZ(i,p.getX(i)*k,p.getY(i)*k,p.getZ(i)*k)}g.computeVertexNormals();return new THREE.Mesh(g,new THREE.MeshStandardMaterial({color:col,roughness:.95}))}
function pine(x,z,s){const g=new THREE.Group(),tk=new THREE.Mesh(new THREE.CylinderGeometry(.1,.18,1.4,7),new THREE.MeshStandardMaterial({color:0x4a3524,roughness:1,map:TXw}));tk.position.y=.7;g.add(tk);
  const col=new THREE.Color().setHSL(.33+rn()*.04,.45,.17+rn()*.07);
  for(let t=0;t<5;t++){const c=new THREE.Mesh(new THREE.ConeGeometry(1.15-t*.2,1.35,9,1),new THREE.MeshStandardMaterial({color:col.clone().offsetHSL(0,0,t*.015),roughness:1,flatShading:true}));c.position.y=1.2+t*.75;c.rotation.y=rn()*6;g.add(c)}
  g.position.set(x,th(x,z),z);g.scale.setScalar(s);g.rotation.y=rn()*6;sc.add(g);trees.push({g,p:rn()*6})}
function oak(x,z,s){const g=new THREE.Group(),tk=new THREE.Mesh(new THREE.CylinderGeometry(.15,.28,2,7),new THREE.MeshStandardMaterial({color:0x5a4030,roughness:1,map:TXw}));tk.position.y=1;g.add(tk);
  [[0,2.9,0,1.2],[.7,2.5,.2,.85],[-.6,2.6,-.3,.9],[.1,3.5,.1,.8],[-.2,2.4,.7,.8]].forEach((a,i)=>{const m=blob(a[3],.45,new THREE.Color().setHSL(.26+rn()*.05,.5,.22+rn()*.08),i*7+x);m.position.set(a[0],a[1],a[2]);g.add(m)});
  g.position.set(x,th(x,z),z);g.scale.setScalar(s);sc.add(g);trees.push({g,p:rn()*6})}
for(let k=0;k<26;){const a=rn()*6.283,r=16.6+rn()*1.2,x=Math.cos(a)*r,z=Math.sin(a)*r;if(z>6||(z<-8.5&&Math.abs(x)<9))continue;pine(x,z,1.3+rn()*.7);k++}
for(let k=0;k<14;k++){const sd=rn()<.5?-1:1,x=sd*(7.8+rn()*2.4),z=17+rn()*15;if(pe(x,z)<1.7)continue;pine(x,z,1.3+rn()*.7)}


const tf=new THREE.InstancedMesh(new THREE.PlaneGeometry(.7,.55).translate(0,.27,0),new THREE.MeshStandardMaterial({map:TXb,alphaTest:.5,side:THREE.DoubleSide,roughness:1}),1700);
const fl=new THREE.InstancedMesh(new THREE.SphereGeometry(.05,6,6),new THREE.MeshStandardMaterial({roughness:.7}),160);
{const dm=new THREE.Object3D(),fc=[0xffffff,0xffe45e,0xff7fb0,0xb58cff];let n=0,m=0;
 while(n<1200){const a=rn()*6.283,r=3.6+rn()*11.4,x=Math.cos(a)*r,z=Math.sin(a)*r;if(z>8||nearSt(x,z,2.3)||Math.hypot(x,z-2)<3.7)continue;const sc2=.7+rn()*.9,ry=rn()*3.14;
  for(let q=0;q<2;q++){dm.position.set(x,th(x,z),z);dm.rotation.y=ry+q*1.57;dm.scale.setScalar(sc2);dm.updateMatrix();tf.setMatrixAt(n++,dm.matrix)}
  if(m<160&&rn()<.14){dm.position.set(x+rn()*.4,th(x,z)+.28,z+rn()*.4);dm.rotation.set(0,0,0);dm.scale.setScalar(1);dm.updateMatrix();fl.setMatrixAt(m,dm.matrix);fl.setColorAt(m++,new THREE.Color(fc[m%4]))}}
 while(n<1700){const x=(rn()*2-1)*10.2,z=11+rn()*22.5;if(Math.abs(x)<1.5||pe(x,z)<1.3)continue;const sc2=.7+rn()*.9,ry=rn()*3.14;for(let q=0;q<2;q++){dm.position.set(x,th(x,z),z);dm.rotation.y=ry+q*1.57;dm.scale.setScalar(sc2);dm.updateMatrix();tf.setMatrixAt(n++,dm.matrix)}}
 fl.userData.n=m;fl.count=m}
tf.userData.noshadow=fl.userData.noshadow=true;sc.add(tf,fl);
const uT={value:0};tf.material.onBeforeCompile=sh=>{sh.uniforms.uT=uT;sh.vertexShader='uniform float uT;\n'+sh.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n float ph=uT*2.0+instanceMatrix[3].x*.7+instanceMatrix[3].z*.5;transformed.x+=sin(ph)*.12*position.y;transformed.z+=cos(ph*.8)*.08*position.y;')};

/* kastil di latar */
const castle=new THREE.Group();
cy(castle,4.8,5.6,1.4,0x6a6a76,0,-.4,0,12);
bx(castle,5,5,3,0xb9b2a5,0,2.5,0);
for(let k=0;k<6;k++)bx(castle,.6,.5,.5,0xb9b2a5,-2.2+k*.88,5.25,1.2);
bx(castle,1.3,2.1,.2,0x4a2f1b,0,1.05,1.55);
[-3.2,3.2].forEach(x=>{cy(castle,.95,1.05,6.2,0xc9c2b4,x,3.1,0,12);cn(castle,1.3,1.8,0xa8321f,x,7.1,0,12);bx(castle,.3,.5,.1,0x2a2030,x,4.5,1)});
cy(castle,.8,.9,6.6,0xc9c2b4,0,3.3,-1.3,12);cn(castle,1.1,1.6,0xa8321f,0,7.4,-1.3,12);
flagsAt(castle,0,8.0,-1.3);
castle.position.set(0,th(0,-13.5)-.1,-13.5);sc.add(castle);

/* tema siang / malam */
const torches=[];let dark=false;
function theme(){const d=isDark();dark=d;
  skyM.map=skyTex(d);skyM.needsUpdate=true;mtM.map=mtnTex(d);mtM.needsUpdate=true;
  const fc=new THREE.Color(d?0x2a2852:0xcfe0ee);sc.fog=new THREE.FogExp2(fc,d?.006:.0045);seaM.color.copy(fc);
  hemi.color.set(d?0x2a3a78:0xbfd8ff);hemi.groundColor.set(d?0x101a26:0x56683a);hemi.intensity=d?.55:.75;
  sun.color.set(d?0x8fa6ff:0xffe4b8);sun.intensity=d?.9:1.7;starsA.visible=starsB.visible=moon.visible=d;if(typeof clouds!=='undefined')clouds.forEach(c=>{c.material.color.set(d?0x6a64a0:0xffffff);c.material.opacity=d?.5:.7});winM.emissiveIntensity=d?1.2:.08;if(typeof lampHalos!=="undefined")lampHalos.forEach(h=>h.visible=d);R.toneMappingExposure=d?1.05:.95}
matchMedia('(prefers-color-scheme: dark)').addEventListener&&matchMedia('(prefers-color-scheme: dark)').addEventListener('change',()=>setTimeout(theme,0));

/* bangunan */
const em2=c=>EM(c);
const build=[
 g=>{bx(g,2.4,.9,1.2,0x8a5a3a,0,.45,.2);[[-1.1,-.3],[1.1,-.3],[-1.1,.7],[1.1,.7]].forEach(p=>bx(g,.12,2.3,.12,0x6b4528,p[0],1.15,p[1]));
  for(let k=0;k<6;k++)bx(g,.42,.1,1.8,k%2?0xffffff:0xd94f3d,-1.05+k*.42,2.35,.2);
  bx(g,.6,.5,.6,0xc79a5b,-.6,1.15,.2);bx(g,.4,.3,.4,0xe0b86a,.5,1.05,.3);cy(g,.15,.15,.3,0x6bbf5a,.9,1.05,.1,6);
  bx(g,.55,.75,.35,0x3b6bd1,0,.9,-.7);bx(g,.4,.4,.4,0xffcf9e,0,1.45,-.7);cn(g,.4,.45,0x6b3fa0,0,1.9,-.7)},
 g=>{bx(g,2.4,1.6,1.6,0x8a8a96,0,.8,-.4);const r=cn(g,1.9,1,0x7a3b2a,0,2.1,-.4,4);r.rotation.y=Math.PI/4;
  bx(g,.45,1.4,.45,0x6a6a76,.7,2.2,-.7);bx(g,.9,.5,.4,0,-.5,.55,.45,em2(0xff6a1a));
  bx(g,.6,.3,.35,0x2c2c3a,.6,.55,.8);bx(g,.35,.25,.25,0x2c2c3a,.6,.8,.8);bx(g,.6,.35,.5,0x2c2c3a,-.8,.18,1)},
 g=>{[-1.1,1.1].forEach(x=>bx(g,.16,2.4,.16,0x6b4528,x,1.2,0));bx(g,2.6,1.4,.12,0x9a6b3f,0,1.7,0);
  [[-.7,.2],[0,.5],[.7,.1],[-.2,-.3],[.6,-.35]].forEach((p,k)=>{bx(g,.45,.55,.03,0xfff1c9,p[0],1.7+p[1]*.7,.08);bx(g,.07,.07,.05,0xd94f3d,p[0],1.95+p[1]*.7,.1)})},
 g=>{bx(g,2.6,1.8,1.7,0xd8cdb4,0,.9,-.3);const r=cn(g,2,1.1,0x2f6f9f,0,2.35,-.3,4);r.rotation.y=Math.PI/4;
  [-1,-.35,.35,1].forEach(x=>cy(g,.12,.12,1.8,0xf3ecd8,x,.9,.7));bx(g,2.8,.2,.4,0xbbb3a0,0,.1,.95);bx(g,.5,1,.05,0x4a2f1b,0,.55,.56);bx(g,.6,.35,.08,0x3ad0c8,0,1.95,.58,EM(0x3ad0c8))},
 g=>{bx(g,2.4,1.3,1.6,0xa87a4a,0,.65,-.3);const r=cn(g,1.9,1,0x8a3b2a,0,1.8,-.3,4);r.rotation.y=Math.PI/4;
  bx(g,.35,.9,.35,0x6a6a76,-.7,2.2,-.6);bx(g,.5,.9,.05,0x4a2f1b,.6,.45,.52);bx(g,.45,.4,.05,0,-.6,.8,.52,EM(0xffc86a));
  cy(g,.03,.03,1.2,0x6b4528,1.35,1.3,.6,4);bx(g,.55,.4,.06,0xd9a441,1.35,1.6,.9);cy(g,.3,.3,.6,0x7a4a2a,-1.4,.3,.7,8)},
 g=>{bx(g,1.5,.75,1,0x7a4a2a,0,.38,0);bx(g,1.5,.3,1,0x8a5a3a,0,.9,0);bx(g,.14,1,1.04,0xffd23f,0,.5,0);bx(g,.22,.22,.1,0xffd23f,0,.75,.52);
  [0,.12,.24].forEach(y=>cy(g,.32,.32,.1,0xffd23f,1.25,.1+y,.4,10).material=EM(0xffc21f))},
 g=>{cy(g,.95,1.15,4.2,0xcfc7b8,0,2.1,0,16);cy(g,1.25,1.0,.25,0xb9b2a5,0,4.3,0,16);bx(g,.3,.55,.1,0x2a2030,0,3.2,.95);bx(g,.3,.55,.05,0,0,2.2,1.1,EM(0xffc86a));
  for(let k=0;k<10;k++){const q=k*.628;bx(g,.32,.4,.3,0xb9b2a5,Math.cos(q)*1.15,4.65,Math.sin(q)*1.15).rotation.y=-q}
  [0,1,2,3].forEach(k=>{const q=k*1.571+.785;cy(g,.06,.06,2.4,0x6b4528,Math.cos(q)*.85,5.6,Math.sin(q)*.85,6)});
  cn(g,1.5,3.2,0xa8321f,0,8.0,0,16);flagsAt(g,0,9.5,0)}
];
const SM=(c,m,r)=>new THREE.MeshStandardMaterial({color:c,metalness:m,roughness:r});
const add=(g,geo,m,x,y,z)=>{const o=new THREE.Mesh(geo,m);o.position.set(x,y,z);g.add(o);return o};
const guards=[];
function guardAt(g,x,y,z,ry,sp){const p=new THREE.Group(),sk=SM(0xe3a982,0,.7),st=SM(0xaab4c4,.8,.35),tn=SM(0x8f2a22,0,.8),lt=SM(0x3d2a1c,0,.8);
  p.position.set(x,y,z);p.rotation.y=ry||0;
  add(p,new THREE.CylinderGeometry(.13,.15,.55,8),SM(0x3a3a44,0,.8),0,.28,0);
  add(p,new THREE.CylinderGeometry(.22,.26,.62,10),tn,0,.86,0);add(p,new THREE.CylinderGeometry(.27,.27,.07,10),lt,0,.6,0);
  const hd=new THREE.Group();hd.position.set(0,1.32,0);add(hd,new THREE.SphereGeometry(.15,10,8),sk,0,0,0);add(hd,new THREE.SphereGeometry(.17,10,8,0,6.283,0,1.7),st,0,.03,0);
  add(hd,new THREE.SphereGeometry(.022,6,6),SM(0x111111,0,.5),-.06,0,.13);add(hd,new THREE.SphereGeometry(.022,6,6),SM(0x111111,0,.5),.06,0,.13);p.add(hd);
  add(p,new THREE.CylinderGeometry(.06,.06,.5,6),st,-.3,.95,0);
  add(p,new THREE.CylinderGeometry(.06,.06,.5,6),st,.3,1.0,.12).rotation.x=-.4;
  const L=sp||1.9;add(p,new THREE.CylinderGeometry(.02,.02,L,6),lt,.34,.1+L/2,.2);add(p,new THREE.ConeGeometry(.05,.18,6),st,.34,.1+L+.09,.2);
  g.add(p);guards.push({hd,ph:Math.random()*6});return p}
let wom=null;const WV=new THREE.Vector3();
function womanAt(g,x,y,z){const p=new THREE.Group(),sk=SM(0xf0c09a,0,.7),dr=SM(0xf4f1ea,0,.85),hr=SM(0x1d1410,0,.6),rb=SM(0xd04a6a,0,.7),dk=SM(0x111111,0,.5);
  p.position.set(x,y,z);
  add(p,new THREE.ConeGeometry(.4,1.05,16),dr,0,.55,0);add(p,new THREE.CylinderGeometry(.15,.2,.45,10),dr,0,1.22,0);add(p,new THREE.CylinderGeometry(.2,.2,.05,10),rb,0,1.02,0);add(p,new THREE.CylinderGeometry(.045,.05,.12,8),sk,0,1.48,0);
  const hd=new THREE.Group();hd.position.set(0,1.64,0);
  add(hd,new THREE.SphereGeometry(.15,14,12),sk,0,0,0);add(hd,new THREE.SphereGeometry(.17,14,12,0,6.283,0,1.95),hr,0,.02,-.02);add(hd,new THREE.CylinderGeometry(.15,.1,.62,10),hr,0,-.3,-.1);
  add(hd,new THREE.SphereGeometry(.022,6,6),dk,-.055,.02,.14);add(hd,new THREE.SphereGeometry(.022,6,6),dk,.055,.02,.14);add(hd,new THREE.SphereGeometry(.035,8,6),rb,.11,.1,.1);p.add(hd);
  [-1,1].forEach(sd=>{const a=add(p,new THREE.CylinderGeometry(.04,.035,.5,8),sk,sd*.2,1.17,.12);a.rotation.x=-.95;a.rotation.z=sd*.3});
  add(p,new THREE.SphereGeometry(.05,8,8),sk,0,1.0,.3);
  g.add(p);wom={p,hd,y0:y};return p}
let secUnlocked=false,secOpen=false;
let mode='intro',et=0,doorA=0;
/* grafis: pilihan pengguna disimpan di 'gfxUser'; tanpa pilihan, ditentukan otomatis dari perangkat lalu dipantau FPS-nya */
const gpuName=(()=>{try{const g=R.getContext(),x=g.getExtension('WEBGL_debug_renderer_info');return String(x?g.getParameter(x.UNMASKED_RENDERER_WEBGL):g.getParameter(g.RENDERER))}catch(_){return ''}})();
let gfxUser=(()=>{try{const v=localStorage.getItem('gfxUser');return v==='low'||v==='high'?v:null}catch(e){return null}})();
let gfx=gfxUser||((matchMedia('(pointer:coarse)').matches||(navigator.hardwareConcurrency||8)<=4||/swiftshader|llvmpipe|basic render|software/i.test(gpuName))?'low':'high');
const meshes=[],pos=[],groups=[],hits=[];
S.forEach((s,i)=>{
  const a=SA[i],x=Math.cos(a)*7,z=Math.sin(a)*7,g=new THREE.Group();
  cy(g,2.1,2.25,.28,0x8a8a96,0,.06,0,24);
  build[i](g);g.position.set(x,0,z);g.rotation.y=Math.atan2(-x,-(z-2));g.userData.i=i;sc.add(g);groups.push(g);hits.push(g);
  const m=new THREE.Mesh(new THREE.OctahedronGeometry(.32),EM(0xffd23f));m.position.set(x,s.h,z);m.userData.i=i;m.userData.noshadow=true;sc.add(m);meshes.push(m);hits.push(m);
  pos.push(new THREE.Vector3(x,0,z))});
sc.updateMatrixWorld(true);
const tl=(i,x,y,z,col,b,r=7)=>{const l=new THREE.PointLight(col,b,r);groups[i].localToWorld(l.position.set(x,y,z));sc.add(l);torches.push({l,b,p:Math.random()*9,low:i<2})};
tl(0,0,2.1,.9,0xffb866,1.2);tl(1,-.5,.7,.9,0xff7a2a,2.2);tl(3,0,1.3,1.4,0xaee0ff,.8);tl(4,-.6,.9,1.1,0xffc86a,1.5);tl(5,1.25,.4,.6,0xffd23f,.9,5);tl(6,0,3.2,1.2,0xffd9a0,1.1);

/* gerbang kerajaan */
const gate=new THREE.Group();gate.position.set(0,0,15);
const TXg2=TXs.clone();TXg2.needsUpdate=true;TXg2.repeat.set(.3,.3);
const gm=new THREE.MeshStandardMaterial({color:0xcfc7b8,map:TXg2,bumpMap:TXg2,bumpScale:.9,roughness:.95});
{const sh=new THREE.Shape();sh.moveTo(-3.4,-.3);sh.lineTo(3.4,-.3);sh.lineTo(3.4,5);sh.lineTo(-3.4,5);sh.closePath();
 const hole=new THREE.Path();hole.moveTo(-1.5,0);hole.lineTo(-1.5,2.2);hole.absarc(0,2.2,1.5,Math.PI,0,true);hole.lineTo(1.5,0);hole.closePath();sh.holes.push(hole);
 const gg=new THREE.ExtrudeGeometry(sh,{depth:2,bevelEnabled:false,curveSegments:20});gg.translate(0,0,-1);gate.add(new THREE.Mesh(gg,gm))}
for(let k=0;k<9;k++)bx(gate,.5,.5,.7,0xb9b2a5,-3.2+k*.8,5.25,0);
[-4.2,4.2].forEach(x=>{cy(gate,1.5,1.6,7,0xcfc7b8,x,3.5,0,18);cy(gate,1.8,1.5,.4,0xb9b2a5,x,7.15,0,18);
  for(let k=0;k<10;k++){const q=k*.628,o=bx(gate,.45,.5,.5,0xb9b2a5,x+Math.cos(q)*1.7,7.6,Math.sin(q)*1.7);o.rotation.y=-q}
  cn(gate,2,2.6,0xa8321f,x,8.7,0,18);flagsAt(gate,x,9.9,0);bx(gate,.35,.7,.2,0x2a2030,x,5,1.5);bx(gate,.3,.55,.05,0,x,3.6,1.55,EM(0xffc86a))});
[-1,1].forEach(sd=>{bx(gate,4.8,4.4,1.5,0xb9b2a5,sd*8.1,2.2,0);for(let k=0;k<6;k++)bx(gate,.5,.45,.7,0xb9b2a5,sd*(5.9+k*.8),4.65,0)});
const dL=new THREE.Group(),dR=new THREE.Group();dL.position.set(-1.5,0,.9);dR.position.set(1.5,0,.9);
bx(dL,1.5,3.6,.14,0x6b4528,.75,1.8,0);bx(dR,1.5,3.6,.14,0x6b4528,-.75,1.8,0);
[.7,1.8,2.9].forEach(y=>{bx(dL,1.5,.12,.18,0x2c2c3a,.75,y,0);bx(dR,1.5,.12,.18,0x2c2c3a,-.75,y,0)});
gate.add(dL,dR);guardAt(gate,-2.4,0,1.6,0,1.9);guardAt(gate,2.4,0,1.6,0,1.9);sc.add(gate);
[-1.9,1.9].forEach(x=>{const l=new THREE.PointLight(0xffa24a,1.6,9);l.position.set(x,2.8,15.95);sc.add(l);torches.push({l,b:1.6,p:Math.random()*9,low:true,gate:true});
  const f=new THREE.Mesh(new THREE.SphereGeometry(.13,8,8),EM(0xffa040));f.position.set(x,2.8,.95);f.userData.noshadow=true;gate.add(f)});

/* kolam ikan, bebek, burung */
const TXn=ctex(256,256,(g,w,h)=>{g.fillStyle='#808080';g.fillRect(0,0,w,h);for(let i=0;i<500;i++){const x=rn()*w,y=rn()*h,r=6+rn()*18,c=g.createRadialGradient(x,y,0,x,y,r),v=rn()<.5?255:0;c.addColorStop(0,`rgba(${v},${v},${v},.18)`);c.addColorStop(1,`rgba(${v},${v},${v},0)`);g.fillStyle=c;g.fillRect(x-r,y-r,r*2,r*2)}},3,3);
const water=new THREE.Mesh(new THREE.CircleGeometry(1,48),new THREE.MeshStandardMaterial({color:0x2d7088,emissive:0x0c2f3c,emissiveIntensity:.5,transparent:true,opacity:.62,roughness:.1,metalness:.25,bumpMap:TXn,bumpScale:.5,depthWrite:false}));
water.scale.set(PRX*.98,PRZ*.98,1);water.rotation.x=-Math.PI/2;water.position.set(PX,-.2,PZ);water.renderOrder=2;water.userData.noshadow=true;sc.add(water);
for(let i=0;i<9;i++){const a=rn()*6.283,e=Math.sqrt(rn())*.75,x=PX+Math.cos(a)*PRX*e,z=PZ+Math.sin(a)*PRZ*e,l=new THREE.Mesh(new THREE.CylinderGeometry(.22+rn()*.15,.22,.015,14),SM(0x3f8a3c,0,.7));l.position.set(x,-.185,z);sc.add(l);
  if(i%3===0){const f=new THREE.Mesh(new THREE.SphereGeometry(.07,8,6),SM(0xff9ac8,0,.6));f.position.set(x,-.15,z);sc.add(f)}}
for(let i=0;i<26;i++){const a=rn()*6.283,e=1.05+rn()*.2,x=PX+Math.cos(a)*PRX*e,z=PZ+Math.sin(a)*PRZ*e,h=1+rn()*.8,g=new THREE.Group();
  add(g,new THREE.CylinderGeometry(.015,.02,h,5),SM(0x6b8a3a,0,1),0,h/2,0);if(i%3===0)add(g,new THREE.CylinderGeometry(.04,.04,.22,6),SM(0x4a2f1b,0,1),0,h,0);
  g.position.set(x,th(x,z),z);sc.add(g);sway.push({g,p:rn()*6})}
for(let i=0;i<12;i++){const a=i/12*6.283+rn()*.3,e=1.2+rn()*.25,x=PX+Math.cos(a)*PRX*e,z=PZ+Math.sin(a)*PRZ*e,m=blob(.3+rn()*.5,.7,0x7b7973,i*3+9);m.scale.y=.6;m.position.set(x,th(x,z)+.05,z);m.rotation.y=rn()*6;sc.add(m)}
function koi(seed){const q=mb(seed),g=new THREE.Group(),pal=['#e8581c','#ff9a2e','#d93a1a','#161616'];
  const t=new THREE.CanvasTexture((()=>{const c=document.createElement('canvas');c.width=128;c.height=64;const x=c.getContext('2d');x.fillStyle=seed%3===1?'#f08a2a':'#f4efe6';x.fillRect(0,0,128,64);for(let i=0;i<9;i++){x.fillStyle=pal[(i%4===3&&seed%3===0)?3:i%3];x.beginPath();x.ellipse(q()*128,q()*64,10+q()*22,6+q()*10,q()*3,0,6.3);x.fill()}return c})());
  const mat=new THREE.MeshStandardMaterial({map:t,roughness:.45});
  add(g,new THREE.SphereGeometry(.5,16,12),mat,0,0,0).scale.set(1.9,.55,.62);
  const tail=new THREE.Group();tail.position.x=-.85;const tm=add(tail,new THREE.ConeGeometry(.3,.7,10),mat,-.3,0,0);tm.rotation.z=Math.PI/2;tm.scale.set(1,1,.25);g.add(tail);
  add(g,new THREE.ConeGeometry(.12,.35,6),mat,0,.3,0).scale.z=.3;
  [1,-1].forEach(sd=>{const f=add(g,new THREE.ConeGeometry(.1,.3,6),mat,.35,-.12,sd*.3);f.rotation.z=1.2;f.rotation.x=sd*.8;f.scale.z=.3});
  g.scale.setScalar(.4+rn()*.2);g.userData={tail,seed,a:rn()*6.28,sp:.25+rn()*.25,ax:PRX*(.4+rn()*.35),az:PRZ*(.35+rn()*.3),y:-.5-rn()*.15,dir:rn()<.5?1:-1};sc.add(g);return g}
const fishes=[];for(let i=0;i<7;i++)fishes.push(koi(i+3));
function duck(w){const g=new THREE.Group(),bm=SM(w?0xf2f0e8:0x7a5a3a,0,.8),hm=SM(w?0xf2f0e8:0x1f6b3a,0,.6),om=SM(0xe89a2a,0,.6);
  add(g,new THREE.SphereGeometry(.3,12,10),bm,0,.12,0).scale.set(1.4,.8,.85);add(g,new THREE.SphereGeometry(.15,10,8),hm,.38,.42,0);
  add(g,new THREE.ConeGeometry(.05,.16,6),om,.55,.4,0).rotation.z=-Math.PI/2;add(g,new THREE.ConeGeometry(.1,.25,6),bm,-.45,.24,0).rotation.z=1.9;
  g.scale.setScalar(1.1);g.userData={a:rn()*6.28,sp:.1+rn()*.06,ax:PRX*(.55+rn()*.2),az:PRZ*(.5+rn()*.2),dir:rn()<.5?1:-1};sc.add(g);return g}
const ducks=[duck(false),duck(false),duck(true)];
function wingGeo(pts,sd){const sh=new THREE.Shape();sh.moveTo(pts[0][0],pts[0][1]);for(let i=1;i<pts.length;i++)sh.lineTo(pts[i][0],pts[i][1]);sh.closePath();const g=new THREE.ShapeGeometry(sh),q=g.attributes.position;for(let i=0;i<q.count;i++){const u=q.getX(i),v=q.getY(i);q.setXYZ(i,v,0,sd*u)}g.computeVertexNormals();return g}
const WIN=[[0,.05],[.12,.09],[.38,.06],[.38,-.08],[.3,-.06],[.2,-.12],[.1,-.1],[0,-.1]],WTP=[[0,.06],[.1,.03],[.17,-.03],[.1,-.08],[.05,-.05],[0,-.08]];
const bodyM=SM(0x8b929e,0,.9),neckM=new THREE.MeshStandardMaterial({color:0x4f7d72,metalness:.35,roughness:.5}),wingM=new THREE.MeshStandardMaterial({color:0x9aa1ab,side:THREE.DoubleSide,roughness:.9}),tipM=new THREE.MeshStandardMaterial({color:0x3d424c,side:THREE.DoubleSide,roughness:.9}),beakM=SM(0x3a3a3a,0,.6),eyeM=SM(0xe07a1a,0,.4),darkM=SM(0x3d424c,0,.9);
function bird(){const g=new THREE.Group();
  add(g,new THREE.SphereGeometry(.14,12,10),bodyM,0,0,0).scale.set(1.5,.95,.9);
  add(g,new THREE.SphereGeometry(.085,10,8),neckM,.16,.05,0).scale.set(1,1,.9);
  add(g,new THREE.SphereGeometry(.058,10,8),bodyM,.24,.09,0);
  add(g,new THREE.ConeGeometry(.014,.07,6),beakM,.3,.085,0).rotation.z=-Math.PI/2;
  [1,-1].forEach(sd=>add(g,new THREE.SphereGeometry(.011,6,6),eyeM,.265,.105,sd*.04));
  const tl=add(g,new THREE.ConeGeometry(.09,.22,8),bodyM,-.3,0,0);tl.rotation.z=Math.PI/2;tl.scale.set(1,1,.3);
  const tb=add(g,new THREE.ConeGeometry(.06,.07,8),darkM,-.4,0,0);tb.rotation.z=Math.PI/2;tb.scale.set(1,1,.3);
  const wings=[1,-1].map(sd=>{const p=new THREE.Group();p.position.set(.02,.06,sd*.09);
    p.add(new THREE.Mesh(wingGeo(WIN,sd),wingM));
    const t2=new THREE.Group();t2.position.set(0,0,sd*.38);t2.add(new THREE.Mesh(wingGeo(WTP,sd),tipM));p.add(t2);p.userData.tip=t2;g.add(p);return p});
  g.userData={wings,a:rn()*6.28,sp:.1+rn()*.08,R:8+rn()*6,y:5+rn()*4,ph:rn()*6,cx:0,cz:12};
  g.scale.setScalar(1.3);g.rotation.order='YXZ';sc.add(g);return g}
const birds=[],hawks=[];
/* ====== kawanan merpati (boids) dan elang yang melayang ======
   Bagian tubuh digabung jadi satu mesh berwarna per-vertex supaya ringan,
   sayap tetap terpisah (pangkal + ujung) agar bisa mengepak dan menekuk. */
function mergeParts(parts){const pos=[],nor=[],col=[];
  parts.forEach(([geo,c,m])=>{const g=geo.toNonIndexed();g.applyMatrix4(m);const p=g.attributes.position,n=g.attributes.normal,cc=new THREE.Color(c);
    for(let i=0;i<p.count;i++){pos.push(p.getX(i),p.getY(i),p.getZ(i));nor.push(n.getX(i),n.getY(i),n.getZ(i));col.push(cc.r,cc.g,cc.b)}});
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(nor,3));g.setAttribute('color',new THREE.Float32BufferAttribute(col,3));return g}
const MX=(x,y,z,sx=1,sy=1,sz=1,rz=0)=>new THREE.Matrix4().compose(new THREE.Vector3(x,y,z),new THREE.Quaternion().setFromEuler(new THREE.Euler(0,0,rz)),new THREE.Vector3(sx,sy,sz));
function birdBody(c){return mergeParts([
  [new THREE.SphereGeometry(.14,12,10),c.body,MX(0,0,0,1.5,.82,.78)],
  [new THREE.SphereGeometry(.085,10,8),c.neck,MX(.16,.05,0,1,1,.9)],
  [new THREE.SphereGeometry(.058,10,8),c.head,MX(.24,.09,0)],
  [new THREE.ConeGeometry(.014,.07,6),c.beak,MX(.3,.085,0,1,1,1,-Math.PI/2)],
  [new THREE.SphereGeometry(.011,6,6),c.eye,MX(.265,.105,.04)],[new THREE.SphereGeometry(.011,6,6),c.eye,MX(.265,.105,-.04)],
  [new THREE.ConeGeometry(.09,.22,8),c.body,MX(-.3,0,0,1,1,.3,Math.PI/2)],
  [new THREE.ConeGeometry(.06,.07,8),c.tail,MX(-.4,0,0,1,1,.3,Math.PI/2)]])}
const PIG={body:0x8b929e,neck:0x4f7d72,head:0x8b929e,beak:0x3a3a3a,eye:0xe07a1a,tail:0x3d424c},
 HAWK={body:0x5e4733,neck:0x8a6a4a,head:0xcdb894,beak:0x2a2622,eye:0xd9a020,tail:0x3a2c1f};
const HWIN=[[0,.09],[.15,.12],[.46,.1],[.46,-.12],[.3,-.13],[.14,-.17],[0,-.14]],
 HWTP=[[0,.1],[.12,.09],[.2,.05],[.16,.02],[.23,0],[.16,-.03],[.21,-.06],[.13,-.08],[0,-.12]];
const wsc=(pts,k)=>pts.map(([u,v])=>[u*k,v]);
const BK={pig:{g:birdBody(PIG),w:[wingGeo(wsc(WIN,1.25),1),wingGeo(wsc(WIN,1.25),-1)],t:[wingGeo(wsc(WTP,1.25),1),wingGeo(wsc(WTP,1.25),-1)],span:.475,
    m:new THREE.MeshStandardMaterial({vertexColors:true,roughness:.85}),wm:wingM,tm:tipM},
  hawk:{g:birdBody(HAWK),w:[wingGeo(wsc(HWIN,1.4),1),wingGeo(wsc(HWIN,1.4),-1)],t:[wingGeo(wsc(HWTP,1.4),1),wingGeo(wsc(HWTP,1.4),-1)],span:.644,
    m:new THREE.MeshStandardMaterial({vertexColors:true,roughness:.9}),
    wm:new THREE.MeshStandardMaterial({color:0x6b5440,side:THREE.DoubleSide,roughness:.9}),tm:new THREE.MeshStandardMaterial({color:0x2e241a,side:THREE.DoubleSide,roughness:.9})}};
function flyer(kind){const k=BK[kind],g=new THREE.Group(),hk=kind==='hawk';g.add(new THREE.Mesh(k.g,k.m));
  const wings=[0,1].map(i=>{const sd=i?-1:1,p=new THREE.Group();p.position.set(.02,.06,sd*.09);p.add(new THREE.Mesh(k.w[i],k.wm));
    const t2=new THREE.Group();t2.position.set(0,0,sd*k.span);t2.add(new THREE.Mesh(k.t[i],k.tm));p.add(t2);p.userData.tip=t2;g.add(p);return p});
  g.rotation.order='YXZ';g.scale.setScalar(hk?2.7:1.15);
  g.userData={kind,wings,p:new THREE.Vector3(),v:new THREE.Vector3(),ph:Math.random()*6.28,amp:1,fq:(hk?2.4:6.2)+Math.random()*1.4,yaw:0,bank:0,glide:0,
    a:Math.random()*6.28,c:new THREE.Vector3(),R:0,w:0};
  sc.add(g);return g}
for(let i=0;i<18;i++){const b=flyer('pig'),u=b.userData,a=rn()*6.28;u.p.set(Math.cos(a)*4,13+rn()*2,4+Math.sin(a)*4);u.v.set(Math.cos(a+1.6)*4,0,Math.sin(a+1.6)*4);birds.push(b)}
[[-20,20.5,-26,15,.3],[22,23,-36,19,-.22]].forEach(([x,y,z,R,w])=>{const h=flyer('hawk'),u=h.userData;u.c.set(x,y,z);u.R=R;u.w=w;hawks.push(h)});
const FT=new THREE.Vector3(),_a=new THREE.Vector3(),_s=new THREE.Vector3(),_al=new THREE.Vector3(),_co=new THREE.Vector3(),_d=new THREE.Vector3();
let FLOOR=0;
function birdPose(b,dt,t,bf){const u=b.userData,v=u.v,sp=Math.max(v.length(),.001),hk=u.kind==='hawk';
  const yaw=Math.atan2(-v.z,v.x);let dy=yaw-u.yaw;dy=Math.atan2(Math.sin(dy),Math.cos(dy));u.yaw=yaw;
  const bank=Math.max(-.95,Math.min(.95,-(dy/dt)*bf));u.bank+=(bank-u.bank)*Math.min(1,dt*3.5);
  const pitch=Math.asin(Math.max(-1,Math.min(1,v.y/sp)));
  /* merpati mengepak saat naik atau melambat, meluncur saat turun; elang hampir selalu melayang */
  let want;if(hk)want=Math.sin(t*.31+u.ph*3)>.95?1:0;
  else{want=v.y>.3||sp<3.7?1:(v.y<-.4?0:.7);if(u.glide>0){u.glide-=dt;want=0}else if(Math.random()<dt*.07)u.glide=.5+Math.random()*1.1}
  u.amp+=(want-u.amp)*Math.min(1,dt*(want>u.amp?7:2.5));
  u.ph+=dt*u.fq*6.2832*(.55+.45*u.amp);
  const s=Math.sin(u.ph),A=u.amp*s*(hk?.5:.78)+(1-u.amp)*(hk?.1:.2),B=u.amp*Math.sin(u.ph-.9)*(hk?.32:.45)+(1-u.amp)*(hk?-.08:-.05);
  u.wings[0].rotation.x=-A;u.wings[1].rotation.x=A;u.wings[0].userData.tip.rotation.x=-B;u.wings[1].userData.tip.rotation.x=B;
  b.position.copy(u.p);b.position.y-=u.amp*s*.035*b.scale.y;b.rotation.set(u.bank,yaw,pitch*.8)}
function flockStep(dt,t){if(dt<=0)return;
  if(!FLOOR){const bb=new THREE.Box3().setFromObject(castle);FLOOR=Math.max(9.5,bb.max.y+1.2)}
  FT.set(Math.sin(t*.07)*15,FLOOR+3.2+Math.sin(t*.19)*2,-3+Math.sin(t*.11+1.3)*11);
  const vis=birds.filter(b=>b.visible);
  vis.forEach(b=>{const u=b.userData;_s.set(0,0,0);_al.set(0,0,0);_co.set(0,0,0);let n=0;
    vis.forEach(o=>{if(o===b)return;const w=o.userData;_d.subVectors(w.p,u.p);const d2=_d.lengthSq();
      if(d2<1.8)_s.addScaledVector(_d,-1/(d2+.05));if(d2<22){_al.add(w.v);_co.add(w.p);n++}});
    _a.copy(_s).multiplyScalar(1.5);
    if(n){_al.divideScalar(n).sub(u.v).multiplyScalar(.9);_co.divideScalar(n).sub(u.p).multiplyScalar(.4);_a.add(_al).add(_co)}
    _d.subVectors(FT,u.p);const dl=_d.length();if(dl>.01)_a.addScaledVector(_d,Math.min(2.4,dl*.16)/dl);
    if(u.p.y<FLOOR)_a.y+=(FLOOR-u.p.y)*2.5;if(u.p.y>FLOOR+9)_a.y-=(u.p.y-FLOOR-9)*2;
    u.v.addScaledVector(_a,dt*2.2);u.v.y=Math.max(-2.2,Math.min(2.2,u.v.y));
    const sp=u.v.length();if(sp>5.6)u.v.multiplyScalar(5.6/sp);else if(sp<3.1)u.v.multiplyScalar(3.1/Math.max(sp,.001));
    u.p.addScaledVector(u.v,dt);birdPose(b,dt,t,.4)});
  hawks.forEach(h=>{if(!h.visible)return;const u=h.userData;u.a+=u.w*dt;u.c.x+=Math.sin(t*.03+u.R)*dt*.4;
    const cx=Math.cos(u.a)*u.R,cz=Math.sin(u.a)*u.R*.8;u.p.set(u.c.x+cx,u.c.y+Math.sin(t*.13+u.R)*1.2,u.c.z+cz);
    u.v.set(-Math.sin(u.a)*u.R*u.w,Math.cos(t*.13+u.R)*.15,Math.cos(u.a)*u.R*.8*u.w);birdPose(h,dt,t,1.1)})}

/* ====== awan 3D yang bergerak pelan, diterangi bulan atau matahari ====== */
const cloudTx=[0,1,2].map(()=>ctex(256,128,(g,w,h)=>{for(let i=0;i<40;i++){const x=w*(.16+rn()*.68),mid=1-Math.abs(x-w/2)/(w/2),y=h*(.6-mid*.18-rn()*.16),r=h*(.1+rn()*.16+mid*.08),c=g.createRadialGradient(x,y,0,x,y,r);
    c.addColorStop(0,'rgba(255,255,255,.6)');c.addColorStop(.55,'rgba(255,255,255,.25)');c.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=c;g.fillRect(x-r,y-r,r*2,r*2)}
  g.globalCompositeOperation='source-atop';const lg=g.createLinearGradient(0,h*.25,0,h*.85);lg.addColorStop(0,'#ffffff');lg.addColorStop(1,'#8e93ad');g.fillStyle=lg;g.fillRect(0,0,w,h)}));
cloudTx.forEach(t=>{t.wrapS=t.wrapT=THREE.ClampToEdgeWrapping});
const clouds=[];
for(let i=0;i<16;i++){const m=new THREE.SpriteMaterial({map:cloudTx[i%3],transparent:true,depthWrite:false,fog:false}),s=new THREE.Sprite(m),sw=70+rn()*90;
  s.scale.set(sw,sw*.42,1);s.userData={az:rn()*6.2832,r:150+rn()*150,y:38+rn()*55,sp:(.0025+rn()*.004)*(rn()<.5?-1:1)};sc.add(s);clouds.push(s)}
function cloudStep(dt){clouds.forEach(c=>{if(!c.visible)return;const u=c.userData;u.az+=u.sp*dt;c.position.set(Math.cos(u.az)*u.r,u.y,Math.sin(u.az)*u.r)})}

/* dekorasi */
function tex(draw,w,h){const c=document.createElement('canvas');c.width=w;c.height=h;draw(c.getContext('2d'),w,h);return new THREE.CanvasTexture(c)}
const haloT=tex((g,w,h)=>{const r=g.createRadialGradient(w/2,h/2,0,w/2,h/2,w/2);r.addColorStop(0,'rgba(255,255,255,.9)');r.addColorStop(.35,'rgba(255,255,255,.25)');r.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=r;g.fillRect(0,0,w,h)},128,128);
/* obor dinding kiri-kanan di welcome */
[-1,1].forEach(sd=>{const x=sd*7.2,l=new THREE.PointLight(0xffa24a,2.6,14);l.position.set(x,3.2,16.1);sc.add(l);torches.push({l,b:2.6,p:Math.random()*9,low:true,gate:true,bright:true});
  bx(gate,.12,.5,.12,0x4a2f1b,x,2.7,1.0);const f=new THREE.Mesh(new THREE.SphereGeometry(.17,8,8),EM(0xffa040));f.position.set(x,3.05,1.12);f.userData.noshadow=true;gate.add(f);
  const hs=new THREE.Sprite(new THREE.SpriteMaterial({map:haloT,color:0xffa24a,transparent:true,blending:THREE.AdditiveBlending,depthWrite:false,fog:false}));hs.scale.set(3.2,3.2,1);hs.position.set(x,3.05,1.12);gate.add(hs)});
/* kota kerajaan */
const COL=[[0,2,1.45],[-3.4,-.8,1.4],[3.4,-.8,1.4],[-2.2,-2.6,.95]],townLow=[],lampHalos=[],npcs=[],spray=[];
SP.forEach(p=>COL.push([p[0],p[1],1.6]));
const TXr=TXt.clone();TXr.needsUpdate=true;TXr.repeat.set(.25,.25);
const PL=[0xe6d9bd,0xd8c6a0,0xcdbb98,0xe9e0cc,0xc9b08a],RC=[0xa8321f,0x7a3b2a,0x2f6f9f,0x5a6b3a];
function house(x,z,w,d,h,pc,rc){const g=new THREE.Group(),rh=w*.55,pm=new THREE.MeshStandardMaterial({color:pc,roughness:.95,bumpMap:TXs,bumpScale:.4});
  bx(g,w+.3,1.8,d+.3,0x8a8a96,0,-.3,0);bx(g,w,h,d,0,0,.6+h/2,0,pm);
  [[1,1],[1,-1],[-1,1],[-1,-1]].forEach(a=>bx(g,.13,h,.13,0x4a2f1b,a[0]*w/2,.6+h/2,a[1]*d/2));
  [.6+h*.5,.6+h].forEach(y=>{bx(g,w,.1,.1,0x4a2f1b,0,y,d/2+.01);bx(g,w,.1,.1,0x4a2f1b,0,y,-d/2-.01);bx(g,.1,.1,d,0x4a2f1b,w/2+.01,y,0);bx(g,.1,.1,d,0x4a2f1b,-w/2-.01,y,0)});
  bx(g,.55,.95,.07,0x4a2f1b,0,.6+.48,d/2+.04);
  [-1,1].forEach(sd=>{bx(g,.38,.42,.07,0,sd*w*.28,.6+h*.62,d/2+.04,winM);bx(g,.07,.42,.38,0,sd*(w/2+.04),.6+h*.62,0,winM)});
  const sh2=new THREE.Shape();sh2.moveTo(-(w+.5)/2,0);sh2.lineTo((w+.5)/2,0);sh2.lineTo(0,rh);sh2.closePath();
  const rg=new THREE.ExtrudeGeometry(sh2,{depth:d+.5,bevelEnabled:false});rg.translate(0,0,-(d+.5)/2);
  const roof=new THREE.Mesh(rg,new THREE.MeshStandardMaterial({color:rc,map:TXr,bumpMap:TXr,bumpScale:1,roughness:.9}));roof.position.y=.6+h;g.add(roof);
  bx(g,.4,rh*.8,.4,0x8a8a96,w*.22,.6+h+rh*.55,-d*.15);
  g.position.set(x,th(x,z),z);g.rotation.y=Math.atan2(-x,-(z-2));sc.add(g);return g}
{let n=0;for(let k=0;k<16;k++){const a=k*.3927+.15,x=Math.cos(a)*11.5,z=Math.sin(a)*11.5;if(z>7.5||(z<-8.5&&Math.abs(x)<8))continue;
  const m=house(x,z,2.4+rn()*.9,2+rn()*.6,1.6+rn()*(n%3===0?1.6:.6),PL[Math.floor(rn()*5)],RC[Math.floor(rn()*4)]);if(n++%2)townLow.push(m)}}
function stall(x,z,c1){const g=new THREE.Group();bx(g,2.2,.9,1.1,0x8a5a3a,0,.45,.2);[[-1,-.3],[1,-.3],[-1,.7],[1,.7]].forEach(q=>bx(g,.12,2.2,.12,0x6b4528,q[0],1.1,q[1]));
  for(let k=0;k<6;k++)bx(g,.4,.1,1.8,k%2?0xffffff:c1,-1+k*.4,2.3,.2);bx(g,.5,.4,.5,0xc79a5b,-.5,1.1,.2);bx(g,.4,.3,.4,0xe0b86a,.5,1.05,.3);
  g.position.set(x,0,z);g.rotation.y=Math.atan2(-x,-(z-2));sc.add(g)}
stall(-3.4,-.8,0x2f6f9f);stall(3.4,-.8,0x3f8a3c);
{const g=new THREE.Group();cy(g,.7,.75,.8,0x8a8a96,0,.4,0,14);cy(g,.5,.5,.06,0x1b3d4a,0,.78,0,14);[-1,1].forEach(q=>bx(g,.1,1.4,.1,0x6b4528,q*.6,1.2,0));bx(g,1.5,.08,.12,0x6b4528,0,1.9,0);const r=cn(g,.95,.6,0xa8321f,0,2.25,0,4);r.rotation.y=Math.PI/4;r.scale.z=.6;g.position.set(-2.2,0,-2.6);sc.add(g)}
{const g=new THREE.Group();g.position.set(0,0,2);cy(g,1.4,1.5,.5,0x8a8a96,0,.25,0,24);
  const wt=cy(g,1.15,1.15,.08,0x2d7088,0,.44,0,24);wt.material=new THREE.MeshStandardMaterial({color:0x2d7088,emissive:0x0c2f3c,emissiveIntensity:.4,transparent:true,opacity:.8,roughness:.1,metalness:.2,bumpMap:TXn,bumpScale:.5});wt.userData.noshadow=true;
  cy(g,.2,.28,1.1,0xcfc7b8,0,.9,0,12);cy(g,.7,.45,.18,0xb9b2a5,0,1.15,0,18);cy(g,.12,.16,.6,0xcfc7b8,0,1.55,0,10);sc.add(g)}
for(let i=0;i<16;i++){const q=new THREE.Sprite(new THREE.SpriteMaterial({map:haloT,color:0xbfe6ff,transparent:true,opacity:.7,depthWrite:false,blending:THREE.AdditiveBlending,fog:false}));q.scale.setScalar(.16);q.userData={t:i/16*.9,ph:i*.39,s:.55+(i%4)*.12};sc.add(q);spray.push(q)}
for(let k=0;k<10;k++){const a=k*.628,x=Math.cos(a)*3.5,z=2+Math.sin(a)*3.5;if(nearSt(x,z,3)||Math.hypot(x+3.4,z+.8)<2||Math.hypot(x-3.4,z+.8)<2||Math.hypot(x+2.2,z+2.6)<1.6)continue;
  const g=new THREE.Group();cy(g,.04,.07,2.3,0x2c2c3a,0,1.15,0,6);bx(g,.22,.3,.22,0,0,2.45,0,winM);cn(g,.2,.18,0x2c2c3a,0,2.69,0,4);
  const h=new THREE.Sprite(new THREE.SpriteMaterial({map:haloT,color:0xffb866,transparent:true,blending:THREE.AdditiveBlending,depthWrite:false,fog:false}));h.scale.set(1.8,1.8,1);h.position.y=2.45;g.add(h);lampHalos.push(h);
  g.position.set(x,th(x,z),z);sc.add(g)}
{const n=104,po=new THREE.InstancedMesh(new THREE.CylinderGeometry(.05,.06,.95,6),M(0x6b4528),n),ra=new THREE.InstancedMesh(new THREE.BoxGeometry(.66,.07,.05),M(0x6b4528),n*2),dm=new THREE.Object3D();let i=0,j=0;
  for(let k=0;k<n;k++){const a=k/n*6.2832,x=Math.cos(a)*9.95,z=Math.sin(a)*9.95;if(z>7.2)continue;dm.position.set(x,th(x,z)+.47,z);dm.rotation.set(0,0,0);dm.updateMatrix();po.setMatrixAt(i++,dm.matrix);
    dm.rotation.y=Math.atan2(-Math.cos(a),-Math.sin(a));[.3,.7].forEach(y=>{dm.position.set(x,th(x,z)+y,z);dm.updateMatrix();ra.setMatrixAt(j++,dm.matrix)})}
  po.count=i;ra.count=j;po.userData.noshadow=ra.userData.noshadow=true;sc.add(po,ra)}
for(let k=0;k<16;k++){const a=rn()*6.283,r=10.5+rn()*.5,x=Math.cos(a)*r,z=Math.sin(a)*r;if(z>7.5||(z<-8.5&&Math.abs(x)<8))continue;if(k%2)bx(sc,.45,.45,.45,0x9a6b3f,x,th(x,z)+.22,z).rotation.y=rn()*3;else cy(sc,.25,.25,.55,0x7a4a2a,x,th(x,z)+.27,z,10)}
function npc(cl,hat){const g=new THREE.Group(),sk=SM(0xe3a982,0,.7),cm=SM(cl,0,.85);
  const legs=[-1,1].map(q=>{const l=new THREE.Group();l.position.set(q*.1,.55,0);add(l,new THREE.CylinderGeometry(.07,.06,.55,6),SM(0x3d2a1c,0,.8),0,-.27,0);g.add(l);return l});
  add(g,new THREE.CylinderGeometry(.16,.2,.6,8),cm,0,.85,0);add(g,new THREE.SphereGeometry(.12,8,8),sk,0,1.3,0);
  if(hat)add(g,new THREE.ConeGeometry(.17,.2,8),SM(hat,0,.8),0,1.48,0);
  g.userData={legs};g.scale.setScalar(1.1);sc.add(g);return g}
[[0xb03a2e,0x6b3fa0],[0x2e6fb0,0],[0x3f8a3c,0xd9a441],[0x8a5a9a,0],[0xc7a03a,0x5a3a20],[0x2e8a8a,0]].forEach((c,i)=>{const n=npc(c[0],c[1]);n.userData.u={a:i*1.05,R:2.7+(i%3)*.45,sp:(.22+(i%4)*.05)*(i%2?1:-1)};npcs.push(n)});
/* benteng tinggi di sekeliling kota */
{const WR=14,n=56,ws=new THREE.InstancedMesh(new THREE.BoxGeometry(2.25,7.8,1.15),M(0xb9b2a5),n),mr=new THREE.InstancedMesh(new THREE.BoxGeometry(.7,.55,1),M(0xb9b2a5),n*2),dm=new THREE.Object3D();let i=0,j=0;
  for(let k=0;k<n;k++){const a=k/n*6.2832,x=Math.cos(a)*WR,z=Math.sin(a)*WR;if(z>7.5||(z<-9&&Math.abs(x)<5.4))continue;
    const y=th(x,z)+2,ry=Math.atan2(-Math.cos(a),-Math.sin(a));dm.position.set(x,y-1.5,z);dm.rotation.set(0,ry,0);dm.updateMatrix();ws.setMatrixAt(i++,dm.matrix);
    [-.5,.5].forEach(o=>{dm.position.set(x-Math.sin(a)*o,y+2.65,z+Math.cos(a)*o);dm.updateMatrix();mr.setMatrixAt(j++,dm.matrix)});
    if(k%4===0){const ty=th(x,z);cy(sc,1.15,1.25,6.2,0xc9c2b4,x,ty+2.7,z,14);cn(sc,1.5,1.9,0xa8321f,x,ty+6.75,z,14);if(k%8===0)flagsAt(sc,x,ty+7.6,z)}}
  ws.count=i;mr.count=j;sc.add(ws,mr)}
function wallSeg(x1,z1,x2,z2){const dx=x2-x1,dz=z2-z1,L=Math.hypot(dx,dz),cx=(x1+x2)/2,cz=(z1+z2)/2,m=new THREE.Mesh(new THREE.BoxGeometry(L+1.1,7.4,1.15),M(0xb9b2a5));m.position.set(cx,th(cx,cz)+.3,cz);m.castShadow=m.receiveShadow=true;const ang=Math.atan2(dz,dx),ty=th(cx,cz)+4.25;for(let q=-(L+1.1)/2+.35;q<=(L+1.1)/2-.3;q+=.8){const o=bx(sc,.45,.5,1.15,0xb9b2a5,cx+Math.cos(ang)*q,ty,cz+Math.sin(ang)*q);o.rotation.y=-ang;o.castShadow=true}m.rotation.y=-Math.atan2(dz,dx);sc.add(m)}
/* tembok penghubung kastil dengan benteng melingkar (menutup celah di kiri-kanan kastil) */
[-1,1].forEach(sd=>{wallSeg(sd*3.3,-13.4,sd*7.2,-12.1);const ty=th(sd*6.4,-12.4),c=cy(sc,.8,.85,6.4,0xc9c2b4,sd*6.4,ty+1.4,-12.4,14);c.castShadow=c.receiveShadow=true;
  for(let k=0;k<6;k++){const q=k/6*6.2832,o=bx(sc,.32,.42,.32,0xb9b2a5,sd*6.4+Math.cos(q)*.68,ty+4.8,-12.4+Math.sin(q)*.68);o.rotation.y=-q}});
[-1,1].forEach(sd=>{wallSeg(sd*11.9,7.2,sd*10.2,11);wallSeg(sd*10.2,11,sd*10.2,15);
  [[11.9,7.2],[10.2,11],[10.2,15]].forEach(([x,z])=>{const ty=th(sd*x,z),c=cy(sc,.8,.85,6.4,0xc9c2b4,sd*x,ty+1.4,z,14);c.castShadow=c.receiveShadow=true;
    for(let k=0;k<6;k++){const q=k/6*6.2832,o=bx(sc,.32,.42,.32,0xb9b2a5,sd*x+Math.cos(q)*.68,ty+4.8,z+Math.sin(q)*.68);o.rotation.y=-q}})});
const rings=[];
S.forEach((s,i)=>{const p=pos[i];
  const h=new THREE.Sprite(new THREE.SpriteMaterial({map:haloT,color:s.color,transparent:true,blending:THREE.AdditiveBlending,depthWrite:false,fog:false}));h.scale.set(2.6,2.6,1);h.position.set(p.x,s.h,p.z);sc.add(h);
  const rg=new THREE.Mesh(new THREE.RingGeometry(2.3,2.45,48),new THREE.MeshBasicMaterial({color:s.color,transparent:true,opacity:.5,side:THREE.DoubleSide}));rg.rotation.x=-Math.PI/2;rg.position.set(p.x,.2,p.z);rg.userData.noshadow=true;sc.add(rg);rings.push(rg)});
let lbs=[];function labels(){lbs.forEach(l=>sc.remove(l));lbs=[];const T='"MedievalSharp","DotGothic16",Georgia,serif';
  S.forEach((s,i)=>{const hex='#'+new THREE.Color(s.color).getHexString(),p=pos[i];
    const lb=new THREE.Sprite(new THREE.SpriteMaterial({map:tex((g,w,h)=>{g.fillStyle='rgba(24,16,34,.82)';g.fillRect(0,0,w,h);g.strokeStyle=hex;g.lineWidth=5;g.strokeRect(3,3,w-6,h-6);g.fillStyle='#fff3d6';g.font='32px '+T;g.textAlign='center';g.textBaseline='middle';g.fillText(cur(i).label,w/2,h/2+2)},256,64),transparent:true,depthTest:false,sizeAttenuation:false,fog:false}));
    lb.scale.set(.17,.042,1);lb.renderOrder=10;lb.position.set(p.x,s.h+.9,p.z);lb.visible=mode==='play';sc.add(lb);lbs.push(lb)})}
(document.fonts?document.fonts.load('32px MedievalSharp'):Promise.resolve()).catch(()=>{}).then(labels);
const coins=[];let got=0;
for(let i=0;i<S.length;i++){const a=SA[i],r=4.7;
  const c=new THREE.Mesh(new THREE.CylinderGeometry(.35,.35,.1,24),new THREE.MeshStandardMaterial({color:0xffd23f,metalness:.7,roughness:.3,emissive:0xaa7a00,emissiveIntensity:.45}));
  c.rotation.order='YXZ';c.rotation.x=Math.PI/2;c.position.set(Math.cos(a)*r,.9,Math.sin(a)*r);sc.add(c);coins.push(c)}
function grab(c){if(!c.visible)return;c.visible=false;got++;$('coin').textContent='🪙 '+got+'/'+coins.length;$('xpb').style.width=(got/coins.length*100)+'%';if(got===coins.length)allCoins()}
function toast(m){const e=$('toast');e.textContent=m;e.classList.add('on');setTimeout(()=>e.classList.remove('on'),2800)}
const ff=new THREE.Group();
for(let i=0;i<40;i++){const f=new THREE.Sprite(new THREE.SpriteMaterial({map:haloT,color:0xffe9a8,transparent:true,blending:THREE.AdditiveBlending,depthWrite:false}));f.scale.setScalar(.4);f.position.set((Math.random()-.5)*20,.8+Math.random()*4,(Math.random()-.5)*16);f.userData.p=Math.random()*6;ff.add(f)}
sc.add(ff);
const smT=tex((g)=>{const r=g.createRadialGradient(32,32,0,32,32,32);r.addColorStop(0,'rgba(225,225,230,.85)');r.addColorStop(1,'rgba(225,225,230,0)');g.fillStyle=r;g.fillRect(0,0,64,64)},64,64);
const chim=groups[1].localToWorld(new THREE.Vector3(.7,2.9,-.7)),smoke=[];
for(let i=0;i<10;i++){const q=new THREE.Sprite(new THREE.SpriteMaterial({map:smT,transparent:true,depthWrite:false,opacity:0}));q.userData.t=i/10;sc.add(q);smoke.push(q)}

/* pahlawan (ksatria) */
const hero=new THREE.Group();
const steel=SM(0xaab4c4,.8,.35),cloth=SM(0x23407a,0,.85),skin=SM(0xe3a982,0,.7),redm=SM(0xa8321f,0,.8),leath=SM(0x3d2a1c,0,.8),gold=SM(0xd9a441,.8,.35),dk=SM(0x111111,0,.5);
add(hero,new THREE.CylinderGeometry(.3,.26,.8,14),steel,0,1.05,0);
add(hero,new THREE.CylinderGeometry(.27,.32,.35,14),cloth,0,.62,0);
add(hero,new THREE.CylinderGeometry(.31,.31,.08,14),leath,0,.8,0);
add(hero,new THREE.SphereGeometry(.23,18,14),skin,0,1.7,0);
add(hero,new THREE.SphereGeometry(.26,18,14,0,6.283,0,1.75),steel,0,1.74,0);
add(hero,new THREE.BoxGeometry(.05,.2,.04),steel,0,1.68,.25);
add(hero,new THREE.ConeGeometry(.06,.35,8),redm,0,2.15,-.05).rotation.x=-.4;
add(hero,new THREE.SphereGeometry(.03,8,8),dk,-.09,1.72,.21);add(hero,new THREE.SphereGeometry(.03,8,8),dk,.09,1.72,.21);
const limb=(x,y,len,r,m,end)=>{const gp=new THREE.Group();gp.position.set(x,y,0);add(gp,new THREE.CylinderGeometry(r,r*.85,len,10),m,0,-len/2,0);add(gp,new THREE.SphereGeometry(r*1.15,10,8),end,0,-len,0);hero.add(gp);return gp};
const armL=limb(-.4,1.35,.7,.09,steel,skin),armR=limb(.4,1.35,.7,.09,steel,skin),legL=limb(-.15,.72,.72,.12,cloth,leath),legR=limb(.15,.72,.72,.12,cloth,leath);
add(armL,new THREE.CylinderGeometry(.3,.3,.05,18),redm,-.1,-.4,.08).rotation.z=Math.PI/2;
add(armL,new THREE.TorusGeometry(.3,.025,6,24),gold,-.13,-.4,.08).rotation.y=Math.PI/2;
const sw=new THREE.Group();add(sw,new THREE.BoxGeometry(.07,.8,.05),leath,0,-.42,0);add(sw,new THREE.BoxGeometry(.09,.08,.06),gold,0,-.84,0);add(sw,new THREE.BoxGeometry(.22,.04,.05),gold,0,-.02,0);add(sw,new THREE.CylinderGeometry(.025,.025,.2,8),leath,0,.1,0);add(sw,new THREE.SphereGeometry(.04,8,8),gold,0,.22,0);sw.position.set(.3,.86,-.08);sw.rotation.set(.5,0,.2);hero.add(sw);
const cape=add(hero,new THREE.PlaneGeometry(.66,1.05,1,4),redm,0,1.0,-.3);cape.material=redm.clone();cape.material.side=THREE.DoubleSide;
hero.position.set(0,.16,-1);hero.rotation.y=Math.PI;sc.add(hero);

sc.traverse(o=>{if(o.isMesh&&o.material&&o.material.isMeshStandardMaterial&&!o.userData.noshadow&&!o.userData.terrain&&o.parent!==tf){o.castShadow=true;o.receiveShadow=true}});
ground.receiveShadow=true;plaza.receiveShadow=true;

/* kualitas grafis */
function applyGfx(){const lo=gfx==='low';
  R.setPixelRatio(lo?Math.min(1,prCap):Math.min(devicePixelRatio,1.5,prCap));resize();
  R.shadowMap.enabled=!lo;sun.castShadow=!lo;sc.traverse(o=>{if(o.material)o.material.needsUpdate=true});
  tf.count=lo?260:1700;fl.count=lo?0:(fl.userData.n||0);
  ff.children.forEach((f,i)=>f.visible=!lo||i<12);
  birds.forEach((b,i)=>b.visible=i<(lo?7:18));hawks.forEach(h=>h.visible=!lo);clouds.forEach((c,i)=>c.visible=!lo||i%2===0);fishes.forEach((f,i)=>f.visible=i<(lo?3:7));ducks.forEach((d,i)=>d.visible=i<(lo?1:3));
  smoke.forEach(q=>q.visible=!lo);townLow.forEach(o=>o.visible=!lo);npcs.forEach((n,i)=>n.visible=i<(lo?2:6));
  document.querySelectorAll('#seg-gfx button').forEach(b=>b.classList.toggle('on',b.dataset.g===gfx));
  $('st-desc').textContent=lo?UI[lang].dlow:UI[lang].dhigh;
}

/* kontrol, mode intro / masuk gerbang / main */
/* tombol gerak dibaca dari posisi fisiknya (e.code), jadi tetap jalan dengan layout/IME apa pun; semua dilepas saat jendela kehilangan fokus */
const keys={},KC={KeyW:'w',KeyA:'a',KeyS:'s',KeyD:'d',ArrowUp:'arrowup',ArrowDown:'arrowdown',ArrowLeft:'arrowleft',ArrowRight:'arrowright'};
const keyOf=e=>KC[e.code]||(e.key||'').toLowerCase();
const releaseKeys=()=>{for(const k in keys)keys[k]=false};
addEventListener('keydown',e=>{keys[keyOf(e)]=true;if(e.key==='Escape')closeS();if(mode==='enter')et0=performance.now()-E3*1000});addEventListener('keyup',e=>{keys[keyOf(e)]=false;keys[(e.key||'').toLowerCase()]=false});
addEventListener('blur',releaseKeys);document.addEventListener('visibilitychange',()=>{if(document.hidden)releaseKeys()});
let target=null,lastNear=-1,camYaw=0,camEl=.42,gyY=0,gyP=0,gyroOn=true,g0=null;const joy={x:0,y:0};
function goTo(i){if(mode!=='play')return;if(hero.position.distanceTo(pos[i])<2.8){render(i);lastNear=i;return}
  const dir=pos[i].clone().sub(hero.position);dir.y=0;dir.normalize();target=pos[i].clone().sub(dir.multiplyScalar(1.9))}
const ray=new THREE.Raycaster(),pt=new THREE.Vector2();
cv.addEventListener('contextmenu',e=>e.preventDefault());
let drag=null;
function pick(x,y){pt.set(x/innerWidth*2-1,-(y/innerHeight)*2+1);ray.setFromCamera(pt,cam);const h=ray.intersectObjects(hits,true);if(h.length){let o=h[0].object;while(o&&o.userData.i===undefined)o=o.parent;if(o)goTo(o.userData.i)}}
cv.addEventListener('pointerdown',e=>{if(mode==='enter'){et0=performance.now()-E3*1000;return}if(mode!=='play'||guideOn)return;
  if(e.pointerType==='mouse'&&e.button===0){pick(e.clientX,e.clientY);return}
  drag={id:e.pointerId,x:e.clientX,y:e.clientY,sx:e.clientX,sy:e.clientY,t:e.pointerType};try{cv.setPointerCapture(e.pointerId)}catch(_){}});
cv.addEventListener('pointermove',e=>{if(!drag||e.pointerId!==drag.id)return;camYaw-=(e.clientX-drag.x)*.006;camEl=Math.min(1,Math.max(.12,camEl+(e.clientY-drag.y)*.004));drag.x=e.clientX;drag.y=e.clientY});
const endDrag=e=>{if(drag&&e.pointerId===drag.id){if(drag.t==='touch'&&Math.hypot(e.clientX-drag.sx,e.clientY-drag.sy)<8)pick(e.clientX,e.clientY);drag=null}};
cv.addEventListener('pointerup',endDrag);cv.addEventListener('pointercancel',endDrag);
function resize(){const w=innerWidth,h=innerHeight;R.setSize(w,h,false);cam.aspect=w/h;cam.fov=cam.aspect<1?58:42;cam.updateProjectionMatrix()}
addEventListener('resize',resize);resize();
const IP=new THREE.Vector3(-3.5,3.5,31),IL=new THREE.Vector3(.8,4,14),camL=IL.clone();
const P1=new THREE.Vector3(0,2.9,26),L1=new THREE.Vector3(0,2.7,14),P2=new THREE.Vector3(0,2.3,9),L2=new THREE.Vector3(0,3,0),CP=new THREE.Vector3(),CL=new THREE.Vector3();
function playCamPos(yw,el){const cd=14.2,ox=Math.sin(yw)*Math.cos(el)*cd,oz=Math.cos(yw)*Math.cos(el)*cd,oy=Math.sin(el)*cd,hx=hero.position.x,hz=hero.position.z;let f=1;while(f>.3&&Math.hypot(hx+ox*f,hz+oz*f)>12.6)f-=.04;return new THREE.Vector3(hx+ox*f,hero.position.y+oy*(1+(1-f)*.35),hz+oz*f)}
const E1=1.2,E2=3.7,E3=5.6,ease=x=>x<=0?0:x>=1?1:x*x*(3-2*x);
cam.position.copy(IP);cam.lookAt(IL);
function setMode(m){mode=m;lbs.forEach(l=>l.visible=m==='play');updateChip()}
function startEnter(){if(mode!=='intro')return;setMode('enter');et=0;et0=performance.now();closeS();closeP();g0=null;try{toast(UI[lang].skip)}catch(_){}if(document.body.classList.contains('touch'))gyroInit()}
function goIntro(){hideGuide();setMode('intro');$('intro').classList.remove('off');introOff=false;document.body.classList.add('nohud');$('back').hidden=true;
  gate.visible=true;doorA=0;closeP();closeS();target=null;hero.position.set(0,.16,-1);hero.rotation.y=Math.PI;lastNear=-1;camYaw=0;camEl=.42;gyY=gyP=0;resetCoins();cam.position.copy(IP);camL.copy(IL);cam.lookAt(camL)}
function resetCoins(){got=0;coins.forEach(c=>c.visible=true);secUnlocked=false;secOpen=false;$('secask').classList.remove('on');updateChip();$('coin').textContent='🪙 0/'+coins.length;$('xpb').style.width='0%';seen.clear();updateNext()}
const closeS=()=>$('settings').classList.remove('on');
$('gear').onclick=()=>$('settings').classList.toggle('on');
$('seg-lang').onclick=e=>{const l=e.target.dataset&&e.target.dataset.l;if(l&&l!==lang){lang=l;applyLang()}};
$('seg-gfx').onclick=e=>{const g=e.target.dataset&&e.target.dataset.g;if(!g)return;gfxUser=g;try{localStorage.setItem('gfxUser',g)}catch(_){}prCap=9;if(g!==gfx){gfx=g;applyGfx()}};
$('st-welcome').onclick=goIntro;$('back').onclick=goIntro;$('st-x').onclick=closeS;
function updateChip(){$('sechip').hidden=!(secUnlocked&&!secOpen&&mode==='play')}
function secretHTML(){const q=SEC[lang];return `<h2>${q.t}</h2><img class="ph" src="${PHOTO}" alt="">`+q.rows.map(a=>`<div class="q"><b>${a[0]}</b><span class="v">${a[1]==='SONGS'?`<ol class="songs">${SONGS.map(x=>`<li>${x}</li>`).join('')}</ol>`:a[1]}</span></div>`).join('')+`<button id="sec-close" class="sec-close">${q.close}</button>`}
function secretBye(){const q=SEC[lang];$('pc').innerHTML=`<div class="bye"><p>${q.bye}</p></div>`;$('panel').scrollTop=0;byeT=setTimeout(closeP,4500)}
let byeT=0;$('pc').addEventListener('click',e=>{if(e.target&&e.target.id==='sec-close')secretBye()});
function showSecret(){const wasOpen=$('panel').classList.contains('on');if(!wasOpen)rememberOpener();clearTimeout(byeT);secOpen=true;openI=-2;$('pc').innerHTML=secretHTML();$('panel').setAttribute('aria-label',SEC[lang].chip||'Secret Profile');$('panel').classList.add('on','sec');if(!wasOpen)focusPanel();$('panel').scrollTop=0;$('secask').classList.remove('on');updateChip()}
function allCoins(){secUnlocked=true;setTimeout(()=>{if(mode==='play'){const q=SEC[lang];$('sa-t').textContent=q.all;$('sa-q').textContent=q.q;$('sa-yes').textContent=q.yes;$('sa-no').textContent=q.no;$('secask').classList.add('on')}},700)}
$('sechip').onclick=showSecret;$('sa-yes').onclick=showSecret;$('sa-no').onclick=()=>{$('secask').classList.remove('on');updateChip()};
$('seg-gyro').onclick=e=>{const y=e.target.dataset&&e.target.dataset.y;if(y!=null){gyroOn=y==='1';if(!gyroOn){gyY=0;gyP=0}else{g0=null;gyroInit()}applyLang()}};
function gyroInit(){if(typeof DeviceOrientationEvent==='undefined')return;const go=()=>addEventListener('deviceorientation',gyro);
  if(DeviceOrientationEvent.requestPermission){DeviceOrientationEvent.requestPermission().then(r=>{if(r==='granted')go()}).catch(()=>{})}else go()}
function gyro(e){if(!gyroOn||e.beta==null)return;const land=innerWidth>innerHeight,a=land?(e.beta||0):(e.gamma||0),b=land?(e.gamma||0):(e.beta||0);if(!g0)g0={a,b};
  gyY=Math.max(-.7,Math.min(.7,-(a-g0.a)*.012));gyP=Math.max(-.3,Math.min(.3,(b-g0.b)*.008))}
(()=>{const el=$('joy'),kn=$('knob');let id=null;const R2=44;
  const set=(cx,cy)=>{const b=el.getBoundingClientRect(),ox=b.left+b.width/2,oy=b.top+b.height/2;let ddx=cx-ox,ddy=cy-oy;const d=Math.hypot(ddx,ddy);if(d>R2){ddx*=R2/d;ddy*=R2/d}kn.style.transform=`translate(${ddx}px,${ddy}px)`;joy.x=ddx/R2;joy.y=-ddy/R2};
  el.addEventListener('pointerdown',e=>{id=e.pointerId;try{el.setPointerCapture(e.pointerId)}catch(_){}set(e.clientX,e.clientY);e.preventDefault()});
  el.addEventListener('pointermove',e=>{if(e.pointerId===id)set(e.clientX,e.clientY)});
  const up=e=>{if(e.pointerId===id){id=null;kn.style.transform='';joy.x=joy.y=0}};
  el.addEventListener('pointerup',up);el.addEventListener('pointercancel',up)})();

const clk=new THREE.Clock(),reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
/* pemantau FPS: kalau berat dan pengguna belum memilih sendiri, turunkan grafis lalu resolusi */
let prCap=9,pfT=0,pfN=0,pfSkip=1.5,et0=0;
function perfTick(d){if(d>2)return;if(pfSkip>0){pfSkip-=d;return}pfT+=d;pfN++;if(pfT<3)return;const fps=pfN/pfT;pfT=0;pfN=0;
  if(fps>=34||gfxUser)return;
  if(gfx==='high'){gfx='low';applyGfx();try{toast(UI[lang].gfxAuto)}catch(_){}pfSkip=1.5}
  else if(fps<24&&prCap>.75){prCap=.75;applyGfx();pfSkip=1.5}}
/* render berhenti saat halaman tidak terlihat (tab lain, aplikasi di belakang) dan lanjut lagi saat kembali */
let stopped=false;
document.addEventListener('visibilitychange',()=>{if(!document.hidden&&stopped){stopped=false;clk.getDelta();requestAnimationFrame(loop)}});
function loop(){
  if(document.hidden){stopped=true;return}
  const rdt=clk.getDelta(),dt=Math.min(rdt,.1),t=clk.elapsedTime;perfTick(rdt);
  let dx=0,dz=0,moving=false,spd=1;
  if(mode==='play'&&!guideOn){
    let ix=0,iy=0;
    if(keys['w']||keys['arrowup'])iy+=1;if(keys['s']||keys['arrowdown'])iy-=1;
    if(keys['a']||keys['arrowleft'])ix-=1;if(keys['d']||keys['arrowright'])ix+=1;
    ix+=joy.x;iy+=joy.y;const il=Math.hypot(ix,iy);if(il>1){ix/=il;iy/=il}
    if(il>.08){target=null;dx=ix*Math.cos(camYaw)-iy*Math.sin(camYaw);dz=-ix*Math.sin(camYaw)-iy*Math.cos(camYaw);moving=true;spd=Math.min(1,il)}
    else if(target){const v=target.clone().sub(hero.position);v.y=0;if(v.length()<.15)target=null;else{v.normalize();dx=v.x;dz=v.z;moving=true;spd=1}}
    if(moving){hero.position.x+=dx*5.5*spd*dt;hero.position.z+=dz*5.5*spd*dt;
      COL.forEach(c=>{const ex=hero.position.x-c[0],ez=hero.position.z-c[1],d=Math.hypot(ex,ez),m=c[2]+.35;if(d<m&&d>1e-4){hero.position.x=c[0]+ex/d*m;hero.position.z=c[1]+ez/d*m}});
      const r=Math.hypot(hero.position.x,hero.position.z);if(r>9.8){if(hero.position.z>6&&Math.abs(hero.position.x)<2.6)hero.position.x=Math.max(-2.3,Math.min(2.3,hero.position.x));else{hero.position.x*=9.8/r;hero.position.z*=9.8/r}}
      if(hero.position.z>14.6){goIntro();return requestAnimationFrame(loop)}
      hero.rotation.y=Math.atan2(dx,dz)}}
  const hx=hero.position.x,hz=hero.position.z,gy=Math.max(th(hx,hz),Math.hypot(hx,hz-2)<3.4?.16:-9);
  hero.position.y=gy+(moving?Math.abs(Math.sin(t*10))*.07:0);
  const swg=moving?Math.sin(t*10)*.7:0;legL.rotation.x=swg;legR.rotation.x=-swg;armL.rotation.x=-swg*.8;armR.rotation.x=swg*.8;
  cape.rotation.x=.1+(moving?.3:.05)+Math.sin(t*6)*.04;
  meshes.forEach((m,i)=>{if(!reduce){m.rotation.y=t*1.2+i;m.position.y=S[i].h+Math.sin(t*1.6+i)*.2}});
  rings.forEach((r,i)=>{const k=1+Math.sin(t*2+i)*.05;r.scale.set(k,k,1)});
  coins.forEach(c=>{if(!c.visible)return;c.rotation.y=t*3;c.position.y=.9+Math.sin(t*3+c.position.x)*.12;
    if(mode==='play'&&Math.hypot(hx-c.position.x,hz-c.position.z)<.9)grab(c)});
  torches.forEach(q=>{const on=(gfx==='high'||q.low)&&(!q.gate||gate.visible);q.l.intensity=on?q.b*(dark?1:(q.bright?.45:.12))*(.85+Math.sin(t*9+q.p)*.08+Math.sin(t*23+q.p)*.07):0});
  smoke.forEach(q=>{const u=q.userData;u.t=(u.t+dt*.16)%1;q.position.set(chim.x+u.t*1.6,chim.y+u.t*3.2,chim.z);q.scale.setScalar(.5+u.t*2.2);q.material.opacity=.45*(1-u.t)*Math.min(1,u.t*6)});
  if(!reduce){ff.children.forEach(f=>{f.position.y+=Math.sin(t+f.userData.p)*.004});ff.rotation.y=t*.03}
  /* angin: pohon, alang-alang, rumput, bendera */
  trees.forEach(o=>{o.g.rotation.z=Math.sin(t*1.25+o.p)*.028+Math.sin(t*3.3+o.p*2)*.008;o.g.rotation.x=Math.sin(t*1.05+o.p*1.7)*.02});
  sway.forEach(o=>{o.g.rotation.z=Math.sin(t*1.8+o.p)*.09;o.g.rotation.x=Math.sin(t*1.4+o.p)*.05});
  uT.value=t;
  flags.forEach(f=>{const pa=f.geo.attributes.position;for(let i=0;i<pa.count;i++){const x=pa.getX(i);pa.setZ(i,Math.sin(x*9-t*5+f.p)*.07*(x/.65))}pa.needsUpdate=true});
  /* air, ikan, bebek, burung */
  TXn.offset.x+=dt*.015;TXn.offset.y+=dt*.01;
  fishes.forEach(f=>{if(!f.visible)return;const u=f.userData;u.a+=u.sp*u.dir*dt;const dxx=-Math.sin(u.a)*u.ax*u.dir,dzz=Math.cos(u.a)*u.az*u.dir;
    f.position.set(PX+Math.cos(u.a)*u.ax,u.y+Math.sin(t*.8+u.seed)*.05,PZ+Math.sin(u.a)*u.az);f.rotation.y=Math.atan2(-dzz,dxx)+Math.sin(t*7+u.seed)*.07;u.tail.rotation.y=Math.sin(t*7+u.seed)*.6});
  ducks.forEach(d=>{if(!d.visible)return;const u=d.userData;u.a+=u.sp*u.dir*dt;const dxx=-Math.sin(u.a)*u.ax*u.dir,dzz=Math.cos(u.a)*u.az*u.dir;
    d.position.set(PX+Math.cos(u.a)*u.ax,-.2+Math.sin(t*1.5+u.a)*.015,PZ+Math.sin(u.a)*u.az);d.rotation.y=Math.atan2(-dzz,dxx)});
  flockStep(dt,t);cloudStep(dt);
  /* kota hidup */
  if(wom){wom.p.getWorldPosition(WV);let df=Math.atan2(cam.position.x-WV.x,cam.position.z-WV.z)-wom.p.parent.rotation.y-wom.p.rotation.y;df=Math.atan2(Math.sin(df),Math.cos(df));wom.p.rotation.y+=df*.06;wom.hd.rotation.z=Math.sin(t*1.1)*.06;wom.hd.rotation.x=.05+Math.sin(t*.7)*.03;wom.p.position.y=wom.y0+Math.sin(t*1.4)*.01}
  if(mode==='play'&&openI>=0&&hero.position.distanceTo(pos[openI])>2.9)closeP();
  npcs.forEach(n=>{if(!n.visible)return;const u=n.userData.u;u.a+=u.sp*dt;n.position.set(Math.cos(u.a)*u.R,.16,2+Math.sin(u.a)*u.R);n.rotation.y=Math.atan2(-Math.sin(u.a)*u.sp,Math.cos(u.a)*u.sp);const w2=Math.sin(t*6+u.R*3)*.6;n.userData.legs[0].rotation.x=w2;n.userData.legs[1].rotation.x=-w2});
  guards.forEach(o=>{o.hd.rotation.y=Math.sin(t*.5+o.ph)*.5});
  spray.forEach(q=>{const u=q.userData;u.t=(u.t+dt*.55)%.9;const r=u.t*u.s;q.position.set(Math.cos(u.ph)*r,1.85+1.3*u.t-3*u.t*u.t,2+Math.sin(u.ph)*r)});
  starsA.material.opacity=.75+.25*Math.sin(t*1.7);starsB.material.opacity=.7+.3*Math.sin(t*2.6+1);
  /* kamera */
  if(mode==='intro'){const tp=new THREE.Vector3(IP.x+Math.sin(t*.17)*1.4,IP.y+Math.sin(t*.29)*.2,IP.z+Math.sin(t*.11)*1.2);cam.position.lerp(tp,.04);camL.lerp(IL,.05);cam.lookAt(camL);
    dL.rotation.y+=(0-dL.rotation.y)*.1;dR.rotation.y+=(0-dR.rotation.y)*.1}
  else if(mode==='enter'){et=(performance.now()-et0)/1000;doorA=1.6*ease(et/1.4);dL.rotation.y=doorA;dR.rotation.y=-doorA;
    const P3=playCamPos(0,.42),L3=new THREE.Vector3(hx,3.0,hz-1.5);
    if(et<E1){const k=ease(et/E1);CP.lerpVectors(IP,P1,k);CL.lerpVectors(IL,L1,k)}
    else if(et<E2){const k=ease((et-E1)/(E2-E1));CP.lerpVectors(P1,P2,k);CL.lerpVectors(L1,L2,k)}
    else{const k=ease((et-E2)/(E3-E2));CP.lerpVectors(P2,P3,k);CL.lerpVectors(L2,L3,k)}
    cam.position.copy(CP);camL.copy(CL);cam.lookAt(camL);
    
    if(et>=E3){setMode('play');showGuide();document.body.classList.remove('nohud');$('back').hidden=false}}
  else{
    let near=-1;pos.forEach((p,i)=>{if(hero.position.distanceTo(p)<2.6)near=i});
    if(near!==-1&&near!==lastNear)render(near);
    lastNear=near;
    const yw=camYaw+gyY,el=Math.min(1,Math.max(.12,camEl+gyP));
    const cp=playCamPos(yw,el);
    cam.position.lerp(cp,.1);camL.set(hx-Math.sin(yw)*1.5,3.0,hz-Math.cos(yw)*1.5);cam.lookAt(camL)}
  R.render(sc,cam);requestAnimationFrame(loop);
}
if(matchMedia('(pointer:coarse)').matches||'ontouchstart' in window)document.body.classList.add('touch');
/* tema, bahasa, dan grafis diterapkan SEBELUM frame pertama, supaya shader cukup dikompilasi sekali */
theme();
applyLang();
applyGfx();
loop();
window.__ariyaReady=true;$('go').classList.remove('wait');document.body.classList.add('ready');
if(window.__ariyaGo)requestAnimationFrame(()=>requestAnimationFrame(start));
