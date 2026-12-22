// rules.js — reguły klasyfikacji transakcji (wspólne dla całej aplikacji)
// PRIORYTET (twarda kolejność w index.html classifyRow):
//  1) SMART SAVER (tytuł lub kontrahent zawiera "smart saver") -> "Smart Saver", nigdy "Transfer własny"
//  2) Przelew na telefon / rodzina -> "Transfer rodzinny" + familyPerson
//  3) PERMANENT_RULES (dokładny klucz kontrahenta)
//  4) PATTERN_RULES (wzorzec w nazwie kontrahenta lub tytule)
// Wszystkie nazwy kluczy w PERMANENT_RULES to surowe nazwy kontrahentów z wyciągu.
// Wartości to kategorie.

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

  // Wyjątki z audytu — nie automatycznie "Osoby / Przelewy"
  'KATARZYNA GNYP GLIWICE 44100 POL': 'Do weryfikacji',
  'SLAWOMIR GRABOWSKI ZABRZE 41800 PO': 'Do weryfikacji',
  'MONIKA SLUPSK POL': 'Do weryfikacji',
  'PAYPRO S.A. PASTELOWA 8 POZNAN': 'Transport',
  'PAYPRO S.A. UL. PASTELOWA 8 POZNAN': 'Transport',
  'TERG SPÓŁKA AKCYJNA ZA DWORCEM 1D ZŁOTÓW': 'RTV / AGD',
  'KOMORNIK SĄDOWY PIOTR WEISS ZABRZE UL. ROGOŹNICKA 2': 'Opłaty / Prawo'
};

// ==================== NORMALIZACJA OSÓB (rodzina) ====================
// Mapuje surowe nazwy kontrahentów i numery telefonów (przelewy na telefon)
// na 5 kanonicznych osób. Wszystko co nie pasuje do rodziny -> "Inne osoby i firmy".
function normalizePerson(rawName, title) {
  const c = String(rawName || '').trim();
  const t = String(title || '');
  const u = c.toUpperCase();
  const tu = t.toUpperCase();

  // Wykryj przelew na telefon i wyciągnij końcówkę numeru (+48xxxxxxNNN)
  const phoneMatch = tu.match(/\+48XXXXXX(\d{3})/);
  const phoneEnding = phoneMatch ? phoneMatch[1] : null;

  // Katarzyna Szczerba
  if (u === 'KATARZYNA SZCZERBA' || u === 'SZCZERBA KATARZYNA' || u === 'KATARZYNA H SZCZERBA'
      || u === 'KOCHANIE' || u === 'DZIUBECZEK'
      || phoneEnding === '423') {
    return 'Katarzyna Szczerba';
  }
  // Marta Miklas
  if (u === 'MARTA MIKLAS' || u === 'MIKLAS MARTA' || u === 'MARTA NIEMCY'
      || u === 'MARTA NOWY NUMER' || u === 'MARTUŚ' || u === 'MARTU´S'
      || u === 'MARTA' || u === 'SEBASTIAN MARTA'
      || phoneEnding === '088' || phoneEnding === '033' || phoneEnding === '650') {
    return 'Marta Miklas';
  }
  // Jacek Kowalewski
  if (u === 'JACEK KOWALEWSKI' || u === 'BRAT' || phoneEnding === '168') {
    return 'Jacek Kowalewski';
  }
  // Marcin Kowalewski
  if (u === 'MARCIN KOWALEWSKI' || u === 'MARCIN PIOTR KOWALEWSKI' || u === 'MARCIN P KOWALEWSKI'
      || u === 'DOM' || u === 'DON'
      || phoneEnding === '838' || phoneEnding === '812') {
    return 'Marcin Kowalewski';
  }
  // Joanna Kowalewska
  if (u === 'JOANNA KOWALEWSKA' || u === 'KOWALEWSKA JOANNA' || u === 'MAMA' || u === 'MAMA/1') {
    return 'Joanna Kowalewska';
  }
  // Pozostałe osoby i firmy
  return 'Inne osoby i firmy';
}

// Eksport dla modułów aplikacji
if (typeof window !== 'undefined') {
  window.PATTERN_RULES = PATTERN_RULES;
  window.PERMANENT_RULES = PERMANENT_RULES;
  window.normalizePerson = normalizePerson;
}