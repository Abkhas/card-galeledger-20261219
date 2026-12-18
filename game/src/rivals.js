// 18 rivals, 6 of them named bosses. Intent is always face-up, exact numbers.
const NAMES = ['Pippa Vale','Old Tally','Miro the Clerk','Sister Gale','Bram Dockhand','The Auditor','Nia Quill','Captain Sable','Mother Ledger','Fenn the Runner','Widow Storm','Brother Coin','Ilsa Pier','The Taxman','Rune Harbor','Lady Overdraft','ADMIRAL ROOK','THE FINAL ENTRY'];
export const RIVALS = NAMES.map((name,i)=>({
  id:`rival-${i}`, name, boss:i>=12, hp:26+i*3, ward: i%4,
  strike: 6+Math.floor(i*0.9), summon: 4+Math.floor(i*0.6),
  title:['dock clerk','tally keeper','coin counter','gale runner','pier guard','books auditor','quill duelist','sable captain','ledger mother','fast runner','storm widow','coin brother','pier warden','tax collector','harbour rune','overdraft lady','storm admiral · BOSS','the last line · FINAL BOSS'][i],
}));
export const LANES = [
  { id:'north', name:'NORTH', bonus:'+2 WARD on play' },
  { id:'pier',  name:'PIER',  bonus:'+2 ATK' },
  { id:'south', name:'SOUTH', bonus:'+2 COIN on kill' },
];
