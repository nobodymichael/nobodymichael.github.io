# AUDIO TAG — lokalny silnik

Pierwsza wersja: import pojedynczego filmu YouTube (tylko materiały, do których masz prawo), automatyczne tagi i okładka 1:1, edycja pojedynczego własnego MP3. Nie jest pełnym zamiennikiem Mp3tag. Brak kolejek, logowania, obchodzenia zabezpieczeń i hostingu publicznego.

## Najprostsza instalacja na Windows
1. Pobierz [AUDIO-TAG.cmd](AUDIO-TAG.cmd) i uruchom dwuklikiem.
2. Potwierdź instalację brakujących zależności (T + Enter). WinGet może poprosić o dodatkową zgodę.
3. Instalator przygotuje prywatne środowisko w `%LOCALAPPDATA%\NOBODY\AudioTag`, pobierze silnik z ustalonej wersji repozytorium i utworzy skrót na pulpicie.
4. Kolejne uruchomienia: skrót AUDIO TAG. Jeśli składników nie wykryto zaraz po instalacji, uruchom instalator ponownie.
5. Jeśli pojawi się komunikat błędu, skopiuj go. Nie wyłączaj zabezpieczeń Windows.

## Windows — instalacja ręczna
1. Zainstaluj Python 3.11 lub nowszy, FFmpeg (z ffprobe) i Deno. Upewnij się, że działają w terminalu.
2. `py -m pip install -U "yt-dlp[default]" pillow mutagen`
3. Pobierz `audio-tag.py` do folderu lokalnego.
4. `py audio-tag.py`
5. Otworzy się http://127.0.0.1:8765/. Zamknij terminal, aby zatrzymać serwer.

Nazwy są heurystyką, nie gwarantujemy poprawnego podziału; można wpisać własny tytuł i wykonawcę przed pobraniem. Jeżeli YouTube nie udostępnia miniaturki, plik może nie mieć okładki. Centralny crop do maks. 1000×1000 px bez sztucznego powiększania. FFmpeg konwertuje dostępne audio; nie poprawia jakości źródła. Edycja lokalna nie transkoduje dźwięku. Mutagen zapisuje ID3v2.3; nie gwarantujemy zachowania wszystkich nietypowych ramek. Nie nadpisujemy oryginału. Nie udostępniaj portu 8765 w internecie. Zależności i dostępność pobierania mogą zmieniać się wraz z YouTube. Nie używamy cookies i nie obchodzimy zabezpieczeń.
