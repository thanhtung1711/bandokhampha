/*
 * CONTENT: world areas and countries.
 *
 * Array order = unlock order. Ids "w-XXX" match js/map-world.js (tools/build-world-map.py).
 * `name` = English name, then the grade 5 textbook spelling; `say` = what the voice reads.
 * Southeast Asia spellings were checked against pages about the grade 5 textbooks (2026-12-28).
 * Not checked yet: the spellings of the other areas.
 */
const WORLD_COUNTRIES = {
  'w-LAO': { name: 'Laos (Lào)', say: 'Lào' },
  'w-KHM': { name: 'Cambodia (Cam-pu-chia)', say: 'Cam-pu-chia' },
  'w-THA': { name: 'Thailand (Thái Lan)', say: 'Thái Lan' },
  'w-MMR': { name: 'Myanmar (Mi-an-ma)', say: 'Mi-an-ma' },
  'w-MYS': { name: 'Malaysia (Ma-lai-xi-a)', say: 'Ma-lai-xi-a' },
  'w-SGP': { name: 'Singapore (Xin-ga-po)', say: 'Xin-ga-po' },
  'w-IDN': { name: 'Indonesia (In-đô-nê-xi-a)', say: 'In-đô-nê-xi-a' },
  'w-BRN': { name: 'Brunei (Bru-nây)', say: 'Bru-nây' },
  'w-PHL': { name: 'Philippines (Phi-líp-pin)', say: 'Phi-líp-pin' },
  'w-TLS': { name: 'Timor-Leste (Đông Ti-mo)', say: 'Đông Ti-mo' },
  'w-CHN': { name: 'China (Trung Quốc)', say: 'Trung Quốc' },
  'w-JPN': { name: 'Japan (Nhật Bản)', say: 'Nhật Bản' },
  'w-KOR': { name: 'South Korea (Hàn Quốc)', say: 'Hàn Quốc' },
  'w-IND': { name: 'India (Ấn Độ)', say: 'Ấn Độ' },
  'w-MNG': { name: 'Mongolia (Mông Cổ)', say: 'Mông Cổ' },
  'w-SAU': { name: 'Saudi Arabia (A-rập Xê-út)', say: 'A-rập Xê-út' },
  'w-FRA': { name: 'France (Pháp)', say: 'Pháp' },
  'w-GBR': { name: 'United Kingdom (Anh)', say: 'Anh' },
  'w-DEU': { name: 'Germany (Đức)', say: 'Đức' },
  'w-ITA': { name: 'Italy (I-ta-li-a)', say: 'I-ta-li-a' },
  'w-ESP': { name: 'Spain (Tây Ban Nha)', say: 'Tây Ban Nha' },
  'w-RUS': { name: 'Russia (Nga)', say: 'Nga' },
  'w-EGY': { name: 'Egypt (Ai Cập)', say: 'Ai Cập' },
  'w-DZA': { name: 'Algeria (An-giê-ri)', say: 'An-giê-ri' },
  'w-NGA': { name: 'Nigeria (Ni-giê-ri-a)', say: 'Ni-giê-ri-a' },
  'w-KEN': { name: 'Kenya (Kê-ni-a)', say: 'Kê-ni-a' },
  'w-ZAF': { name: 'South Africa (Nam Phi)', say: 'Nam Phi' },
  'w-USA': { name: 'United States (Hoa Kì)', say: 'Hoa Kì' },
  'w-CAN': { name: 'Canada (Ca-na-đa)', say: 'Ca-na-đa' },
  'w-MEX': { name: 'Mexico (Mê-hi-cô)', say: 'Mê-hi-cô' },
  'w-CUB': { name: 'Cuba (Cu-ba)', say: 'Cu-ba' },
  'w-BRA': { name: 'Brazil (Bra-xin)', say: 'Bra-xin' },
  'w-ARG': { name: 'Argentina (Ác-hen-ti-na)', say: 'Ác-hen-ti-na' },
  'w-AUS': { name: 'Australia (Ô-xtrây-li-a)', say: 'Ô-xtrây-li-a' },
  'w-NZL': { name: 'New Zealand (Niu Di-len)', say: 'Niu Di-len' },
  'w-FJI': { name: 'Fiji (Phi-gi)', say: 'Phi-gi' },
};

// `view` = [x, y, width, height] in map units, printed by tools/build-world-map.py
const WORLD_REGIONS = [
  { id: 'southeast-asia', name: 'Đông Nam Á', color: '#ffd166', view: [1424, 274, 304, 294],
    provinces: ['w-LAO', 'w-KHM', 'w-THA', 'w-MMR', 'w-MYS', 'w-SGP', 'w-IDN', 'w-BRN', 'w-PHL', 'w-TLS'] },
  { id: 'asia', name: 'Châu Á', color: '#ffb5a7', view: [1107, 118, 647, 328],
    provinces: ['w-CHN', 'w-JPN', 'w-KOR', 'w-IND', 'w-MNG', 'w-SAU'] },
  { id: 'europe', name: 'Châu Âu', color: '#95d5b2', view: [888, 66, 360, 163],
    provinces: ['w-FRA', 'w-GBR', 'w-DEU', 'w-ITA', 'w-ESP', 'w-RUS'] },
  { id: 'africa', name: 'Châu Phi', color: '#ff9f6b', view: [833, 210, 400, 533],
    provinces: ['w-EGY', 'w-DZA', 'w-NGA', 'w-KEN', 'w-ZAF'] },
  { id: 'americas', name: 'Châu Mỹ', color: '#cdb4db', view: [6, 29, 828, 835],
    provinces: ['w-USA', 'w-CAN', 'w-MEX', 'w-CUB', 'w-BRA', 'w-ARG'] },
  { id: 'oceania', name: 'Châu Đại Dương', color: '#8ecae6', view: [1470, 543, 459, 276],
    provinces: ['w-AUS', 'w-NZL', 'w-FJI'] },
];
