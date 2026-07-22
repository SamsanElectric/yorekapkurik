# Bot Rekap Piket — KURIR HEBAT - MERAUKE MEROKET

Bot ini menangkap laporan piket yang dikirim ke grup WhatsApp (lewat Fonnte),
menjumlahkan tiap kategori sepanjang hari, dan setiap jam **08.00 WIT**
otomatis mengirim rekap hari sebelumnya ke grup yang sama.

## Cara kerja singkat

- `api/webhook.js` — dipanggil Fonnte (POST) setiap ada pesan masuk di device kamu.
  Kalau pesannya dari grup target dan mengandung blok kategori (WO PLN Mobile, WO CC 123,
  Nyala Sementara, Bintang 5, P0, SOE, APPSHEET), angkanya dijumlahkan ke database (Redis).
- `api/cron.js` — dipanggil otomatis oleh Vercel Cron tiap hari, ambil total kemarin,
  format jadi pesan rekap, kirim ke grup lewat Fonnte.
- `api/test-recap.js` — untuk tes manual kapan saja (lihat langkah 6 di bawah).

## Langkah Deploy (perkiraan 15-20 menit)

### 1. Push kode ini ke GitHub
Buat repo baru (bisa private) di GitHub, lalu upload semua file di folder ini
(termasuk yang tersembunyi seperti `.gitignore`). Kalau pakai command line:

```bash
git init
git add .
git commit -m "init kurir hebat recap bot"
git branch -M main
git remote add origin <URL_REPO_GITHUB_KAMU>
git push -u origin main
```

### 2. Import project ke Vercel
1. Buka https://vercel.com/new
2. Pilih team **meroket** (atau team kamu yang lain)
3. Import repo GitHub yang barusan kamu buat
4. Framework Preset: biarkan **"Other"** (tidak perlu Next.js dll)
5. Klik **Deploy** — deployment pertama ini boleh gagal/OK, nanti kita lengkapi env var dulu baru redeploy

### 3. Tambahkan Environment Variables
Di project → **Settings → Environment Variables**, tambahkan (untuk Production, Preview, Development — centang semua):

| Name | Value |
|---|---|
| `FONNTE_TOKEN` | `CcrwGaYchiYym6ApzGJG` |
| `GROUP_ID` | `120363409073192200@g.us` |
| `TEST_SECRET` | bebas, contoh: `rahasia123` (buat proteksi endpoint tes) |

### 4. Tambahkan storage Redis (buat nyimpen tally harian)
1. Masih di project yang sama → tab **Storage**
2. **Create Database** → pilih **Upstash for Redis** (atau "KV") → **Connect to Project**
3. Vercel otomatis nambahin env var `KV_REST_API_URL` & `KV_REST_API_TOKEN` (kode sudah baca ini otomatis, tidak perlu setting manual)
4. Ini biasanya otomatis trigger redeploy. Kalau tidak, redeploy manual dari tab **Deployments** → titik tiga → **Redeploy**

### 5. Aktifkan Cron & pastikan bisa diakses publik
1. Cek tab **Cron Jobs** di project — harus muncul jadwal `0 23 * * *` untuk path `/api/cron`
   (Cron Jobs Vercel cuma jalan di **Production**, jadi pastikan deployment yang aktif itu production)
2. Cek **Settings → Deployment Protection** — set ke **Disabled** (atau minimal "Only Preview Deployments" supaya Production tetap publik), karena Fonnte perlu bisa POST ke webhook tanpa login Vercel

### 6. Sambungkan Webhook di Fonnte
1. Login ke dashboard Fontte → pilih device kamu → menu **Webhook**
2. Isi URL webhook dengan: `https://<domain-project-kamu>.vercel.app/api/webhook`
   (domain persisnya bisa dilihat di tab **Deployments**, klik deployment production paling atas)
3. Simpan

### 7. Tes
- Kirim pesan contoh laporan piket ke grup (isi blok kategori seperti biasa)
- Buka `https://<domain-kamu>.vercel.app/api/test-recap?secret=rahasia123&day=today` di browser
  → harus muncul JSON `{ ok: true, ... }` dan pesan rekap otomatis masuk ke grup WA
- Kalau formatnya udah pas, tinggal tunggu jam 08.00 WIT besok — rekap kemarin akan otomatis terkirim

## Kustomisasi kategori

Semua definisi kategori (label, regex pencarian) ada di `lib/parse.js`.
Kalau ada kategori baru atau format laporan berubah, tinggal edit array
`CATEGORY_DEFS` di file itu.

## Catatan keamanan

`FONNTE_TOKEN` itu kunci penuh ke akun Fonnte kamu — jangan taruh di repo publik.
Kalau repo kamu public, hapus dulu token dari sini dan isi hanya lewat
Environment Variables di dashboard Vercel (langkah 3), JANGAN ditulis di kode.
