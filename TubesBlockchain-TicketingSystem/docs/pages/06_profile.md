# Halaman Profile

Halaman Profile berfungsi sebagai pusat pengelolaan identitas pengguna di dalam aplikasi. Halaman ini bersifat pribadi dan hanya dapat diakses setelah pengguna melakukan login.

## Pengelolaan Data Pribadi

Saat halaman dimuat, sistem secara otomatis mengambil data profil terbaru dari backend (`/users/profile`). Data yang ditampilkan meliputi:

- **Informasi Identitas**: Nama Lengkap (_Full Name_), Nama Tampilan Organisasi (_Display Name_ - jika ada), dan Email.
- **Informasi Kontak**: Nomor telepon.
- **Identitas Blockchain**:
  - **Wallet Address**: Alamat dompet kripto yang terhubung, digunakan untuk identifikasi kepemilikan aset tiket (NFT).
  - **ENS Name**: Nama domain Ethereum (jika ada).
- **Peran (Role)**: Status pengguna dalam sistem, apakah sebagai _Buyer_, _Organizer_, atau _Venue_.

## Mode Tampilan dan Edit

Halaman ini menggunakan komponen `ProfileForm` yang fleksibel. Secara default, formulir berada dalam mode "View" (hanya lihat). Pengguna dapat beralih ke mode "Edit" untuk memperbarui informasi mereka. Perubahan data akan dikirim ke API untuk disimpan secara permanen.

## Desain Visual

Halaman ini menggunakan latar belakang dengan pola halus (_grid pattern_) yang memberikan nuansa teknikal namun bersih. Indikator pemuatan (_loading spinner_) ditampilkan selama data sedang diambil untuk memastikan pengguna mengetahui bahwa sistem sedang bekerja.
