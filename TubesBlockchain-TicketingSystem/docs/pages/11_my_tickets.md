# Halaman My Tickets (Buyer)

Halaman "My Tickets" adalah pusat pengelolaan tiket bagi pengguna (pembeli). Di sini, mereka dapat melihat riwayat pembelian, mencari tiket spesifik, dan memantau status validitas tiket mereka.

## Fitur Utama

1.  **Dashboard Tiket**:
    Menampilkan ringkasan jumlah tiket yang dimiliki berdasarkan status: _Total_, _Upcoming_, _Past_, dan _Refunded_.

2.  **Pencarian & Filter**:

    - **Status Tabs**: Pengguna dapat dengan cepat menyaring tiket berdasarkan kategori _All_, _Upcoming_, _Past_, atau _Refunded_.
    - **Search Bar**: Memungkinkan pencarian berdasarkan nama acara, lokasi venue, atau Token ID.
    - **Advanced Filters**: Filter tambahan untuk jenis tiket (VIP, Standard, Economic) dan opsi pengurutan (Tanggal Pembelian, Abjad Nama Acara).

3.  **Visualisasi Tiket**:
    Tiket ditampilkan dalam kartu yang informatif, memuat gambar acara, judul, tanggal, lokasi, dan indikator status (_Valid_, _Used_, _Expired_, dll).

4.  **Pagination**:
    Jika pengguna memiliki banyak tiket, daftar akan dipecah menjadi beberapa halaman untuk menjaga performa dan keterbacaan.

## Teknis

- Data diambil menggunakan endpoint `getApiTicketsUserByUserId`, yang mengembalikan seluruh riwayat tiket pengguna yang terkait dengan dompet/akun mereka.
- Status tiket (_Valid_, _Expired_, dll) ditentukan secara dinamis berdasarkan data dari blockchain dan waktu saat ini.
