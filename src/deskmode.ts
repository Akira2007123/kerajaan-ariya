// Mode "Situs desktop" di browser HP: Chrome berpura-pura layarnya ~980px lalu mengecilkan semuanya.
// Kalau terdeteksi (layar sentuh kecil tapi viewport lebar), UI di atas kanvas diperbesar dengan `zoom`
// dan aturan CSS untuk HP (@media max-width) diterapkan ulang, supaya tampilannya sama dengan mode HP biasa.
const UI_SEL = "#intro,#toast,#secask,#sechip,.hud,nav,#guide,#joy,#back,#gear,#settings,#panel";
let applied = "";
export function deskModeFix(force = false): void {
  const root = document.documentElement;
  const sw = Math.min(screen.width || 0, screen.height || 0) || screen.width;
  const coarse = matchMedia("(pointer:coarse)").matches;
  const z = sw ? innerWidth / (innerWidth > innerHeight ? Math.max(screen.width, screen.height) : sw) : 1;
  const on = coarse && sw > 0 && sw <= 900 && z > 1.3;
  const key = on ? z.toFixed(2) : "off";
  if (key === applied && !force) return;
  applied = key;
  document.getElementById("dm-style")?.remove();
  root.classList.toggle("dm", on);
  if (!on) { root.style.removeProperty("--dmz"); return; }
  const zz = Math.min(3, z);
  root.style.setProperty("--dmz", String(zz));
  const effW = innerWidth / zz;
  let css = `html.dm :is(${UI_SEL}){zoom:var(--dmz)}\n`;
  for (const sh of Array.from(document.styleSheets)) {
    let rules: CSSRuleList;
    try { rules = sh.cssRules; } catch { continue; }
    for (const r of Array.from(rules)) {
      if (!(r instanceof CSSMediaRule)) continue;
      const m = /^\(max-width:\s*(\d+)px\)$/.exec(r.media.mediaText.trim());
      if (m && effW <= +m[1]) css += Array.from(r.cssRules).map((x) => x.cssText).join("\n") + "\n";
    }
  }
  const st = document.createElement("style");
  st.id = "dm-style"; st.textContent = css;
  document.head.appendChild(st);
}
if (typeof window !== "undefined") {
  deskModeFix();
  // CSS bisa belum selesai dimuat saat skrip ini jalan: ulangi setelah semua stylesheet siap
  addEventListener("load", () => deskModeFix(true));
  addEventListener("resize", deskModeFix);
  addEventListener("orientationchange", () => setTimeout(deskModeFix, 250));
}
