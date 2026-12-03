# Jak edytować NØBODY.LAB

## Architektura

HTML opisuje strukturę i treść. CSS odpowiada za wygląd. JavaScript obsługuje działania użytkownika i dane. Zachowujemy statyczne pliki, bez frameworka i dodatkowego procesu budowania.

| Co chcesz zmienić | Gdzie szukać |
|---|---|
| Strona główna CLASSIC | index.html, assets/modules/home/uklad.css i moduły JS |
| Aktualny wspólny układ CLASSIC | assets/nobody-workspace.css, assets/nobody-system.css, assets/lab-v2.css |
| Nawigacja etapowa | assets/shared/flow.js oraz flow.css |
| Baza QRGEN, EXIF i LABEL | assets/tools.css |
| Wskaźniki strony głównej | assets/shared/market-data.js |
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

Jeśli chcesz zmienić układ strony głównej, najpierw sprawdź assets/modules/home/uklad.css. Jeżeli chcesz zmienić sposób przejścia między etapami QRGEN, zajrzyj do assets/modules/qrgen/etapy.js. Jeżeli zmiana ma dotyczyć wszystkich trzech kreatorów, użyj assets/shared/flow.js.

## Zasady pracy

- Komentarze i dokumentacja po polsku, nazwy techniczne funkcji po angielsku.
- Jeden mechanizm wspólny dla powtarzanych zachowań. Nie kopiuj kolejnych wersji motywu do HTML.
- Nie zmieniaj identyfikatorów DOM bez sprawdzenia powiązanych skryptów.
- Zachowuj klucze localStorage oraz schemat zapisów portfela. Zmiany wymagają migracji.
- Zachowaj reguły druku i rzeczywiste źródła danych. Nie dodawaj fikcyjnych danych.
- Biblioteki zewnętrzne oraz pliki licencji pozostają osobno.
- Nie publikuj redesignu razem z refaktoryzacją. Najpierw testy działania, później wygląd.

## Kontrola

Uruchom w katalogu repozytorium: node scripts/sprawdz.mjs. Sprawdza lokalne odwołania do zasobów siedmiu stron i składnię wydzielonych skryptów. Testy źródeł wskaźników: node --test scripts/market-data.test.mjs. Nie zastępuje testów na iPhonie, eksportu, druku i rzeczywistych żądań API.

## Stan refaktoryzacji

Kod dawniej osadzony w HTML wydzielono do nazwanych modułów. Kolejność kaskady CSS pozostawiono zgodną z dotychczasową. Nie jest to jeszcze jeden nowy system stylistyczny; istniejące aktywne arkusze pozostają do scalenia po testach.

## Scalenie stylów

Układy CLASSIC i PULSE mają teraz większe, opisane arkusze zamiast szeregu małych nakładek. Fundament trzech kreatorów to jeden assets/tools.css. Kolejność kaskady zachowana; przed zmianą motywu sprawdź reguły wspólne i druk. Pozostałe warstwy (graphite, system, workspace, lab-v2) wymagają dalszego audytu przy wyborze nowego designu.

## Jedyny aktywny wygląd (03.12.2026)
CLASSIC jest jedynym interfejsem. Nie przywracać alternatywnych launcherów ani przełączników motywu bez wyraźnej decyzji właściciela. Wektory marki znajdują się w `assets/brand/`; nie podmieniono aktualnego logo ani ikon.

## MONO — strona główna
`index.html` i `assets/modules/home/uklad.css` to jedyne źródła układu strony głównej. Usunięto dawne lokalne arkusze oraz odwołania do wspólnych warstw stylistycznych tylko na stronie głównej. Wskaźniki i Donate zachowują osobne moduły JS. Logo oraz favicon pochodzą z `assets/brand/`. Wspólne style innych aplikacji pozostają bez zmian.

## Wspólne karty rynku
`assets/shared/market-indicators.css` odpowiada za wygląd dwóch wskaźników w obu widokach. HTML i identyfikatory danych pozostają osobne, bez zmiany mechanizmów pobierania danych.

## Laboratorium
Katalog `tools/lab/index.html`. Narzędzia `tools/{paper,trail,verify,pixel,match,cipher}/index.html` i `pulse/alloy/index.html`. Każde ma osobny skrypt `assets/lab/<nazwa>.js` oraz SVG; wspólne funkcje w core.js i wygląd w base.css. PAPER ma niezależne reguły druku w paper.css. Testy: `node --test scripts/lab.test.mjs`. MATCH obsługuje UTF-8, nie PDF/DOCX. CIPHER ma własny wersjonowany format NBY1, nie jest audytowany; nie zmieniać formatu bez kompatybilnego dekodera.
