# Kerajaan Ariya – profil game 3D

Website profil interaktif bertema kerajaan (EN / ID / JP). Dibuat dengan **Three.js**, **React (TSX)**, **TypeScript**, **Tailwind CSS**, dan **Node.js**.

## Isi folder

| Path | Fungsi |
|---|---|
| `index.html` | Pintu masuk Vite |
| `src/main.tsx`, `src/App.tsx` | Kerangka UI (HUD, menu, panel, pengaturan, secret profile) |
| `src/engine/kingdom.ts` | Dunia 3D Three.js: kastil, kota, kolam ikan, kamera, joystick, gyro |
| `src/data/content.ts` | Semua teks tiga bahasa + data profil + Secret Profile |
| `src/styles.css` | Tailwind + gaya kerajaan |
| `public/secret.jpg` | Foto untuk Secret Profile (ganti kalau perlu) |
| `server/server.mjs` | Server Node.js untuk hasil build |
| `standalone/index.html` | Versi satu file, bisa langsung dibuka di browser (butuh internet untuk font dan Three.js) |

File JSON tidak disertakan sesuai permintaan. `setup.sh` / `setup.bat` membuat `package.json` dan `tsconfig.json` otomatis.

## Cara menjalankan (Node.js 18 atau lebih baru)

```bash
bash setup.sh          # Windows: setup.bat
npm run dev            # http://localhost:5173
```

Untuk produksi:

```bash
npm run build
npm start              # server Node.js di http://localhost:3000
```

## Catatan

- Three.js dikunci di versi **0.128.0** supaya tampilan pencahayaan sama dengan versi online.
- `src/engine/kingdom.ts` dipindahkan dari versi standalone, jadi memakai `// @ts-nocheck` (belum diberi tipe satu per satu).
- Pengaturan grafis Rendah/Tinggi tersimpan di `localStorage`. Di ponsel default-nya Rendah.
- Kamera: klik kanan + geser (laptop), geser layar atau sensor gyro (ponsel).
