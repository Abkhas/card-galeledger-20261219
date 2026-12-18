// Counts summed from data + greedy bot through the real engine.
import { CARDS, RELICS, CONTRACTS } from '../game/src/cards.js';
import { RIVALS } from '../game/src/rivals.js';
import { newRun, newDuel, playCard, chooseOption, endTurn, incoming, setSeed } from '../game/src/engine.js';
console.log(`cards=${CARDS.length} rivals=${RIVALS.length} bosses=${RIVALS.filter(r=>r.boss).length} relics=${RELICS.length} contracts=${CONTRACTS.length}`);
let wins=0, duels=0, campaigns=0;
for(let camp=0; camp<20; camp++){
  setSeed(1000+camp*77);
  const run=newRun(); let alive=true;
  for(let r=0;r<18 && alive;r++){
    run.rivalIdx=r; const st=newDuel(run); duels++;
    let guard=0;
    while(!st.over && guard++<40){
      // brace heavy pier, play same-suit chain, strike at x2+ or lethal
      if(incoming(st)[1]>=12 && st.coin>=2 && st.ward<10) chooseOption(st,1);
      let played=true;
      while(played){ played=false;
        const order=st.hand.map((c,i)=>[c,i]).sort((a,b)=>
          ((b[0].suit===st.lastSuit)-(a[0].suit===st.lastSuit)) || b[0].atk-a[0].atk);
        for(const [c,i] of order){
          const lane=st.lanes.findIndex((l,li)=>!l.mine && (li===1||true));
          const empty=[1,0,2].find(li=>!st.lanes[li].mine);
          if(empty!==undefined && c.cost<=st.volt && playCard(st,i,empty).ok){ played=true; break; }
        }
      }
      const sum=st.lanes.reduce((a,l)=>a+(l.mine?l.mine.atk:0),0);
      if(sum && st.volt>=3 && (st.chain>=2 || sum*st.chain-st.rivalWard>=st.rivalHp)) chooseOption(st,2);
      if(!st.over) endTurn(st);
    }
    if(st.over==='win'){ wins++; run.hp=Math.min(run.maxHp, st.hp+8); run.coin=st.coin+4; }
    else alive=false;
  }
  if(alive) campaigns++;
}
console.log(`bot: ${wins}/${duels} duels won, full 18-rival campaigns ${campaigns}/20`);
