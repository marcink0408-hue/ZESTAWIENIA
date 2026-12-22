# Zestawienia — Dashboard Wydatków (GitHub Pages)

Jednoplankowa aplikacja webowa do analizy wydatków z eksportów CSV banku ING. Działa w 100% po stronie klienta (przeglądarka) — nie wymaga serwera ani bazy danych.

## Pliki w repozytorium

| Plik | Przeznaczenie |
|------|---------------|
| `index.html` | Główna aplikacja: Dashboard, Audyt i nieprzypisani, Ekstraktor rules.js |
| `rules.js` | Reguły klasyfikacji (`PERMANENT_RULES`, `PATTERN_RULES`) |
| `ING_DO_KONCA_2024.csv` | Przykładowy eksport ING (2024, 753 operacje) |
| `ING_OD_2025.csv` | Przykładowy eksport ING (2025–2026, 2967 operacji) |
| `archive/` | Starsze narzędzia (audytor_csv.html, dashboard_wydatkow.html, eksport_i_auto_rules.html, ekstraktor_slownika.html) — zachowane dla historii |

## Uruchomienie lokalnie

Otwórz `index.html` bezpośrednio w przeglądarce, lub uruchom prosty serwer HTTP, np.:

```powershell
# PowerShell (Windows)
python -m http.server 8000
# lub
npx serve .
```

Następnie otwórz `http://localhost:8000/index.html`.

## Publikacja na GitHub Pages

1. Wgraj repozytorium na GitHub (gałąź `main` lub `master`).
2. W repozytorium na GitHub: **Settings → Pages → Build and deployment → Source: Deploy from a branch**.
3. Wybierz gałąź i folder `/ (root)`, zapisz.
4. Strona dostępna będzie pod adresem: `https://marcink0408-hue.github.io/ZESTAWIENIA/`.

Aplikacja ładuje reguły przez `<script src="rules.js"></script>`. Jeśli plik nie zostanie wczytany (np. błąd sieci), aplikacja weiterhin działa z pustymi regułami i pokazuje komunikat diagnostyczny.

## Funkcjonalność

- **Wczytywanie CSV**: jeden lub wiele plików naraz (Windows-1250 / UTF-8, separator `;` lub `,`), przeciąganie i upuszczanie plików, scalanie i deduplikacja po sygnaturze transakcji.
- **Parser dat**: `DD.MM.YYYY`, `DD-MM-YYYY`, `DD/MM/YYYY`, `YYYY-MM-DD`; fallback na „Data księgowania” gdy „Data transakcji” pusta. Brak rozpoznawalnej daty pokazuje wyraźny komunikat diagnostyczny z liczbą wierszy `BRAK`.
- **KPI**: Wypłata (NOVIA), Wpływy (bez transferów), Realne wydatki, Smart Saver (odłożone), Transfery rodzinne (bilans).
- **4 wykresy Chart.js**: Smart Saver w czasie, Wpływy vs Realne wydatki, Wydatki wg kategorii, Wybrany filtr w czasie + tabela transakcji.
- **Kanoniczni kontrahenci**: `ZABKA... → Żabka`, `NETTO... → Netto`, `JMP S.A. BIEDRONKA... → Biedronka`, `XTB... → XTB`, `VINTED... → Vinted`, `KOWALEWSKI MARCIN... → Przelew własny (Marcin)`, `JOANNA KOWALEWSKA / KOWALEWSKA JOANNA → Joanna Kowalewska`. Na liście rozwijanej nazwy unikalne posortowane po łącznym obrocie z liczbą operacji w nawiasie; w tabeli zachowane są surowe warianty.
- **Zakładka Audyt i nieprzypisani**: kontrahenci spoza reguł z przyciskiem „Kopiuj wpis do rules.js”.
- **Zakładka Ekstraktor rules.js**: podgląd i pobranie aktualnego `rules.js` oraz eksport listy kontrahentów do JSON.

## Reguły na stałe (rules.js)

- Transfer rodzinny (wyłączone z realnych wydatków i wpływów konsumpcyjnych): `JOANNA KOWALEWSKA`, `MIKLAS MARTA`, `SEBASTIAN MARTA`, `DZIUBECZEK`, `MAMA/1`.
- Zakupy spożywcze (w realnych wydatkach): `IWONA SZADKOWSKA` oraz sieci spożywcze.
- Smart Saver: osobny KPI i wykres.
- Wypłata: `NOVIA` (osobny KPI).

## Technologie

- Chart.js (CDN), czysty JavaScript ES6+, bez budowania/narzędzi.
