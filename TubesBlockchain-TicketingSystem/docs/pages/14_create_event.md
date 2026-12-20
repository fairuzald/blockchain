# Halaman Create Event (Organizer)

Halaman ini memfasilitasi pembuatan acara baru melalui wizard bertahap (_multi-step form_). Proses ini mengintegrasikan input data ke database tradisional _dan_ publikasi ke blockchain.

## Langkah-Langkah (Wizard Steps)

1.  **Step 1: Event Details**

    - Pengisian informasi dasar: Nama acara, Deskripsi, dan Kategori.
    - Upload gambar poster/banner acara.
    - Penyelenggara juga dapat membuat kategori baru jika belum tersedia.

2.  **Step 2: Date & Location**

    - Menentukan waktu mulai dan selesai acara.
    - Input lokasi: Nama Venue, Kota, dan Alamat Lengkap. Pemilihan kota akan mempengaruhi perhitungan pajak daerah secara otomatis.

3.  **Step 3: Tickets & Tax (Tiers)**

    - **Manajemen Tier**: Penyelenggara dapat membuat beberapa jenis tiket (misal: VIP, Festival). Setiap tier memiliki nama, harga (ETH), kuota (kapasitas), dan penanda apakah tiket tersebut memiliki nomor kursi (_seated_) atau berdiri.
    - **Oracle Tax**: Sistem secara otomatis mengambil tarif pajak daerah yang berlaku dari "Oracle" berdasarkan kota yang dipilih di langkah sebelumnya.

4.  **Step 4: Review**
    - Halaman konfirmasi akhir untuk memeriksa kembali semua data yang telah diinput.
    - Menampilkan pratinjau kartu acara (_Live Preview_) agar penyelenggara tahu bagaimana acara akan terlihat oleh pembeli.

## Integrasi Blockchain

Saat tombol "Publish Event" ditekan:

1.  Data acara disimpan ke database lokal sebagai _draft_.
2.  Frontend meminta pengguna menandatangani transaksi di dompet crypto (MetaMask).
3.  Fungsi smart contract `createEvent` dipanggil dengan parameter detail acara, hash venue, dan data pajak dari oracle.
4.  Setelah transaksi blockchain berhasil dikonfirmasi, ID acara blockchain disimpan kembali ke database untuk sinkronisasi.
