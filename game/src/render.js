// Rendering: bright card-battler table — rival top, 3 lanes, hand bottom.
import { SUITS, suitOf, RELICS, CONTRACTS } from './cards.js';
import { LANES } from './rivals.js';
import { incoming, pricedOptions } from './engine.js';
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
export function cardHTML(c,cls=''){
  const s=suitOf(c.suit);
  return `<div class="card ${cls}" style="--suit:${s.color};--soft:${s.soft}">
    <div class="card-top"><span class="cost">${c.cost}⚡</span><span class="suit">${s.shape}</span></div>
    <div class="card-atk">${c.atk}</div><div class="card-name">${esc(c.name)}</div>
    <div class="card-foot"><span>${s.shape} ${s.name}</span><span>♥ ${c.hp}</span></div></div>`;
}
function laneCard(c,side){
  if(!c) return `<div class="slot empty">${side==='theirs'?'— open lane —':'play a card here'}</div>`;
  const s=suitOf(c.suit);
  return `<div class="slot filled ${side}" style="--suit:${s.color};--soft:${s.soft}">
    <span class="slot-shape">${s.shape}</span><div class="slot-main"><b>${esc(c.name)}</b><small>${s.name} · ♥ ${c.hp}</small></div>
    <span class="slot-atk">${c.atk}</span></div>`;
}
export function tableHTML(st,sel=-1){
  const inc=incoming(st), opts=pricedOptions(st);
  const mine=st.lanes.filter(l=>l.mine).map(l=>l.mine.atk);
  const sum=mine.reduce((a,b)=>a+b,0), total=sum*st.chain;
  return `
  <div class="headline">BLOCK PIER ${inc[1]} — OR EAT ${inc[1]} AND LOSE CHAIN ×${st.chain}</div>
  <div class="layout">
    <aside class="rail left">
      <div class="res volt"><label>⚡ VOLT</label><b>${st.volt}<small>/${st.voltMax}</small></b></div>
      <div class="res coin"><label>● COIN</label><b>${st.coin}</b></div>
      <div class="res ward"><label>🛡 WARD</label><b>${st.ward}</b></div>
      <div class="res chain"><label>CHAIN</label><b>×${st.chain}</b></div>
      <div class="deckbox">DECK <b>${st.deck.length}</b> · DISCARD <b>${st.discard.length}</b><br>
        <span class="backs">${'▦'.repeat(5)}</span> rival hand ${st.theirsHand}</div>
      <div class="relics"><label>RELICS</label>${RELICS.slice(0,3).map(r=>`<span title="${esc(r.text)}">✦ ${esc(r.name)}</span>`).join('')}</div>
      <div class="contract"><label>CONTRACT +${CONTRACTS[0].reward} COIN</label>${esc(CONTRACTS[0].text)}</div>
      <div class="myhp">YOU <b>${st.hp}</b><small>/${st.run.maxHp} HP</small></div>
    </aside>
    <main class="center">
      <div class="rival">
        <div class="portrait">♜</div>
        <div class="rival-main"><b>${esc(st.rival.name)}</b><small>${esc(st.rival.title)} · turn ${st.turn}</small>
          <div class="hpbar"><i style="width:${Math.max(0,st.rivalHp/st.rivalMax*100)}%"></i></div></div>
        <div class="rival-hp">${st.rivalHp}<small>/${st.rivalMax} HP</small></div>
        <div class="rival-ward">🛡 ${st.rivalWard}</div>
      </div>
      <div class="lanes">${st.lanes.map((l,i)=>`
        <div class="lane" data-lane="${i}">
          <div class="lane-head">${LANES[i].name} <small>${LANES[i].bonus}</small>
            <span class="incoming">▼ INCOMING ${inc[i]}</span></div>
          ${laneCard(l.theirs,'theirs')}
          <div class="vs">⚔</div>
          ${laneCard(l.mine,'mine')}
        </div>`).join('')}
      </div>
      <div class="chainstrip">${mine.length?`(${mine.join(' + ')}) × CHAIN ${st.chain} = <b>${total}</b> → ${esc(st.rival.name)} ${st.rivalHp} → ${Math.max(0,st.rivalHp-Math.max(0,total-st.rivalWard))} <small>(ward ${st.rivalWard} eats ${Math.min(st.rivalWard,total)})</small>`:'Play same-suit cards in a row to raise CHAIN — lane sum × chain strikes the rival.'}</div>
      <div class="hand">${st.hand.map((c,i)=>`<div class="handwrap ${i===sel?'sel':''}" data-hand="${i}">${cardHTML(c)}<span class="key">${i+1}</span></div>`).join('')}</div>
    </main>
    <aside class="rail right">
      <div class="intent"><label>FACE-UP INTENT — READ &amp; COUNTER</label>
        ${st.intent.map((it,i)=>`<div class="intent-row ${i===0?'next':''}"><span>${it.when}</span><b>${esc(it.text)}</b></div>`).join('')}
      </div>
      <div class="options"><label>PRICED OPTIONS — PICK ONE</label>
        ${opts.map(o=>`<button class="opt" data-opt="${o.n}" ${o.can?'':'disabled'}><span class="opt-n">${o.n}</span>
          <span class="opt-main"><b>${o.name}</b><small>${esc(o.text)}</small></span><span class="opt-cost">${o.cost}</span></button>`).join('')}
      </div>
      <button class="endturn" data-end="1">END TURN ▶<small>take ${esc(st.intent[0].text)}</small></button>
      <div class="log">${st.log.slice(-3).map(esc).join('<br>')||'Same suit in a row = CHAIN up. Break suit = ×1.'}</div>
    </aside>
  </div>`;
}
export function titleHTML(){
  return `<div class="scene title-scene">
    <div class="title-suits">${SUITS.map(s=>`<span style="color:${s.color}">${s.shape}</span>`).join('')}</div>
    <h1>THE GALE<br>LEDGER</h1>
    <p class="tag">BLOCK PIER 14 — OR EAT 14 AND LOSE CHAIN ×3</p>
    <p class="sub">3 lanes · VOLT / COIN / WARD · face-up rival intent · (6 + 4) × CHAIN 3 = 30</p>
    <div class="title-cards">${[{suit:'ember',name:'EMBER Knight',atk:6,hp:7,cost:2},{suit:'gale',name:'GALE Captain',atk:8,hp:8,cost:3},{suit:'bloom',name:'BLOOM Marshal',atk:10,hp:10,cost:3},{suit:'dusk',name:'DUSK Champion',atk:9,hp:9,cost:3}].map(c=>cardHTML(c,'big')).join('')}</div>
    <button class="play" data-play="1">▶ DUEL ADMIRAL ROOK</button>
    <p class="counts">120 cards · 18 rivals (6 bosses) · 36 relics · 30 contracts</p></div>`;
}
export function victoryHTML(choices){
  return `<div class="scene end-scene win">
    <h1>YOU SETTLED<br>THE LEDGER!</h1>
    <p class="tag">ADMIRAL ROOK 34 → 0 · CHAIN ×3 · CONTRACT +6 COIN</p>
    <p class="sub">Draft 1 of 3 into your deck — next rival is already showing intent.</p>
    <div class="title-cards">${choices.map((c,i)=>`<div class="handwrap" data-draft="${i}">${cardHTML(c,'big')}</div>`).join('')}</div>
    <p class="counts">120 cards · 18 rivals · 36 relics · 30 contracts · deck grows every win</p></div>`;
}
export function defeatHTML(){
  return `<div class="scene end-scene lose">
    <h1>THE LEDGER<br>KEPT YOU</h1>
    <p class="tag">PIER 14 LANDED · WARD BROKE · CHAIN ×3 → ×1</p>
    <p class="sub">Her intent was face-up the whole time. Brace the lane, or strike first.</p>
    <div class="title-cards">${[{suit:'dusk',name:'DUSK Marshal',atk:11,hp:11,cost:4},{suit:'ember',name:'EMBER Champion',atk:9,hp:9,cost:3}].map(c=>cardHTML(c,'big')).join('')}</div>
    <button class="play" data-play="1">↻ DUEL AGAIN</button>
    <p class="counts">120 cards · 18 rivals (6 bosses) · 36 relics · 30 contracts</p></div>`;
}
