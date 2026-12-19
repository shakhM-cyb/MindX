# Qishki o'yinlar

Qishki uslubdagi o'yinlar to'plami: Sudoku (4x4 dan 16x16 gacha), shaxmat, shashka, 4 ketma-ket, krestik-nol, xotira va 2048.
Telefon va kompyuterda ilova sifatida o'rnatiladi, internetsiz ishlaydi.

## Fayllar
- `index.html` — o'yinlarning o'zi
- `manifest.webmanifest`, `sw.js`, `*.png` — o'rnatish va internetsiz ishlash uchun
- `sudoku.cpp` — C++ konsol varianti (Dasturlash 1 topshirig'i)

## O'rnatish
- Android (Chrome): menyu, keyin "Ilovani o'rnatish"
- iPhone (Safari): "Ulashish", keyin "Bosh ekranga qo'shish"
- Kompyuter (Chrome/Edge): manzil satridagi o'rnatish belgisi

## Imkoniyatlar
- Kompyuterga qarshi 3 daraja, urinishlar va xatolar hisobi, yulduzli reyting
- Natijalar brauzerda saqlanadi
- Ovoz effektlari, qor, shimoliy chiroq

## C++ varianti
    g++ -std=c++17 sudoku.cpp -o sudoku
    ./sudoku
