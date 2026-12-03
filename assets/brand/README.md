# NØBODY — identyfikacja wizualna

Wspólny katalog źródłowy znaków marki. Wektory odtworzone geometrycznie na podstawie zaakceptowanej koncepcji. Wszystkie znaki używają tych samych kształtów N i Ø. Nie wymagają fontów, bibliotek ani zewnętrznych zasobów.

## Logo podstawowe

![Czarne logo NØBODY](wordmark-black.svg)

| Pliki | Zastosowanie |
|---|---|
| `wordmark-black.svg`, `wordmark-white.svg` | Pełny logotyp z ®, wariant koncepcyjny |
| `wordmark-no-r-black.svg`, `wordmark-no-r-white.svg` | Pełny logotyp bez symbolu rejestracji |
| `monogram-black.svg`, `monogram-white.svg` | Kompaktowy nagłówek, przycisk powrotu |
| `symbol-black.svg`, `symbol-white.svg` | Minimalistyczny sygnet Ø |
| `app-icon-light.svg`, `app-icon-dark.svg` | Źródła ikon 512 × 512; pełne tło do przycięcia przez system |
| `favicon.svg` | Przezroczysty sygnet Ø, automatyczny kontrast według motywu systemowego |

Symbol ® oznacza zarejestrowany znak towarowy. Do czasu potwierdzenia rejestracji stosuj publicznie wariant bez ®.

## Paleta

- Ciemny znak: `#161B19`
- Jasny znak: `#F5F5F5`
- Jasne tło pomocnicze: `#E1E2DB`
- Tło ciemne: `#0A0A0A`

## Zasady

Logo zachowuje proporcje: ciężkie NØ, lżejsze BODY, bez obrysów, gradientów i deformowania. Pełny znak stosować, gdy jest wystarczająco dużo miejsca; w małych nagłówkach monogram, w favicon sygnet. Przy osadzaniu użyć width oraz height:auto; nie przycinać ukośnej kreski Ø. Warianty znaków mają przezroczyste tło, z wyjątkiem ikon aplikacji. Ikony poszczególnych narzędzi pozostają odrębne.

Przykład (jasne tło):

```html
<img src="/assets/brand/wordmark-no-r-black.svg" alt="NØBODY" width="220">
<link rel="icon" href="/assets/brand/favicon.svg" type="image/svg+xml">
```

SVG ikony aplikacji jest źródłem do eksportu PNG 180, 192, 512 px i ewentualnie maskowalnego wariantu. Nie podmieniono istniejącego manifestu ani apple-touch-icon; wdrożenie nastąpi przy przebudowie wyglądu.

Nie kopiować geometrii do HTML aplikacji — odwoływać się do plików z tego katalogu.

03.12.2026: wariant bez ® wdrożony w nagłówku i intro MONO; favicon wykorzystuje Ø. Ikony PWA pozostają dotychczasowe.
