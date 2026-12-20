# Halaman Reservasi Tiket

Halaman Reservasi merupakan langkah pertama dalam alur pembelian tiket. Di sini, pengguna menentukan jenis dan jumlah tiket yang ingin dibeli sebelum masuk ke tahap pembayaran.

## Alur Pemesanan

1.  **Step Indicator**: Bar progres di bagian atas menunjukkan bahwa pengguna berada di langkah 1 ("Select Tickets") dari rangkaian proses _checkout_.
2.  **Validasi Awal**: Sistem mengecek apakah acara sudah lewat tanggalnya. Jika ya, pengguna akan diblokir dan diarahkan kembali.

## Fitur Pemilihan

- **Daftar Tier Tiket**: Menampilkan semua kategori tiket (misalnya VIP, Regular, Early Bird) yang tersedia untuk acara tersebut. Setiap baris tiket menampilkan:
  - Nama dan Deskripsi Tier.
  - Harga (dalam ETH).
  - Sisa Kuota (_Availability_).
- **Quantity Selector**: Pengguna dapat menambah atau mengurangi jumlah tiket untuk setiap tier. Sistem secara otomatis mencegah pengguna memasukkan jumlah melebihi kuota yang tersisa.

## Ringkasan Pesanan (Booking Summary)

Di sisi kanan layar, terdapat panel ringkasan yang terus diperbarui (_sticky_) saat pengguna memilih tiket. Panel ini menampilkan daftar tiket yang dipilih beserta subtotal harga. Tombol "Proceed to Checkout" hanya akan aktif jika pengguna telah memilih setidaknya satu tiket.
