// THE GALE LEDGER — card data. Suits told by colour AND shape.
// Counts are honest: verify.mjs sums these arrays.
export const SUITS = [
  { id:'ember', name:'EMBER', shape:'●', color:'#e63b2e', soft:'#ffd9d2' },
  { id:'gale',  name:'GALE',  shape:'▲', color:'#0e9aa7', soft:'#c9f2f0' },
  { id:'bloom', name:'BLOOM', shape:'◆', color:'#2e9e4f', soft:'#d3f2d8' },
  { id:'dusk',  name:'DUSK',  shape:'■', color:'#7b4fd0', soft:'#e4d8ff' },
];
const PIP_NAMES = ['Spark','Pip','Runner','Guard','Squire','Knight','Lancer','Captain','Champion'];
const COURT = {
  ember:['Cinder Herald','Ash Duelist','Forge Warden','Ember Marshal','Pyre Saint','First Flame'],
  gale:['Zephyr Scout','Gale Runner','Storm Caller','Wind Marshal','Sky Warden','First Gale'],
  bloom:['Thorn Herald','Petal Duelist','Root Warden','Bloom Marshal','Garden Saint','First Bloom'],
  dusk:['Umbra Scout','Dusk Runner','Night Caller','Shade Marshal','Void Warden','First Dusk'],
};
const GAMBITS = ['Ledger Flip','Paid in Full','Storm Tax','Ward Sale','Chain Loan','Reroll the Sky','Double Entry','Audit!','Coin Toss','Hold the Pier','Break the Chain','Interest Due','Storm Insurance','Marked Card','Second Wind','Overdraft','Sealed Bid','Tallied','Windfall','Debt Collector','Grace Period','Compounded','Final Entry','Settled'];
export const CARDS = [];
for (const s of SUITS) {
  for (let v = 1; v <= 9; v++) for (let c = 0; c < 2; c++)
    CARDS.push({ id:`${s.id}-${v}-${c}`, suit:s.id, name:`${s.name} ${PIP_NAMES[v-1]}`, value:v, atk:v, hp:Math.ceil(v*0.8)+2, cost:v<=3?1:v<=6?2:3, kind:'pip' });
  COURT[s.id].forEach((name,i)=> CARDS.push({ id:`${s.id}-court-${i}`, suit:s.id, name, value:7+i, atk:7+i, hp:8+i, cost:3+(i>3?1:0), kind:'court' }));
}
GAMBITS.forEach((name,i)=> CARDS.push({ id:`gambit-${i}`, suit:SUITS[i%4].id, name, value:3+(i%6), atk:2+(i%5), hp:4+(i%4), cost:1+(i%3), kind:'gambit' }));
// 72 pip + 24 court + 24 gambit = 120 cards
export const RELIC_NAMES = ['Brass Compass','Storm Abacus','Coin Purse','Ward Bell','Chain Link','Pier Lantern','Ledger Seal','Gale Feather','Ember Coin','Bloom Token','Dusk Die','Tally Stick','Harbour Key','Rival\'s IOU','Copper Kite','Iron Bookmark','Salt Ledger','Wind Gauge','Storm Ribbon','Audit Stamp','Pier Token','Gale Bottle','Ember Lens','Bloom Press','Dusk Mirror','Coin Scale','Ward Thread','Chain Hook','Harbour Map','Ledger Clasp','Storm Pin','Gale Cord','Ember Seal','Bloom Seal','Dusk Seal','Final Tally'];
export const RELICS = RELIC_NAMES.map((name,i)=>({ id:`relic-${i}`, name, text:['+1 VOLT each turn','Chain pays +2 COIN','Start +6 WARD','First card each turn costs 1 less','Draw +1 when chain hits ×3','Pier lane +2 ATK'][i%6] }));
export const CONTRACTS = Array.from({length:30},(_,i)=>({ id:`contract-${i}`,
  text:[`Win with CHAIN ×3 or higher`,`Win untouched (WARD never breaks)`,`Win holding 8+ COIN`,`Kill a lane card with a gambit`,`Win in 6 turns or fewer`,`Block a 12+ strike with WARD`][i%6],
  reward:[6,8,5,7,9,8][i%6] }));
export const suitOf = id => SUITS.find(s=>s.id===id);
