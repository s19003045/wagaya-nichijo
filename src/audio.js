// 聲音總開關：配樂（music.js）與生活音效（sfx.js）共用同一個輸出。
// 瀏覽器規定要先有點擊或按鍵才能出聲，所以第一次操作畫面時才開始；選過的設定會記住
import { band } from './music.js';
import { effects } from './sfx.js';

const KEY = 'wagaya-sound', NEXT = { all: 'fx', fx: 'off', off: 'all' };
export function makeAudio(world, onChange) {
  let ctx = null, b, fx, duck, music, noise, master, next = 0, timer = 0, sleep = 0, tail = 0, state = 'off', keep = 'all';
  try { keep = localStorage.getItem(KEY) ?? 'all'; } catch { /* 有些瀏覽器直接開檔案時不能存 */ } if (!NEXT[keep]) keep = 'all';
  const ramp = (p, v, s) => { const now = ctx.currentTime; p.cancelScheduledValues(now); p.setValueAtTime(p.value, now); p.linearRampToValueAtTime(v, now + s); };
  function build(C) {
    ctx = new C({ latencyHint: 'interactive' }); master = ctx.createGain(); const lid = ctx.createDynamicsCompressor(); lid.threshold.value = -6; lid.knee.value = 4; lid.ratio.value = 12; lid.attack.value = 0.003; lid.release.value = 0.15;
    master.gain.value = 0; master.connect(lid); lid.connect(ctx.destination); music = ctx.createGain(); noise = ctx.createGain(); music.gain.value = 0; duck = ctx.createGain(); music.connect(duck); duck.connect(master); noise.gain.value = 2.4; noise.connect(master); b = band(ctx, master); b.master.disconnect(); b.master.connect(music); fx = effects(ctx, noise, world);
  }
  // 先排好接下來一秒的音符；畫面忙的時候才不會斷
  function tick() { if (state === 'off' || ctx.state !== 'running') return; if (next < ctx.currentTime + 0.02) next = ctx.currentTime + 0.12; while (next < ctx.currentTime + 1) { const piano = fx.piano > 0, music = state === 'all'; next += b.bar(next, world.life.clock.min, { music, piano, wet: world.life.sky.wet, rate: world.life.clock.rate }); if (music || piano) tail = next; } }
  async function set(to, save = true) {
    if (save) { keep = to; try { localStorage.setItem(KEY, to); } catch { /* 同上 */ } }
    if (to === 'off') { if (state !== 'off') { clearInterval(timer); ramp(master.gain, 0, 0.3); sleep = setTimeout(() => ctx.suspend(), 380); } state = 'off'; onChange(state); return; }
    const C = window.AudioContext ?? window.webkitAudioContext; if (!C) return; if (!ctx) build(C);
    clearTimeout(sleep); const was = state; state = to; if (ctx.state !== 'running') await Promise.race([ctx.resume(), new Promise((r) => setTimeout(r, 400))]); if (state !== to) return;
    if (ctx.state !== 'running') { state = 'off'; return; }
    if (was === 'off') { ramp(master.gain, 0.9, 0.8); clearInterval(timer); timer = setInterval(tick, 200); } if (to === 'all' && was !== 'all') b.begin(); ramp(music.gain, to === 'all' ? 0.42 : 0, to === 'all' ? 1.2 : 0.5); next = Math.min(next, Math.max(ctx.currentTime + 0.12, tail)); tick(); onChange(state); // 前面沒有排音符就馬上開始，不必等到下一小節
  }
  const wake = (e) => { if (e.code === 'KeyM' || e.target?.closest?.('#sound')) return; if (state === 'off' && keep !== 'off') set(keep, false); else if (state !== 'off' && ctx.state !== 'running' && !document.hidden) ctx.resume(); };
  for (const k of ['pointerup', 'touchend', 'click', 'keydown']) addEventListener(k, wake, { capture: true, passive: true });
  document.addEventListener('visibilitychange', () => { if (state === 'off') return; document.hidden ? ctx.suspend() : ctx.resume(); });
  return {
    next: () => set(state === 'off' && keep !== 'off' ? keep : NEXT[state]), set, tap: () => state !== 'off' && fx.play('tok'),
    update(view) { if (state === 'off' || ctx.state !== 'running') return; fx.update(view); b.keys.gain.setTargetAtTime(fx.piano * 0.5, ctx.currentTime, 0.25); duck.gain.setTargetAtTime(1 - 0.92 * Math.min(1, fx.dance * 1.5), ctx.currentTime, 0.5); }, // 有人在放音樂跳舞時，配樂先讓開
    get beat() { return state !== 'off' && ctx.state === 'running' ? fx.beat : undefined; },
    get state() { return state; }, get asleep() { return state === 'off' && keep !== 'off'; }, get ctx() { return ctx; }, get fx() { return fx; }, get song() { return b?.now; }, get master() { return master; },
  };
}
