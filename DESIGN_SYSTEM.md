# NOBODY — DESIGN SYSTEM
Status: obowiązujący wzorzec domyślny i awaryjny — MATTE / CORE, zatwierdzony 29.11.2026. Referencje wizualne: EXIF, LABEL STUDIO i zaakceptowana strona główna Preview 10.
Zmiana tego dokumentu wymaga wyraźnego polecenia właściciela.

## Reguła nadrzędna
Przed każdą zmianą NOBODY lub powiązanego LEBERCUT przeczytaj ten dokument. Nowe funkcje dopasowuj do wzorca, nie odwrotnie. Nie zmieniaj stylistyki przy okazji zmian funkcjonalnych. W razie regresji wróć do tych zasad i referencyjnych wersji. Nie nadpisuj danych ani funkcji przez ślepy rollback.

## MATTE
- Tło #101010, panele #1C1C1C, kontrolki #272727, tekst #F5F5F5, tekst pomocniczy #A3A3A3, subtelne linie #2D2D2D.
- Systemowa typografia, naturalna hierarchia, czytelne nagłówki, bez zbędnych wersji i technicznych podpisów. Nazwy narzędzi pozostają angielskie, interfejs polski; krótkie hasła marki CORE i Donate mogą pozostać angielskie.
- Panele matowe, promień około 26 px, bez ozdobnych gradientów, neonów, poświat i ciężkich obramowań. Subtelny efekt szkła dopuszczalny w nawigacji, wyszukiwarce i dialogach.
- Przyciski kapsułkowe, pola około 16 px promienia, czytelne stany aktywne, błędy i focus. Kolor akcentu głównie w ikonach i stanach funkcjonalnych.
- Akcenty: PULSE #D4B477, LEBERCUT #397BDF, QRGEN #EF5555, EXIF #54C9A0, LABEL STUDIO #FFDC40.
- Wspólny pasek N. na każdej stronie i przewidywalny powrót do narzędzi. Strona główna CORE: logo N., Donate z geometrycznym krwistoczerwonym sercem #E51B32, zwięzłe wprowadzenie, pięć równorzędnych matowych kafelków; na telefonie dwa w rzędzie i ostatni na pełną szerokość. Bez wyszukiwarki, market snapshot na stronie głównej, sticky scrolla, hero marketingowego i zielonego akcentu marki. PULSE jest równorzędnym skrótem; jego dane pozostają w aplikacji. Kolory głównie w ikonach. Stopka z ukrytym terminalem.
- Nie przywracaj REDACT, SIGNAL, COMMAND, TRACE, WALLET, GAMES bez polecenia. GRAFIK pozostaje ukryty, jeśli dostępny.

## Ikony aplikacji — zatwierdzony system iOS
- Zastępuje wcześniejszą zasadę okrągłych ikon: wszystkie narzędzia mają spójne czarne ikony typu squircle dla PWA i ekranów startowych. Na stronie głównej CORE używamy samego kolorowego symbolu, bez czarnego kwadratu, zachowując jego geometrię i kolory. Nie zmieniaj oryginalnych plików ikon przy modyfikacji kafelków.
- SVG, viewBox 0 0 120 120, tło #080808, promień 27, centralny symbol w układzie 48 × 48 skalowany 1.8 i przesunięty o 17 w obu osiach. Jednolita optyczna wielkość, marginesy i grubość linii (około 3–4 jednostek symbolu; cienkie knoty PULSE są wyjątkiem).
- Bez ramek, neonów, poświaty, efektów 3D i napisów. Tło pozostaje jednolite #080808. Wyjątek od zakazu gradientów: wyłącznie symbole ikon mają mocno nasycony, subtelny gradient po przekątnej 45°, w układzie symbolu od (0,0) do (48,48), gradientUnits=userSpaceOnUse.
- PULSE #FFCA00 → #FFB800: zachować oryginalną geometrię trzech świec z assets/pulse-icon.svg, nie zastępować logo Solany.
- LEBERCUT #008CFF → #006BFF: obrys kwadratowej płyty z podziałem na formatki (pionowa linia i dwa poziome podziały), nie piła tarczowa.
- QRGEN #FF3048 → #FF0030: trzy kwadratowe znaczniki QR i cztery moduły, geometria assets/qr-icon.svg.
- EXIF #00F5A5 → #00DB91: cztery narożniki kadru, góry i punkt, geometria assets/exif-icon.svg.
- LABEL STUDIO #FFEF00 → #FFDA00: obrys etykiety z otworem, geometria assets/label-icon.svg.
- Projektować i oceniać komplet razem, nie generować niezależnych niespójnych ikon. Zachować pozostałe zasady MATTE i dynamicznych etapów. Wspólne pliki assets/ios-*.svg są źródłem ikon strony i animacji startowej. Akcenty interfejsu MATTE pozostają bez zmian.

## Dynamiczny interfejs — obowiązkowy
- Jeden główny panel roboczy, kolejne etapy zastępują zawartość w tym samym miejscu. Nie układaj wszystkich etapów pionowo.
- Wybór opcji prowadzi do kolejnego etapu, jeśli jest to naturalne. Wstecz i Dalej w przewidywalnym miejscu na dole panelu. Wstecz zachowuje dane.
- Minimalizuj przewijanie, szczególnie na iPhone. Nie wymuszaj stałej wysokości powodującej obcięcie treści; długie kolejki i wydruki mogą wymagać przewijania.
- Płynne dopasowanie rozmiaru panelu, przejścia opacity/translate około 200–300 ms, zmiany wysokości około 350–400 ms, reakcje przycisków około 150–200 ms. Bez skoków i zbędnych popupów. Respektuj prefers-reduced-motion.
- Nie dodawaj martwych kontrolek, nie kasuj stanu przy zmianie etapu, nie ukrywaj błędów walidacji.
- QRGEN: format → zawartość → podgląd/pobieranie → opcjonalny projekt wydruku. Automatyczne rozpoznanie domen, bez checkboxa HTTPS i zbędnych szablonów. Kolory opcjonalne.
- LABEL STUDIO: EAN-8/EAN-13 → kolejka → podgląd i wydruk A4. Ilość i opcjonalna nazwa; bez generatora QR i integracji Castorama.
- EXIF: zdjęcia → automatyczne czyszczenie → wynik/pobieranie. Lokalnie, anonimowe nazwy, JPEG 95%, ZIP.
- LEBERCUT: materiał → formatki → rozkrój; zachowaj techniczny wydruk i oryginalną animację desktop. Mobilnie LITE, równe kawałki.
- PULSE: wyjątek od etapowego kreatora — panel rynkowy do szybkiego spojrzenia na dane, zachowaj lubiane wskaźniki i wykresy.

## Weryfikacja
Przed publikacją sprawdź zależności DOM/JS, nawigację, zachowanie danych, mobilny układ, wydruki i brak regresji. Nie deklaruj testów, których nie wykonano. Style ekranowe nie mogą zmieniać technicznego wydruku. Zachowuj lokalne przetwarzanie i nie dodawaj zewnętrznych usług bez zgody.

## Referencje awaryjne (historia Git)
- Zaakceptowana strona główna MATTE / CORE (Preview 10): d9e24bf763d4fbf13ef810f01e4385874befda48
- Poprzednia strona główna MATTE: 1f47a94d936e1cff7281eda987a695d930b343e3
- Wspólny CSS assets/nobody-system.css: e3a2c0f1e38800c38ae48187a00de5d8b2fc4dd9
- QRGEN uproszczony: 572564a6291cc71476cbcc964f84c1ff70aed38a
- LABEL STUDIO EAN: e5354e4190602a6cef191cdf1e92194823728889
- Strona główna bez REDACT/SIGNAL: 4868bcf79061fe8a56f4eea6ecbf3241ac9d626f
- Etapy QRGEN: ec8a020cb6b8dbfda95eff46ab35b006c72b4aec
- Etapy LABEL STUDIO: 33c42aec3532e9256eac56131c18d47e4405d87d
- Etapy EXIF: 41dd549998cccf098de8543a75e48a49d58b5a24
- LEBERCUT (osobne repo): 9ee56489ce8d1a195a9da8b610dde53a3d2a7f84

Referencje są zapisanymi wersjami implementacji, nie gwarancją braku błędów. Testy przeglądarkowe tych wersji nie zostały potwierdzone.
