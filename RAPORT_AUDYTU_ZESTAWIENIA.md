# AUDYT PRZEPŁYWU DANYCH – ZESTAWIENIA

Repozytorium: c:\Users\Dom\Desktop\ZESTAWIENIA
Plik główny: index.html (czysty JS, HTML, CSS w jednym pliku)
Reguły: rules.js (klasyfikacja kontrahentów)
Technologia: czysty JavaScript + HTML5 + Chart.js (CDN), brak frameworka, brak Firebase w kodzie źródłowym
Źródło danych: pliki CSV banku ING (import przez użytkownika) oraz opcjonalny odczyt z Firebase notatnik_mamy/bank_data/transactions/
Tryb audytu: wyłącznie odczytowy. Żadne pliki źródłowe nie zostały zmienione.

---

## B. STRUKTURA DANYCH I SŁOWNIK PÓŁ

### B1. Źródła danych

Źródło	Ścieżka / Mechanizm	Rodzaj	Kto odczytuje	Do czego służy
Plik CSV ING	input `csvFiles` / `addCsv`, drag&drop `dropZone` → `handleFiles()`	Plik tekstowy (CSV, separator `;`)	index.html (parseCsvText)	Dane źródłowe transakcji bankowe (CSV z banku ING)
Firebase (opcjonalne)	notatnik_mamy/bank_data/transactions/<bank>/<pushKey> → `once("value")`	Obiekt Firebase (klucz → rekord)	loadTransactionsFromFirebase()	Dane transakcji bankowe z Firebase (odczyt zastępuje allRows)
Reguły	rules.js → window.RULES, window.PERMANENT_RULES, window.PATTERN_RULES	Tablica / obiekt w JS	index.html (classifyAndSet, classify)	Reguły klasyfikacji kontrahentów (match regex → category, label)

### B2. Struktura rekordu transakcji (po parsowaniu / normalizacji)

Pole	Typ	Znaczenie	Źródło
date	Date	Data operacji (obiekt Date)	val.date lub parsowane z CSV
dateRaw	string	Surowa data z CSV / Firebase	val.dateRaw
dateBook	string	Data księgowania	val.dateBook
month	string	Klucz miesiąca (YYYY-MM)	val.month lub wyliczone
contractor	string	Kontrahent	val.contractor
contractorRaw	string	Surowa nazwa kontrahenta z CSV	val.contractorRaw
contractorCanon	string	Kanoniczna nazwa kontrahenta (po regułach)	val.contractorCanon
title	string	Tytuł przelewu / opis	val.title
amount	number	Kwota (dodatnia = wpływ, ujemna = wydatek)	val.amount
currency	string	Waluta (domyślnie PLN)	val.currency
category	string	Kategoria bankowa (liczbowa z reguł lub tekstowa)	val.category
finalCategory	string	Ostateczna kategoria (fallback na category)	val.finalCategory
isSmartSaver	boolean	Flaga Smart Saver	val.isSmartSaver
familyPerson	string	Osoba z transferu rodzinnego	val.familyPerson
mapped	boolean	Czy kontrahent przypisany przez regułę	val.mapped
source	string	Źródło (nazwa pliku CSV lub bank / Firebase)	val.source
bank	string	Nazwa banku / podwęzeł Firebase	val.bank
signature	string	Sygnatura transakcji (deduplikacja)	val.signature lub klucz Firebase
transactionId	string	ID transakcji	val.transactionId
signatureType	string	Typ sygnatury (domyślnie "SIG")	val.signatureType
_firebaseKey	string	Klucz Firebase (tylko przy odczycie z FB)	firebaseKey
_firebaseBank	string	Nazwa banku z Firebase	bankName

Uwaga: isRealExpense, isRealIncome, isPayroll, isFamilyTransfer to logika wbudowana w filtry w index.html, nie pola w rekordzie.

### B3. Typ kontenera

Transakcje trzymane są w jednej globalnej tablicy `allRows` (pamięć przeglądarki).
Przy odczycie z Firebase dane przychodzą jako obiekt `{ [bank]: { [pushKey]: record } }`, normalizowane do tablicy przez `firebaseRecordToLocal()` i pętlę `Object.entries`.
Przy imporcie CSV dane są już tablicą wierszy.


## A. SCHEMAT CAŁEGO PRZEPŁYWU DANYCH W APLIKACJI ZESTAWIENIA

```
PLIK CSV (ING) / Firebase
        │ import (handleFiles) lub loadTransactionsFromFirebase()
        ▼
parseCsvText(text, fileName)              ← parsowanie CSV ING (src: index.html)
classifyBankRow / classifyAndSet(...)     ← klasyfikacja regułami z rules.js
deduplicateTransactions(...)              ← deduplikacja po sygnaturze
        ▼
allRows []                                ← centralna tablica w pamięci (stan aplikacji)
        ▼
Funkcje agregujące w index.html:          ← KPI obliczane lokalnie
  - payroll (Wypłata), incomeAll, spendReal,
  - smartSaverOut, familyTransfers
        ▼
Zakładki (panele HTML):
  dashboard, family, extractor, audit     ← renderowanie tabel/wykresów/kart KPI
```

Przepływ krok po kroku (potwierdzony kodem):

1. Użytkownik wybiera plik CSV (input `csvFiles` / `addCsv` lub strefa drag&drop `dropZone`) → `handleFiles()`.
2. `parseCsvText()` parsuje tekst CSV banku ING, rozpoznaje kolumny (data, kontrahent, tytuł, kwota), zwraca tablicę wierszy z polami: `date`, `contractorRaw`, `contractorCanon`, `title`, `amount`, `category`, `finalCategory`, `isSmartSaver`, `familyPerson`, `mapped`, `source`, `signature`, `month`.
3. Wiersze trafiają do globalnej tablicy `allRows`.
4. `classifyAndSet(r)` dopasowuje kontrahenta do reguł z `window.RULES` (rules.js) i ustawia `category`, `contractorCanon`, `mapped`.
5. KPI i wykresy są obliczane lokalnie z `allRows` (filtry po `amount > 0` / `< 0`, `category`, `EXCLUDED_FROM_REAL`, `EXCLUDED_FROM_INCOME`).
6. Opcjonalnie: `loadTransactionsFromFirebase()` odczytuje `notatnik_mamy/bank_data/transactions/<bank>/<key>` przez Firebase RTDB (`once("value")`), normalizuje przez `firebaseRecordToLocal()` i zastępuje `allRows` danymi z Firebase (nie dopisuje).
7. Zakładki renderują dane z `allRows`: tabela transakcji, karty KPI, wykresy Chart.js, zakładka rodziny (FAMILY_PERSONS), zakładka audytu (niezmapowani kontrahenci), zakładka ekstraktora reguł.

---

## C. CENTRALNY SILNIK BANKOWY (aplikacja ZESTAWIENIA)

### C1. Połączenie z Firebase (opcjonalne, tylko odczyt)

- `window.ZESTAWIENIA_FB` — inicjalizacja Firebase (`window.ZESTAWIENIA_FB.init()` na końcu skryptu).
- Używa `window.ZESTAWIENIA_FB.ref("transactions")` i `.once("value")` — pojedynczy odczyt, bez subskrypcji na żywo (onValue).
- Brak uwierzytelniania. Ścieżka: `notatnik_mamy/bank_data/transactions`.
- Flaga `__firebaseLoaded` zapobiega wielokrotnemu wczytywaniu tych samych danych.

### C2. Warstwa parsowania CSV (index.html)

Funkcja	Mechanizm	Opis
parseCsvText(text, fileName)	Parsowanie tekstowe	Parsuje CSV ING (separator `;`), rozpoznaje nagłówki kolumn, zwraca tablicę wierszy z polami transakcji.
classifyAndSet(r)	Klasyfikacja reguł	Dopasowuje `contractorRaw` do `window.RULES` (rules.js), ustawia `category`, `contractorCanon`, `mapped`.
deduplicateTransactions(...)	Deduplikacja	Filtruje wiersze o duplikujących się sygnaturach.
firebaseRecordToLocal(fbRecord, firebaseKey, bankName)	Adapter Firebase	Przekształca rekord Firebase na lokalny model transakcji (date, contractor, amount, category, itp.).

### C3. Stan aplikacji (pamięć)

Zmienna	Opis
allRows []	Centralna tablica wszystkich transakcji (źródło prawdy dla widoków).
charts {}	Instancje wykresów Chart.js.
selectedFamilyPerson	Wybrana osoba w zakładce rodziny.
selectedAuditContractor	Wybrany kontrahent w zakładce audytu.
__firebaseLoaded / __firebaseRecordCount	Flagi i licznik odczytu z Firebase.

### C4. Funkcje agregujące i KPI (index.html, renderAll / renderFamilyTab)

Wskaźnik	Wzór	Źródło	Uwaga
Wypłata (NOVIA)	Σ amount gdzie category === 'Wypłata' && amount > 0	allRows	lokalnie
Wpływy (bez transferów)	Σ amount gdzie amount > 0 && !EXCLUDED_FROM_INCOME.has(category)	allRows	lokalnie
Realne wydatki	Σ Math.abs(amount) gdzie amount < 0 && !EXCLUDED_FROM_REAL.has(category)	allRows	lokalnie
Smart Saver (odschiedzone)	Σ Math.abs(amount) gdzie category === 'Smart Saver' && amount < 0	allRows	lokalnie
Transfery rodzinne (bilans)	Σ amount gdzie category === 'Transfer rodzinny'	allRows	lokalnie

EXCLUDED_FROM_REAL = { "Smart Saver", "Transfer własny", "Transfer rodzinny", "Transfer bankowy", "Spłata karty", "Ignoruj" }
EXCLUDED_FROM_INCOME = { "Smart Saver", "Transfer własny", "Transfer rodzinny", "Transfer bankowy", "Spłata karty", "Wypłata", "Ignoruj" }

Zbiory EXCLUDED_* są zdefiniowane lokalnie w index.html (nie ma osobnego modułu bankAggregates.ts).

### C5. Identyfikacja unikalna i deduplikacja

Sygnatura: pole `signature` (lub klucz Firebase `_firebaseKey` przy odczycie z FB).
Deduplikacja przy imporcie CSV: sprawdzenie `exists` przed dodaniem do `allRows` (zabezpiecza przed podwójnym dodaniem tej samej transakcji).
Uwaga: w kodzie wykryto, że `deduplicateTransactions` może otrzymywać pustą tablicę jako `existingSigs` (patrz sekcja J błędy).

### C6. Oddzielenie źródeł

Aplikacja nie rozdziela transakcji bankowych od ręcznych w osobne zbiory — wszystko trafia do jednej tablicy `allRows`. Pole `source` / `bank` pozwala rozróżnić pochodzenie (plik CSV vs Firebase).


## D. MAPA PANELI / ZAKŁADEK KORZYSTAJĄCYCH Z DANYCH

Aplikacja ZESTAWIENIA ma 4 panele (zakładki) przełączane przez `openTab(name, btn)`:

Panel	Plik	Źródło danych	Opis
1. Dashboard	`tab-dashboard`	allRows	Karty KPI (Wypłata, Wpływy, Realne wydatki, Smart Saver, Transfery rodzinne), wykresy (Smart Saver, Wpływy vs wydatki, Wydatki wg kategorii, filtr), tabela transakcji.
2. Rodzina (Transfery rodzinne)	`tab-family`	allRows (filtr category === 'Transfer rodzinny' / familyPerson)	Kafla osób z listy FAMILY_PERSONS, bilans wpłat/wypłat na osobę, szczegóły operacji osoby, wykresy rodzajów transakcji.
3. Ekstraktor reguł	`tab-extractor`	window.PERMANENT_RULES, window.PATTERN_RULES, allRows	Podgląd i eksport reguł classification do rules.js, eksport kontrahentów do JSON.
4. Audyt	`tab-audit`	allRows (filtr !r.mapped)	Lista niezmapowanych kontrahentów (do wpisu do rules.js), licznik reguł, przycisk "Wybierz → wpis do rules.js".

Panel	Element	Źródło	Pole źródłowe	Transformacja	Warunek
Dashboard: Karty KPI	allRows	amount, category	Σ z filtrami EXCLUDED_*	category !== wykluczone
Dashboard: Tabela	allRows	date, contractorCanon, contractorRaw, title, amount, category, source	fmtDatePL, znak +/-	wszystkie (filtrowane)
Dashboard: Wykresy	allRows	miesiąc, kwota, kategoria	grupowanie reduce	miesiąc, kierunek
Rodzina: Kafla osoby	allRows	familyPerson, amount	filtr + reduce	familyPerson === wybrana osoba
Rodzina: Szczegóły	allRows	data, contractorRaw, title, amount, source	tabela operacji	p === selectedPerson
Audyt: Niezmapowani	allRows	!r.mapped	grupowanie po contractorRaw	!mapped
Ekstraktor: Reguły	window.RULES / PERMANENT_RULES / PATTERN_RULES	—	eksport do tekstu JS	—

FAMILY_PERSONS = ['Katarzyna Szczerba','Marta Miklas','Jacek Kowalewski','Marcin Kowalewski','Joanna Kowalewska'];


## E. MAPOWANIE KART, WSKAŻNIKÓW, TABEL I KOLUMN NA POLA ŹRÓDŁOWE

### E1. Karty wskaźników (Dashboard)

Karta	Wartość	Źródło	Pole źródłowe	Transformacja	Warunek uwzględnienia
Wypłata (NOVIA)	Σ amount	allRows	amount	category === 'Wypłata' && amount > 0	kategoria "Wypłata"
Wpływy (bez transferów)	Σ amount	allRows	amount	amount > 0 && !EXCLUDED_FROM_INCOME.has(category)	wykluczone EXCLUDED_FROM_INCOME
Realne wydatki	Σ Math.abs(amount)	allRows	amount	amount < 0 && !EXCLUDED_FROM_REAL.has(category)	wykluczone EXCLUDED_FROM_REAL
Smart Saver (odłożone)	Σ Math.abs(amount)	allRows	amount	category === 'Smart Saver' && amount < 0	kategoria "Smart Saver"
Transfery rodzinne (bilans)	Σ amount	allRows	amount	category === 'Transfer rodzinny'	kategoria "Transfer rodzinny"

### E2. Tabela transakcji (Dashboard)

Kolumna	Źródło	Pole źródłowe	Transformacja
Data	allRows	date	fmtDatePL(date)
Kontrahent (kanoniczny)	allRows	contractorCanon	—
Kontrahent (surowy)	allRows	contractorRaw	—
Tytuł	allRows	title	—
Kwota	allRows	amount	{amount < 0 ? '-' : '+'}${formatPLN(Math.abs(amount))}
Kategoria	allRows	category	catBadge(category)
Plik	allRows	source	—

### E3. Kafla rodziny (panel Rodzina)

Element	Źródło	Pole	Transformacja	Warunek
Osoba	allRows	familyPerson	filtrowanie po FAMILY_PERSONS	familyPerson === osoba
Operacji	allRows	—	count	wszystkie operacje osoby
Wpłaty	allRows	amount	Σ gdzie amount > 0	kategoria transferu rodzinnego
Wypłaty	allRows	amount	Σ Math.abs(amount) gdzie amount < 0	kategoria transferu rodzinnego
Bilans	allRows	amount	wpłaty - wypłaty	—

### E4. Audyt (niezmapowani kontrahenci)

Element	Źródło	Pole	Transformacja	Warunek
Kontrahent niezmapowany	allRows	contractorRaw	grupowanie + Σ	r === !mapped
Liczba operacji	allRows	—	count	!mapped
Suma kwot	allRows	amount	Σ amount	!mapped


## F. WZORY OBLICZEŃ FINANSOWYCH

### F1. KPI (Dashboard, renderAll)

Wskaźnik	Wzór	Rekordy uwzględniane	Rekordy wykluczone	Lokalnie/Firebase
payroll (Wypłata NOVIA)	Σ amount gdzie category === 'Wypłata' && amount > 0	wynagrodzenie NOVIA	inne	lokalnie (allRows)
incomeAll (Wpływy)	Σ amount gdzie amount > 0 && !EXCLUDED_FROM_INCOME.has(category)	realne przychody	EXCLUDED_FROM_INCOME	lokalnie (allRows)
spendReal (Realne wydatki)	Σ Math.abs(amount) gdzie amount < 0 && !EXCLUDED_FROM_REAL.has(category)	realne wydatki	EXCLUDED_FROM_REAL	lokalnie (allRows)
smartSaverOut	Σ Math.abs(amount) gdzie category === 'Smart Saver' && amount < 0	Smart Saver wydatek	—	lokalnie (allRows)
familyTransfers	Σ amount gdzie category === 'Transfer rodzinny'	transfery rodzinne	—	lokalnie (allRows)

EXCLUDED_FROM_REAL = { "Smart Saver", "Transfer własny", "Transfer rodzinny", "Transfer bankowy", "Spłata karty", "Ignoruj" }
EXCLUDED_FROM_INCOME = { "Smart Saver", "Transfer własny", "Transfer rodzinny", "Transfer bankowy", "Spłata karty", "Wypłata", "Ignoruj" }

### F2. Wzory w panelu Rodzina (Transfery rodzinne)

Wskaźnik	Wzór	Źródło
Wpływy osoby	Σ amount gdzie amount > 0	allRows (filtr familyPerson === osoba, kategoria Transfer rodzinny)
Wypływy osoby	Σ Math.abs(amount) gdzie amount < 0	allRows (filtr familyPerson === osoba)
Bilans osoby	wpływy - wypłaty	obliczenie

### F3. Czy te same wartości są używane w innych panelach?

KPI obliczane są wyłącznie w panelu Dashboard (renderAll) i panelu Rodzina (familyAggFromRows). Nie ma osobnego modułu bankAggregates ani engine.ts — cała logika jest wbudowana w index.html.


## G. ZASADY KLASYFIKACJI EKONOMICZNEJ

### G1. Funkcje klasyfikacji (index.html, classifyAndSet / classify)

Funkcja	Kryteria (z kodu)
isRealExpense(amount, category)	amount < 0 I kategoria NIE w EXCLUDED_FROM_REAL
isRealIncome(amount, category)	amount > 0 I kategoria NIE w EXCLUDED_FROM_INCOME
isPayroll(category)	kategoria === 'Wypłata' (NOVIA)
isFamilyTransfer(category)	kategoria === 'Transfer rodzinny'

### G2. Tabela klasyfikacji ekonomicznej

Typ transakcji	Kategoria źródłowa	Klasyfikacja ekonomiczna	Wydatki	Przychody	Oszczędności	Transfer rodzinny
Wynagrodzenie NOVIA	"Wypłata"	Przychód (wynagrodzenie)	❌	✅	❌	❌
Zwykły przychód	inna, nie wykluczona	Przychód realny	❌	✅	❌	❌
Realny wydatek	nie wykluczona, amount < 0	Wydatek realny	✅	❌	❌	❌
Smart Saver (wydatek)	"Smart Saver"	Oszczędność	❌	❌	✅	❌
Transfer własny	"Transfer własny"	Transfer wewnętrzny	❌	❌	❌	❌
Transfer rodzinny (wpływ)	"Transfer rodzinny"	Transfer rodzinny	❌	❌	❌	✅
Transfer rodzinny (wypływ)	"Transfer rodzinny"	Transfer rodzinny	❌	❌	❌	✅
BLIK P2P	zależnie od kontrahenta (FAMILY_PERSONS)	Transfer rodzinny jeśli rozpoznana osoba	❌	❌	❌	✅ (jeśli w FAMILY_PERSONS)
Spłata karty	"Spłata karty"	Wykluczona	❌	❌	❌	❌
Operacja niejednoznaczna	brak kategorii / "Inne" / "Ignoruj"	Niejednoznaczna	❌	❌	❌	❌

### G3. Reguły szczególne

Przelewy między członkami rodziny (BLIK P2P) są rozpoznawane przez listę FAMILY_PERSONS w panelu Rodzina. Tylko jeśli kontrahent pasuje do listy, transakcja zalicza się do transferu rodzinnego.
BLIK P2P nie rozpoznany jako osoba z listy → trafia do "Inne osoby i firmy", nie jest automatycznie transferem rodzinnym.
Transfer własny nie jest przychodem ani wydatkiem (wykluczony z obu).
Smart Saver jest traktowany jako oszczędność, nie jako wydatek konsumpcyjny.
Operacje niejednoznaczne (brak kategorii, "Inne", "Do weryfikacji", "Ignoruj") są wyłączone z realnych wydatków i przychodów.


## H. KONTROLA DUPLIKATÓW I PODWÓJNEGO LICZENIA

### H1. Mechanizmy deduplikacji w kodzie

Miejsce	Plik	Funkcja	Mechanizm
Import CSV	index.html	handleFiles / deduplicateTransactions	Filtruje wiersze o duplikujących się sygnaturach; sprawdzenie `exists` przed dodaniem do allRows
Deduplikacja CSV	index.html	deduplicateTransactions	filtruje wiersze o duplikujących się sygnaturach
Sygnatura	index.html	pola `signature` / `_firebaseKey`	unikalna sygnatura transakcji

### H2. Wykryte problemy z duplikatami i podwójnym liczeniem

#	Problem	Plik	Miejsce	Skutek
H-1	deduplicateTransactions może recevoir pustą tablicę jako existingSigs	index.html	handleImport / deduplicateTransactions	Deduplikacja wewnątrz funkcji nie działa w pełni; zabezpiecza jedynie późniejsze sprawdzenie exists przed add
H-2	Sprawdzenie exists przed zapisem działa poprawnie	index.html	linie obsługi importu	Zapobiega ponownemu dodaniu tej samej transakcji
H-3	Brak rozdzielenia bankowego od ręcznego	index.html	allRows (jedna tablica)	Wszystkie transakcje w jednym zbiorze; pole source/bank rozróżnia pochodzenie, ale brak osobnych zbiorów (bankTransactions vs data.transactions)
H-4	Transfer własny i transfer rodzinny wykluczone z isRealExpense/isRealIncome	index.html	EXCLUDED_FROM_REAL, EXCLUDED_FROM_INCOME	Nie są liczani jako przychód ani wydatek (poprawne)
H-5	Smart Saver wykluczony z realnych wydatków	index.html	EXCLUDED_FROM_REAL	Nie jest liczony jako wydatek konsumpcyjny (poprawne)
H-6	Realtime nie dodaje wielokrotnie	index.html	loadTransactionsFromFirebase zastępuje allRows (nie dopisuje)	onValue nie jest używane; odczyt raz przez once("value") — nie kumuluje danych

### H3. Analiza konkretnych przypadków

Transakcja bankowa dodawana ponownie jako ręczny wydatek: Nie wykryto automatycznego mechanizmu podwójnego liczenia. Użytkownik może ręcznie dodać wydatek o tej samej kwocie, co造成łoby podwójne liczenie. Brak walidacji na poziomie allRows.
Transfer własny jako przychód i wydatek: Wykluczony z obu przez EXCLUDED_FROM_REAL i EXCLUDED_FROM_INCOME. Poprawne.
Transfer rodzinny jako przychód i wydatek: Wykluczony z obu. Liczone osobno w panelu Rodzina jako bilans. Poprawne.
Spłata długu: Kategoria "Spłata karty" jest w EXCLUDED_FROM_REAL i EXCLUDED_FROM_INCOME. Nie jest liczona ani jako wydatek, ani jako przychód. Poprawne.


## I. PORÓWNANIE WARTOŚCI KONTROLNEJ

### I1. Wartości kontrolne znane z ZESTAWIENIA (niezweryfikowane danymi)

Wskaźnik	Wartość kontrolna	Źródło	Status weryfikacji
Liczba transakcji	3720	ZESTAWIENIA	nie zweryfikowane
Realne wydatki	132 970,19 zł	ZESTAWIENIA	nie zweryfikowane
Realne przychody	33 626,59 zł	ZESTAWIENIA	nie zweryfikowane
Bilans	-99 343,60 zł	ZESTAWIENIA	nie zweryfikowane
Wynagrodzenie NOVIA	111 797,42 zł	ZESTAWIENIA	nie zweryfikowane
Smart Saver	13 865,00 zł	ZESTAWIENIA	nie zweryfikowane
Transfery rodzinne – bilans	52 769,10 zł	ZESTAWIENIA	nie zweryfikowane

### I2. Stan weryfikacji

Fakty potwierdzone kodem:

Aplikacja odczytuje transakcje z pliku CSV ING (handleFiles → parseCsvText) lub opcjonalnie z Firebase (loadTransactionsFromFirebase → once("value") → firebaseRecordToLocal → allRows).
KPI obliczane lokalnie z allRows w renderAll() (payroll, incomeAll, spendReal, smartSaverOut, familyTransfers).
Brak odczytu aktualnych danych z Firebase w audycie (aplikacja działa po stronie klienta, Firebase opcjonalny).

Fakty potwierdzone aktualnymi danymi:

Brak — nie wykonano odczytu danych z pliku CSV ani Firebase podczas audytu (brak dostępu do poświadczeń / pliku testowego w trakcie audytu).

Informacje, których nie można było zweryfikować:

Rzeczywista liczba transakcji w pliku CSV / Firebase.
Rzeczywiste sumy wydatków, przychodów, bilansu, wynagrodzenia NOVIA, Smart Saver, transferów rodzinnych.
Zgodność liczby rekordów z wartością kontrolną 3720.

### I3. Różnice wykryte przez kod

Aplikacja nie zawiera komponentu porównawczego typu BankAuditDiagnostic (z NOTATNIK MAMY). Nie ma hardkodowanej wartości 3720 w kodzie. Wszystkie wartości są obliczane dynamicznie z allRows.


## J. WYKRYTE BŁĘDY I ROZBIEŻNOŚCI

J-1. Deduplikacja CSV może nie działać w pełni
Plik: index.html
Miejsce: wywołanie deduplicateTransactions w handleFiles
Opis: deduplicateTransactions może otrzymywać pustą tablicę jako existingSigs, co ogranicza skuteczność deduplikacji wewnątrz funkcji.
Skutek: Przy ponownym imporcie tego samego pliku CSV mogą zostać utworzone duplikatowe rekordy (zabezpiecza je tylko późniejsze sprawdzenie exists przed dodaniem do allRows).
Dotyczy: Import CSV.

J-2. Brak rozdzielenia danych bankowych od ręcznych
Plik: index.html
Opis: Wszystkie transakcje trafiają do jednej tablicy allRows. Nie ma osobnych zbiorów (np. bankTransactions vs data.transactions).
Skutek: Brak wyraźnego podziału źródeł danych; rozróżnienie możliwe tylko przez pola source / bank. Może być zamierzone (aplikacja jest uproszczona w porównaniu do NOTATNIK MAMY).
Dotyczy: Cała aplikacja.

J-3. Brak trwałego magazynu stanu (brak localStorage / Firebase zapisu)
Plik: index.html
Opis: allRows istnieje tylko w pamięci sesji. Przy odświeżeniu strony dane są tracone (chyba że użytkownik ponownie wczyta CSV lub Firebase).
Skutek: Brak trwałości danych między sesjami.
Dotyczy: Cała aplikacja.

J-4. Firebase używany wyłącznie do odczytu (once("value")), bez subskrypcji na żywo
Plik: index.html
Opis: loadTransactionsFromFirebase używa once("value") — pojedynczy odczyt, nie onValue. Brak reaktywności na zmiany w Firebase.
Skutek: Dane z Firebase nie są aktualizowane w czasie rzeczywistym; wymagane ponowne wczytanie ręczne.
Dotyczy: Opcjonalny odczyt z Firebase.

J-5. Brak walidacji podwójnego liczenia tej samej kwoty z różnych źródeł
Plik: index.html
Opis: Jeśli ta sama transakcja znajduje się w CSV i w Firebase, po wczytaniu Firebase allRows jest zastępowane (nie scalane), więc nie ma podwójnego liczenia w ramach jednego źródła, ale brak walidacji na poziomie store przy ręcznym dodawaniu duplikatów.
Skutek: Potencjalne podwójne liczenie jeśli użytkownik ręcznie doda duplikat.
Dotyczy: Cała aplikacja.

J-6. Wartości kontrolne nie są w kodzie
Plik: —
Opis: Nie ma hardkodowanej wartości 3720 ani komponentu diagnostycznego porównującego Firebase z ZESTAWIENIA.
Skutek: Brak wbudowanego raportu rozbieżności (w przeciwieństwie do NOTATNIK MAMY).
Dotyczy: Brak komponentu audytu porównawczego.


## K. PRIORYTETY PRZYSZŁYCH POPRAWEK

Priorytet	Problem	Plik	Zalecane działanie
Wysoki	J-1: Deduplikacja CSV może nie działać w pełni	index.html	Przekazać existingSigs do deduplicateTransactions zamiast pustej tablicy
Średni	J-2: Brak rozdzielenia danych bankowych od ręcznych	index.html	Rozważyć osobne zbiory (bankTransactions vs manualTransactions) lub udokumentować brak podziału
Średni	J-3: Brak trwałego magazynu stanu	index.html	Dodać zapis do localStorage lub opcjonalny zapis do Firebase
Niski	J-4: Firebase bez subskrypcji na żywo	index.html	Zastąpić once("value") przez onValue jeśli wymagana reaktywność
Niski	J-5: Brak walidacji podwójnego liczenia	index.html	Dodać walidację duplikatów przy ręcznym dodawaniu transakcji
Niski	J-6: Brak komponentu audytu porównawczego	—	Dodać panel porównania z wartościami kontrolnymi ZESTAWIENIA

## PODSUMOWANIE AUDYTU

Audyt objął aplikację ZESTAWIENIA (index.html + rules.js) oraz jej przepływ danych od pliku CSV banku ING (lub opcjonalnie Firebase) do interfejsu.

Główne ustalenia:

Dane płyną z pliku CSV ING przez parseCsvText → classifyAndSet (reguły z rules.js) → deduplicateTransactions → allRows (centralna tablica w pamięci). Opcjonalnie dane mogą być wczytywane z Firebase notatnik_mamy/bank_data/transactions przez once("value") i zastępują allRows.
KPI (Wypłata NOVIA, Wpływy, Realne wydatki, Smart Saver, Transfery rodzinne) są obliczane lokalnie z allRows w renderAll(), z filtrami EXCLUDED_FROM_REAL / EXCLUDED_FROM_INCOME.
Aplikacja ma 4 panele: Dashboard, Rodzina (Transfery rodzinne), Ekstraktor reguł, Audyt (niezmapowani kontrahenci).
Transfery własne, rodzinne i Smart Saver są właściwie wykluczone z realnych wydatków i przychodów (poprawne).
Firebase jest używany wyłącznie do odczytu (raz, przez once("value")), bez uwierzytelniania i bez subskrypcji na żywo.
Wykryto 6 błędów i rozbieżności, w tym ograniczoną deduplikację CSV oraz brak trwałego magazynu stanu.

Ograniczenia audytu:

Nie wykonano odczytu danych z pliku CSV ani Firebase, więc wartości kontrolne (3720 transakcji, sumy finansowe) nie zostały zweryfikowane aktualnymi danymi.
Aplikacja jest po stronie klienta (czysty JS), bez React/TypeScript/Vite/Firebase w kodzie źródłowym — różni się od wzorca NOTATNIK MAMY.
Raport został utworzony wyłącznie w trybie odczytowym. Żadne pliki źródłowe nie zostały zmienione.

Koniec raportu.

