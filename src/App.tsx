import { useEffect, useRef } from "react";
import { UI } from "./data/content";

// Teks intro dirender langsung (tidak menunggu mesin 3D), dan START yang ditekan
// sebelum mesin siap diantrekan lalu dijalankan otomatis begitu kastil selesai dibangun.
const U = (UI as any).en;
function earlyStart(e: { currentTarget: HTMLButtonElement }) {
  const w = window as any;
  if (w.__ariyaReady) return;
  w.__ariyaGo = true;
  e.currentTarget.classList.add("wait");
  e.currentTarget.textContent = U.load || "Loading…";
}

// Kerangka UI (HUD, menu, panel, pengaturan). Logika game ada di src/engine/kingdom.ts
export default function App() {
  const booted = useRef(false);
  useEffect(() => {
    if (booted.current) return;
    booted.current = true;
    // dijalankan setelah elemen di bawah ini dipasang di DOM; kalau gagal (tanpa WebGL) versi teks sudah tampil
    // tunggu satu frame tergambar dulu supaya kartu intro tampil sebelum mesin 3D mulai bekerja
    requestAnimationFrame(() => setTimeout(() => { import("./engine/kingdom").catch(() => {}); }, 0));
  }, []);

  return (
    <>
      <canvas id="c" className="block touch-none"></canvas><div id="vig" aria-hidden="true"></div>
      <div id="intro"><div className="plate"><p id="kick">{U.kick}</p><h1 id="in">Ariya Yokoo</h1><p id="cls">{U.cls}</p><p id="introt">{U.intro}</p><ul id="chips">{U.chips.map((c: string) => <li key={c}>{c}</li>)}</ul></div><p id="tag">{U.tag}</p><p id="ld" role="status"><i aria-hidden="true"></i>{U.loadK}</p><button id="go" onClick={earlyStart}>{U.go}</button></div>
      
      <div id="toast" className="card"></div>
      <div id="secask" className="card" role="dialog" aria-live="assertive"><h2 id="sa-t"></h2><p id="sa-q"></p><div className="yn"><button id="sa-yes"></button><button id="sa-no"></button></div></div>
      <button id="sechip" className="card" hidden>🔒 <span id="sechipt"></span></button>
      <div className="hud">
        <div className="card id"><b id="nm"></b><span id="rl"></span><div className="coin" id="coin">🪙 0/7</div><div className="xp"><i id="xpb"></i></div><button id="next" className="nx"></button></div>
        <div className="card hint" id="hint"></div>
      </div>
      <div id="guidebd" aria-hidden="true"></div><section id="guide" className="card" role="dialog" aria-modal="true" aria-labelledby="g-t"><h2 id="g-t"></h2><ol id="g-l"></ol><div className="gb"><button id="g-go"></button><button id="g-skip"></button></div></section><nav id="nav" aria-label="Menu"></nav>
      <div id="joy" aria-hidden="true"><div id="knob"></div></div>
      <button id="back" className="card" hidden>←&nbsp;<span id="backt"></span></button>
      <button id="gear" className="card" aria-label="Settings">⚙︎</button>
      <section id="settings" className="card" role="dialog" aria-label="Settings"><button id="st-x" className="xbtn" aria-label="Close">X</button><h2 id="st-t"></h2>
       <div className="row"><b id="st-lang"></b><div className="seg" id="seg-lang"><button data-l="en">EN</button><button data-l="id">ID</button><button data-l="jp">JP</button></div></div>
       <div className="row"><b id="st-gfx"></b><div className="seg" id="seg-gfx"><button data-g="low"></button><button data-g="high"></button></div></div>
       <div className="row" id="row-gyro"><b id="st-gyro"></b><div className="seg" id="seg-gyro"><button data-y="1"></button><button data-y="0"></button></div></div>
       <p id="st-desc" className="idn"></p><button id="st-welcome" className="wide"></button></section>
      <section id="panel" className="card" role="dialog" aria-live="polite"><button id="x" aria-label="Tutup">X</button><div id="pc"></div></section>
    </>
  );
}
