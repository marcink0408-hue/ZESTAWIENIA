// rules.js — reguły klasyfikacji transakcji (wspólne dla całej aplikacji)
// Wszystkie nazwy kluczy w PERMANENT_RULES to surowe nazwy kontrahentów z wyciągu.
// Wartości to kategorie. Klasyfikacja: najpierw PERMANENT_RULES (dokładny klucz),
// potem PATTERN_RULES (wzorzec w nazwie kontrahenta lub tytule).

const PATTERN_RULES = [
  { cat: 'Smart Saver', patterns: ['SMART SAVER'] },
  { cat: 'Wypłata', patterns: ['NOVIA'] },
  { cat: 'Inwestycje (XTB)', patterns: ['XTB'] },
  { cat: 'Emerytura', patterns: ['UNIQA EMERYTURA', 'NATIONALE-NEDERLANDEN', 'SFIO'] },
  { cat: 'Zakupy online', patterns: ['ALLEGRO', 'TEMU', 'VINTED', 'PAYU', 'CASHBILL', 'AMAZON', 'EBAY', 'MOONSHOT', 'ANTHROPIC', 'NUVEI', 'STEAMPOWERED'] },
  { cat: 'Zakupy spożywcze', patterns: [
    'IWONA SZADKOWSKA', 'NETTO', 'BIEDRONKA', 'JMP S.A.', 'ZABKA', 'ŻABKA',
    'ALDI', 'CARREFOUR', 'AUCHAN', 'PIEKARNIA MAX', 'PIEKARNIA KATARZY', 'SZUBRYT',
    'CUKIERNIA', 'SKLEP SPOZYWCZY', 'ODIDO', 'RABAT', 'KAPRYS', 'SALONIK PRASOWY', 'ALL AGD'
  ]},
  { cat: 'Drogeria / Zdrowie', patterns: ['ROSSMANN', 'APTEKA', 'GAB.DIAGN.', 'PROFIWET', 'STUDIO ZDROWIA', 'FRYZJERSTWO', 'LUX MED', 'MEDICOVER', 'DOZ'] },
  { cat: 'Transport', patterns: ['ZARZĄD TRANSPORTU METROPO', 'E-PODROZNIK', 'INTERCITY', 'ZBILETEM.PL', 'PAYPRO'] },
  { cat: 'Jedzenie na mieście', patterns: ['KFC', 'MCDONALDS', 'MARKET CHINSKI', 'SZPROTKA'] },
  { cat: 'Dom / Ubrania / Zwierzęta', patterns: ['PEPCO', 'TEDI', 'SINSAY', 'KIK TEXTIL', 'NEW YORKER', 'OCHNIK', 'MARTES SPORT', 'ZOOSERWIS', 'MALE ZOO', 'FIRANEXSTYL', 'AGAT PYSKOWICE', 'TERG', 'MEDIAEXPERT'] },
  { cat: 'RTV / AGD / Elektryka', patterns: ['TERG SPÓŁKA', 'MEDIAEXPERT', 'ALL AGD'] },
  { cat: 'Opłaty / Prawo', patterns: ['KOMORNIK SĄDOWY', 'OPŁATA MIES. KARTA', 'PROWIZJA', 'OBC.PODATEK', 'NALICZONE ODSETKI'] },
  { cat: 'Gotówka', patterns: ['WYPŁATA GOTÓWKI', 'BANKOMAT', 'PLANET CASH', 'SGB PILSUDSKIEGO', 'ING ZWYCIESTWA', 'BIPROHUT', 'UL ZWIRKI', 'UL WYSZYNSKIEGO', 'UL POZNANSKA', 'UL DWORCOWA'] },
  { cat: 'Transfer bankowy', patterns: ['ING BANK SLASKI', 'ING BANK ŚLĄSKI', 'CITY MARCIN', 'ALIOR', 'MILENIUM', 'MILLENNIUM', 'PKOBP', 'PEKAO', 'UNICREDIT', 'VELO'] },
  { cat: 'Transfer własny', patterns: ['KOWALEWSKI MARCIN', 'MARCIN KOWALEWSKI', 'PRZELEW WŁASNY', 'WLASNY', 'MARCIN ALIOR BANK', 'MARCINCREDIT'] },
  { cat: 'Spłata karty', patterns: ['SPŁATA KARTY', 'CITY MARCIN', 'CITIBANK'] },
  { cat: 'Media / Abonament', patterns: ['TAURON', 'PGNIG', 'VECTRA', 'ORANGE', 'PLAY', 'T-MOBILE', 'PLUS', 'NETFLIX', 'SPOTIFY', 'YOUTUBE', 'GOOGLE', 'APPLE'] },
  { cat: 'Czynsz / Gmina', patterns: ['GMINA PYSKOWICE', 'CZYNSZ'] }
];

const PERMANENT_RULES = {
  // Wypłata (osobny KPI, wyłączona z wpływów konsumpcyjnych)
  'NOVIA SPÓŁKA Z OGRANICZONĄ ODPOWIEDZIALNOŚCIĄ UL.PADEREWSKIEGO 34 CHORZÓW': 'Wypłata',
  'NOVIA SPÓŁKA Z OGRANICZONĄ ODPOWIEDZIALNOŚCIĄ UL.PADEREWSKIEGO 34 41-500 CHORZÓW': 'Wypłata',

  // Transfer rodzinny (wyłączone z realnych wydatków i wpływów konsumpcyjnych)
  'JOANNA KOWALEWSKA': 'Transfer rodzinny',
  'KOWALEWSKA JOANNA': 'Transfer rodzinny',
  'JOANNA KOWALEWSKA UL.STRZELCÓW BYTOMSKICH 3A/1/5 PYSKOWICE': 'Transfer rodzinny',
  'JOANNA': 'Transfer rodzinny',
  'MIKLAS MARTA DRZYMAŁY 6/2/6 PYSKOWICE': 'Transfer rodzinny',
  'MARTA': 'Transfer rodzinny',
  'SEBASTIAN MARTA': 'Transfer rodzinny',
  'DZIUBECZEK': 'Transfer rodzinny',
  'MAMA/1': 'Transfer rodzinny',
  'JACEK KOWALEWSKI': 'Transfer rodzinny',

  // Transfer własny (wyłączone z realnych wydatków)
  'KOWALEWSKI MARCIN PIOTR DRZYMAŁY 6/2/6 44-120 PYSKOWICE': 'Transfer własny',
  'PRZELEW WŁASNY': 'Transfer własny',

  // Transfer bankowy / opłaty bankowe
  'ING BANK SLASKI PL. PILSUDSKIEGO 1': 'Transfer bankowy',
  'ING BANK SLASKI AL. NAJSWIETSZEJ MA CZESTOCHOWA': 'Transfer bankowy',
  'ING BANK ŚLĄSKI S.A. UL.SOKOLSKA 34 KATOWICE': 'Bank / Opłaty',
  'ING BANK ŚLĄSKI S.A. UL.SOKOLSKA 34 40-086 KATOWICE': 'Bank / Opłaty',

  // Inwestycje
  'XTB SPÓŁKA AKCYJNA PROSTA 67 WARSZAWA': 'Inwestycje (XTB)',
  'XTB SPOLKA AKCYJNA': 'Inwestycje (XTB)',
  'XTB.COM/PL UL. PROSTA 67 WARSZAWA': 'Inwestycje (XTB)',
  'XTB.COM/PL': 'Inwestycje (XTB)',

  // Emerytura
  'UNIQA EMERYTURA SFIO UNIQA EMERYTURA 2040 UL.CHŁODNA 51 WARSZAWA PL': 'Emerytura',
  'NATIONALE-NEDERLANDEN DOBROWOLNY UL.TOPIEL 12 WARSZAWA;PL': 'Emerytura',

  // Smart Saver (etykieta techniczna, wykrywana też przez tytuł)
  'SMART SAVER': 'Smart Saver',

  // Spłata karty
  'CITY MARCIN': 'Spłata karty',

  // Zakupy spożywcze (w realnych wydatkach)
  'IWONA SZADKOWSKA 35525 PYSKOWICE': 'Zakupy spożywcze',

  // Inne stałe mapowania
  'KATARZYNA GNYP GLIWICE 44100 POL': 'Osoby / Przelewy',
  'SLAWOMIR GRABOWSKI ZABRZE 41800 PO': 'Osoby / Przelewy',
  'MONIKA SLUPSK POL': 'Osoby / Przelewy',
  'PAYPRO S.A. PASTELOWA 8 POZNAN': 'Transport',
  'PAYPRO S.A. UL. PASTELOWA 8 POZNAN': 'Transport',
  'TERG SPÓŁKA AKCYJNA ZA DWORCEM 1D ZŁOTÓW': 'RTV / AGD',
  'KOMORNIK SĄDOWY PIOTR WEISS ZABRZE UL. ROGOŹNICKA 2': 'Opłaty / Prawo'
};

// Eksport dla modułów aplikacji
if (typeof window !== 'undefined') {
  window.PATTERN_RULES = PATTERN_RULES;
  window.PERMANENT_RULES = PERMANENT_RULES;
}