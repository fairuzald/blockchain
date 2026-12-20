# Halaman Organizer Dashboard

Dashboard ini adalah pusat komando bagi penyelenggara acara (_Organizer_). Halaman ini memberikan wawasan _high-level_ mengenai kinerja seluruh acara yang mereka kelola.

## Fitur Utama

1.  **Header Profil**:
    Menampilkan identitas organisasi, status verifikasi (_Verified Organizer_), dan alamat dompet yang terhubung. Juga menyediakan akses cepat ke pengaturan profil.

2.  **Statistik Kinerja (Key Performance Indicators)**:
    Empat kartu metrik utama di bagian atas:

    - **Total Revenue**: Estimasi pendapatan kotor dari penjualan tiket (dalam Rupiah).
    - **Tickets Sold**: Total tiket yang terjual dibanding kapasitas total.
    - **Total Events**: Jumlah acara yang pernah dibuat.
    - **Active Events**: Jumlah acara yang sedang berjalan atau akan datang.

3.  **Grafik & Visualisasi**:
    Setiap kartu metrik dilengkapi indikator tren (naik/turun) untuk memberikan konteks performa dibanding periode sebelumnya.

4.  **Daftar Acara Terbaru**:
    Ringkasan cepat dari 5 acara terakhir, menampilkan status penjualan (progress bar), pendapatan per acara, dan status acara (Active/Sold Out/Draft).

## Teknis

- Data dikumpulkan dari berbagai endpoint acara dan dikalkulasi di sisi klien (frontend) untuk mendapatkan total pendapatan dan penjualan.
- Format mata uang disesuaikan secara otomatis (Jutaan/Miliar) agar mudah dibaca.
