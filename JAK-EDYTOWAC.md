# Jak edytować NØBODY.LAB

## Architektura

HTML opisuje strukturę i treść. CSS odpowiada za wygląd. JavaScript obsługuje działania użytkownika i dane. Zachowujemy statyczne pliki, bez frameworka i dodatkowego procesu budowania.

| Co chcesz zmienić | Gdzie szukać |
|---|---|
| Strona główna CLASSIC | index.html, assets/modules/home/uklad.css i moduły JS |
| Strona główna LIQUID | liquid/index.html, assets/modules/liquid/ |
| Motyw LIQUID | assets/liquid-theme.css |
| Aktualny wspólny układ CLASSIC | assets/nobody-workspace.css, assets/nobody-system.css, assets/lab-v2.css |
| Nawigacja etapowa | assets/shared/flow.js oraz flow.css |
| Włączenie motywu | assets/shared/theme-init.js |
| Baza QRGEN, EXIF i LABEL | assets/tools.css |
| Wskaźniki obu stron głównych | assets/shared/market-data.js |
| Powiadomienia EXIF | assets/shared/notifications.js |
| PULSE: notowania | assets/pulse.js, pulse/dashboard.js |
| PULSE: wykresy | pulse/trading.js i trading.css |
| PULSE: portfel, LUNAR, kolekcja | assets/modules/pulse/ (wspólny widok: widok.css) |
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

Uruchom w katalogu repozytorium: node scripts/sprawdz.mjs. Sprawdza lokalne odwołania do zasobów ośmiu stron i składnię wydzielonych skryptów. Testy źródeł wskaźników: node --test scripts/market-data.test.mjs. Nie zastępuje testów na iPhonie, eksportu, druku i rzeczywistych żądań API.

## Stan refaktoryzacji

Kod dawniej osadzony w HTML wydzielono do nazwanych modułów. Kolejność kaskady CSS pozostawiono zgodną z dotychczasową. Nie jest to jeszcze jeden nowy system stylistyczny; istniejące aktywne arkusze pozostają do scalenia po testach.

## Scalenie stylów

Układy CLASSIC i PULSE mają teraz większe, opisane arkusze zamiast szeregu małych nakładek. Fundament trzech kreatorów to jeden assets/tools.css. Kolejność kaskady zachowana; przed zmianą motywu sprawdź reguły wspólne i druk. Pozostałe warstwy (graphite, system, workspace, lab-v2) wymagają dalszego audytu przy wyborze nowego designu.

## STUDIO — nowy wariant wizualny

- `studio/index.html` — ekran główny, bez zmian w CLASSIC i LIQUID.
- `assets/modules/studio/widok.css` — samodzielny arkusz launchera.
- `assets/modules/liquid/nawigacja.js` — wspólny launcher obu wariantów.
- `assets/liquid-theme.css` — motywy narzędzi; STUDIO jest ograniczone klasą `nb-studio`.
- `assets/brand/` — wspólne wektory. Publiczny wariant bez ®; wersje z ® pozostają w zestawie koncepcyjnym.
