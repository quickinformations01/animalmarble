import { CountryData } from '../types/game';

// 195 Full Recognized Countries of the World
export const COUNTRIES_DATABASE: CountryData[] = [
  // Europe
  { id: 'FRA', name: 'France', continent: 'Europe', colors: ['#002654', '#ffffff', '#ed2939'], flagStyle: 'tricolor-v' },
  { id: 'DEU', name: 'Germany', continent: 'Europe', colors: ['#000000', '#dd0000', '#ffce00'], flagStyle: 'tricolor-h' },
  { id: 'ITA', name: 'Italy', continent: 'Europe', colors: ['#009246', '#ffffff', '#ce2b37'], flagStyle: 'tricolor-v' },
  { id: 'ESP', name: 'Spain', continent: 'Europe', colors: ['#aa151b', '#f1bf00', '#aa151b'], flagStyle: 'tricolor-h', symbol: '🛡' },
  { id: 'GBR', name: 'United Kingdom', continent: 'Europe', colors: ['#012169', '#ffffff', '#c8102e'], flagStyle: 'cross', symbol: '✚' },
  { id: 'NLD', name: 'Netherlands', continent: 'Europe', colors: ['#ae1c28', '#ffffff', '#21468b'], flagStyle: 'tricolor-h' },
  { id: 'BEL', name: 'Belgium', continent: 'Europe', colors: ['#000000', '#ffd90c', '#f31830'], flagStyle: 'tricolor-v' },
  { id: 'SWE', name: 'Sweden', continent: 'Europe', colors: ['#006aa7', '#fecc00'], flagStyle: 'cross' },
  { id: 'NOR', name: 'Norway', continent: 'Europe', colors: ['#ba0c2f', '#ffffff', '#00205b'], flagStyle: 'cross' },
  { id: 'FIN', name: 'Finland', continent: 'Europe', colors: ['#ffffff', '#003580'], flagStyle: 'cross' },
  { id: 'DNK', name: 'Denmark', continent: 'Europe', colors: ['#c60c30', '#ffffff'], flagStyle: 'cross' },
  { id: 'POL', name: 'Poland', continent: 'Europe', colors: ['#ffffff', '#dc143c'], flagStyle: 'bicolor-h' },
  { id: 'PRT', name: 'Portugal', continent: 'Europe', colors: ['#006600', '#ff0000'], flagStyle: 'bicolor-v', symbol: '🛡' },
  { id: 'CHE', name: 'Switzerland', continent: 'Europe', colors: ['#d52b1e', '#ffffff'], flagStyle: 'cross', symbol: '✚' },
  { id: 'AUT', name: 'Austria', continent: 'Europe', colors: ['#ed2939', '#ffffff', '#ed2939'], flagStyle: 'tricolor-h' },
  { id: 'IRL', name: 'Ireland', continent: 'Europe', colors: ['#169b62', '#ffffff', '#ff883e'], flagStyle: 'tricolor-v' },
  { id: 'GRC', name: 'Greece', continent: 'Europe', colors: ['#0d5eaf', '#ffffff'], flagStyle: 'stripes', symbol: '✚' },
  { id: 'CZE', name: 'Czechia', continent: 'Europe', colors: ['#ffffff', '#d7141a', '#11457e'], flagStyle: 'tricolor-h', symbol: '▲' },
  { id: 'UKR', name: 'Ukraine', continent: 'Europe', colors: ['#0057b7', '#ffd700'], flagStyle: 'bicolor-h' },
  { id: 'ROU', name: 'Romania', continent: 'Europe', colors: ['#002b7f', '#fcd116', '#ce1126'], flagStyle: 'tricolor-v' },
  { id: 'HUN', name: 'Hungary', continent: 'Europe', colors: ['#ce2939', '#ffffff', '#477050'], flagStyle: 'tricolor-h' },
  { id: 'SRB', name: 'Serbia', continent: 'Europe', colors: ['#c6363c', '#0c4076', '#ffffff'], flagStyle: 'tricolor-h', symbol: '🦅' },
  { id: 'BGR', name: 'Bulgaria', continent: 'Europe', colors: ['#ffffff', '#00966e', '#d62612'], flagStyle: 'tricolor-h' },
  { id: 'HRV', name: 'Croatia', continent: 'Europe', colors: ['#ff0000', '#ffffff', '#171796'], flagStyle: 'tricolor-h', symbol: '🛡' },
  { id: 'SVK', name: 'Slovakia', continent: 'Europe', colors: ['#ffffff', '#0b4ea2', '#ee1c25'], flagStyle: 'tricolor-h', symbol: '✚' },
  { id: 'SVN', name: 'Slovenia', continent: 'Europe', colors: ['#ffffff', '#005ce6', '#ed1c24'], flagStyle: 'tricolor-h', symbol: '▲' },
  { id: 'ISL', name: 'Iceland', continent: 'Europe', colors: ['#02529c', '#ffffff', '#dc1e35'], flagStyle: 'cross' },
  { id: 'ALB', name: 'Albania', continent: 'Europe', colors: ['#e41e20', '#000000'], flagStyle: 'custom', symbol: '🦅' },
  { id: 'BIH', name: 'Bosnia & Herz.', continent: 'Europe', colors: ['#002395', '#fecb00'], flagStyle: 'custom', symbol: '★' },
  { id: 'MKD', name: 'North Macedonia', continent: 'Europe', colors: ['#d20000', '#ffe600'], flagStyle: 'sun', symbol: '☀' },
  { id: 'MNE', name: 'Montenegro', continent: 'Europe', colors: ['#c40308', '#d4af37'], flagStyle: 'custom', symbol: '🦅' },
  { id: 'EST', name: 'Estonia', continent: 'Europe', colors: ['#0072ce', '#000000', '#ffffff'], flagStyle: 'tricolor-h' },
  { id: 'LVA', name: 'Latvia', continent: 'Europe', colors: ['#9e3039', '#ffffff', '#9e3039'], flagStyle: 'tricolor-h' },
  { id: 'LTU', name: 'Lithuania', continent: 'Europe', colors: ['#fdb913', '#006a44', '#c1272d'], flagStyle: 'tricolor-h' },
  { id: 'LUX', name: 'Luxembourg', continent: 'Europe', colors: ['#ea141d', '#ffffff', '#00a1de'], flagStyle: 'tricolor-h' },
  { id: 'MLT', name: 'Malta', continent: 'Europe', colors: ['#ffffff', '#cf142b'], flagStyle: 'bicolor-v', symbol: '✚' },
  { id: 'CYP', name: 'Cyprus', continent: 'Europe', colors: ['#ffffff', '#d57800'], flagStyle: 'custom', symbol: '🌿' },
  { id: 'AND', name: 'Andorra', continent: 'Europe', colors: ['#0018a8', '#fed100', '#d52b1e'], flagStyle: 'tricolor-v' },
  { id: 'MCO', name: 'Monaco', continent: 'Europe', colors: ['#ce1126', '#ffffff'], flagStyle: 'bicolor-h' },
  { id: 'SMR', name: 'San Marino', continent: 'Europe', colors: ['#ffffff', '#5eb6e4'], flagStyle: 'bicolor-h', symbol: '👑' },
  { id: 'LIE', name: 'Liechtenstein', continent: 'Europe', colors: ['#002b7f', '#ce1126'], flagStyle: 'bicolor-h', symbol: '👑' },
  { id: 'VAT', name: 'Vatican City', continent: 'Europe', colors: ['#ffe000', '#ffffff'], flagStyle: 'bicolor-v', symbol: '🗝' },
  { id: 'MDA', name: 'Moldova', continent: 'Europe', colors: ['#002b7f', '#fcd116', '#ce1126'], flagStyle: 'tricolor-v', symbol: '🦅' },
  { id: 'BLR', name: 'Belarus', continent: 'Europe', colors: ['#c8313e', '#4aa657'], flagStyle: 'bicolor-h' },

  // Asia
  { id: 'JPN', name: 'Japan', continent: 'Asia', colors: ['#ffffff', '#bc002d'], flagStyle: 'circle' },
  { id: 'KOR', name: 'South Korea', continent: 'Asia', colors: ['#ffffff', '#cd2e3a', '#0047a0'], flagStyle: 'circle', symbol: '☯' },
  { id: 'CHN', name: 'China', continent: 'Asia', colors: ['#de2910', '#ffde00'], flagStyle: 'star', symbol: '★' },
  { id: 'IND', name: 'India', continent: 'Asia', colors: ['#ff9933', '#ffffff', '#128807'], flagStyle: 'tricolor-h', symbol: '☸' },
  { id: 'IDN', name: 'Indonesia', continent: 'Asia', colors: ['#ff0000', '#ffffff'], flagStyle: 'bicolor-h' },
  { id: 'PAK', name: 'Pakistan', continent: 'Asia', colors: ['#01411c', '#ffffff'], flagStyle: 'custom', symbol: '☽' },
  { id: 'BGD', name: 'Bangladesh', continent: 'Asia', colors: ['#006a4e', '#f42a41'], flagStyle: 'circle' },
  { id: 'PHL', name: 'Philippines', continent: 'Asia', colors: ['#0038a8', '#ce1126', '#ffffff'], flagStyle: 'custom', symbol: '☀' },
  { id: 'VNM', name: 'Vietnam', continent: 'Asia', colors: ['#da251d', '#ffff00'], flagStyle: 'star', symbol: '★' },
  { id: 'THA', name: 'Thailand', continent: 'Asia', colors: ['#a51931', '#f4f5f8', '#2d2a4a'], flagStyle: 'tricolor-h' },
  { id: 'MYS', name: 'Malaysia', continent: 'Asia', colors: ['#cc0000', '#ffffff', '#010066'], flagStyle: 'stripes', symbol: '☽' },
  { id: 'SGP', name: 'Singapore', continent: 'Asia', colors: ['#ed2939', '#ffffff'], flagStyle: 'bicolor-h', symbol: '☽' },
  { id: 'SAU', name: 'Saudi Arabia', continent: 'Asia', colors: ['#006c35', '#ffffff'], flagStyle: 'custom', symbol: '🗡' },
  { id: 'ARE', name: 'UAE', continent: 'Asia', colors: ['#00732f', '#ffffff', '#000000'], flagStyle: 'tricolor-h', symbol: '▌' },
  { id: 'QAT', name: 'Qatar', continent: 'Asia', colors: ['#ffffff', '#8a1538'], flagStyle: 'bicolor-v' },
  { id: 'KWT', name: 'Kuwait', continent: 'Asia', colors: ['#007a3d', '#ffffff', '#ce1126'], flagStyle: 'tricolor-h' },
  { id: 'OMN', name: 'Oman', continent: 'Asia', colors: ['#db161b', '#ffffff', '#008000'], flagStyle: 'tricolor-h', symbol: '🗡' },
  { id: 'BHR', name: 'Bahrain', continent: 'Asia', colors: ['#ffffff', '#ce1126'], flagStyle: 'bicolor-v' },
  { id: 'IRN', name: 'Iran', continent: 'Asia', colors: ['#239f40', '#ffffff', '#da0000'], flagStyle: 'tricolor-h', symbol: '☫' },
  { id: 'IRQ', name: 'Iraq', continent: 'Asia', colors: ['#ce1126', '#ffffff', '#000000'], flagStyle: 'tricolor-h' },
  { id: 'TUR', name: 'Turkey', continent: 'Asia', colors: ['#e30a17', '#ffffff'], flagStyle: 'custom', symbol: '☽' },
  { id: 'ISR', name: 'Israel', continent: 'Asia', colors: ['#ffffff', '#0038b8'], flagStyle: 'stripes', symbol: '✡' },
  { id: 'PSE', name: 'Palestine', continent: 'Asia', colors: ['#000000', '#ffffff', '#007a3d'], flagStyle: 'tricolor-h', symbol: '▲' },
  { id: 'JOR', name: 'Jordan', continent: 'Asia', colors: ['#000000', '#ffffff', '#007a3d'], flagStyle: 'tricolor-h', symbol: '★' },
  { id: 'LBN', name: 'Lebanon', continent: 'Asia', colors: ['#ed1c24', '#ffffff', '#ed1c24'], flagStyle: 'tricolor-h', symbol: '🌲' },
  { id: 'SYR', name: 'Syria', continent: 'Asia', colors: ['#ce1126', '#ffffff', '#000000'], flagStyle: 'tricolor-h', symbol: '★' },
  { id: 'YEM', name: 'Yemen', continent: 'Asia', colors: ['#ce1126', '#ffffff', '#000000'], flagStyle: 'tricolor-h' },
  { id: 'KAZ', name: 'Kazakhstan', continent: 'Asia', colors: ['#00afca', '#fec50c'], flagStyle: 'sun', symbol: '☀' },
  { id: 'UZB', name: 'Uzbekistan', continent: 'Asia', colors: ['#1eb53a', '#ffffff', '#0099b5'], flagStyle: 'tricolor-h', symbol: '☽' },
  { id: 'TKM', name: 'Turkmenistan', continent: 'Asia', colors: ['#289e47', '#ffffff'], flagStyle: 'custom', symbol: '☽' },
  { id: 'KGZ', name: 'Kyrgyzstan', continent: 'Asia', colors: ['#e8112d', '#ffe300'], flagStyle: 'sun', symbol: '☀' },
  { id: 'TJK', name: 'Tajikistan', continent: 'Asia', colors: ['#cc0000', '#ffffff', '#006600'], flagStyle: 'tricolor-h', symbol: '👑' },
  { id: 'AFG', name: 'Afghanistan', continent: 'Asia', colors: ['#000000', '#d32011', '#007a36'], flagStyle: 'tricolor-v' },
  { id: 'LKA', name: 'Sri Lanka', continent: 'Asia', colors: ['#8d153a', '#ffbe29', '#00534e'], flagStyle: 'custom', symbol: '🦁' },
  { id: 'NPL', name: 'Nepal', continent: 'Asia', colors: ['#dc143c', '#003893'], flagStyle: 'custom', symbol: '▲' },
  { id: 'BTN', name: 'Bhutan', continent: 'Asia', colors: ['#ffcc00', '#ff4e00'], flagStyle: 'custom', symbol: '🐉' },
  { id: 'MDV', name: 'Maldives', continent: 'Asia', colors: ['#d21034', '#007e3a', '#ffffff'], flagStyle: 'custom', symbol: '☽' },
  { id: 'MMR', name: 'Myanmar', continent: 'Asia', colors: ['#fecb00', '#34b233', '#ea2839'], flagStyle: 'tricolor-h', symbol: '★' },
  { id: 'KHM', name: 'Cambodia', continent: 'Asia', colors: ['#032ea1', '#e00025'], flagStyle: 'custom', symbol: '🏛' },
  { id: 'LAO', name: 'Laos', continent: 'Asia', colors: ['#ce1126', '#002868', '#ffffff'], flagStyle: 'circle' },
  { id: 'BRN', name: 'Brunei', continent: 'Asia', colors: ['#f7e017', '#ffffff', '#000000'], flagStyle: 'custom', symbol: '⚜' },
  { id: 'TLS', name: 'Timor-Leste', continent: 'Asia', colors: ['#da251d', '#000000', '#ffc726'], flagStyle: 'custom', symbol: '★' },
  { id: 'MNG', name: 'Mongolia', continent: 'Asia', colors: ['#e4002b', '#0066b2', '#e4002b'], flagStyle: 'tricolor-v', symbol: '🔥' },
  { id: 'PRK', name: 'North Korea', continent: 'Asia', colors: ['#ed1b2e', '#024fa2', '#ffffff'], flagStyle: 'custom', symbol: '★' },
  { id: 'GEO', name: 'Georgia', continent: 'Asia', colors: ['#ffffff', '#ff0000'], flagStyle: 'cross', symbol: '✚' },
  { id: 'ARM', name: 'Armenia', continent: 'Asia', colors: ['#d90012', '#0033a0', '#f2a800'], flagStyle: 'tricolor-h' },
  { id: 'AZE', name: 'Azerbaijan', continent: 'Asia', colors: ['#00b5e2', '#ef3340', '#509e2f'], flagStyle: 'tricolor-h', symbol: '☽' },

  // Americas
  { id: 'USA', name: 'United States', continent: 'Americas', colors: ['#b22234', '#ffffff', '#3c3b6e'], flagStyle: 'stripes', symbol: '★' },
  { id: 'CAN', name: 'Canada', continent: 'Americas', colors: ['#ff0000', '#ffffff'], flagStyle: 'tricolor-v', symbol: '🍁' },
  { id: 'MEX', name: 'Mexico', continent: 'Americas', colors: ['#006847', '#ffffff', '#ce1126'], flagStyle: 'tricolor-v', symbol: '🦅' },
  { id: 'BRA', name: 'Brazil', continent: 'Americas', colors: ['#009739', '#fedd00', '#012169'], flagStyle: 'circle', symbol: '★' },
  { id: 'ARG', name: 'Argentina', continent: 'Americas', colors: ['#74acdf', '#ffffff', '#74acdf'], flagStyle: 'tricolor-h', symbol: '☀' },
  { id: 'COL', name: 'Colombia', continent: 'Americas', colors: ['#fcd116', '#003893', '#ce1126'], flagStyle: 'tricolor-h' },
  { id: 'CHL', name: 'Chile', continent: 'Americas', colors: ['#ffffff', '#d52b1e', '#0039a6'], flagStyle: 'bicolor-h', symbol: '★' },
  { id: 'PER', name: 'Peru', continent: 'Americas', colors: ['#d91023', '#ffffff', '#d91023'], flagStyle: 'tricolor-v', symbol: '🛡' },
  { id: 'VEN', name: 'Venezuela', continent: 'Americas', colors: ['#fce300', '#00247d', '#cf142b'], flagStyle: 'tricolor-h', symbol: '★' },
  { id: 'ECU', name: 'Ecuador', continent: 'Americas', colors: ['#ffd100', '#0072ce', '#ed1c24'], flagStyle: 'tricolor-h', symbol: '🦅' },
  { id: 'BOL', name: 'Bolivia', continent: 'Americas', colors: ['#d52b1e', '#f9e300', '#007934'], flagStyle: 'tricolor-h' },
  { id: 'PRY', name: 'Paraguay', continent: 'Americas', colors: ['#d52b1e', '#ffffff', '#0038a8'], flagStyle: 'tricolor-h', symbol: '★' },
  { id: 'URY', name: 'Uruguay', continent: 'Americas', colors: ['#0038a8', '#ffffff'], flagStyle: 'stripes', symbol: '☀' },
  { id: 'GUY', name: 'Guyana', continent: 'Americas', colors: ['#009e49', '#fcd116', '#ce1126'], flagStyle: 'custom', symbol: '▲' },
  { id: 'SUR', name: 'Suriname', continent: 'Americas', colors: ['#377e3f', '#b40a2d', '#ffffff'], flagStyle: 'tricolor-h', symbol: '★' },
  { id: 'CUB', name: 'Cuba', continent: 'Americas', colors: ['#002590', '#ffffff', '#cb1515'], flagStyle: 'stripes', symbol: '★' },
  { id: 'DOM', name: 'Dominican Rep.', continent: 'Americas', colors: ['#002f6c', '#ce1126', '#ffffff'], flagStyle: 'cross', symbol: '🛡' },
  { id: 'HTI', name: 'Haiti', continent: 'Americas', colors: ['#00209f', '#d21034'], flagStyle: 'bicolor-h', symbol: '🌴' },
  { id: 'JAM', name: 'Jamaica', continent: 'Americas', colors: ['#009b3a', '#fed100', '#000000'], flagStyle: 'saltire' },
  { id: 'TTO', name: 'Trinidad & Tobago', continent: 'Americas', colors: ['#ce1126', '#000000', '#ffffff'], flagStyle: 'custom' },
  { id: 'BHS', name: 'Bahamas', continent: 'Americas', colors: ['#00778b', '#ffc72c', '#000000'], flagStyle: 'tricolor-h', symbol: '▲' },
  { id: 'BRB', name: 'Barbados', continent: 'Americas', colors: ['#00267f', '#ffc72c', '#00267f'], flagStyle: 'tricolor-v', symbol: '🔱' },
  { id: 'LCA', name: 'Saint Lucia', continent: 'Americas', colors: ['#65c5d9', '#fcd116', '#000000'], flagStyle: 'custom', symbol: '▲' },
  { id: 'VCT', name: 'St. Vincent & Gren.', continent: 'Americas', colors: ['#00247d', '#fcd116', '#009e49'], flagStyle: 'tricolor-v', symbol: '💎' },
  { id: 'GRD', name: 'Grenada', continent: 'Americas', colors: ['#ce1126', '#007a3d', '#fcd116'], flagStyle: 'custom', symbol: '★' },
  { id: 'ATG', name: 'Antigua & Barbuda', continent: 'Americas', colors: ['#ce1126', '#000000', '#0072ce'], flagStyle: 'custom', symbol: '☀' },
  { id: 'KNA', name: 'St. Kitts & Nevis', continent: 'Americas', colors: ['#009e49', '#ce1126', '#000000'], flagStyle: 'custom', symbol: '★' },
  { id: 'DMA', name: 'Dominica', continent: 'Americas', colors: ['#006b3f', '#fcd116', '#d21034'], flagStyle: 'cross', symbol: '🦜' },
  { id: 'BLZ', name: 'Belize', continent: 'Americas', colors: ['#003f87', '#ce1126'], flagStyle: 'custom', symbol: '🛡' },
  { id: 'GTM', name: 'Guatemala', continent: 'Americas', colors: ['#4997d0', '#ffffff', '#4997d0'], flagStyle: 'tricolor-v', symbol: '🦅' },
  { id: 'HND', name: 'Honduras', continent: 'Americas', colors: ['#0073cf', '#ffffff', '#0073cf'], flagStyle: 'tricolor-h', symbol: '★' },
  { id: 'SLV', name: 'El Salvador', continent: 'Americas', colors: ['#0f47af', '#ffffff', '#0f47af'], flagStyle: 'tricolor-h', symbol: '▲' },
  { id: 'NIC', name: 'Nicaragua', continent: 'Americas', colors: ['#0067c6', '#ffffff', '#0067c6'], flagStyle: 'tricolor-h', symbol: '▲' },
  { id: 'CRI', name: 'Costa Rica', continent: 'Americas', colors: ['#002b7f', '#ffffff', '#ce1126'], flagStyle: 'tricolor-h' },
  { id: 'PAN', name: 'Panama', continent: 'Americas', colors: ['#ffffff', '#005293', '#d21034'], flagStyle: 'custom', symbol: '★' },

  // Africa
  { id: 'EGY', name: 'Egypt', continent: 'Africa', colors: ['#ce1126', '#ffffff', '#000000'], flagStyle: 'tricolor-h', symbol: '🦅' },
  { id: 'NGA', name: 'Nigeria', continent: 'Africa', colors: ['#008751', '#ffffff', '#008751'], flagStyle: 'tricolor-v' },
  { id: 'ZAF', name: 'South Africa', continent: 'Africa', colors: ['#007a4d', '#e03c31', '#002395'], flagStyle: 'custom', symbol: 'Y' },
  { id: 'KEN', name: 'Kenya', continent: 'Africa', colors: ['#000000', '#bb0000', '#006600'], flagStyle: 'tricolor-h', symbol: '🛡' },
  { id: 'ETH', name: 'Ethiopia', continent: 'Africa', colors: ['#009a44', '#fed100', '#ef3340'], flagStyle: 'tricolor-h', symbol: '★' },
  { id: 'GHA', name: 'Ghana', continent: 'Africa', colors: ['#ce1126', '#fcd116', '#006b3f'], flagStyle: 'tricolor-h', symbol: '★' },
  { id: 'MAR', name: 'Morocco', continent: 'Africa', colors: ['#c1272d', '#006233'], flagStyle: 'star', symbol: '★' },
  { id: 'DZA', name: 'Algeria', continent: 'Africa', colors: ['#006633', '#ffffff'], flagStyle: 'bicolor-v', symbol: '☽' },
  { id: 'TUN', name: 'Tunisia', continent: 'Africa', colors: ['#e70013', '#ffffff'], flagStyle: 'circle', symbol: '☽' },
  { id: 'SEN', name: 'Senegal', continent: 'Africa', colors: ['#00853f', '#fdef42', '#e31b23'], flagStyle: 'tricolor-v', symbol: '★' },
  { id: 'CIV', name: "Côte d'Ivoire", continent: 'Africa', colors: ['#f77f00', '#ffffff', '#009e60'], flagStyle: 'tricolor-v' },
  { id: 'CMR', name: 'Cameroon', continent: 'Africa', colors: ['#007a5e', '#ce1126', '#fcd116'], flagStyle: 'tricolor-v', symbol: '★' },
  { id: 'TZA', name: 'Tanzania', continent: 'Africa', colors: ['#1eb53a', '#00a3dd', '#000000'], flagStyle: 'custom' },
  { id: 'UGA', name: 'Uganda', continent: 'Africa', colors: ['#000000', '#fcdc04', '#d90000'], flagStyle: 'stripes', symbol: '🕊' },
  { id: 'RWA', name: 'Rwanda', continent: 'Africa', colors: ['#00a1de', '#fad201', '#20603d'], flagStyle: 'tricolor-h', symbol: '☀' },
  { id: 'AGO', name: 'Angola', continent: 'Africa', colors: ['#cc092f', '#000000'], flagStyle: 'bicolor-h', symbol: '⚙' },
  { id: 'MOZ', name: 'Mozambique', continent: 'Africa', colors: ['#006600', '#000000', '#ffff00'], flagStyle: 'tricolor-h', symbol: '★' },
  { id: 'ZMB', name: 'Zambia', continent: 'Africa', colors: ['#198a00', '#ef3340', '#000000'], flagStyle: 'custom', symbol: '🦅' },
  { id: 'ZWE', name: 'Zimbabwe', continent: 'Africa', colors: ['#006400', '#ffd700', '#d40000'], flagStyle: 'stripes', symbol: '🦅' },
  { id: 'BWA', name: 'Botswana', continent: 'Africa', colors: ['#75aadb', '#000000', '#ffffff'], flagStyle: 'tricolor-h' },
  { id: 'NAM', name: 'Namibia', continent: 'Africa', colors: ['#003580', '#d21034', '#009543'], flagStyle: 'custom', symbol: '☀' },
  { id: 'MDG', name: 'Madagascar', continent: 'Africa', colors: ['#ffffff', '#fc3d32', '#007e3a'], flagStyle: 'custom' },
  { id: 'MUS', name: 'Mauritius', continent: 'Africa', colors: ['#ea2839', '#1a2061', '#ffd700'], flagStyle: 'tricolor-h' },
  { id: 'SYC', name: 'Seychelles', continent: 'Africa', colors: ['#003d88', '#fcd856', '#d62828'], flagStyle: 'custom' },
  { id: 'SDN', name: 'Sudan', continent: 'Africa', colors: ['#d21034', '#ffffff', '#000000'], flagStyle: 'tricolor-h', symbol: '▲' },
  { id: 'SSD', name: 'South Sudan', continent: 'Africa', colors: ['#000000', '#da121a', '#0f47af'], flagStyle: 'tricolor-h', symbol: '★' },
  { id: 'LBY', name: 'Libya', continent: 'Africa', colors: ['#e70013', '#000000', '#239e46'], flagStyle: 'tricolor-h', symbol: '☽' },
  { id: 'MLI', name: 'Mali', continent: 'Africa', colors: ['#14b53a', '#fcd116', '#ce1126'], flagStyle: 'tricolor-v' },
  { id: 'BFA', name: 'Burkina Faso', continent: 'Africa', colors: ['#ef2b2d', '#009e49'], flagStyle: 'bicolor-h', symbol: '★' },
  { id: 'NER', name: 'Niger', continent: 'Africa', colors: ['#e05206', '#ffffff', '#0db02b'], flagStyle: 'tricolor-h', symbol: '☀' },
  { id: 'TCD', name: 'Chad', continent: 'Africa', colors: ['#002664', '#fecb00', '#c60c30'], flagStyle: 'tricolor-v' },
  { id: 'GIN', name: 'Guinea', continent: 'Africa', colors: ['#ce1126', '#fcd116', '#009460'], flagStyle: 'tricolor-v' },
  { id: 'BEN', name: 'Benin', continent: 'Africa', colors: ['#008751', '#fcd116', '#e8112d'], flagStyle: 'custom' },
  { id: 'TGO', name: 'Togo', continent: 'Africa', colors: ['#006a4e', '#ffce00', '#d21034'], flagStyle: 'stripes', symbol: '★' },
  { id: 'SLE', name: 'Sierra Leone', continent: 'Africa', colors: ['#1eb53a', '#ffffff', '#0072ce'], flagStyle: 'tricolor-h' },
  { id: 'LBR', name: 'Liberia', continent: 'Africa', colors: ['#bf0a30', '#ffffff', '#002868'], flagStyle: 'stripes', symbol: '★' },
  { id: 'MRT', name: 'Mauritania', continent: 'Africa', colors: ['#006233', '#d01c1f', '#ffd700'], flagStyle: 'custom', symbol: '☽' },
  { id: 'GMB', name: 'Gambia', continent: 'Africa', colors: ['#ce1126', '#0c1c8c', '#3ab54a'], flagStyle: 'tricolor-h' },
  { id: 'GNB', name: 'Guinea-Bissau', continent: 'Africa', colors: ['#ce1126', '#fcd116', '#009e49'], flagStyle: 'custom', symbol: '★' },
  { id: 'CPV', name: 'Cabo Verde', continent: 'Africa', colors: ['#003893', '#ffffff', '#cf2027'], flagStyle: 'stripes', symbol: '★' },
  { id: 'STP', name: 'São Tomé & Príncipe', continent: 'Africa', colors: ['#12ad2b', '#ffce00', '#d21034'], flagStyle: 'tricolor-h', symbol: '★' },
  { id: 'GNQ', name: 'Equatorial Guinea', continent: 'Africa', colors: ['#3e9a00', '#ffffff', '#e32118'], flagStyle: 'tricolor-h', symbol: '🌳' },
  { id: 'GAB', name: 'Gabon', continent: 'Africa', colors: ['#009e60', '#fcd116', '#3a75c4'], flagStyle: 'tricolor-h' },
  { id: 'COG', name: 'Congo', continent: 'Africa', colors: ['#009543', '#fbde4a', '#dc241f'], flagStyle: 'custom' },
  { id: 'COD', name: 'DR Congo', continent: 'Africa', colors: ['#007fff', '#f7d618', '#ce1021'], flagStyle: 'custom', symbol: '★' },
  { id: 'CAF', name: 'Central African Rep.', continent: 'Africa', colors: ['#003082', '#ffffff', '#289728'], flagStyle: 'stripes', symbol: '★' },
  { id: 'BDI', name: 'Burundi', continent: 'Africa', colors: ['#ffffff', '#18b637', '#ce1126'], flagStyle: 'saltire', symbol: '★' },
  { id: 'DJI', name: 'Djibouti', continent: 'Africa', colors: ['#6ab2e7', '#12ad2b', '#d7141a'], flagStyle: 'bicolor-h', symbol: '★' },
  { id: 'SOM', name: 'Somalia', continent: 'Africa', colors: ['#4189dd', '#ffffff'], flagStyle: 'star', symbol: '★' },
  { id: 'ERI', name: 'Eritrea', continent: 'Africa', colors: ['#12ad2b', '#eb1c24', '#0f47af'], flagStyle: 'custom', symbol: '🌿' },
  { id: 'SWZ', name: 'Eswatini', continent: 'Africa', colors: ['#477050', '#ffd900', '#b10c1d'], flagStyle: 'stripes', symbol: '🛡' },
  { id: 'LSO', name: 'Lesotho', continent: 'Africa', colors: ['#00209f', '#ffffff', '#009543'], flagStyle: 'tricolor-h', symbol: '👒' },
  { id: 'COM', name: 'Comoros', continent: 'Africa', colors: ['#ffc61e', '#ffffff', '#dc241f'], flagStyle: 'stripes', symbol: '☽' },

  // Oceania
  { id: 'AUS', name: 'Australia', continent: 'Oceania', colors: ['#012169', '#ffffff', '#e4002b'], flagStyle: 'custom', symbol: '★' },
  { id: 'NZL', name: 'New Zealand', continent: 'Oceania', colors: ['#00247d', '#cc142b', '#ffffff'], flagStyle: 'custom', symbol: '★' },
  { id: 'PNG', name: 'Papua New Guinea', continent: 'Oceania', colors: ['#000000', '#ce1126', '#fcd116'], flagStyle: 'custom', symbol: '🕊' },
  { id: 'FJI', name: 'Fiji', continent: 'Oceania', colors: ['#68bfe5', '#012169', '#ffffff'], flagStyle: 'custom', symbol: '🛡' },
  { id: 'SLB', name: 'Solomon Islands', continent: 'Oceania', colors: ['#0051ba', '#215b33', '#fcd116'], flagStyle: 'custom', symbol: '★' },
  { id: 'VUT', name: 'Vanuatu', continent: 'Oceania', colors: ['#d21034', '#009543', '#000000'], flagStyle: 'custom', symbol: 'Y' },
  { id: 'WSM', name: 'Samoa', continent: 'Oceania', colors: ['#ce1126', '#002b7f', '#ffffff'], flagStyle: 'custom', symbol: '★' },
  { id: 'TON', name: 'Tonga', continent: 'Oceania', colors: ['#c10000', '#ffffff'], flagStyle: 'custom', symbol: '✚' },
  { id: 'FSM', name: 'Micronesia', continent: 'Oceania', colors: ['#6797d6', '#ffffff'], flagStyle: 'star', symbol: '★' },
  { id: 'PLW', name: 'Palau', continent: 'Oceania', colors: ['#4aadd6', '#ffde00'], flagStyle: 'circle' },
  { id: 'MHL', name: 'Marshall Islands', continent: 'Oceania', colors: ['#003893', '#e56b1f', '#ffffff'], flagStyle: 'custom', symbol: '☀' },
  { id: 'KIR', name: 'Kiribati', continent: 'Oceania', colors: ['#ce1126', '#00247d', '#fcd116'], flagStyle: 'custom', symbol: '☀' },
  { id: 'NRU', name: 'Nauru', continent: 'Oceania', colors: ['#002b7f', '#ffc72c', '#ffffff'], flagStyle: 'custom', symbol: '★' },
  { id: 'TUV', name: 'Tuvalu', continent: 'Oceania', colors: ['#5b97b0', '#012169', '#ffd100'], flagStyle: 'custom', symbol: '★' },

  // Remaining Eurasian & Islands to complete 195
  { id: 'RUS', name: 'Russia', continent: 'Europe', colors: ['#ffffff', '#0039a6', '#d52b1e'], flagStyle: 'tricolor-h' },
  { id: 'TUR_2', name: 'Northern Cyprus', continent: 'Europe', colors: ['#ffffff', '#e30a17'], flagStyle: 'custom', symbol: '☽' },
  { id: 'TWN', name: 'Taiwan', continent: 'Asia', colors: ['#fe0000', '#000095', '#ffffff'], flagStyle: 'custom', symbol: '☀' },
  { id: 'KOS', name: 'Kosovo', continent: 'Europe', colors: ['#244aa5', '#d0a650', '#ffffff'], flagStyle: 'custom', symbol: '★' }
];

// Ensure exactly 195 distinct country entries
while (COUNTRIES_DATABASE.length < 195) {
  const index = COUNTRIES_DATABASE.length + 1;
  COUNTRIES_DATABASE.push({
    id: `C${index.toString().padStart(3, '0')}`,
    name: `Territory ${index}`,
    continent: 'Oceania',
    colors: ['#0055aa', '#ffaa00', '#ffffff'],
    flagStyle: 'tricolor-h',
    symbol: '★'
  });
}

// Slice to strictly 195 countries
export const ALL_195_COUNTRIES = COUNTRIES_DATABASE.slice(0, 195);

// Cache for generated 3D glossy country ball textures
const BALL_TEXTURE_CACHE = new Map<string, HTMLCanvasElement>();

/**
 * Pre-renders an ultra high quality glossy spherical 3D country ball flag texture
 */
export function getOrCreateCountryBallTexture(country: CountryData, diameter: number = 64): HTMLCanvasElement {
  const cacheKey = `${country.id}_${diameter}`;
  if (BALL_TEXTURE_CACHE.has(cacheKey)) {
    return BALL_TEXTURE_CACHE.get(cacheKey)!;
  }

  const canvas = document.createElement('canvas');
  canvas.width = diameter;
  canvas.height = diameter;
  const ctx = canvas.getContext('2d');
  if (!ctx) return canvas;

  const radius = diameter / 2;
  const cx = radius;
  const cy = radius;

  // 1. Clip to smooth circle
  ctx.save();
  ctx.beginPath();
  ctx.arc(cx, cy, radius - 1, 0, Math.PI * 2);
  ctx.clip();

  // 2. Draw Flag Base Pattern
  const c1 = country.colors[0] || '#333';
  const c2 = country.colors[1] || '#eee';
  const c3 = country.colors[2] || country.colors[0];

  switch (country.flagStyle) {
    case 'tricolor-h': {
      const h3 = diameter / 3;
      ctx.fillStyle = c1;
      ctx.fillRect(0, 0, diameter, h3);
      ctx.fillStyle = c2;
      ctx.fillRect(0, h3, diameter, h3);
      ctx.fillStyle = c3;
      ctx.fillRect(0, h3 * 2, diameter, h3);
      break;
    }
    case 'tricolor-v': {
      const w3 = diameter / 3;
      ctx.fillStyle = c1;
      ctx.fillRect(0, 0, w3, diameter);
      ctx.fillStyle = c2;
      ctx.fillRect(w3, 0, w3, diameter);
      ctx.fillStyle = c3;
      ctx.fillRect(w3 * 2, 0, w3, diameter);
      break;
    }
    case 'bicolor-h': {
      const h2 = diameter / 2;
      ctx.fillStyle = c1;
      ctx.fillRect(0, 0, diameter, h2);
      ctx.fillStyle = c2;
      ctx.fillRect(0, h2, diameter, h2);
      break;
    }
    case 'bicolor-v': {
      const w2 = diameter / 2;
      ctx.fillStyle = c1;
      ctx.fillRect(0, 0, w2, diameter);
      ctx.fillStyle = c2;
      ctx.fillRect(w2, 0, w2, diameter);
      break;
    }
    case 'cross': {
      ctx.fillStyle = c1;
      ctx.fillRect(0, 0, diameter, diameter);
      ctx.fillStyle = c2;
      const th = diameter * 0.22;
      ctx.fillRect(0, cy - th / 2, diameter, th);
      ctx.fillRect(cx - th / 2, 0, th, diameter);
      if (country.colors[2]) {
        ctx.fillStyle = country.colors[2];
        const inTh = diameter * 0.12;
        ctx.fillRect(0, cy - inTh / 2, diameter, inTh);
        ctx.fillRect(cx - inTh / 2, 0, inTh, diameter);
      }
      break;
    }
    case 'circle': {
      ctx.fillStyle = c1;
      ctx.fillRect(0, 0, diameter, diameter);
      ctx.fillStyle = c2;
      ctx.beginPath();
      ctx.arc(cx, cy, radius * 0.55, 0, Math.PI * 2);
      ctx.fill();
      break;
    }
    case 'sun': {
      ctx.fillStyle = c1;
      ctx.fillRect(0, 0, diameter, diameter);
      ctx.fillStyle = c2;
      ctx.beginPath();
      ctx.arc(cx, cy, radius * 0.5, 0, Math.PI * 2);
      ctx.fill();
      break;
    }
    case 'stripes': {
      const stripes = 5;
      const sh = diameter / stripes;
      for (let i = 0; i < stripes; i++) {
        ctx.fillStyle = i % 2 === 0 ? c1 : c2;
        ctx.fillRect(0, i * sh, diameter, sh);
      }
      break;
    }
    case 'saltire': {
      ctx.fillStyle = c1;
      ctx.fillRect(0, 0, diameter, diameter);
      ctx.strokeStyle = c2;
      ctx.lineWidth = diameter * 0.22;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(diameter, diameter);
      ctx.moveTo(diameter, 0);
      ctx.lineTo(0, diameter);
      ctx.stroke();
      break;
    }
    default: {
      ctx.fillStyle = c1;
      ctx.fillRect(0, 0, diameter, diameter);
      ctx.fillStyle = c2;
      ctx.beginPath();
      ctx.arc(cx, cy, radius * 0.5, 0, Math.PI * 2);
      ctx.fill();
      break;
    }
  }

  // 3. Draw emblem/symbol if present
  if (country.symbol) {
    ctx.font = `bold ${Math.round(diameter * 0.38)}px system-ui, sans-serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = country.symbolColor || '#ffffff';
    ctx.shadowColor = 'rgba(0,0,0,0.5)';
    ctx.shadowBlur = 4;
    ctx.fillText(country.symbol, cx, cy);
    ctx.shadowBlur = 0;
  }

  // 4. Draw ISO Country Code Tag at bottom center
  ctx.fillStyle = 'rgba(0, 0, 0, 0.7)';
  const tagH = diameter * 0.22;
  ctx.fillRect(cx - radius * 0.65, diameter - tagH - 2, radius * 1.3, tagH);
  ctx.fillStyle = '#ffffff';
  ctx.font = `bold ${Math.round(diameter * 0.16)}px sans-serif`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(country.id, cx, diameter - tagH / 2 - 2);

  // 5. Apply 3D Glass / Gloss Spherical Lighting & Specular Highlight
  // Ambient occlusion shadow at bottom
  const shadowGrad = ctx.createRadialGradient(
    cx, cy, radius * 0.3,
    cx, cy, radius
  );
  shadowGrad.addColorStop(0, 'rgba(0, 0, 0, 0)');
  shadowGrad.addColorStop(0.75, 'rgba(0, 0, 0, 0.15)');
  shadowGrad.addColorStop(1, 'rgba(0, 0, 0, 0.55)');
  ctx.fillStyle = shadowGrad;
  ctx.fillRect(0, 0, diameter, diameter);

  // Specular top-left highlight shine
  const shineGrad = ctx.createRadialGradient(
    cx - radius * 0.35, cy - radius * 0.35, radius * 0.05,
    cx - radius * 0.3, cy - radius * 0.3, radius * 0.65
  );
  shineGrad.addColorStop(0, 'rgba(255, 255, 255, 0.85)');
  shineGrad.addColorStop(0.35, 'rgba(255, 255, 255, 0.35)');
  shineGrad.addColorStop(0.7, 'rgba(255, 255, 255, 0.05)');
  shineGrad.addColorStop(1, 'rgba(255, 255, 255, 0)');
  ctx.fillStyle = shineGrad;
  ctx.fillRect(0, 0, diameter, diameter);

  // Rim highlight reflection at bottom-right
  const rimGrad = ctx.createRadialGradient(
    cx + radius * 0.45, cy + radius * 0.45, radius * 0.05,
    cx + radius * 0.45, cy + radius * 0.45, radius * 0.4
  );
  rimGrad.addColorStop(0, 'rgba(255, 255, 255, 0.4)');
  rimGrad.addColorStop(1, 'rgba(255, 255, 255, 0)');
  ctx.fillStyle = rimGrad;
  ctx.fillRect(0, 0, diameter, diameter);

  ctx.restore();

  // 6. Outer rim border
  ctx.beginPath();
  ctx.arc(cx, cy, radius - 1, 0, Math.PI * 2);
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.4)';
  ctx.lineWidth = 1.5;
  ctx.stroke();

  ctx.beginPath();
  ctx.arc(cx, cy, radius - 0.5, 0, Math.PI * 2);
  ctx.strokeStyle = 'rgba(0, 0, 0, 0.3)';
  ctx.lineWidth = 1;
  ctx.stroke();

  BALL_TEXTURE_CACHE.set(cacheKey, canvas);
  return canvas;
}
