# Halaman Events (Buyer)

Halaman ini berfungsi sebagai katalog utama atau etalase bagi pengguna untuk menjelajahi semua acara yang tersedia di platform. Halaman ini dirancang untuk memudahkan penemuan konten yang relevan melalui fitur filter dan pencarian yang intuitif.

## Fitur Utama

1.  **Carousel Acara Unggulan (Featured Events)**:
    Di bagian paling atas halaman, terdapat _carousel_ besar yang menampilkan acara-acara terpilih secara bergantian. Setiap slide menampilkan gambar latar belakang yang imersif, nama acara, tanggal, lokasi, dan harga awal, lengkap dengan tombol aksi "Get Tickets" untuk akses instan.

2.  **Pencarian dan Navigasi**:

    - **Search Bar**: Memungkinkan pengguna mencari acara berdasarkan kata kunci (nama acara, artis, atau venue).
    - **Kategori Tab**: Bar navigasi horizontal untuk memfilter acara berdasarkan jenisnya, seperti _Music_, _Sports_, _Theater_, _Technology_, _Comedy_, dan _Conference_. Tab aktif ditandai dengan warna yang mencolok.
    - **Opsi Pengurutan (Sorting)**: Menu _dropdown_ untuk mengurutkan daftar acara berdasarkan:
      - Tanggal (Terdekat/Akan Datang)
      - Harga (Terendah ke Tertinggi)
      - Harga (Tertinggi ke Terendah)

3.  **Daftar Acara (Event Grid)**:
    Hasil pencarian ditampilkan dalam tata letak _grid_ responsif (1 kolom di seluler hingga 3 kolom di desktop). Setiap kartu acara (_Event Card_) menampilkan informasi ringkas namun penting: Gambar cover, Judul, Tanggal, Venue, Penyelenggara, dan Harga.

4.  **Status Pemuatan dan Error**:
    - Menggunakan efek _skeleton loading_ saat data sedang diambil untuk menjaga kenyamanan visual.
    - Menampilkan pesan "No events found" dengan ikon ilustratif jika tidak ada acara yang cocok dengan filter yang diterapkan.
