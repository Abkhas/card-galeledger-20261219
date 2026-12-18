// Engine: 3-lane card battler. Resources VOLT / COIN / WARD + CHAIN ×.
// Playing same-suit cards in a row raises CHAIN; lane strike = sum × chain.
// Rival intent queue is face-up with exact numbers — read it, counter it.
// Blind play is negative-EV: unblocked lane strikes eat WARD then HP,
// and breaking suit resets CHAIN to ×1.
import { CARDS } from './cards.js';
import { RIVALS, LANES } from './rivals.js';
let seed = 20261219;
export const rng = () => (seed = (seed*1103515245+12345) & 0x7fffffff) / 0x7fffffff;
export const setSeed = s => { seed = s; };
const shuffle = a => { for(let i=a.length-1;i>0;i--){const j=Math.floor(rng()*(i+1));[a[i],a[j]]=[a[j],a[i]];} return a; };

export function newRun(){ return { rivalIdx:0, hp:40, maxHp:40, coin:7, relics:[], deck:shuffle(CARDS.slice(0,72).concat(CARDS.slice(72,84))), wins:0 }; }
export function newDuel(run){
  const rival = RIVALS[run.rivalIdx];
  const deck = shuffle(run.deck.slice());
  const st = { run, rival, rivalHp:rival.hp, rivalMax:rival.hp, rivalWard:rival.ward,
    hp:run.hp, ward:9, volt:3, voltMax:5, coin:run.coin, chain:1, lastSuit:null,
    hand:[], deck, discard:[], lanes:LANES.map(()=>({mine:null,theirs:null})),
    turn:1, log:[], over:null, contractReward:0, chainBest:1, wardBroke:false };
  st.theirsHand = 5;
  for(let i=0;i<6;i++) draw(st);
  // rival opens with two lane cards so incoming preview is real
  st.lanes[0].theirs = { name:'GALE Runner', suit:'gale', atk:5, hp:7 };
  st.lanes[1].theirs = { name:'EMBER Knight', suit:'ember', atk:8, hp:9 };
  st.intent = intentQueue(st);
  return st;
}
export function draw(st){ if(!st.deck.length){ st.deck=shuffle(st.discard); st.discard=[]; } if(st.deck.length) st.hand.push(st.deck.pop()); }
export function intentQueue(st){
  const r=st.rival, t=st.turn;
  return [
    { kind:'strike', lane:1, amount:r.strike+6, text:`STRIKE PIER ${r.strike+6}` },
    { kind:'ward', amount:8, text:`+8 WARD, summon SOUTH ${r.summon+3}` },
    { kind:'drain', amount:4, text:`DRAIN 4 COIN, STRIKE NORTH ${r.strike}` },
  ].map((x,i)=>({...x, when:i===0?'NEXT':i===1?'THEN':'THEN'}));
}
export function incoming(st){
  return st.lanes.map((l,i)=>{
    let n = l.theirs ? l.theirs.atk : 0;
    const it = st.intent[0];
    if(it && it.kind==='strike' && it.lane===i) n += it.amount;
    return n;
  });
}
export function chainPreview(st, card){
  const next = (st.lastSuit===card.suit) ? Math.min(4, st.chain+1) : 1;
  return next;
}
export function playCard(st, handIdx, laneIdx){
  const card = st.hand[handIdx]; if(!card || st.over) return {ok:false,why:'no card'};
  if(card.cost>st.volt) return {ok:false,why:'not enough VOLT'};
  if(st.lanes[laneIdx].mine) return {ok:false,why:'lane full'};
  st.volt-=card.cost; st.hand.splice(handIdx,1);
  st.chain = chainPreview(st,card); st.lastSuit=card.suit;
  st.chainBest=Math.max(st.chainBest,st.chain);
  const atk = card.atk + (laneIdx===1?2:0);
  st.lanes[laneIdx].mine = {...card, atk, hp:card.hp};
  if(laneIdx===0){ st.ward+=2; }
  st.log.push(`Played ${card.name} ${card.atk} → ${LANES[laneIdx].name}, CHAIN ×${st.chain}`);
  return {ok:true};
}
export function pricedOptions(st){
  const inc = incoming(st);
  return [
    { n:1, name:'BRACE THE PIER', cost:'2 COIN', text:`PIER incoming ${inc[1]} → ${Math.max(0,inc[1]-9)}, +6 WARD`, can:st.coin>=2 },
    { n:2, name:'CHAIN STRIKE', cost:'3 VOLT', text:`lane sum × CHAIN ×${st.chain} into ${st.rival.name}`, can:st.volt>=3 && st.lanes.some(l=>l.mine) },
    { n:3, name:'REROLL + DRAW 2', cost:'3 COIN', text:`discard hand, draw 5, CHAIN resets ×1`, can:st.coin>=3 },
  ];
}
export function chooseOption(st,n){
  if(n===1 && st.coin>=2){ st.coin-=2; st.ward+=6; st.braced=true; st.log.push('Braced PIER: −9 incoming, +6 WARD'); return true; }
  if(n===2 && st.volt>=3){ st.volt-=3; return chainStrike(st); }
  if(n===3 && st.coin>=3){ st.coin-=3; st.discard.push(...st.hand); st.hand=[]; st.chain=1; st.lastSuit=null; for(let i=0;i<5;i++)draw(st); st.log.push('Rerolled hand, CHAIN ×1'); return true; }
  return false;
}
export function chainStrike(st){
  let sum=0; const parts=[];
  st.lanes.forEach(l=>{ if(l.mine){ sum+=l.mine.atk; parts.push(l.mine.atk); }});
  if(!sum) return false;
  const total = sum*st.chain;
  const through = Math.max(0,total-st.rivalWard);
  st.rivalWard=Math.max(0,st.rivalWard-total); st.rivalHp-=through;
  st.lastStrike={parts,chain:st.chain,total};
  st.log.push(`CHAIN STRIKE (${parts.join(' + ')}) × ${st.chain} = ${total}`);
  st.lanes.forEach(l=>{ if(l.mine){st.discard.push(l.mine); l.mine=null;} });
  st.chain=1; st.lastSuit=null;
  if(st.rivalHp<=0) st.over='win';
  return true;
}
export function endTurn(st){
  if(st.over) return;
  // lane combat: mine hits theirs, theirs hits mine or me
  st.lanes.forEach((l,i)=>{
    if(l.mine && l.theirs){ l.theirs.hp-=l.mine.atk; l.mine.hp-=l.theirs.atk;
      if(l.theirs.hp<=0){ if(i===2)st.coin+=2; st.log.push(`${LANES[i].name} rival card falls${i===2?' +2 COIN':''}`); l.theirs=null; }
      if(l.mine.hp<=0){ st.discard.push(l.mine); l.mine=null; } }
    else if(l.theirs){ hurt(st,l.theirs.atk,LANES[i].name); }
    else if(l.mine){ const t=Math.max(0,l.mine.atk-st.rivalWard); st.rivalWard=Math.max(0,st.rivalWard-l.mine.atk); st.rivalHp-=t; }
  });
  if(st.rivalHp<=0){ st.over='win'; return; }
  const it=st.intent[0];
  if(it.kind==='strike'){ let amt=it.amount-(st.braced?9:0); hurt(st,Math.max(0,amt),'PIER strike'); }
  if(it.kind==='ward'){ st.rivalWard+=8; if(!st.lanes[2].theirs) st.lanes[2].theirs={name:'DUSK Runner',suit:'dusk',atk:st.rival.summon+3,hp:8}; }
  if(it.kind==='drain'){ st.coin=Math.max(0,st.coin-4); hurt(st,st.rival.strike,'NORTH strike'); }
  st.braced=false;
  if(st.hp<=0){ st.over='lose'; return; }
  st.turn++; st.volt=Math.min(st.voltMax,3+Math.floor(st.turn/3)); st.intent=intentQueue(st);
  while(st.hand.length<6) draw(st);
}
function hurt(st,amt,where){
  const absorbed=Math.min(st.ward,amt); st.ward-=absorbed; const rest=amt-absorbed;
  if(st.ward===0 && amt>0) st.wardBroke=true;
  st.hp-=rest; st.log.push(`${where}: ${amt} incoming, WARD absorbs ${absorbed}, HP −${rest}`);
}
export function draftChoices(){ return shuffle(CARDS.slice(72)).slice(0,3); }
