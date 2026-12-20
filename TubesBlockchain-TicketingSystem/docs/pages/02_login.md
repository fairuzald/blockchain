# Halaman Login

Halaman Login berfungsi sebagai gerbang utama autentikasi bagi pengguna yang telah terdaftar untuk mengakses fitur-fitur personal dan administratif di platform LaporKu. Desain halaman ini mengutamakan kemudahan akses dengan antarmuka yang bersih dan fokus.

## Proses Autentikasi

Pengguna diminta untuk memasukkan kredensial berupa **Email** dan **Password**. Saat tombol "Log In" ditekan, data dikirim ke endpoint `/auth/login`. Jika autentikasi berhasil, sistem akan menerima token akses (JWT) yang kemudian disimpan dengan aman menggunakan utilitas autentikasi (`setAuthTokens`), memungkinkan sesi pengguna tetap aktif. Setelah itu, pengguna akan diarahkan secara otomatis ke halaman utama (_Home_) atau dashboard yang relevan dalam waktu singkat.

## Tautan Navigasi Penting

Selain formulir utama, halaman ini menyediakan navigasi kontekstual untuk membantu pengguna:

- **Forgot Password?**: Tautan langsung bagi pengguna yang mengalami kesulitan mengingat kata sandi mereka.
- **Sign Up**: Opsi bagi pengunjung baru untuk beralih ke halaman pendaftaran (Register) jika belum memiliki akun.

## Antarmuka Visual

Halaman ini dibagi menjadi dua bagian utama (pada tampilan desktop):

1.  **Formulir Login**: Terletak di sisi kiri, berisi kolom input dan tombol aksi.
2.  **Visual Banner**: Terletak di sisi kanan, menampilkan gambar ilustrasi (misalnya suasana konser) dengan pesan penyambutan "Welcome Back", memberikan nuansa yang konsisten dengan tema acara/hiburan aplikasi.
