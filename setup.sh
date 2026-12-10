#!/usr/bin/env bash
# Membuat package.json dan tsconfig.json secara otomatis, lalu memasang semua dependensi.
set -e
npm init -y > /dev/null
npm pkg set name="kerajaan-ariya" type="module" scripts.dev="vite" scripts.build="vite build" scripts.preview="vite preview" scripts.start="node server/server.mjs"
npm i three@0.128.0 react react-dom
npm i -D vite @vitejs/plugin-react typescript @types/react @types/react-dom @types/three@0.128.0 @types/node tailwindcss@3 postcss autoprefixer
npx tsc --init --jsx react-jsx --target es2020 --module esnext --moduleResolution bundler --skipLibCheck --strict false
echo ""
echo "Selesai. Jalankan:  npm run dev"
