# Halaman Register

Halaman Register dirancang sebagai formulir pendaftaran multi-langkah (_wizard_) yang memandu pengguna baru untuk membuat akun di dalam ekosistem LaporKu. Pendekatan ini dipilih untuk memecah proses pengisian data yang kompleks menjadi bagian-bagian yang lebih kecil dan mudah dikelola, sehingga meningkatkan pengalaman pengguna (_user experience_).

## Struktur Multi-Langkah

Proses pendaftaran dibagi menjadi tiga tahap berurutan:

1.  **Account Details (Detail Akun)**:
    Langkah pertama berfokus pada informasi kredensial dasar. Pengguna diminta untuk memasukkan alamat **Email** yang valid, **Password** dengan panjang minimal 8 karakter, dan **Konfirmasi Password** untuk memastikan tidak ada kesalahan pengetikan. Validasi dilakukan secara _real-time_ untuk memastikan password cocok dan format email benar.

2.  **Personal Profile (Profil Pribadi)**:
    Langkah kedua mengumpulkan informasi identitas pengguna. Terdapat kolom **Nama Lengkap** (_Full Name_) yang wajib diisi. Selain itu, pengguna harus memilih **Role** (Peran) mereka dalam aplikasi, apakah sebagai _Buyer_ (Pembeli Tiket/Masyarakat) atau _Organizer_ (Penyelenggara Acara). Terdapat juga kolom opsional untuk **Nomor Telepon**.

3.  **Additional Info (Informasi Tambahan - Blockchain)**:
    Langkah ketiga mengintegrasikan elemen Web3. Pengguna dapat menghubungkan dompet kripto mereka.
    - **Wallet Address**: Pengguna dapat memasukkan alamat dompet (misalnya 0x...) secara manual atau menggunakan tombol **"Connect Wallet"** yang secara otomatis mendeteksi dan mengisi alamat dompet dari ekstensi browser seperti MetaMask.
    - **ENS Name**: Kolom opsional untuk _Ethereum Name Service_.
    - **Display Name**: Jika pengguna memilih role sebagai _Organizer_ pada langkah sebelumnya, kolom ini akan muncul untuk meminta nama organisasi atau nama tampilan yang akan dilihat publik.

## Fitur Teknis dan UX

- **Validasi Formulir yang Ketat**: Menggunakan skema validasi Zod untuk memastikan semua data memenuhi syarat sebelum dikirim (misalnya, format email, kecocokan password, format alamat wallet).
- **Indikator Progres**: Di bagian atas formulir, terdapat _progress bar_ yang menunjukkan langkah aktif saat ini (Step 1 of 3, dst.), memberikan visibilitas kepada pengguna tentang seberapa jauh proses pendaftaran.
- **Navigasi Langkah**: Tombol "Next" dan "Back" memungkinkan pengguna untuk meninjau atau memperbaiki data di langkah sebelumnya tanpa kehilangan informasi yang sudah diisi.
- **Transisi Animasi**: Perpindahan antar langkah dilengkapi dengan animasi halus (_enter/exit transition_) menggunakan Framer Motion, memberikan kesan modern dan responsif.
- **Integrasi Wallet**: Fitur "Connect Wallet" memudahkan pengguna Web3 untuk menautkan akun mereka tanpa harus menyalin alamat manual yang rentan kesalahan.
- **Redirect Cerdas**: Jika pengguna yang sudah login mencoba mengakses halaman ini, mereka akan secara otomatis diarahkan kembali ke halaman utama.

Setelah semua langkah selesai dan formulir disubmit, data dikirim ke API backend `/auth/register`. Jika berhasil, pengguna akan melihat notifikasi sukses dan diarahkan ke halaman Login.
