// Entry: scenes (?scene=cover|title|victory|defeat for screenshots) + live play.
import { newRun, newDuel, playCard, chooseOption, endTurn, draftChoices, setSeed } from './engine.js';
import { tableHTML, titleHTML, victoryHTML, defeatHTML } from './render.js';
import { sfx } from './audio.js';
const stage=document.getElementById('stage');
const scene=new URLSearchParams(location.search).get('scene');
let run=newRun(), st=null, sel=-1, choices=[];

function stagedCover(){
  // Deterministic mid-duel (turn 4, ~40%): every number on the cover is the
  // real state — PIER incoming 6 (lane) + 8 (intent) = 14, (6+4)×3 = 30.
  setSeed(7); run=newRun(); run.rivalIdx=16; run.hp=27; run.coin=7;
  st=newDuel(run);
  st.rivalHp=34; st.rivalMax=48; st.rivalWard=4; st.hp=27; st.ward=9;
  st.volt=3; st.coin=7; st.chain=3; st.lastSuit='ember'; st.turn=4;
  st.lanes[0].theirs={name:'GALE Runner',suit:'gale',atk:5,hp:7};
  st.lanes[0].mine={name:'EMBER Knight',suit:'ember',atk:6,hp:7,cost:2};
  st.lanes[1].theirs={name:'EMBER Guard',suit:'ember',atk:6,hp:9};
  st.lanes[1].mine={name:'EMBER Squire',suit:'ember',atk:4,hp:6,cost:2};
  st.lanes[2].theirs=null; st.lanes[2].mine=null;
  st.intent=[
    {kind:'strike',lane:1,amount:8,when:'NEXT',text:'STRIKE PIER 8'},
    {kind:'ward',amount:8,when:'THEN',text:'+8 WARD, summon SOUTH 9'},
    {kind:'drain',amount:4,when:'THEN',text:'DRAIN 4 COIN, STRIKE NORTH 12'}];
  const byName=n=>st.deck.find(c=>c.name===n)||st.hand[0];
  st.hand=['EMBER Captain','GALE Knight','BLOOM Squire','DUSK Lancer','Ember Marshal','GALE Guard']
    .map((n,i)=>({name:n,suit:['ember','gale','bloom','dusk','ember','gale'][i],
      atk:[8,6,5,7,7,4][i],hp:[8,7,6,8,7,6][i],cost:[3,2,2,3,3,1][i]}));
  st.deck=st.deck.slice(0,18); st.discard=Array.from({length:11},(_,i)=>({name:'discard '+i}));
  st.theirsHand=5; st.log=['EMBER Knight → NORTH, CHAIN ×2','EMBER Squire → PIER, CHAIN ×3'];
  return st;
}
function show(html){ stage.innerHTML=html; bind(); }
function showTable(){ show(tableHTML(st,sel)); }
function startDuel(){ st=newDuel(run); sel=-1; showTable(); }
function bind(){
  stage.querySelectorAll('[data-hand]').forEach(el=>el.onclick=()=>{ sel=+el.dataset.hand; sfx.play(); showTable(); });
  stage.querySelectorAll('[data-lane]').forEach(el=>el.onclick=()=>{
    if(sel<0) return; const r=playCard(st,sel,+el.dataset.lane);
    if(r.ok){ sfx.play(); sel=-1; } showTable(); });
  stage.querySelectorAll('[data-opt]').forEach(el=>el.onclick=()=>{
    const n=+el.dataset.opt; if(chooseOption(st,n)){ n===2?sfx.strike():sfx.coin(); }
    if(st.over==='win'){ choices=draftChoices(); sfx.win(); show(victoryHTML(choices)); } else showTable(); });
  stage.querySelectorAll('[data-end]').forEach(el=>el.onclick=()=>{
    endTurn(st); sfx.hurt();
    if(st.over==='win'){ choices=draftChoices(); sfx.win(); show(victoryHTML(choices)); }
    else if(st.over==='lose'){ sfx.lose(); show(defeatHTML()); } else showTable(); });
  stage.querySelectorAll('[data-play]').forEach(el=>el.onclick=()=>{ run=newRun(); startDuel(); });
  stage.querySelectorAll('[data-draft]').forEach(el=>el.onclick=()=>{
    run.deck.push(choices[+el.dataset.draft]); run.rivalIdx=Math.min(17,run.rivalIdx+1);
    run.hp=Math.min(run.maxHp,st.hp+8); run.coin=st.coin; startDuel(); });
}
document.addEventListener('keydown',e=>{
  if(!st||scene) return;
  if(e.key>='1'&&e.key<='6'){ sel=+e.key-1; showTable(); }
  if(e.key===' '){ e.preventDefault(); stage.querySelector('[data-end]')?.click(); }
});
if(scene==='cover'){ stagedCover(); showTable(); }
else if(scene==='victory'){ setSeed(11); show(victoryHTML(draftChoices())); }
else if(scene==='defeat'){ show(defeatHTML()); }
else if(scene==='title'){ show(titleHTML()); }
else show(titleHTML());
