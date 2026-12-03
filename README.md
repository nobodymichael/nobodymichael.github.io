# NØBODY.LAB

Statyczne narzędzia działające w przeglądarce. GitHub Pages publikuje gałąź main przez .github/workflows/pulse.yml.

## Aktywne aplikacje

- [CLASSIC](https://nobodymichael.github.io/) — aktualna strona główna.
- [PULSE](https://nobodymichael.github.io/pulse/) — rynek, wskaźniki, portfel, LUNAR.
- [Kalkulatory](https://nobodymichael.github.io/pulse/kalkulatory/) — symulacje inwestycyjne.
- [QRGEN](https://nobodymichael.github.io/qrgen/) — kody i Print Studio.
- [EXIF](https://nobodymichael.github.io/exif/) — lokalne czyszczenie zdjęć.
- [LABEL STUDIO](https://nobodymichael.github.io/label-studio/) — etykiety EAN.
- [LEBERCUT](https://nobodymichael.github.io/lebercut/) — osobne repozytorium i publikacja.
- GRAFIK — ukryty moduł, zachowany.

Stare adresy tools/qr.html, tools/exif.html i tools/pulse.html nadal przekierowują do aktualnych aplikacji.

## Utrzymanie

Kod HTML/CSS/JS bez frameworka. Zasoby lokalne oraz licencje w assets/ i licenses/. PULSE pobiera publiczne dane rynkowe; operacje na zdjęciach i kodach odbywają się lokalnie. Dane użytkownika nie są zmieniane przez porządkowanie repozytorium.

DESIGN_SYSTEM.md pozostaje zapisem dotychczasowych decyzji; nie traktować wszystkich historycznych wariantów jako jednoczesnych wymagań. Przed usuwaniem zasobów sprawdzać odwołania w HTML, JS, CSS, manifestach i osobnym repozytorium LEBERCUT. Jedynym aktywnym interfejsem jest CLASSIC. Eksperymentalne warianty usunięto z main; ich kod pozostaje w historii Git.

Kopia stanu przed sprzątaniem: branch backup/pre-cleanup-2026-12-03. Historyczne prototypy i nieużywane generacje zasobów są dostępne w historii Git.

## Laboratorium
[PAPER, TRAIL, VERIFY, PIXEL, MATCH, CIPHER, ALLOY](https://nobodymichael.github.io/tools/lab/) — lokalne narzędzia w stylu MONO. CIPHER jest eksperymentalny. ALLOY porównuje oferty na podstawie cen ręcznych lub odczytu Gold API w USD.
