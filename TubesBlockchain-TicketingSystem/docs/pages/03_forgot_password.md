# Halaman Forgot Password

Halaman ini didedikasikan untuk membantu pengguna yang kehilangan akses ke akun mereka karena lupa kata sandi. Mekanisme pemulihan akun dirancang agar aman dan mudah digunakan.

## Alur Pemulihan

Halaman ini hanya meminta satu informasi kunci dari pengguna: **Alamat Email**. Setelah pengguna memasukkan email dan menekan tombol "Send Reset Link":

1.  Sistem melakukan validasi format email.
2.  Permintaan dikirim ke backend.
3.  Jika email terdaftar, sistem akan mengirimkan tautan khusus ke kotak masuk pengguna yang berisi token unik untuk mereset password.
4.  Pengguna menerima umpan balik visual (_toast notification_) yang menginformasikan bahwa tautan telah dikirim, tanpa secara eksplisit memberitahukan apakah email tersebut ada atau tidak di sistem (untuk alasan keamanan/privasi).

## Desain Minimalis

Tampilan halaman dibuat sangat sederhana dan terpusat di tengah layar, meminimalisir gangguan agar pengguna dapat fokus pada proses pemulihan. Terdapat juga tautan "Return to Login" untuk memudahkan pengguna kembali jika mereka tiba-tiba mengingat passwordnya.
