const PATTERN_RULES = [
  { cat: 'Smart Saver', patterns: ['SMART SAVER'] },
  { cat: 'Wypłata', patterns: ['NOVIA SPÓŁKA Z OGRANICZONĄ'] },
  { cat: 'Inwestycje (XTB)', patterns: ['XTB SPÓŁKA AKCYJNA', 'XTB SPOLKA AKCYJNA', 'XTB.COM/PL'] },
  { cat: 'Emerytura', patterns: ['UNIQA EMERYTURA', 'NATIONALE-NEDERLANDEN DOBROWOLNY'] },
  { cat: 'Zakupy online', patterns: ['ALLEGRO', 'TEMU.COM', 'VINTED'] },
  { cat: 'Zakupy spożywcze', patterns: [
    'IWONA SZADKOWSKA', 'NETTO ', 'BIEDRONKA', 'JMP S.A.', 'ZABKA ', 'ALDI ',
    'CARREFOUR', 'AUCHAN', 'PIEKARNIA MAX', 'SZUBRYT', 'CUKIERNIA',
    'SKLEP SPOZYWCZY', 'ODIDO', 'RABAT PYSKOWICE'
  ]},
  { cat: 'Drogeria / Zdrowie', patterns: ['ROSSMANN', 'APTEKA', 'GAB.DIAGN.', 'PROFIWET', 'STUDIO ZDROWIA', 'FRYZJERSTWO'] },
  { cat: 'Transport', patterns: ['ZARZĄD TRANSPORTU METROPO', 'E-PODROZNIK', 'INTERCITY', 'ZBILETEM.PL'] },
  { cat: 'Jedzenie na mieście', patterns: ['KFC ', 'MCDONALDS', 'MARKET CHINSKI', 'SZPROTKA'] },
  { cat: 'Dom / Ubrania / Zwierzęta', patterns: ['PEPCO', 'TEDI ', 'SINSAY', 'KIK TEXTIL', 'NEW YORKER', 'OCHNIK', 'MARTES SPORT', 'ZOOSERWIS', 'MALE ZOO', 'FIRANEXSTYL', 'AGAT PYSKOWICE'] },
  { cat: 'Opłaty / Prawo', patterns: ['KOMORNIK SĄDOWY', 'OPŁATA MIES. KARTA', 'PROWIZJA'] },
  { cat: 'Gotówka', patterns: ['WYPŁATA GOTÓWKI', 'BANKOMAT', 'PLANET CASH', 'SGB PILSUDSKIEGO', 'ING ZWYCIESTWA', 'BIPROHUT', 'UL ZWIRKI I WIGURY', 'UL WYSZYNSKIEGO', 'UL POZNANSKA'] },
  { cat: 'Transfer bankowy', patterns: ['ING BANK SLASKI', 'ING BANK ŚLĄSKI', 'CITY MARCIN'] },
  { cat: 'Transfer rodzinny', patterns: ['JOANNA KOWALEWSKA', 'KOWALEWSKA JOANNA', 'MIKLAS MARTA', 'SEBASTIAN MARTA', 'DZIUBECZEK', 'MAMA/1'] },
  { cat: 'Transfer własny', patterns: ['KOWALEWSKI MARCIN', 'PRZELEW WŁASNY'] }
];

const PERMANENT_RULES = {
  "NOVIA SPÓŁKA Z OGRANICZONĄ ODPOWIEDZIALNOŚCIĄ UL.PADEREWSKIEGO 34 CHORZÓW": "Wypłata",
  "KOWALEWSKI MARCIN PIOTR DRZYMAŁY 6/2/6 PYSKOWICE": "Transfer własny",
  "ING BANK SLASKI PL. PILSUDSKIEGO 1": "Transfer bankowy",
  "ING BANK SLASKI AL. NAJSWIETSZEJ MA CZESTOCHOWA": "Transfer bankowy",
  "ING BANK ŚLĄSKI S.A. UL.SOKOLSKA 34 KATOWICE": "Bank / Opłaty",
  "XTB SPÓŁKA AKCYJNA PROSTA 67 WARSZAWA": "Inwestycje (XTB)",
  "XTB SPOLKA AKCYJNA": "Inwestycje (XTB)",
  "XTB.COM/PL UL. PROSTA 67 WARSZAWA": "Inwestycje (XTB)",
  "UNIQA EMERYTURA SFIO UNIQA EMERYTURA 2040 UL.CHŁODNA 51 WARSZAWA PL": "Emerytura",
  "NATIONALE-NEDERLANDEN DOBROWOLNY UL.TOPIEL 12 WARSZAWA;PL": "Emerytura",
  "SMART SAVER": "Smart Saver",
  "CITY MARCIN": "Spłata karty",

  "JOANNA KOWALEWSKA": "Transfer rodzinny",
  "KOWALEWSKA JOANNA": "Transfer rodzinny",
  "JOANNA KOWALEWSKA UL.STRZELCÓW BYTOMSKICH 3A/1/5 PYSKOWICE": "Transfer rodzinny",
  "JOANNA": "Transfer rodzinny",
  "MIKLAS MARTA DRZYMAŁY 6/2/6 PYSKOWICE": "Transfer rodzinny",
  "MARTA": "Transfer rodzinny",
  "SEBASTIAN MARTA": "Transfer rodzinny",
  "DZIUBECZEK": "Transfer rodzinny",
  "MAMA/1": "Transfer rodzinny",
  "JACEK KOWALEWSKI": "Transfer rodzinny",

  "IWONA SZADKOWSKA 35525 PYSKOWICE": "Zakupy spożywcze",

  "KATARZYNA GNYP GLIWICE 44100 POL": "Osoby / Przelewy",
  "SLAWOMIR GRABOWSKI ZABRZE 41800 PO": "Osoby / Przelewy",
  "MONIKA SLUPSK POL": "Osoby / Przelewy",
  "PAYU GRUNWALDZKA 186 POZNAN": "Zakupy online",
  "PAYPRO S.A. PASTELOWA 8 POZNAN": "Transport",
  "PAYPRO S.A. UL. PASTELOWA 8 POZNAN": "Transport",
  "CASHBILL ECOMM SOBIESKIEGO 2 KATOWICE": "Zakupy online",
  "TERG SPÓŁKA AKCYJNA ZA DWORCEM 1D ZŁOTÓW": "RTV / AGD",
  "KOMORNIK SĄDOWY PIOTR WEISS ZABRZE UL. ROGOŹNICKA 2": "Opłaty / Prawo"
};