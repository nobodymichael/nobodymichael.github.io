# NOBODY — WORKSPACE / LAYERED GLOW
Status: nowy zatwierdzony kierunek 29.11.2026. Poprzedni MATTE / CORE pozostaje punktem awaryjnym, nie obowiązkowym identycznym układem aplikacji.

## Reguła nadrzędna
Jedna tożsamość, indywidualna ergonomia. Nie zmieniaj logiki, danych, wydruków i ikon przy zmianach wyglądu. Przed każdą zmianą przeczytaj ten dokument. Nie wykonuj ślepych rollbacków. Zmiana wzorca wymaga wyraźnego polecenia właściciela.

## Wspólne DNA
- Głęboka czerń #101010 (dopuszczalne #08080A–#101010), panele #19191C–#1C1C1C, tekst #F5F5F5, tekst pomocniczy #A3A3A3, subtelne krawędzie #303033. Typografia systemowa, polskie UI, wspólny nagłówek N. i powrót do narzędzi.
- Akcenty PULSE #D4B477, LEBERCUT #397BDF, QRGEN #EF5555, EXIF #54C9A0, LABEL STUDIO #FFDC40, GRAFIK #FFB953. Aktywa PULSE mogą mieć własne kolory. Gold/Silver zachowuje metaliczny charakter.
- Layered Glow: światło podąża za kursorem, należy do tła pojedynczego kafelka, pod treścią, wykresem i ikonami; nie stosuj nakładek fixed nad treścią. Krawędź subtelnie reaguje na kursor. Zachowaj pierwotną moc i rozmiar (około 340 px, 18–22% akcentu dla kart). Nie podświetlaj jednocześnie rodzica i dziecka. Wyłącznie ekran i mysz, respektuj reduced motion; żadnego wpływu na wydruk.
- Różne promienie i gęstość paneli zależnie od funkcji: terminal i CAD zwarte, kreatory spokojniejsze. Bez nadmiernych dekoracji. Focus klawiatury, poprawne etykiety, czytelne stany.
- Główna: pięć narzędzi, geometryczne krwistoczerwone serce Donate #E51B32, bez wyszukiwarki i market snapshotu. GRAFIK ukryty, nie przywracaj SIGNAL, REDACT, COMMAND, TRACE, WALLET, GAMES bez polecenia.

## Desktop / mobile
- Projektuj odrębne układy na desktop i mobile przy wspólnej logice i stanie. Desktop priorytet 16:9 (1920×1080, 2560×1440), test odniesienia 1366×768 z uwzględnieniem rzeczywistego viewportu. Nie rozciągaj na siłę. Najczęstsze działania bez przewijania całej strony, zbędnych popupów i przejść; długie listy mogą przewijać się lokalnie, a małe viewporty naturalnie.
- Desktop QRGEN: format, zawartość, wygląd, podgląd na żywo, eksport równocześnie; opcjonalny Print Studio jako osobna przestrzeń. Mobile: zachowaj etapy format → zawartość → wynik → druk. Automatyczne rozpoznanie domen.
- Desktop PULSE: terminal z notowaniami, wykresem inline, analityką i wskaźnikami; układ dostosowywalny. Crosshair, cena i data, OHLC gdy dostępne, linia/świece, zakresy, zoom i pan, oś cen po prawej. Na dotyku odczyt przez dotknięcie. Dane prawdziwe; nie wymyślaj historii i OHLC. Metale: wykres domyślnie tokenizowany PAXG (złoto) i KAG (srebro) z CoinGecko, opcja Spot wykorzystuje lokalne odczyty Gold API. Oznacz źródło i instrument; nie utożsamiaj ceny tokena ze spot. Gold/Silver Ratio i główne notowania pozostają spot. Nie generuj fikcyjnego OHLC; przy ograniczeniu API pokaż komunikat. Bez alertów serwerowych i osobnego modułu walut.
- PULSE Market motion (zatwierdzony 29.11.2026): bez obrotomierza Fear & Greed. F&G i Gold/Silver mają równą poziomą belkę 15 px, jasny marker, duże liczby; F&G skala 0–100 czerwony → zielony, ratio metaliczny srebrno-złoty gradient i opisana skala 0–120+ (marker ograniczony do końca skali). Rzeczywista zmiana ceny w tym samym źródle: krótki 950 ms zielony #40CB91 lub czerwony #EF626B sygnał ceny, bez migania przy identycznej cenie, bez zmiany procentu na podstawie pojedynczego ticku. Linia i delikatne wypełnienie w kolorze zmiany od początku do końca wybranego zakresu (nie zmieniać koloru przy zoomie); świece wg O/C; bez zmiany = neutralny #A3A3A3. Reduced motion bez animacji.
- LEBERCUT jest wyjątkiem od ciemnego motywu NOBODY: wyłącznie jasny, techniczny workspace (#F4F6F8, białe panele, niebieski akcent), bez przełącznika motywu, także mobile LITE. Desktop: materiał i formatki obok siebie; podgląd rozkroju wyłącznie 2D, inspirowany czytelnością Nowego Rozkroju; schemat ma najwyższy priorytet przestrzenny, proporcje płyty zachowane, pełna płyta w dostępnej przestrzeni bez przewijania na desktopie. Statystyki, miniatury arkuszy i odpady w zwartym panelu bocznym, bez dużych kafli nad schematem. Formatki w delikatnym błękicie (#DCEBFA) na ekranie i miniaturach, odhaczone w mocniejszym błękicie (#BED6F2), czarne kontury, wymiary przy górnej i lewej krawędzi, litery i kreskowane odpady. Żadnego widoku 3D, linii ani numeracji przejazdów piły na schemacie lub wydruku. Dane przejazdów pozostają dostępne w rozwijanej sekcji technologii i w silniku; zachowaj opcjonalne strzałki usłojenia na ekranie. Zachowaj wydruk, oryginalną animację desktop i walidację zamówień. Mobile LITE wyłącznie równe kawałki. Silnik: zachowuj gilotynowe pełne przejazdy, rzaz, orientację słojów i identyfikatory; testuj także grupowanie identycznych formatek w bloki. Nie obiecuj globalnego optimum; stare heurystyki pozostają w puli kandydatów.
- LEBERCUT WORKSHOP (domyślny priorytet): najpierw umieść wszystkie prawidłowe formatki, minimalizuj liczbę płyt, następnie liczbę ponownych załadunków i sumaryczne pole przekładanych fragmentów, dopiero potem przejazdy, drogę piły i wskaźnik dużych odpadów. Odtwarzaj drzewo pełnych cięć, zamieniaj położenie poddrzew wyłącznie przez przesunięcie (bez zmiany orientacji, wymiaru, oklein, rzazu); dokańczaj fragment pozostający na pile przed odłożonym. Profil piły określa osobno stronę pozostającą po cięciu pionowym i poziomym; domyślnie prawa/dolna, konfigurowalna. Załadunki to szacunek modelowy po bazowaniu, nie rzeczywisty pomiar ani instrukcja obsługi maszyny. Bez liczenia gotowych formatek, odpadu i pierwszego załadunku jako ponownego załadunku. Nie dodawaj linii przejazdów do rysunku ani wydruku. Zachowaj możliwość wyboru wcześniejszych kryteriów; testuj poprawność geometrii oraz deterministyczność. Implementacja a96f315f2931ad396c02444cd657feccd65738d8.
- Desktop EXIF: kompaktowe dodawanie zdjęć i podgląd, kolejka i eksport; mobile dynamiczne etapy. Lokalnie, anonimowe nazwy, JPEG 95%, ZIP.
- Desktop LABEL STUDIO: formularz EAN, kolejka i arkusz A4 jednocześnie; mobile etapy. Bez QR i integracji Castorama.
- Desktop GRAFIK: szeroki kalendarz i filtry; mobile czytelne dni i zmiany. Wydruk monochromatyczny.
- Na telefonie powierzchnie dotykowe, płynne etapy, zachowanie danych przy Wstecz, brak wymuszonej szerokości, brak hover zależnego od dotyku. Nie ukrywaj walidacji.

## Ikony aplikacji — zatwierdzony system iOS
- Zastępuje wcześniejszą zasadę okrągłych ikon: wszystkie narzędzia mają spójne czarne ikony typu squircle dla PWA i ekranów startowych. Na stronie głównej CORE używamy samego kolorowego symbolu, bez czarnego kwadratu, zachowując jego geometrię i kolory. Nie zmieniaj oryginalnych plików ikon przy modyfikacji kafelków.
- SVG, viewBox 0 0 120 120, tło #080808, promień 27, centralny symbol w układzie 48 × 48 skalowany 1.8 i przesunięty o 17 w obu osiach. Jednolita optyczna wielkość, marginesy i grubość linii (około 3–4 jednostek symbolu; cienkie knoty PULSE są wyjątkiem).
- Bez ramek, neonów, poświaty, efektów 3D i napisów. Tło pozostaje jednolite #080808. W obrębie ikon wyłącznie symbole mają mocno nasycony, subtelny gradient po przekątnej 45°, w układzie symbolu od (0,0) do (48,48), gradientUnits=userSpaceOnUse.
- PULSE #FFCA00 → #FFB800: zachować oryginalną geometrię trzech świec z assets/pulse-icon.svg, nie zastępować logo Solany.
- LEBERCUT #008CFF → #006BFF: obrys kwadratowej płyty z podziałem na formatki (pionowa linia i dwa poziome podziały), nie piła tarczowa.
- QRGEN #FF3048 → #FF0030: trzy kwadratowe znaczniki QR i cztery moduły, geometria assets/qr-icon.svg.
- EXIF #00F5A5 → #00DB91: cztery narożniki kadru, góry i punkt, geometria assets/exif-icon.svg.
- LABEL STUDIO #FFEF00 → #FFDA00: obrys etykiety z otworem, geometria assets/label-icon.svg.
- Projektować i oceniać komplet razem, nie generować niezależnych niespójnych ikon. Zachować zasady Workspace i osobne układy desktop/mobile. Wspólne pliki assets/ios-*.svg są źródłem ikon strony i animacji startowej. Akcenty interfejsu MATTE pozostają bez zmian.


## Weryfikacja i odzyskiwanie
Sprawdzaj DOM/JS, nawigację, stan, eksport, wydruki, viewport i dostępność. Nie deklaruj testów, których nie wykonano. Style ekranowe nie mogą wpływać na wydruk. Nie dodawaj zewnętrznych usług bez zgody.
- Poprzedni kompletny MATTE wraz z mechanizmem starych świateł: a1221f2dbd0d8b4cba525069bc3eb11f87d90d9a
- LEBERCUT przed Workspace: 96ecc51502f60a51de0581f7821d1bf3b3be5a20
- Zaakceptowany prototyp Workspace/Trading Lite: projekt demonstracyjny z danymi testowymi; nie zastępuje produkcyjnej logiki.
- Wspólna implementacja: assets/nobody-workspace.css, assets/nobody-light.css, assets/nobody-light.js; PULSE: pulse/trading.js i pulse/trading.css.

- LEBERCUT light-only / grupowanie bloków: 7571e83b7b4ce435fff9a8ee5b55c65562cf9f56; lokalny styl `assets/light-workbench.css` (tylko ekran).
