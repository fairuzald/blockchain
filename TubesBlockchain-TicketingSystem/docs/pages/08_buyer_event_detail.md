# Halaman Event Detail (Buyer)

Halaman Detail Acara menyajikan informasi komprehensif mengenai satu acara spesifik, memberikan konteks lengkap kepada calon pembeli sebelum mereka memutuskan untuk membeli tiket.

## Struktur Informasi

1.  **Hero Section & Galeri**:
    Bagian atas halaman didedikasikan untuk visual. Terdapat galeri gambar yang dapat diputar otomatis (_carousel_). Jika acara memiliki lebih dari satu gambar, pengguna dapat menavigasi antar foto. Tombol panah dan indikator slide memudahkan eksplorasi visual. Judul acara yang besar, kategori, dan navigasi _breadcrumb_ juga ditampilkan di sini.

2.  **Informasi Kunci (Key Attributes)**:
    Di bawah visual utama, terdapat ringkasan atribut penting yang disajikan dalam kartu-kartu ikonik:

    - **Date & Time**: Hari, tanggal lengkap, dan durasi waktu acara.
    - **Location**: Nama venue dan alamat lengkap.
    - **Capacity & Availability**: Total kapasitas dan sisa tiket yang tersedia secara _real-time_.
    - **Category**: Jenis kategori acara.

3.  **About This Event**:
    Bagian narasi utama yang berisi deskripsi panjang mengenai acara, artis yang tampil, peraturan, atau latar belakang penyelenggara.

4.  **Pilihan Tiket (Ticket Selection)**:
    Daftar opsi jadwal atau jenis tiket ditampilkan menggunakan komponen `TicketScheduleCard`. Pengguna dapat melihat harga mulai dan ketersediaan sebelum mengklik tombol untuk melanjutkan ke reservasi.

5.  **Profil Penyelenggara (Organizer)**:
    Kartu khusus di sidebar kanan yang menampilkan identitas penyelenggara acara (avatar, nama, status verifikasi) dan statistik jumlah acara yang pernah mereka adakan, membangun kepercayaan bagi pembeli.

6.  **Similar Events**:
    Di bagian terbawah, sistem merekomendasikan acara lain dalam kategori yang sama untuk mendorong penemuan konten lebih lanjut.
