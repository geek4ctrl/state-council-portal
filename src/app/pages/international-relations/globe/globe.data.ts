/**
 * Data for the cooperation globe on the Relations internationales page.
 *
 * Partners: the member countries of AHJUCAF, as listed on
 * https://www.ahjucaf.org/les-membres-de-lahjucaf (checked December 2026). The DRC itself is
 * the starting point of the arcs, so it is not repeated here. Each point sits at the city where
 * the country's high court is based (usually the capital).
 * AA-HJF members can be added to PARTNERS once the association publishes its list as text.
 */

export interface GlobePartner {
  /** ISO 3166 region code, used to show the country name in the visitor's language. */
  code: string;
  /** French name, used when the browser cannot name the country in the active language. */
  nameFr: string;
  lat: number;
  lon: number;
}

export const KINSHASA = { code: 'CD', nameFr: 'République démocratique du Congo', lat: -4.32, lon: 15.31 };

export const PARTNERS: GlobePartner[] = [
  { code: 'AL', nameFr: 'Albanie', lat: 41.33, lon: 19.82 },
  { code: 'AD', nameFr: 'Andorre', lat: 42.51, lon: 1.52 },
  { code: 'AM', nameFr: 'Arménie', lat: 40.18, lon: 44.51 },
  { code: 'BE', nameFr: 'Belgique', lat: 50.85, lon: 4.35 },
  { code: 'BJ', nameFr: 'Bénin', lat: 6.5, lon: 2.6 },
  { code: 'BG', nameFr: 'Bulgarie', lat: 42.7, lon: 23.32 },
  { code: 'BF', nameFr: 'Burkina Faso', lat: 12.37, lon: -1.52 },
  { code: 'BI', nameFr: 'Burundi', lat: -3.38, lon: 29.36 },
  { code: 'KH', nameFr: 'Cambodge', lat: 11.56, lon: 104.92 },
  { code: 'CM', nameFr: 'Cameroun', lat: 3.87, lon: 11.52 },
  { code: 'CA', nameFr: 'Canada', lat: 45.42, lon: -75.7 },
  { code: 'CV', nameFr: 'Cap-Vert', lat: 14.93, lon: -23.51 },
  { code: 'KM', nameFr: 'Comores', lat: -11.7, lon: 43.26 },
  { code: 'CG', nameFr: 'Congo', lat: -4.27, lon: 15.28 },
  { code: 'CI', nameFr: "Côte d'Ivoire", lat: 5.36, lon: -4.01 },
  { code: 'EG', nameFr: 'Égypte', lat: 30.04, lon: 31.24 },
  { code: 'FR', nameFr: 'France', lat: 48.86, lon: 2.35 },
  { code: 'GA', nameFr: 'Gabon', lat: 0.39, lon: 9.45 },
  { code: 'GN', nameFr: 'Guinée', lat: 9.64, lon: -13.58 },
  { code: 'GQ', nameFr: 'Guinée équatoriale', lat: 3.75, lon: 8.78 },
  { code: 'GW', nameFr: 'Guinée-Bissau', lat: 11.86, lon: -15.6 },
  { code: 'HT', nameFr: 'Haïti', lat: 18.54, lon: -72.34 },
  { code: 'XK', nameFr: 'Kosovo', lat: 42.66, lon: 21.17 },
  { code: 'LB', nameFr: 'Liban', lat: 33.89, lon: 35.5 },
  { code: 'LU', nameFr: 'Luxembourg', lat: 49.61, lon: 6.13 },
  { code: 'MK', nameFr: 'Macédoine du Nord', lat: 42.0, lon: 21.43 },
  { code: 'MG', nameFr: 'Madagascar', lat: -18.88, lon: 47.51 },
  { code: 'ML', nameFr: 'Mali', lat: 12.64, lon: -8.0 },
  { code: 'MA', nameFr: 'Maroc', lat: 34.02, lon: -6.84 },
  { code: 'MU', nameFr: 'Maurice', lat: -20.16, lon: 57.5 },
  { code: 'MR', nameFr: 'Mauritanie', lat: 18.08, lon: -15.98 },
  { code: 'MD', nameFr: 'Moldavie', lat: 47.01, lon: 28.86 },
  { code: 'MC', nameFr: 'Monaco', lat: 43.73, lon: 7.42 },
  { code: 'NE', nameFr: 'Niger', lat: 13.51, lon: 2.11 },
  { code: 'CF', nameFr: 'République centrafricaine', lat: 4.39, lon: 18.56 },
  { code: 'DO', nameFr: 'République dominicaine', lat: 18.49, lon: -69.93 },
  { code: 'RO', nameFr: 'Roumanie', lat: 44.43, lon: 26.1 },
  { code: 'ST', nameFr: 'Sao Tomé-et-Principe', lat: 0.34, lon: 6.73 },
  { code: 'SN', nameFr: 'Sénégal', lat: 14.72, lon: -17.47 },
  { code: 'CH', nameFr: 'Suisse', lat: 46.52, lon: 6.63 },
  { code: 'TD', nameFr: 'Tchad', lat: 12.13, lon: 15.06 },
  { code: 'TG', nameFr: 'Togo', lat: 6.13, lon: 1.22 },
  { code: 'TN', nameFr: 'Tunisie', lat: 36.81, lon: 10.18 },
  { code: 'VU', nameFr: 'Vanuatu', lat: -17.73, lon: 168.32 },
  { code: 'VN', nameFr: 'Vietnam', lat: 21.03, lon: 105.85 },
];

export const PARTNER_SOURCE_URL = 'https://www.ahjucaf.org/les-membres-de-lahjucaf';

/**
 * Land shown as dots, generated from Natural Earth 1:110m land data (public domain).
 * Format: rows separated by ";" as "latitude×10:cellsInRow:start,length,start,length…",
 * where cells split the row's 360° of longitude evenly, starting at -180°.
 */
export const LAND_DOTS = '-544:131:39,2;-528:136:40,1;-512:141:41,2;-496:146:42,4,101,1;-480:151:44,4;-464:155:45,3,150,1;-448:160:47,4,154,2;-432:164:49,3,148,1,160,1;-416:168:49,5,152,1,164,1;-400:172:51,5,170,1;-384:176:52,7,159,1,173,2;-368:180:53,9,160,5,177,1;-352:184:55,8,163,6,180,1;-336:187:56,10,103,4,153,5,164,8;-320:191:58,10,105,6,157,6,166,11;-304:194:58,12,106,8,159,20;-288:197:59,13,108,8,161,22;-272:200:61,12,108,10,163,22;-256:203:62,12,110,10,166,22;-240:206:63,14,111,12,128,2,168,22;-224:208:63,17,112,13,129,3,170,21;-208:210:64,17,113,12,131,2,173,19,201,1;-192:212:65,18,113,14,132,3,178,15;-176:214:65,19,114,15,133,3,180,14,212,1;-160:216:64,21,115,17,135,3,183,7,193,2;-144:218:63,22,116,18,138,1,185,1,187,4,195,2;-128:219:63,23,117,17,139,1,189,4,196,1;-112:221:63,25,119,16;-96:222:63,26,119,17,184,1,187,1,202,1,209,1;-80:223:62,28,120,16,180,3,197,4,202,1;-64:224:62,28,120,16,178,1,195,1,198,6,208,1;-48:224:61,28,119,17,176,2,186,1,188,1,197,6,206,1;-32:225:62,26,119,19,176,3,182,3,187,2,191,3,195,7,207,1;-16:225:62,22,118,21,175,3,181,4,187,2,195,1;0:225:62,19,118,21,175,2,181,5,187,1,192,1;16:225:63,18,118,23,174,2,177,1,181,5,192,1;32:225:64,17,119,23,173,2,176,1,183,3;48:224:64,16,106,2,115,27,171,2,175,1,183,3;64:224:64,12,105,38,162,1,174,1,184,1,189,2;80:223:61,1,63,12,103,39,161,1,173,1,187,3;96:222:58,2,64,9,102,40,158,3,176,1,188,1;112:221:58,1,65,1,67,1,101,36,140,2,157,3,171,1,174,3,185,1,187,1;128:219:56,3,99,38,155,3,169,1,171,5;144:218:53,6,99,35,135,4,154,4,168,7,182,1;160:216:49,2,52,3,98,34,134,5,152,5,167,6,180,1;176:214:47,8,97,33,132,8,151,5,163,7,179,1;192:212:14,1,44,5,52,2,63,2,96,32,130,10,149,7,161,7,170,1;208:210:43,5,52,2,59,2,95,32,128,11,146,10,159,8,169,1;224:208:43,4,55,1,57,2,95,30,127,12,144,12,157,13;240:206:42,5,58,1,94,29,125,11,142,28,172,1;256:203:38,1,40,7,93,28,122,9,135,34;272:200:36,2,39,7,54,1,93,26,120,7,129,38;288:197:37,9,53,1,93,23,118,7,126,39;304:194:34,1,36,17,92,70;320:191:33,20,90,14,106,2,114,46;336:187:32,21,89,10,112,44,161,2;352:184:30,23,89,9,104,1,110,43,157,1,160,4;368:180:29,23,87,2,92,3,97,1,104,47,153,2,158,2;384:176:28,23,83,5,98,2,101,11,114,32,149,2,156,1;400:172:27,24,82,4,90,1,93,1,95,2,99,11,111,32,144,3,153,1;416:168:26,25,80,5,90,1,93,4,99,2,103,4,109,36,149,1;432:164:25,25,78,6,87,1,90,5,100,4,105,38,146,2;448:160:25,25,51,1,79,6,87,6,95,1,97,4,103,38;464:155:24,27,77,16,94,5,100,37;480:151:23,23,47,1,51,2,74,60;496:146:23,23,47,1,49,1,73,57,131,1;512:141:20,29,69,2,72,55;528:136:19,18,38,9,65,3,70,51,127,1;544:131:18,18,37,8,62,1,64,1,71,44,122,2;560:126:7,1,17,15,36,6,61,1,66,2,70,41,117,3;576:121:7,1,16,13,35,5,59,1,64,2,69,38,113,2;592:115:6,2,13,14,33,2,36,1,59,4,65,38,106,1,109,1;608:110:4,22,31,3,41,1,57,3,62,41,105,2;624:104:4,21,32,1,38,2,54,3,58,45;640:99:5,20,26,1,29,3,35,3,43,2,52,3,56,43;656:93:2,48,52,1,56,1;672:87:1,46,53,1;688:81:0,44,49,5,55,1;704:75:4,2,14,2,17,1,19,4,26,6,42,2,51,20;720:70:11,5,17,3,24,6,45,1,48,12,62,2;736:64:10,1,14,3,22,6,46,7;752:57:10,2,13,3,19,6,37,1,43,3,50,1;768:51:8,1,13,1,15,8,40,1;784:45:9,2,12,8,24,1,35,1';

/** Calls `visit(lat, lon)` for every land dot in LAND_DOTS. */
export function forEachLandDot(visit: (lat: number, lon: number) => void): void {
  for (const row of LAND_DOTS.split(';')) {
    const [latStr, nStr, runsStr] = row.split(':');
    const lat = Number(latStr) / 10;
    const n = Number(nStr);
    const runs = runsStr.split(',').map(Number);
    for (let k = 0; k < runs.length; k += 2) {
      for (let i = runs[k]; i < runs[k] + runs[k + 1]; i++) {
        visit(lat, -180 + ((i + 0.5) * 360) / n);
      }
    }
  }
}
