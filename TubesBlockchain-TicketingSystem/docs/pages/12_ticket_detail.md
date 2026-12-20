# Halaman Ticket Detail (Buyer)

Halaman ini menampilkan informasi mendalam mengenai satu tiket spesifik, termasuk kode akses (QR Code) yang diperlukan untuk masuk ke venue.

## Struktur Halaman

1.  **Header & Navigasi**: Tombol kembali ke daftar "My Tickets" untuk navigasi cepat.
2.  **Visual Tiket (Kiri)**:
    - Desain menyerupai fisik tiket dengan garis sobekan (_tear line_).
    - Menampilkan detail penting: Tanggal, Waktu, Lokasi Venue, dan Informasi Kursi (jika ada).
    - Menyertakan **Token ID** (identitas unik di blockchain) dan Harga Pembelian.
3.  **Area Validasi (Kanan)**:
    - **Dynamic QR Code**: Kode QR yang unik untuk tiket tersebut.
    - **Status Overlay**: Jika tiket sudah digunakan (_Used_) atau kadaluarsa, QR code akan meredup dan diberi label status yang jelas, mencegah penggunaan ulang.
4.  **Metadata Blockchain**:
    - Menampilkan alamat dompet pemilik (_Owner Address_) dan URI Metadata untuk transparansi kepemilikan aset digital.
    - Dilengkapi tombol "Copy" untuk menyalin alamat/hash dengan mudah.

## Keamanan

Halaman ini dirancang agar pengguna tidak perlu mencetak tiket fisik. QR Code yang dihasilkan terikat dengan Token ID di smart contract, memastikan keaslian tiket saat dipindai oleh panitia.
