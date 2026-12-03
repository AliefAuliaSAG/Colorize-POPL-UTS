# Colorize

Colorize merupakan aplikasi berbasis web untuk membantu pengguna dalam
mengeksplorasi warna, menghasilkan kombinasi warna berdasarkan teori warna,
dan menerapkan palet warna pada berbagai contoh desain antarmuka.

Aplikasi ini dikembangkan untuk membantu desainer, ilustrator, UI/UX designer,
dan pengembang website dalam menentukan kombinasi warna yang harmonis,
menarik, dan sesuai dengan kebutuhan desain.

## Tujuan

- Mempermudah pengguna dalam menentukan kombinasi warna.
- Membantu pengguna memahami dan menerapkan teori warna.
- Menghasilkan variasi warna untuk kebutuhan desain dan ilustrasi.
- Memberikan gambaran penerapan palet warna pada antarmuka pengguna.
- Mempermudah proses pemilihan warna dalam pengembangan website.

## Fitur Utama

### 1. Interactive Color Wheel

Color wheel interaktif yang terdiri dari:

- Lingkaran luar untuk menentukan Hue.
- Kotak bagian dalam untuk menentukan Saturation dan Value.
- Pengaturan Hue, Saturation, Lightness, dan Brightness.
- Input kode warna HEX.
- Random Color Generator.
- Fitur menyalin kode warna.

### 2. Color Harmony

Colorize menyediakan sembilan kombinasi warna berdasarkan teori warna:

| Kombinasi | Keterangan |
| --- | --- |
| Complementary | Dua warna yang saling berlawanan pada color wheel. |
| Analogous | Kombinasi warna yang saling berdekatan. |
| Split Complementary | Warna utama dan dua warna di sekitar warna komplementernya. |
| Triadic | Tiga warna dengan jarak sudut 120 derajat. |
| Tetradic | Empat warna yang membentuk dua pasangan komplementer. |
| Square | Empat warna dengan jarak sudut 90 derajat. |
| Monochromatic | Variasi terang dan gelap dari satu hue. |
| Double Analogous | Kombinasi lima warna yang saling berdekatan. |
| Accented Analogous | Kombinasi warna analogous dengan warna aksen komplementer. |

### 3. Color Variations

Setiap warna dalam palet memiliki tujuh tingkatan variasi warna:

- Deep Shadow
- Shadow
- Midtone
- Base Color
- Light
- Tint
- Highlight

Terdapat tiga metode pembentukan variasi warna:

#### Classic

Menghasilkan variasi warna melalui perubahan lightness dan saturation
tanpa mengubah hue utama.

#### Hue Shifted

Menghasilkan variasi warna dengan menggeser hue pada bagian shadow
dan highlight untuk menciptakan kombinasi warna yang lebih dinamis.

Pengguna dapat mengatur besarnya pergeseran hue dari -60 hingga +60 derajat.

#### Muted

Menghasilkan variasi warna dengan mengurangi saturation sehingga warna
terlihat lebih lembut dan tidak terlalu mencolok.

### 4. Live UI Examples

Palet warna dapat diterapkan secara langsung pada berbagai contoh
antarmuka pengguna, antara lain:

- Dashboard: sidebar, navigasi, statistik, dan grafik.
- Banner: background, ilustrasi dekoratif, dan tombol.
- Cards: kartu produk, konten, dan tombol.
- Pop-up: modal dialog, notifikasi, dan konfirmasi.

Seluruh contoh antarmuka menyesuaikan kombinasi warna dan metode variasi
yang dipilih pengguna, baik Classic, Hue Shifted, maupun Muted.

### 5. Adaptive Color System

Sistem secara otomatis menentukan penggunaan warna sebagai:

- Primary Color
- Secondary Color
- Accent Color
- Background Color
- Surface Color
- Text Color

Warna teks dan elemen antarmuka disesuaikan berdasarkan kontras
untuk membantu menjaga keterbacaan.

### 6. Light and Dark Preview

Pengguna dapat melihat penerapan palet warna dalam dua mode tampilan:

- Light Mode
- Dark Mode

### 7. Copy Color Palette

Pengguna dapat menyalin kode HEX dari satu warna, seluruh palet,
maupun kumpulan variasi warna untuk digunakan pada aplikasi lain.

## Teknologi yang Digunakan

| Teknologi | Kegunaan |
| --- | --- |
| Next.js | Framework pengembangan aplikasi web. |
| React | Pengembangan komponen antarmuka interaktif. |
| TypeScript | Bahasa pemrograman dan pengelolaan tipe data. |
| Tailwind CSS | Styling dan pengaturan tampilan aplikasi. |
| CSS | Desain komponen dan responsive layout. |
| Node.js | Runtime environment aplikasi. |
| Git dan GitHub | Version control dan penyimpanan repository. |

## Sistem Warna

Colorize menggunakan beberapa representasi warna dalam proses
pemilihan dan pembentukan palet.

- **HEX**: representasi warna dalam format heksadesimal.
- **HSL**: Hue, Saturation, dan Lightness.
- **HSV**: Hue, Saturation, dan Value.

HSL digunakan dalam proses pembentukan kombinasi dan variasi warna,
sedangkan HSV digunakan untuk mendukung interaksi color picker.

## Alur Kerja Program

1. Pengguna menentukan warna utama melalui color wheel atau input HEX.
2. Sistem mengolah nilai warna yang dipilih.
3. Pengguna memilih jenis color harmony.
4. Sistem menghasilkan kombinasi warna berdasarkan teori warna.
5. Pengguna memilih metode variasi warna.
6. Sistem menghasilkan tingkatan shadow, midtone, dan highlight.
7. Palet warna diterapkan pada contoh antarmuka secara real-time.
8. Pengguna dapat menyalin kode warna yang dihasilkan.

## Struktur Project

```text
colorize/
├── app/
│   ├── colors.ts
│   ├── ui.tsx
│   ├── page.tsx
│   ├── layout.tsx
│   ├── globals.css
│   └── favicon.ico
├── public/
├── tests/
├── package.json
├── package-lock.json
├── next.config.ts
├── tsconfig.json
├── Dockerfile
├── .gitignore
└── README.md
```

## Instalasi dan Menjalankan Program

### Prasyarat

Pastikan perangkat telah memiliki:

- Node.js
- npm
- Git
- Visual Studio Code (opsional)

### 1. Clone Repository

```bash
git clone https://github.com/AliefAuliaSAG/Colorize-POPL-UTS.git
```

### 2. Masuk ke Direktori Project

```bash
cd Colorize-POPL-UTS
```

### 3. Install Dependencies

```bash
npm ci
```

### 4. Jalankan Program

```bash
npm run dev
```

### 5. Buka Aplikasi

Buka alamat berikut melalui browser:

http://localhost:3000

## Testing

Untuk menjalankan pengujian fungsi pengolahan warna:

```bash
npm test
```

Untuk membuat production build:

```bash
npm run build
```

Untuk menjalankan hasil production build:

```bash
npm start
```

## Kelebihan Program

- Antarmuka interaktif dan mudah digunakan.
- Mendukung berbagai kombinasi berdasarkan teori warna.
- Menghasilkan variasi warna secara otomatis.
- Mendukung hue shifting untuk kebutuhan ilustrasi dan desain.
- Memberikan contoh penerapan warna secara langsung.
- Mendukung tampilan responsif serta preview light dan dark mode.

## Rencana Pengembangan

- Penyimpanan palet warna favorit.
- Export palet dalam format PNG, JSON, dan CSS.
- Pembuatan palet warna berdasarkan gambar.
- Custom color harmony.
- Pemeriksaan aksesibilitas warna yang lebih mendalam.
- Penambahan contoh desain antarmuka.

## Kesimpulan

Colorize merupakan alat eksplorasi warna berbasis web yang
menggabungkan teori warna, pembentukan variasi warna, dan simulasi
penerapan warna pada desain antarmuka.

Dengan fitur yang tersedia, pengguna dapat mengeksplorasi berbagai
kombinasi warna secara interaktif serta menentukan palet yang sesuai
dengan kebutuhan desain dan ilustrasi.

---

**Colorize — Explore, Combine, and Create with Colors.**
