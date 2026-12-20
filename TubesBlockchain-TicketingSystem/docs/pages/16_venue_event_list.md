# Halaman Venue Event List

Halaman ini ditujukan khusus untuk **Venue Manager** atau staf lapangan yang bertugas mengelola akses masuk (_check-in_) pada hari acara.

## Tujuan Utama

Memudahkan staf venue untuk menemukan acara yang sedang berlangsung ("Doors Open") dan segera memulai proses pemindaian tiket.

## Fitur Utama

1.  **Dashboard Header**:
    Menampilkan ringkasan operasional:

    - **Active Events**: Jumlah acara yang sedang aktif saat ini.
    - **Total Check-ins**: Jumlah total pengunjung yang sudah dipindai masuk ke dalam venue.

2.  **Active Events highlighting**:
    Acara yang sedang berlangsung (waktu sekarang berada di antara waktu mulai dan selesai) ditandai dengan status **"DOORS OPEN"** yang berkedip, memberikan sinyal visual kuat kepada staf untuk memprioritaskan acara tersebut.

3.  **Kartu Acara Venue**:

    - Menampilkan nama acara, poster, dan kategori.
    - **Real-time Capacity**: Menampilkan bar kapasitas yang terisi berdasarkan jumlah _check-in_ aktual vs kuota tiket.
    - **Tombol Aksi Cepat**:
      - **Scan Tickets**: Langsung membuka antarmuka pemindai QR Code.
      - **View Entry History**: Melihat log riwayat siapa saja yang sudah masuk.

4.  **Auto-Refresh**:
    Data pada halaman ini diperbarui secara otomatis setiap menit (`refetchInterval`) untuk memastikan staf selalu melihat status keramaian yang paling _up-to-date_.
