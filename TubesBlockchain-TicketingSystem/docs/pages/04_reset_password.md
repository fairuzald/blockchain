# Halaman Reset Password

Halaman Reset Password merupakan kelanjutan dari proses "Forgot Password". Halaman ini hanya dapat diakses melalui tautan khusus yang dikirimkan ke email pengguna, yang mengandung parameter `token` untuk verifikasi keamanan.

## Proses Penetapan Password Baru

Saat pengguna mendarat di halaman ini:

1.  **Validasi Token**: Sistem secara otomatis membaca token dari URL. Jika token hilang atau tidak valid, formulir akan menampilkan pesan kesalahan.
2.  **Input Password Baru**: Pengguna diminta mengisi dua kolom:
    - **New Password**: Kata sandi baru yang diinginkan (minimal 8 karakter).
    - **Re-enter Password**: Konfirmasi kata sandi untuk mencegah kesalahan pengetikan.
3.  **Submit**: Saat formulir disubmit, password baru dan token dikirim ke server. Jika token valid dan belum kadaluarsa, password akun akan diperbarui.
4.  **Redirect**: Setelah sukses, pengguna akan diarahkan kembali ke halaman Login untuk masuk menggunakan kredensial baru mereka.

Halaman ini dibungkus dalam komponen `Suspense` untuk menangani _client-side rendering_ saat mengambil parameter dari URL, memastikan kinerja yang optimal dan penanganan _loading state_ yang baik.
