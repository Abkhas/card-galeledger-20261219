// Synthesized audio, no assets.
let ctx=null;
export function tone(freq,dur=0.12,type='triangle',gain=0.08){
  try{ ctx=ctx||new (window.AudioContext||window.webkitAudioContext)();
    const o=ctx.createOscillator(), g=ctx.createGain();
    o.type=type; o.frequency.value=freq; g.gain.setValueAtTime(gain,ctx.currentTime);
    g.gain.exponentialRampToValueAtTime(0.001,ctx.currentTime+dur);
    o.connect(g).connect(ctx.destination); o.start(); o.stop(ctx.currentTime+dur);
  }catch(e){}
}
export const sfx={ play:()=>tone(520,.1), strike:()=>{tone(180,.2,'sawtooth',.1);tone(720,.15);},
  hurt:()=>tone(140,.25,'square',.07), win:()=>[523,659,784,1046].forEach((f,i)=>setTimeout(()=>tone(f,.22),i*110)),
  lose:()=>[392,330,262].forEach((f,i)=>setTimeout(()=>tone(f,.3),i*160)), coin:()=>tone(990,.08,'square',.05) };
