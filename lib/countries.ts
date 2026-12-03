// Country names -> the shapes of world-atlas (components/charts/map-chart.tsx). Each line of TABLE is
// "ISO numeric | alpha-2 | alpha-3 | English name(s, split by /) | Korean name". The ISO numeric code is the id of a
// shape in world-atlas, so it is the key; Kosovo has no code there and is keyed by its name.
const TABLE = `
242|FJ|FJI|Fiji|피지
834|TZ|TZA|Tanzania|탄자니아
732|EH|ESH|Western Sahara|서사하라
124|CA|CAN|Canada|캐나다
840|US|USA|United States/United States of America/America|미국
398|KZ|KAZ|Kazakhstan|카자흐스탄
860|UZ|UZB|Uzbekistan|우즈베키스탄
598|PG|PNG|Papua New Guinea|파푸아뉴기니
360|ID|IDN|Indonesia|인도네시아
032|AR|ARG|Argentina|아르헨티나
152|CL|CHL|Chile|칠레
180|CD|COD|Democratic Republic of the Congo/DR Congo/Dem. Rep. Congo|콩고민주공화국
706|SO|SOM|Somalia|소말리아
404|KE|KEN|Kenya|케냐
729|SD|SDN|Sudan|수단
148|TD|TCD|Chad|차드
332|HT|HTI|Haiti|아이티
214|DO|DOM|Dominican Republic/Dominican Rep.|도미니카공화국
643|RU|RUS|Russia/Russian Federation|러시아
044|BS|BHS|Bahamas|바하마
238|FK|FLK|Falkland Islands/Falkland Is.|포클랜드 제도
578|NO|NOR|Norway|노르웨이
304|GL|GRL|Greenland|그린란드
260|TF|ATF|French Southern Territories/Fr. S. Antarctic Lands|프랑스령 남부 지역
626|TL|TLS|Timor-Leste/East Timor|동티모르
710|ZA|ZAF|South Africa|남아프리카공화국
426|LS|LSO|Lesotho|레소토
484|MX|MEX|Mexico|멕시코
858|UY|URY|Uruguay|우루과이
076|BR|BRA|Brazil|브라질
068|BO|BOL|Bolivia|볼리비아
604|PE|PER|Peru|페루
170|CO|COL|Colombia|콜롬비아
591|PA|PAN|Panama|파나마
188|CR|CRI|Costa Rica|코스타리카
558|NI|NIC|Nicaragua|니카라과
340|HN|HND|Honduras|온두라스
222|SV|SLV|El Salvador|엘살바도르
320|GT|GTM|Guatemala|과테말라
084|BZ|BLZ|Belize|벨리즈
862|VE|VEN|Venezuela|베네수엘라
328|GY|GUY|Guyana|가이아나
740|SR|SUR|Suriname|수리남
250|FR|FRA|France|프랑스
218|EC|ECU|Ecuador|에콰도르
630|PR|PRI|Puerto Rico|푸에르토리코
388|JM|JAM|Jamaica|자메이카
192|CU|CUB|Cuba|쿠바
716|ZW|ZWE|Zimbabwe|짐바브웨
072|BW|BWA|Botswana|보츠와나
516|NA|NAM|Namibia|나미비아
686|SN|SEN|Senegal|세네갈
466|ML|MLI|Mali|말리
478|MR|MRT|Mauritania|모리타니
204|BJ|BEN|Benin|베냉
562|NE|NER|Niger|니제르
566|NG|NGA|Nigeria|나이지리아
120|CM|CMR|Cameroon|카메룬
768|TG|TGO|Togo|토고
288|GH|GHA|Ghana|가나
384|CI|CIV|Ivory Coast/Cote d'Ivoire|코트디부아르
324|GN|GIN|Guinea|기니
624|GW|GNB|Guinea-Bissau|기니비사우
430|LR|LBR|Liberia|라이베리아
694|SL|SLE|Sierra Leone|시에라리온
854|BF|BFA|Burkina Faso|부르키나파소
140|CF|CAF|Central African Republic/Central African Rep.|중앙아프리카공화국
178|CG|COG|Republic of the Congo/Congo|콩고공화국
266|GA|GAB|Gabon|가봉
226|GQ|GNQ|Equatorial Guinea/Eq. Guinea|적도기니
894|ZM|ZMB|Zambia|잠비아
454|MW|MWI|Malawi|말라위
508|MZ|MOZ|Mozambique|모잠비크
748|SZ|SWZ|Eswatini/Swaziland|에스와티니
024|AO|AGO|Angola|앙골라
108|BI|BDI|Burundi|부룬디
376|IL|ISR|Israel|이스라엘
422|LB|LBN|Lebanon|레바논
450|MG|MDG|Madagascar|마다가스카르
275|PS|PSE|Palestine|팔레스타인
270|GM|GMB|Gambia|감비아
788|TN|TUN|Tunisia|튀니지
012|DZ|DZA|Algeria|알제리
400|JO|JOR|Jordan|요르단
784|AE|ARE|United Arab Emirates/UAE|아랍에미리트
634|QA|QAT|Qatar|카타르
414|KW|KWT|Kuwait|쿠웨이트
368|IQ|IRQ|Iraq|이라크
512|OM|OMN|Oman|오만
548|VU|VUT|Vanuatu|바누아투
116|KH|KHM|Cambodia|캄보디아
764|TH|THA|Thailand|태국
418|LA|LAO|Laos|라오스
104|MM|MMR|Myanmar/Burma|미얀마
704|VN|VNM|Vietnam/Viet Nam|베트남
408|KP|PRK|North Korea|북한
410|KR|KOR|South Korea/Korea/Republic of Korea|대한민국
496|MN|MNG|Mongolia|몽골
356|IN|IND|India|인도
050|BD|BGD|Bangladesh|방글라데시
064|BT|BTN|Bhutan|부탄
524|NP|NPL|Nepal|네팔
586|PK|PAK|Pakistan|파키스탄
004|AF|AFG|Afghanistan|아프가니스탄
762|TJ|TJK|Tajikistan|타지키스탄
417|KG|KGZ|Kyrgyzstan|키르기스스탄
795|TM|TKM|Turkmenistan|투르크메니스탄
364|IR|IRN|Iran|이란
760|SY|SYR|Syria|시리아
051|AM|ARM|Armenia|아르메니아
752|SE|SWE|Sweden|스웨덴
112|BY|BLR|Belarus|벨라루스
804|UA|UKR|Ukraine|우크라이나
616|PL|POL|Poland|폴란드
040|AT|AUT|Austria|오스트리아
348|HU|HUN|Hungary|헝가리
498|MD|MDA|Moldova|몰도바
642|RO|ROU|Romania|루마니아
440|LT|LTU|Lithuania|리투아니아
428|LV|LVA|Latvia|라트비아
233|EE|EST|Estonia|에스토니아
276|DE|DEU|Germany|독일
100|BG|BGR|Bulgaria|불가리아
300|GR|GRC|Greece|그리스
792|TR|TUR|Turkey/Türkiye/Turkiye|튀르키예
008|AL|ALB|Albania|알바니아
191|HR|HRV|Croatia|크로아티아
756|CH|CHE|Switzerland|스위스
442|LU|LUX|Luxembourg|룩셈부르크
056|BE|BEL|Belgium|벨기에
528|NL|NLD|Netherlands|네덜란드
620|PT|PRT|Portugal|포르투갈
724|ES|ESP|Spain|스페인
372|IE|IRL|Ireland|아일랜드
540|NC|NCL|New Caledonia|뉴칼레도니아
090|SB|SLB|Solomon Islands/Solomon Is.|솔로몬 제도
554|NZ|NZL|New Zealand|뉴질랜드
036|AU|AUS|Australia|호주
144|LK|LKA|Sri Lanka|스리랑카
156|CN|CHN|China|중국
158|TW|TWN|Taiwan|대만
380|IT|ITA|Italy|이탈리아
208|DK|DNK|Denmark|덴마크
826|GB|GBR|United Kingdom/UK/Great Britain/England|영국
352|IS|ISL|Iceland|아이슬란드
031|AZ|AZE|Azerbaijan|아제르바이잔
268|GE|GEO|Georgia|조지아
608|PH|PHL|Philippines|필리핀
458|MY|MYS|Malaysia|말레이시아
096|BN|BRN|Brunei|브루나이
705|SI|SVN|Slovenia|슬로베니아
246|FI|FIN|Finland|핀란드
703|SK|SVK|Slovakia|슬로바키아
203|CZ|CZE|Czechia/Czech Republic|체코
232|ER|ERI|Eritrea|에리트레아
392|JP|JPN|Japan|일본
600|PY|PRY|Paraguay|파라과이
887|YE|YEM|Yemen|예멘
682|SA|SAU|Saudi Arabia|사우디아라비아
010|AQ|ATA|Antarctica|남극
196|CY|CYP|Cyprus|키프로스
504|MA|MAR|Morocco|모로코
818|EG|EGY|Egypt|이집트
434|LY|LBY|Libya|리비아
231|ET|ETH|Ethiopia|에티오피아
262|DJ|DJI|Djibouti|지부티
800|UG|UGA|Uganda|우간다
646|RW|RWA|Rwanda|르완다
070|BA|BIH|Bosnia and Herzegovina/Bosnia and Herz.|보스니아헤르체고비나
807|MK|MKD|North Macedonia/Macedonia|북마케도니아
688|RS|SRB|Serbia|세르비아
499|ME|MNE|Montenegro|몬테네그로
780|TT|TTO|Trinidad and Tobago|트리니다드토바고
728|SS|SSD|South Sudan/S. Sudan|남수단
Kosovo|XK|XKX|Kosovo|코소보
`

// Other ways people write a country in Korean.
const KOREAN_ALIASES: Record<string, string> = {
  한국: '410',
  남한: '410',
  미합중국: '840',
  아메리카: '840',
  영국연합왕국: '826',
  잉글랜드: '826',
  터키: '792',
  튀르키예: '792',
  중화인민공화국: '156',
  타이완: '158',
  체코공화국: '203',
  러시아연방: '643',
  아이보리코스트: '384',
  스와질란드: '748',
  마케도니아: '807',
  버마: '104',
  콩고: '178',
  디알콩고: '180',
  dr콩고: '180',
  북한: '408',
  조선민주주의인민공화국: '408',
  베트남사회주의공화국: '704',
  일본국: '392',
  네덜란드왕국: '528',
  홀란드: '528',
  호주연방: '036',
  오스트레일리아: '036',
  아랍에미리트연합: '784',
  남아공: '710',
  보스니아: '070',
  트리니다드토바고공화국: '780',
}

// Case, spaces and punctuation do not matter: "United  States", "united-states" and "UNITED STATES" are one name.
export const normalizeName = (name: string) =>
  name
    .normalize('NFC')
    .toLowerCase()
    .replace(/[\s.,'’()\-_·/]+/g, '')

const rows = TABLE.trim()
  .split('\n')
  .map((line) => {
    const [key, a2, a3, english, korean] = line.split('|')
    return { key, a2, a3, english: english.split('/'), korean }
  })

const index = new Map<string, string>()
for (const r of rows) {
  for (const name of [r.korean, r.a2, r.a3, ...r.english]) index.set(normalizeName(name), r.key)
}
for (const [alias, key] of Object.entries(KOREAN_ALIASES)) index.set(normalizeName(alias), key)

// The world-atlas key (ISO numeric code, or "Kosovo") of a country written in Korean, in English, or as a 2- or 3-letter ISO code. null = not recognized.
export const countryKey = (name: string) => index.get(normalizeName(name)) ?? null

// Korean name of a map shape, for the labels on the map.
const koreanNames = new Map(rows.map((r) => [r.key, r.korean]))
export const koreanName = (key: string) => koreanNames.get(key) ?? ''
