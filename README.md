# SmartPath AI — Intelligent Search

Aplikasi web untuk memvisualisasikan pencarian jalur terpendek menggunakan A* Search dan membandingkannya dengan Breadth-First Search (BFS).

## Teknologi
- HTML5, CSS3, JavaScript murni (tanpa framework dan API eksternal).
- Grid 12 × 12, pergerakan empat arah, biaya setiap langkah = 1.
- A*: `f(n) = g(n) + h(n)`, heuristik Manhattan Distance.
- BFS: antrean FIFO untuk eksplorasi per tingkat.

## Menjalankan aplikasi
1. Ekstrak folder proyek.
2. Buka `index.html` menggunakan browser modern (Chrome, Firefox, Edge).
3. Klik sel grid untuk menambah/menghapus obstacle.
4. Pilih A* atau BFS lalu tekan **Jalankan pencarian**.
5. Tekan **Bandingkan A* vs BFS** untuk membandingkan metrik.
6. Tekan **Reset peta** untuk menghapus semua obstacle.

Tidak memerlukan instalasi dependency, server, maupun API key.

## Kontrol
- Sel hijau: Start (pojok kiri atas).
- Sel merah: Goal (pojok kanan bawah).
- Sel abu-abu: obstacle.
- Sel biru: node yang dieksplorasi.
- Sel kuning: jalur hasil.

## Catatan metodologis
Kedua algoritma bergerak hanya secara horizontal/vertikal. Diagonal tidak diizinkan. Karena setiap langkah memiliki biaya yang sama, A* dengan heuristik Manhattan dan BFS dapat menemukan jalur dengan jumlah langkah minimum. Waktu eksekusi sangat kecil dan dapat berubah menurut perangkat/browser; jumlah node yang dikunjungi lebih stabil untuk analisis perbandingan.

## Struktur
- `index.html`: struktur antarmuka.
- `style.css`: tampilan responsif.
- `script.js`: pembuatan grid, A*, BFS, visualisasi, dan metrik.
- `documentation/laporan-uas.pdf`: draf laporan akademik.
