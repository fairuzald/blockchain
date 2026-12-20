# Halaman Organizer Event List

Halaman ini berfungsi sebagai manajemen inventaris untuk semua acara yang dimiliki oleh penyelenggara.

## Fitur Pengelolaan

1.  **Filter & Pencarian**:

    - **Tab Status**: Navigasi cepat antara acara _All_, _Upcoming_, _Past_, dan _Cancelled_.
    - **City Filter**: Menyaring acara berdasarkan kota penyelenggaraan.
    - **Sort Options**: Mengurutkan berdasarkan tanggal terbaru/terlama atau abjad nama.

2.  **Kartu Acara (Event Card)**:
    Setiap baris acara menampilkan informasi detail:

    - Thumbnail gambar dan badge status (_Active_, _Sold Out_, dll).
    - Informasi waktu dan tempat.
    - **Sales Progress**: Bar visual yang menunjukkan persentase tiket terjual vs kapasitas.

3.  **Aksi (Actions)**:
    - **Cancel Event**: Penyelenggara dapat membatalkan acara yang belum berlangsung. Aksi ini akan memicu perubahan status di database dan blockchain (jika diimplementasikan on-chain).
    - **Edit**: (Fitur mendatang) Mengubah detail acara.

## Pagination

Halaman ini menggunakan _server-side pagination_ untuk menangani jumlah acara yang besar dengan efisien. Pengguna dapat berpindah halaman melalui navigasi di bagian bawah daftar.
