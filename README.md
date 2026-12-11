# NEURO VECTOR STUDIO

Web app untuk mengubah foto menjadi ilustrasi Vector Cartoon HD dengan opsi latar transparan.

## Status
Fondasi UI dan alur upload sudah tersedia. Pemrosesan AI membutuhkan provider image-to-image dan background-removal yang dikonfigurasi melalui backend. Demo lokal tidak mengklaim menghasilkan gambar AI tanpa provider tersebut.

## Menjalankan
1. Pastikan PHP 8.1+ tersedia.
2. Jalankan dari folder proyek: `php -S 127.0.0.1:8000 -t public`
3. Buka http://127.0.0.1:8000

## Konfigurasi AI
Salin `.env.example` menjadi `.env` dan isi kredensial provider yang kompatibel. Jangan pernah menaruh API key di JavaScript/frontend.

## Fitur fondasi
- Upload foto JPG, PNG, WEBP (maksimum 10 MB).
- Preview foto, pengaturan gaya, background, dan ukuran output.
- Validasi file di server.
- Adapter provider AI melalui interface backend.
- Hasil disimpan di folder storage dan dapat diunduh.

## Roadmap
- Hubungkan provider image-to-image.
- Hubungkan background removal.
- Tambahkan autentikasi, riwayat hasil, kuota, dan pembayaran setelah provider inti stabil.
