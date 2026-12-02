# Jak edytować NØBODY.LAB

## Architektura

HTML opisuje strukturę i treść. CSS odpowiada za wygląd. JavaScript obsługuje działania użytkownika i dane. Zachowujemy statyczne pliki, bez frameworka i dodatkowego procesu budowania.

| Co chcesz zmienić | Gdzie szukać |
|---|---|
| Strona główna CLASSIC | index.html, assets/modules/home/ |
| Strona główna LIQUID | liquid/index.html, assets/modules/liquid/ |
| Motyw LIQUID | assets/liquid-theme.css |
| Aktualny wspólny układ CLASSIC | assets/nobody-workspace.css, assets/nobody-system.css, assets/lab-v2.css |
| Nawigacja etapowa | assets/shared/flow.js oraz flow.css |
| Włączenie motywu | assets/shared/theme-init.js |
| PULSE: notowania | assets/pulse.js, pulse/dashboard.js |
| PULSE: wykresy | pulse/trading.js i trading.css |
| PULSE: portfel, LUNAR, kolekcja | assets/modules/pulse/ |
| Kalkulatory | pulse/kalkulatory/index.html, assets/modules/calculators/ |
| QRGEN: generowanie | assets/qrgen.js, assets/qr-engine.js |
| QRGEN: etapy i wygląd karty | assets/modules/qrgen/ |
| EXIF: obróbka zdjęć | assets/exif.js |
| EXIF: etapy | assets/modules/exif/ |
| LABEL: generowanie, wydruk i wyszukiwanie | assets/modules/label-studio/ |
| Ukryty GRAFIK | tools/grafik/ |
| LEBERCUT | osobne repozytorium nobodymichael/lebercut |

## Przykład

Jeśli chcesz zmienić kolor przycisku w LIQUID, najpierw sprawdź assets/liquid-theme.css. Jeżeli chcesz zmienić sposób przejścia między etapami QRGEN, zajrzyj do assets/modules/qrgen/etapy.js. Jeżeli zmiana ma dotyczyć wszystkich trzech kreatorów, użyj assets/shared/flow.js.

## Zasady pracy

- Komentarze i dokumentacja po polsku, nazwy techniczne funkcji po angielsku.
- Jeden mechanizm wspólny dla powtarzanych zachowań. Nie kopiuj kolejnych wersji motywu do HTML.
- Nie zmieniaj identyfikatorów DOM bez sprawdzenia powiązanych skryptów.
- Zachowuj klucze localStorage oraz schemat zapisów portfela. Zmiany wymagają migracji.
- Zachowaj reguły druku i rzeczywiste źródła danych. Nie dodawaj fikcyjnych danych.
- Biblioteki zewnętrzne oraz pliki licencji pozostają osobno.
- Nie publikuj redesignu razem z refaktoryzacją. Najpierw testy działania, później wygląd.

## Kontrola

Uruchom w katalogu repozytorium: node scripts/sprawdz.mjs. Sprawdza lokalne odwołania do zasobów siedmiu głównych stron i składnię wydzielonych skryptów. Nie zastępuje testów na iPhonie, eksportu, druku i rzeczywistych żądań API.

## Stan refaktoryzacji

Kod dawniej osadzony w HTML wydzielono do nazwanych modułów. Kolejność kaskady CSS pozostawiono zgodną z dotychczasową. Nie jest to jeszcze jeden nowy system stylistyczny; istniejące aktywne arkusze pozostają do scalenia po testach.
