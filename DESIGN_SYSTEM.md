# NØBODY DESIGN SYSTEM — obowiązujący standard (05.12.2026)

**Źródło prawdy dla nowych podstron.** Przeczytaj tę sekcję przed zmianą wyglądu. Poniższe historyczne zapisy mają znaczenie wyłącznie wtedy, gdy nie są sprzeczne z tym standardem.

## Pasek górny — jeden dla wszystkich
- Jeden element `body > header.nb-unified-header`. Po lewej pełny oryginalny NØBODY z `assets/brand/wordmark-no-r-white.svg` (link do strony głównej), po prawej `nav.nb-unified-actions`. Przycisk powrotu do / lub /#lab, dodatkowe działania aplikacji po prawej. Na stronie głównej serce Donate. Nie twórz drugiego nagłówka, monogramu N., wyśrodkowanej nazwy ani innej kolejności.
- Wspólny arkusz `assets/shared/unified-header.css` (LEBERCUT korzysta z dokładnie tego samego pliku przez pełny URL). Szerokość maks. 1440 px, margines 24 px na PC i 16 px na mobile, wysokość min. 64/60 px, znak 116–160 px, przyciski 44×44 px z ikonami 22 px, odstęp 8 px. Uwzględnij safe area. Nagłówek nie jest drukowany.
- Nazwa narzędzia w treści: ikona po lewej (48/40 px), nazwa i opis po prawej, wspólne `nb-unified-title`. Nie animuj tytułów po wejściu. LEBERCUT ma własny znak w pasku narzędzi, bez wymuszania nowego logotypu.

## Kolory, typografia i układ
- MONO: tło #000, panele #191919, tekst #f5f5f5, pomocniczy #a3a3a3, granice #303030. Systemowy font bezszeryfowy; czytelne cyfry tabularne, duże ceny, żadnego rozmywania tekstu. Akcenty jaskrawe, oszczędne: PULSE #ffbf00, QRGEN #ff3048, EXIF #00db91, LABEL STUDIO #ffda00, LEBERCUT #168aff, LAB #a2ff00, Donate #e51b32.
- LEBERCUT jest JEDYNYM jasnym narzędziem (`data-nb-theme="light"`): tło #f4f6f8, panele #fff, tekst #172331, pomocniczy #586579, linie #d8dfe7, akcje niebieskie #2768c7. Ta sama geometria nagłówka, bez przełącznika motywu. Ergonomia techniczna, kompaktowe formularze, dwukolumnowy desktop, LITE na telefonie. Nie zmieniaj silnika, rzazu, zasad rozkroju ani wydruków przy pracy nad UI.
- Panele miękko zaokrąglone (typowo 16–22 px), nie stosuj nadmiaru ramek i dekoracji. Przyciski dotykowe 44 px (kompaktowe kontrolki tabel desktop są wyjątkiem). Zachowaj indywidualne układy robocze, zero zbędnego scrollowania na PC; mobile naturalne przewijanie, bez wymuszonej szerokości.
- Zachowaj istniejące wektorowe ikony i logotypy. Pełne znaki MOTION 3 mają białą typografię o dwóch grubościach i kolorowe symbole; LEBERCUT zachowuje własny znak. Ikony PWA: czarny squircle, oryginalna geometria kolorowego symbolu, bez napisu. LAB ma wspólny znak z zieloną kolbą.
- Interfejs po polsku, nazwy własne i symbole techniczne bez tłumaczenia. Okna: PC X/tło/Escape; mobile gest w dół od początku treści. Nie przejmuj gestów aktywnych formularzy ani wykresów.

## MOTION — zatwierdzony styl
- Jedno intro danej rodziny co 5 minut od rozpoczęcia, zapisywane lokalnie; w cooldownie brak animacji, nie skrócone intro. Powrót do /#lab i back/forward bez powtórki. Kliknięcie/dotknięcie lub Escape pomija intro. Reduced motion pomija intro. Żadnej dodatkowej pełnoekranowej animacji przejścia.
- Jedyny silnik główny: `assets/cinema-intro.js` + `assets/cinema-intro.css`. NØBODY 4,5 s geometria, PULSE 5,5 s dekoracyjne świece, QRGEN 4,5 s moduły, EXIF 4,5 s skan, LABEL STUDIO 4,5 s kreski. Czarny ekran, pełnoekranowa geometryczna struktura ustępuje logotypowi. Bez gradientowych plam, migotania, fikcyjnych danych i sztucznych pasków ładowania.
- LAB REACTOR 3.0 4,5 s: zielone sześciokąty, ruchomy monochromatyczny grid, zatwierdzony logotyp NØBODY LAB o równej wysokości liter i buzująca kolba. Wszystkie narzędzia LAB mają `data-nb-intro="lab"` i wspólny cooldown; nie tworzyć osobnych intro. LEBERCUT 5,5 s oryginalny techniczny rozrys z własnym cooldownem wspólnym dla PRO/LITE.
- Mikrointerakcje: 120 ms naciśnięcie, 200 ms widok, 280 ms okno. Zwykła nawigacja bez dekoracyjnej nakładki. AMBIENT: tylko strona główna, czarne tło z dyskretną grafitową siatką 56 px (biel o 3% krycia), spokojna translacja 28 s, jedna warstwa CSS pod treścią, statyczna przy reduced motion. Kafelki pozostają nieprzezroczyste. Bez ruchomych gradientowych plam i pętli JS. Nie wdrażaj kolejnego motywu samodzielnie.

## Nowe narzędzie LAB — wymagania
- AUDIO TAG: akcent #b48cff, wspólny nagłówek i REACTOR. GitHub Pages jest launcherem lokalnego silnika Python na 127.0.0.1, bez publicznego backendu; pobieranie tylko dozwolonych materiałów, bez obchodzenia zabezpieczeń. Edycja lokalna tworzy kopie. Nie deklaruj pełnej zgodności z Mp3tag. Windows: wspólny instalator AUDIO-TAG.cmd z jawnie potwierdzaną instalacją brakujących składników i skrótem na pulpicie; bez wyłączania zabezpieczeń. Przy aktualizacji silnika pamiętaj o przypiętej wersji w instalatorze.
- Użyj `assets/lab/base.css`, `assets/shared/design-system.css`, kanonicznego nagłówka, wspólnych plików MOTION i `data-nb-intro="lab"`. Użyj ikony SVG, dodaj kafelek do sekcji LAB i aktualizuj licznik. Bez osobnego motywu, zewnętrznych usług, śledzenia lub dodatkowych animacji.
- DICE, SATS, FEE: obliczenia lokalne, bez zapisu sekretów, wysyłania transakcji, sprawdzania sald lub generowania fraz odzyskiwania. DICE podaje wyłącznie teoretyczną entropię rzutów; nie obiecuje bezpieczeństwa portfela.
- Nie modyfikuj zaakceptowanych funkcji podczas poprawek wizualnych. Nie usuwaj styli i skryptów bez sprawdzenia zależności. Sprawdź desktop 1366×768 i 1920×1080, mobile 390×844, Safari/Chrome, focus, reduced motion, linki, formularze i wydruk. Testuj logikę i ujawniaj rzeczy, których nie zweryfikowano.

---

# Archiwum decyzji (kontekst historyczny)

# NØBODY — wspólny nagłówek (05.12.2026)
- Wszystkie aktywne ciemne narzędzia (PULSE, QRGEN, EXIF, LABEL STUDIO i sześć narzędzi LAB): jeden układ nagłówka, pełny oryginalny znak NØBODY po lewej, nawigacja i działania po prawej. Tytuł aplikacji: ikona po lewej, nazwa i opis po prawej, wspólne rozmiary i odstępy. Bez niezależnych animacji tytułów; intro tylko przez wspólny silnik MOTION. Plik: assets/shared/unified-header.css. Strona główna zachowuje większy znak marki; LEBERCUT zachowuje własną identyfikację i ergonomię jasnego warsztatu. Nie przywracamy starych wariantów nagłówków.
- Utrzymać dotychczasowe funkcje, formularze, widoki i wydruki. Nagłówki drukowane pozostają ukryte.

# NØBODY MOTION — zatwierdzona aktualizacja

- Nawigacja między aplikacjami jest natywna: bez pełnoekranowej nakładki przejścia i bez drugiego intro. Powrót do `/#lab` pomija intro strony głównej.

- Główne aplikacje: indywidualne intro z zachowaniem logo i charakteru narzędzia. LEBERCUT ma własne intro w osobnym repozytorium.
- LAB: wszystkie narzędzia używają **jednego intro NØBODY LAB** (`data-nb-intro="lab"`). Nowe narzędzia LAB otrzymują je automatycznie po dodaniu tego atrybutu i wspólnych plików. Własną animację tworzymy dopiero po decyzji właściciela o awansie do głównych aplikacji.
- Cooldown 5 minut od rozpoczęcia intro danej rodziny (localStorage, awaryjnie sessionStorage); w tym czasie całkowicie pomijamy intro. LAB REACTOR 3.0: 4,5 s, jaskrawozielona kolba #A2FF00 z bąbelkami wewnątrz i na zewnątrz, biały NØBODY LAB o równej wysokości liter, ruchoma monochromatyczna siatka, bez pasków ładowania. MOTION 3: NØBODY 4,5 s (geometria marki), PULSE 5,5 s (dekoracyjne świece), QRGEN 4,5 s (moduły), EXIF 4,5 s (skan), LABEL STUDIO 4,5 s (kreski). Pełnoekranowa geometria na czerni, jednolity sposób wejścia logotypu, bez gradientowego tła i bez fikcyjnego postępu. LAB REACTOR 3.0: zielona pełnoekranowa sieć sześciokątów ustępuje zatwierdzonemu znakowi z buzującą kolbą; zachowana monochromatyczna siatka i wspólna animacja ujawniania logotypu. Nowe logotypy PULSE i QRGEN kierunek A; EXIF oraz LABEL STUDIO są wektorową interpretacją zaakceptowanego kierunku A, do oceny wizualnej. Można je pominąć dotknięciem lub Escape. Bez rozmywania tekstu i cen, bez migotania, z poszanowaniem reduced motion. Wspólne pliki: `assets/shared/motion.css`, `assets/shared/motion.js`, `assets/cinema-intro.css`, `assets/cinema-intro.js`.
- Mikrointerakcje: 120 ms naciśnięcie, 200 ms widok, 280 ms otwieranie okna; zachować istniejące gesty zamykania, funkcje i wydruki. Gradient PULSE porusza się powoli, wskaźniki animują tylko marker i delikatne podświetlenie, nigdy fikcyjne liczby.

# Aktualizacja: MONO (05.12.2026)

Właściciel zatwierdził wygląd aktualnej strony głównej jako wzorzec dla narzędzi. Wspólne powierzchnie #191919, tło #000, tekst #f5f5f5, szary #a3a3a3, indywidualne akcenty. Zachowujemy istniejące siatki, ergonomię, funkcje i wydruki. PULSE: dotychczasowe dwie kolumny notowań i miniwykresy na telefonie. Wspólne okna: gest pionowy w dół od początku przewijanej treści na dotyku, X/tło/Escape na PC; nie przejmujemy aktywnych pól formularzy. LEBERCUT pozostaje jasnym warsztatem technicznym. Zasady poniżej są historycznym kontekstem; w razie sprzeczności obowiązuje ta aktualizacja.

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
- LEBERCUT: jedyna strategia w interfejsie i obliczeniach zamówienia to krótsza droga cięcia (`length`), również dla importowanych i zapisanych projektów. Najpierw minimalizuj liczbę nieułożonych formatek i płyt, następnie długość cięć w polu roboczym, liczbę przejazdów i wskaźnik dużych odpadów. Dawne strategie (w tym WORKSHOP) pozostają wyłącznie w silniku do testów i eksperymentów, bez wyboru w UI. Zachowaj szacunki ponownych załadunków i etapowego brzegowania jako informacje, a nie priorytet optymalizacji. Nie zmieniaj rzazu, orientacji, wydruku i zasad brzegowania. Commit 96ce5d7427c0edf84b8688dbd040fd1344a183c9.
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

- LEBERCUT — brzegowanie etapowe: płyta meblowa nominalnie 2800 × 2070 mm, rezerwa 20 mm na każdą krawędź (łącznie z rzazem); początkowo tylko góra i lewo, 2780 × 2050 mm po bazowaniu, gwarantowane pole formatek 2760 × 2030 mm. Prawa i dolna rezerwa pozostają przy materiale do dalszego cięcia; model WORKSHOP uwzględnia dodatkowe docięcia i ponowne załadunki. OSB 2500 × 1250 i HDF 2800 × 2070 bez domyślnego brzegowania. Rzaz 3,2 mm; rysuj osobne prostokąty odpadów i rzeczywiste szczeliny, odróżniaj bazowanie od rezerwy. Szacunki nie są instrukcją obsługi piły. Commit 9b571612f9e3839571d705d60495ce044f0ac462.


## Filmowe animacje startowe (01.12.2026)
Zatwierdzony kierunek: dotychczasowe interfejsy Workspace i Donate bez zmian. Oddzielny ekran wejścia, rozmyte światło w kolorze narzędzia, oryginalny symbol i masywna typografia, maks. 1500 ms (LEBERCUT PRO/LITE: 3000 ms, pojedynczy ekran bez starego launchera iOS), reduced motion i brak wpływu na wydruk. LEBERCUT: własne wejście z rysunkiem technicznym i biało-niebieskim logo tarczy piły dostarczonym przez właściciela, nie zastępuje ikon PWA ani jasnego obszaru pracy. Główna raz na sesję karty; narzędzia bez powtórki przy nawigacji wstecz. Kod: assets/cinema-intro.css i assets/cinema-intro.js. Punkt powrotu przed animacjami: cf4e892f20cd547903e7aed8aebb15b5211f7a39; LEBERCUT cdd8e80221ee6f0be65f918b227bd028334a984d.


## Industrial Premium — pełne logotypy (01.12.2026)
Zatwierdzony drugi, płaski wariant identyfikacji: masywne pochylone liternictwo, biel/czerń i kolor narzędzia, bez separatorów, gradientów i poświaty w samym znaku. Wektorowa interpretacja zaakceptowanej planszy, osobne wersje na jasne i ciemne tło (`assets/wordmarks/`). Pełne znaki w ekranach wejścia; PULSE złote świece, QRGEN moduły, EXIF skan, LABEL STUDIO obrys etykiety, GRAFIK siatka. LEBERCUT zachowuje własny istniejący znak i 3-sekundowy rozrys. Ikony PWA, kafelki, nagłówki interfejsu, Donate i funkcjonalność bez zmian. GRAFIK pozostaje ukryty. Backup: `backup/pre-wordmarks-2026-12-01`.


## Zatwierdzone logotypy i animacje funkcjonalne (01.12.2026)
Zastąpiono pierwsze przybliżone kontury dokładnymi plikami SVG zaakceptowanymi pojedynczo przez właściciela: NOBODY bez sygnetu, czerwony punkt; PULSE, QRGEN, EXIF, LABEL STUDIO z precyzyjną typografią wektorową. Nie odrysowywać ani nie zmieniać ich geometrii. GRAFIK pominięty. Nowe intro 2600 ms: NOBODY typografia i kropka, PULSE wzrost świec, QRGEN skaner, EXIF analiza obrazu i symboliczne kontrole metadanych, LABEL STUDIO druk kodu kreskowego. LEBERCUT bez zmian: rozrys logo, 3000 ms. Wspólne filmowe tło i możliwość pominięcia; reduced motion, bez zmian UI, PWA, danych i druku. Poprzedni commit: 8cb1f9e22e0186126bfd3b29070768669f04e064.


## PULSE — mobile asset overview (02.12.2026)
Na telefonie kliknięcie aktywa otwiera niemal pełnoekranowy natywny dialog w głębokiej czerni. Dominujący wykres liniowy z gradientem zgodnym ze zmianą zakresu, domyślnie 1M, duża ostatnia cena historyczna i zmiany obliczane wyłącznie z dostępnych odczytów, zakresy u dołu, odczyt dotykowy, zamknięcie i powrót do kafelków. Zachować opcje świec i źródeł metali oraz istniejący terminal desktop. Brak danych oznaczać, nie zastępować fikcyjną historią.

## Vivid accents / mobile sheet (02.12.2026)
Na polecenie właściciela: głęboka czerń i geometria bez zmian, bardziej nasycone akcenty ekranowe PULSE #FFC247, LEBERCUT #168AFF, QRGEN #FF405B, EXIF #21E6A2, LABEL #FFE02E, GRAFIK #FFAD42; dodatnie #20E39A, ujemne #FF435F. Layered Glow 24–30% z zachowaniem rozmiaru; subtelne stałe zabarwienie również na dotyku. Gold/Silver pozostaje metaliczny, LEBERCUT jasny, wydruki i logotypy bez zmian. PULSE mobile: górny uchwyt lub nagłówek przeciągany w dół, animacja zamknięcia albo powrotu po krótkim geście, bez X, uchwyt także dostępny jako przycisk. Wykres zachowuje własne gesty i desktop bez zmian.

## Aktualna decyzja właściciela — CLASSIC (03.12.2026)
Jedynym aktywnym wyglądem pozostaje dotychczasowy CLASSIC. LIQUID i STUDIO usunięto z aktywnego kodu. Nie tworzyć kolejnych alternatywnych wariantów. Zachować funkcje wszystkich narzędzi, istniejące animacje, jasny LEBERCUT i wydruki. Nowe wektory marki `assets/brand/` pozostają do późniejszej integracji z CLASSIC; nie zmieniać wyglądu przy sprzątaniu.

## MONO — zatwierdzony następca CLASSIC (03.12.2026)
Jedyny aktywny kierunek, bez nowych adresów i przełączników. Strona główna: czarne tło #000, grafitowe panele #191919, nowy wektor NØBODY, jasna karta PULSE, kompaktowe wskaźniki u góry, cztery narzędzia w siatce i kalkulatory w dolnym wierszu. Świece w karcie PULSE to ornament, nie dane. Jeden arkusz `assets/modules/home/uklad.css`. Oryginalne funkcje, Donate, ukryty terminal i ikony narzędzi pozostają. Pozostałe aplikacje będą projektowane indywidualnie; na tym etapie bez zmian.

## MONO — wspólne wskaźniki (03.12.2026)
Karty Fear & Greed i Gold/Silver mają ten sam kompaktowy układ na stronie głównej i w PULSE, ze wspólnym arkuszem `assets/shared/market-indicators.css`. Bez obrotomierza i ilustracji sztabek. PULSE zachowuje źródło, datę odczytu, zapisane dane, skalę F&G 0–100 i ratio 0–120+ oraz konfigurację widoczności. Pozostały interfejs PULSE bez zmian.

## Laboratorium MONO (03.12.2026)
Siedem narzędzi w zwartym katalogu pod `/tools/lab/`; ALLOY także w PULSE. Każde ma osobny znak i akcent, wspólny `assets/lab/base.css`, bez frameworka i alternatywnych motywów. Przetwarzanie lokalne; tylko ALLOY na żądanie pobiera spot. CIPHER eksperymentalny, bez niezależnego audytu. Nie zmieniać funkcji istniejących aplikacji.


## Laboratorium MONO — rozszerzenie (04.12.2026)
BUILD (pomarańcz), SHIFT (turkus) i LINK (fiolet) — trzy lokalne narzędzia, wspólny base.css, osobne symbole. Katalog zawiera dziesięć pozycji. Bez zmiany układu głównej, PULSE i istniejących aplikacji. Bez usług zewnętrznych. BUILD to szacunek materiału, SHIFT kalkulator czasu, LINK usuwa tylko wybrane parametry śledzące.
