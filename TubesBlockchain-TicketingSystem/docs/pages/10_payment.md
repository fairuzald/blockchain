# Halaman Pembayaran (Checkout)

Halaman Checkout adalah tahap akhir di mana transaksi finansial terjadi. Halaman ini dirancang untuk memberikan rasa aman, urgensi, dan transparansi sebelum pengguna melakukan konfirmasi pembayaran di blockchain.

## Fitur Kritis

1.  **Countdown Timer**:
    Untuk menjaga ketersediaan tiket bagi pengguna lain, halaman ini dilengkapi dengan penghitung waktu mundur (default: 10 menit). Pengguna harus menyelesaikan transaksi sebelum waktu habis; jika tidak, sesi akan kadaluarsa dan mereka harus mengulang proses reservasi.

2.  **Order Details**:
    Rincian final pesanan ditampilkan dengan jelas, mencakup nama acara, waktu, lokasi, dan rincian per item tiket (Nama Tier, Jumlah, Harga Satuan, dan Subtotal). Total akhir yang harus dibayar ditampilkan dalam ETH. Sistem juga memberikan informasi bahwa kursi akan ditetapkan secara otomatis ("Automatically Assigned Seats").

3.  **Integrasi Wallet & Pembayaran**:

    - **Status Wallet**: Sistem memverifikasi apakah dompet pengguna terhubung dan apakah alamat dompet sudah tertaut di profil akun mereka. Peringatan akan muncul jika syarat ini belum terpenuhi.
    - **Metode Pembayaran**: Menampilkan bahwa pembayaran menggunakan _Cryptocurrency (ETH)_.
    - **Tombol Konfirmasi**: Saat ditekan, tombol ini memicu fungsi pembelian tiket (`purchaseTickets`).
      - Proses ini melibatkan penandatanganan transaksi melalui dompet (misalnya MetaMask).
      - Indikator status ("Processing...", "Confirming on blockchain...") memberikan umpan balik visual selama proses berjalan.

4.  **Pasca-Transaksi**:
    Jika transaksi berhasil dikonfirmasi di blockchain, pengguna akan secara otomatis diarahkan ke halaman "My Tickets" dengan parameter sukses.
