# Tower Defense

Game tower defense 2D bergaya pixel art dengan tema hutan mistis. Pemain mempertahankan kristal kuno dari gelombang makhluk bayangan menggunakan menara elemental.

## Fitur

- Empat jenis menara: Arrow, Cannon, Ice, dan Lightning
- Empat jenis musuh: Basic, Fast, Tank, dan Boss
- Pilihan peta (Map Select) dan sistem gelombang (wave)
- Efek partikel untuk proyektil, ledakan, dan serpihan es
- Seluruh grafis dirender secara programatik dengan Phaser, tanpa file gambar
- Alur layar: Boot, Menu, Map Select, Game, dan Game Over

Detail desain lengkap ada di [SPEC.md](SPEC.md).

## Tech Stack

- [Phaser 3](https://phaser.io/) sebagai game engine
- TypeScript
- Vite sebagai dev server dan bundler

## Menjalankan

Butuh Node.js dan npm.

```bash
git clone https://github.com/hesdin/tower_defense.git
cd tower_defense
npm install
npm run dev
```

Build produksi:

```bash
npm run build     # hasil di folder dist/
npm run preview   # coba hasil build
```

## Struktur

```text
src/
├── main.ts          Entry point dan konfigurasi Phaser
├── config.ts        Konfigurasi game (menara, musuh, peta)
├── scenes/          Boot, Menu, MapSelect, Game, GameOver
├── entities/        Tower, Enemy, Projectile
└── utils/           SoundManager
```

## Lisensi

Belum ditentukan.
