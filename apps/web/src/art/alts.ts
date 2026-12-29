/* eslint-disable */
// Alternative pictures. A word is met with its main picture; later questions rotate these in,
// and the intro and hint cards let you browse them. Same flat style as pictures.ts: light from
// the top-left, a darker plane on the right, a soft ground shadow. Trusted constant strings.
import { JP, ball, bust, oval, point, sh, sleeve, turn } from './kit';
import { D, HP, IC, KILI, VAR } from './pictures';

const g = (x: number, y: number, k: number, body: string) => `<g transform="translate(${x} ${y}) scale(${k})">${body}</g>`;
/** Swap colours in a picture string (for recoloured people and food). */
const recolor = (s: string, m: Record<string, string>) => Object.entries(m).reduce((a, [f, t]) => a.split(f).join(t), s);

/* suno: sun, light */
D.sunset =
  '<path d="M50 24v-12M27 34l-8-8.5M73 34l8-8.5M15 54L5 50M85 54l10-4" stroke="#ff9f1c" stroke-width="5" stroke-linecap="round"/><path d="M25 64a25 25 0 0 1 50 0z" fill="#ff9f1c"/><path d="M32 64a18 18 0 0 1 36 0z" fill="#ffc93c"/>' +
  '<path d="M4 63h92v21a8 8 0 0 1-8 8H12a8 8 0 0 1-8-8z" fill="#3aa0ff"/><path d="M4 78q11.5-5 23 0t23 0 23 0 23 0v6a8 8 0 0 1-8 8H12a8 8 0 0 1-8-8z" fill="#1f78d6"/><path d="M33 70h34M40 78h20M45 86h10" stroke="#ffc93c" stroke-width="3.5" stroke-linecap="round"/>';
D.candle =
  sh(50, 26) +
  '<circle cx="50" cy="26" r="23" fill="#ffd23f" opacity=".28"/><path d="M37 45a3 3 0 0 1 3-3h20a3 3 0 0 1 3 3v43H37z" fill="#fff6d6"/><path d="M55 42h5a3 3 0 0 1 3 3v43h-8z" fill="#ecd9b0"/>' +
  '<path d="M37 45a3 3 0 0 1 3-3h20a3 3 0 0 1 3 3v3a3 3 0 0 1-6 0 3 3 0 0 0-6 0v9a3.5 3.5 0 0 1-7 0v-7a3.5 3.5 0 0 0-7 0z" fill="#fff" /><path d="M50 43v-8" stroke="#2a1636" stroke-width="2.5" stroke-linecap="round"/>' +
  '<path d="M50 9c-7 9-10 15-10 19.5a10 10 0 0 0 20 0C60 24 57 18 50 9z" fill="#ffab2e"/><path d="M50 20c-4 6-5.5 8.5-5.5 11a5.5 5.5 0 0 0 11 0c0-2.5-1.5-5-5.5-11z" fill="#ffe58a"/>' +
  '<path d="M25 84h50l-3 5a4 4 0 0 1-3.5 2h-37a4 4 0 0 1-3.5-2z" fill="#8f7fa3"/><path d="M63 84h12l-3 5a4 4 0 0 1-3.5 2H60z" fill="#6f5f84"/>';

/* telo: water */
D.wave =
  '<path d="M5 60C13 58 19 50 24 40C32 23 48 13 65 17C80 20 88 32 85 44C81 37 73 35 67 39C59 44 61 56 71 62C79 67 88 66 95 62V84a8 8 0 0 1-8 8H13a8 8 0 0 1-8-8z" fill="#3aa0ff"/>' +
  '<path d="M34 84C33 52 45 30 62 26C70 24 78 27 82 33C76 30 69 31 64 35C55 42 58 60 72 84z" fill="#1f78d6"/>' +
  '<path d="M24 40C32 23 48 13 65 17C80 20 88 32 85 44" stroke="#a9dcff" stroke-width="5.5" fill="none" stroke-linecap="round"/><circle cx="92" cy="30" r="2.8" fill="#5bb8ff"/><circle cx="86" cy="18" r="2" fill="#5bb8ff"/><circle cx="93" cy="42" r="1.8" fill="#5bb8ff"/>' +
  '<path d="M5 73q11.25-7 22.5 0t22.5 0 22.5 0T95 73V84a8 8 0 0 1-8 8H13a8 8 0 0 1-8-8z" fill="#1f78d6"/><path d="M5 73q11.25-7 22.5 0t22.5 0 22.5 0T95 73" stroke="#a9dcff" stroke-width="3" fill="none"/>';
const drop = (x: number, y: number) => `<path d="M${x} ${y}c-3.8 5.5-5 8-5 10.5a5 5 0 0 0 10 0c0-2.5-1.2-5-5-10.5z" fill="#3aa0ff"/>`;
D.rain =
  '<path d="M26 54a16 16 0 0 1-2.5-31.8A22 22 0 0 1 65 17.5 18.5 18.5 0 0 1 75 54z" fill="#a3b4c6"/><path d="M26 47a13 13 0 0 1-1-24.5A22 22 0 0 1 62 14.5C68 20 66 28 70 33C73 38 72 47 66 47z" fill="#c3d2e0"/>' +
  drop(28, 60) + drop(50, 60) + drop(72, 60) + drop(39, 76) + drop(61, 76);

/* tomo: building, home */
D.hut =
  sh(50, 32) +
  '<path d="M22 48h56v41a2 2 0 0 1-2 2H24a2 2 0 0 1-2-2z" fill="#f0d9a8"/><path d="M56 48h22v41a2 2 0 0 1-2 2H56z" fill="#d9bc84"/><path d="M40 91V69a7.5 7.5 0 0 1 15 0v22z" fill="#6b4226"/>' +
  '<path d="M50 15L89 53H11z" fill="#e3a417" stroke="#e3a417" stroke-width="4" stroke-linejoin="round"/><path d="M50 15L89 53H64z" fill="#b9801a" stroke="#b9801a" stroke-width="4" stroke-linejoin="round"/>' +
  '<path d="M43 29L22 50M47 34L36 50M50 40L49 50" stroke="#c48a10" stroke-width="2.8" stroke-linecap="round"/><path d="M56 29L79 50M58 38L69 50" stroke="#966412" stroke-width="2.8" stroke-linecap="round"/>';

/* waso: birds in general */
D.duck =
  '<path d="M26 53C32 48 46 53 57 53C68 53 76 49 82 41C90 54 86 84 60 84H40C26 84 18 74 20 64C21 59 23 56 26 53z" fill="#ffd23f"/><path d="M82 41C90 54 86 84 60 84H52C70 80 78 62 82 41z" fill="#f4b400"/>' +
  '<path d="M44 61C54 56 68 57 75 61C71 73 52 76 44 61z" fill="#e3a417"/>' +
  '<path d="M23 34C14 34 9 37 8 41C12 45 20 45 26 43z" fill="#ff9f1c"/><path d="M8 41C14 41.5 20 41 26 39" stroke="#d97706" stroke-width="1.6" fill="none" stroke-linecap="round"/>' +
  ball(35, 38, 15, '#ffd23f', '#f9c21a') +
  '<circle cx="31" cy="35" r="2.7" fill="#2a1636"/><circle cx="30.2" cy="34.2" r=".9" fill="#fff"/>' +
  '<path d="M5 80q11.25-7 22.5 0t22.5 0 22.5 0T95 80v6a6 6 0 0 1-6 6H11a6 6 0 0 1-6-6z" fill="#3aa0ff"/><path d="M5 80q11.25-7 22.5 0t22.5 0 22.5 0T95 80" stroke="#8accff" stroke-width="3" fill="none"/>';
D.owl =
  sh(50, 20) +
  '<path d="M27 36L28 13L48 24zM73 36L72 13L52 24z" fill="#9a6a3e" stroke="#9a6a3e" stroke-width="3" stroke-linejoin="round"/><path d="M73 36L72 13L52 24z" fill="#7d5430" stroke="#7d5430" stroke-width="3" stroke-linejoin="round"/>' +
  oval(50, 54, 26, 35, '#9a6a3e', '#7d5430') +
  '<path d="M24 50C20 62 24 76 33 82C36 70 33 58 24 50z" fill="#7d5430"/><path d="M76 50C80 62 76 76 67 82C64 70 67 58 76 50z" fill="#5f3e22"/>' +
  '<ellipse cx="50" cy="69" rx="14" ry="17" fill="#e8cfa6"/><path d="M41 64l3 3 3-3M53 64l3 3 3-3M47 72l3 3 3-3M42 78l2.5 2.5 2.5-2.5M53 78l2.5 2.5 2.5-2.5" stroke="#9a6a3e" stroke-width="2" fill="none" stroke-linecap="round" stroke-linejoin="round"/>' +
  '<circle cx="39" cy="40" r="11.5" fill="#fff"/><circle cx="61" cy="40" r="11.5" fill="#fff"/><circle cx="40" cy="40" r="6" fill="#2a1636"/><circle cx="60" cy="40" r="6" fill="#2a1636"/><circle cx="38" cy="38" r="1.9" fill="#fff"/><circle cx="58" cy="38" r="1.9" fill="#fff"/><path d="M45.5 47h9L50 55.5z" fill="#ff9f1c" stroke="#ff9f1c" stroke-width="1.5" stroke-linejoin="round"/>' +
  '<path d="M37 89v2M41 89v2.5M45 89v2M55 89v2M59 89v2.5M63 89v2" stroke="#ff9f1c" stroke-width="3.5" stroke-linecap="round"/>';
D.flyer =
  sh(52, 15) +
  '<path d="M46 50C38 34 44 14 62 5C66 22 64 38 58 52z" fill="#d63f48"/>' +
  '<path d="M68 54L93 44L89 54L94 61L70 64z" fill="#b8302f" stroke="#b8302f" stroke-width="2" stroke-linejoin="round"/><path d="M20 47L6 52L20 56z" fill="#ff9f1c" stroke="#ff9f1c" stroke-width="1.5" stroke-linejoin="round"/>' +
  '<path d="M30 39C39 39 42 45 50 46C64 47 74 50 78 58C72 70 58 74 45 72C30 70 19 62 19 51C19 44 23 39 30 39z" fill="#ff5a5f"/><path d="M25 61C32 69 44 73 57 71C52 63 38 60 25 61z" fill="#ffd3c4"/>' +
  '<path d="M44 56C52 40 68 30 86 31C82 47 68 60 52 62C48 62 44 60 44 56z" fill="#ff8a8d"/><path d="M52 57C62 53 72 44 77 37M50 51C57 48 63 43 67 38" stroke="#e0575c" stroke-width="2.5" fill="none" stroke-linecap="round"/>' +
  '<circle cx="29" cy="49" r="2.7" fill="#2a1636"/><circle cx="28.2" cy="48.2" r=".9" fill="#fff"/>';

/* lape: sleep */
D.bed =
  sh(50, 44) +
  '<rect x="6" y="38" width="8" height="53" rx="3" fill="#8a5a3b"/><rect x="86" y="54" width="8" height="37" rx="3" fill="#6b4226"/><path d="M12 72h76v12H12z" fill="#8a5a3b"/><path d="M66 72h22v12H66z" fill="#6b4226"/>' +
  '<rect x="13" y="63" width="74" height="12" rx="4" fill="#fff"/><path d="M14 70h72v1a4 4 0 0 1-4 4H18a4 4 0 0 1-4-4z" fill="#dfe6ef"/><rect x="15" y="53" width="28" height="13" rx="6.5" fill="#fff" stroke="#d5dde8" stroke-width="1.5"/>' +
  '<circle cx="31" cy="48" r="11.5" fill="#f2b38a"/><path d="M31 36.5a11.5 11.5 0 0 1 0 23a8 11.5 0 0 0 0-23z" fill="#dd9468"/><path d="M19.5 49C16 38 24 33.5 31 33.5S45 38 42.5 48C41 44 39 42 37 41C31 43.5 25 43 22 42C20 44 19.5 46 19.5 49z" fill="#2a1636"/>' +
  '<path d="M23.5 49.5q2.5 2 5 0M33.5 49.5q2.5 2 5 0M29 54.5q2 1.5 4 0" stroke="#2a1636" stroke-width="1.7" fill="none" stroke-linecap="round"/>' +
  '<path d="M39 60C48 53 60 57 68 57C78 57 87 58 87 66V77H39z" fill="#3aa0ff"/><path d="M68 57C78 57 87 58 87 66V77H70C74 70 73 62 68 57z" fill="#1f78d6"/><path d="M39 60C43 57 46 56 50 55.5V77H39z" fill="#a9dcff"/>' +
  '<g font-weight="700" fill="#2a1636" font-family="Fredoka,sans-serif"><text x="50" y="43" font-size="22">z</text><text x="65" y="27" font-size="17">z</text></g>';

/* pona and ike: thumbs, a rotten apple */
const THUMB =
  '<path d="M34 50C43 43 46 33 46 19a7 7 0 0 1 14 0C60 31 57 39 54 48L58 84H42C36 84 34 82 30 80V53z" fill="#f2b38a"/>' +
  [46, 56, 66, 76].map((y, i) => `<rect x="48" y="${y}" width="${[38, 40, 38, 33][i]}" height="10.5" rx="5.25" fill="#f2b38a"/><path d="M${[80, 82, 80, 75][i]} ${y}h.75a5.25 5.25 0 0 1 0 10.5h-9q7-4 8.25-10.5z" fill="#dd9468"/>`).join('') +
  '<path d="M57 56.25H80M57 66.25H80M57 76.25H76" stroke="#dd9468" stroke-width="1.8" stroke-linecap="round"/>' +
  '<rect x="10" y="47" width="22" height="42" rx="4" fill="#3aa0ff"/><path d="M23 47h5a4 4 0 0 1 4 4v34a4 4 0 0 1-4 4h-5z" fill="#1f78d6"/>';
D.thumbup = THUMB;
D.thumbdown = `<g transform="matrix(1 0 0 -1 0 100)">${THUMB.split('#3aa0ff').join('#a48fb8').split('#1f78d6').join('#8a73a0')}</g>`;
D.rotten =
  recolor(KILI, { '#e8423f': '#a3864a', '#b8302f': '#7f6534', '#3cb371': '#8f9a5a' }) +
  '<circle cx="35" cy="66" r="5.5" fill="#6b4c22"/><circle cx="55" cy="74" r="4" fill="#5a3f1b"/><circle cx="45" cy="44" r="3" fill="#6b4c22"/><circle cx="24" cy="56" r="2" fill="#6b4c22"/>' +
  '<ellipse cx="64" cy="54" rx="6" ry="5.5" fill="#3a2610"/><path d="M64 54q9-9 13 0t11-5" stroke="#6fb544" stroke-width="7" fill="none" stroke-linecap="round"/><path d="M64 54q9-9 13 0t11-5" stroke="#9bd36a" stroke-width="5" fill="none" stroke-linecap="round"/><circle cx="88.5" cy="48.5" r="1.2" fill="#2a1636"/>';

/* suli and lili: a big and a small one, like the main pictures */
const sizes = (body: string, bigFirst: boolean) =>
  `<g${bigFirst ? ' opacity=".3"' : ''} transform="translate(2 55.8) scale(.4)">${body}</g><g${bigFirst ? '' : ' opacity=".3"'} transform="translate(28 24) scale(.74)">${body}</g>`;
D.suliTree = sizes(D.tree, true);
D.suliTomo = sizes(D.tomo, true);
D.liliTree = sizes(D.tree, false);
D.liliTomo = sizes(D.tomo, false);

/* mi and sina: other people */
D.mi2 = recolor(D.mi, { '#ff5a5f': '#3cb371', '#d63f48': '#2a9157', '#f2b38a': '#c68a5e', '#dd9468': '#a86f47' });
D.sina2 = recolor(D.sina, { '#3aa0ff': '#ffc93c', '#1f78d6': '#e3a417', '#f2b38a': '#8d5a3b', '#dd9468': '#6e4429', '#ff5a5f': '#8e5bd0', '#d63f48': '#6f3fb3' });

/* jan: more people for the grid */
D.jan5 = JP('#ff9f1c', '#e8820a', '#8d5a3b', '#6e4429', '#2a1636', 1);
D.jan6 = JP('#3cb371', '#2a9157', '#f6c9a6', '#e0a880', '#e3a417');
D.jan7 = g(14, 26, 0.72, JP('#ff8fb1', '#e0668c', '#c68a5e', '#a86f47', '#2a1636', 1));
D.jan8 = JP('#5c6170', '#3f4350', '#f2b38a', '#dd9468', '#d6cfe0');

/* ma: land, the world */
D.globe =
  ball(50, 50, 40, '#3aa0ff', '#1f78d6') +
  '<path d="M17 28C23 18 35 11.5 47 10.5C53 13 52 19 46 20C51 24 50 30 44 32C40 34 38 38 38 42C34 42 33 38 29 38C28 42 34 44 34 48C27 47 17 39 17 28z" fill="#3cb371"/>' +
  '<path d="M37 50C44 47 53 51 58 57C61 63 52 67 50 74C48 81 44 85 41 82C40 74 41 69 36 64C33 59 33 53 37 50z" fill="#3cb371"/>' +
  '<path d="M68 15C78 20 86 30 89 41C84 41 82 36 77 37C72 38 68 34 70 29C66 26 64 18 68 15z" fill="#2f9e60"/><path d="M90 52C89 63 84 73 76 80C71 75 75 69 71 63C67 58 70 50 76 49C81 48 86 53 90 52z" fill="#2f9e60"/>' +
  '<ellipse cx="29" cy="25" rx="7" ry="4.5" fill="#fff" opacity=".3" transform="rotate(-42 29 25)"/>';
D.island =
  '<path d="M4 72h92v12a8 8 0 0 1-8 8H12a8 8 0 0 1-8-8z" fill="#5bb8ff"/><path d="M12 79C22 60 74 58 88 79z" fill="#ffd98a"/><path d="M60 64.5C73 66 83 71 88 79H66C67 73 65 68 60 64.5z" fill="#f0c060"/>' +
  '<path d="M4 81q11.5-6 23 0t23 0 23 0 23 0v3a8 8 0 0 1-8 8H12a8 8 0 0 1-8-8z" fill="#3aa0ff"/>' +
  '<path d="M43 71Q44 46 57 27" stroke="#8a5a3b" stroke-width="6.5" fill="none" stroke-linecap="round"/><path d="M44 60l5 1.5M46 51l5 2M49 42l5 2.5" stroke="#6b4226" stroke-width="2" stroke-linecap="round"/>' +
  '<path d="M58 27C54 15 36 11 22 21C34 20 46 25 58 27z" fill="#3cb371"/><path d="M58 27C46 24 32 32 29 48C38 38 48 34 58 27z" fill="#3cb371"/><path d="M58 27C58 15 70 5 86 9C76 13 68 20 58 27z" fill="#3cb371"/><path d="M58 27C68 18 86 21 93 34C82 29 70 29 58 27z" fill="#2f9e60"/><path d="M58 27C70 28 80 38 79 52C72 42 66 36 58 27z" fill="#2f9e60"/>' +
  '<circle cx="54" cy="31" r="3.6" fill="#8a5a3b"/><circle cx="61" cy="32" r="3.6" fill="#6b4226"/>';

/* sona: knowing */
D.book =
  sh(50, 36) +
  '<path d="M6 30v54c14-4 30-4 44 4 14-8 30-8 44-4V30z" fill="#3aa0ff"/>' +
  '<path d="M50 30C40 22 22 22 10 26v52c12-4 30-4 40 4z" fill="#fff"/><path d="M50 30c10-8 28-8 40-4v52c-12-4-30-4-40 4z" fill="#eaf6ff"/>' +
  '<path d="M18 38c8-2 16-2 24 2M18 48c8-2 16-2 24 2M18 58c8-2 16-2 24 2M58 40c8-4 16-4 24-2M58 50c8-4 16-4 24-2M58 60c8-4 16-4 24-2" stroke="#8f7fa3" stroke-width="2.5" stroke-linecap="round" fill="none"/>';

/* ala: no */
D.shake =
  ball(50, 50, 30, '#c3b1d4', '#a48fb8') +
  '<circle cx="40" cy="46" r="3.8" fill="#2a1636"/><circle cx="60" cy="46" r="3.8" fill="#2a1636"/><path d="M40 62h20" stroke="#2a1636" stroke-width="4" stroke-linecap="round"/>' +
  '<path d="M14 37q-6 13 0 26M6 31q-7 19 0 38M86 37q6 13 0 26M94 31q7 19 0 38" stroke="#ff5a5f" stroke-width="4" fill="none" stroke-linecap="round"/>';

/* pana: give, send */
D.gift =
  '<path d="M60 24C54 10 40 12 44 19C47 24 54 24 60 24z" fill="#ffc93c"/><path d="M60 24C66 10 80 12 76 19C73 24 66 24 60 24z" fill="#ffab2e"/>' +
  '<rect x="40" y="31" width="40" height="33" rx="2.5" fill="#8e5bd0"/><path d="M66 31h11.5a2.5 2.5 0 0 1 2.5 2.5v28a2.5 2.5 0 0 1-2.5 2.5H66z" fill="#6f3fb3"/><path d="M40 33h40v4H40z" fill="#5a319a"/><rect x="36" y="23" width="48" height="11" rx="2.5" fill="#a06fe0"/><path d="M66 23h15.5a2.5 2.5 0 0 1 2.5 2.5v6a2.5 2.5 0 0 1-2.5 2.5H66z" fill="#8350c6"/><path d="M56 23h8v41h-8z" fill="#ffc93c"/><path d="M61 23h3v41h-3z" fill="#ffab2e"/>' +
  '<path d="M16 62H33C40 62 43 64 48 64H89a5 5 0 0 1 0 10H68C62 82 52 86 40 84H16z" fill="#f2b38a"/><path d="M93.5 71a5 5 0 0 1-4.5 3H68C62 82 52 86 40 84H16V79C40 82 56 79 64 71z" fill="#dd9468"/>' +
  '<path d="M44 73C49 71 52 67 58 67.5" stroke="#dd9468" stroke-width="8.5" fill="none" stroke-linecap="round"/><path d="M42 72C48 70 52 66 58 66.5" stroke="#f2b38a" stroke-width="7" fill="none" stroke-linecap="round"/>' +
  '<rect x="3" y="57" width="19" height="33" rx="4" fill="#3aa0ff"/><path d="M14 57h4a4 4 0 0 1 4 4v25a4 4 0 0 1-4 4h-4z" fill="#1f78d6"/>';
D.mail =
  '<path d="M9 40h15M4 54h20M11 68h13" stroke="#8f7fa3" stroke-width="4.5" stroke-linecap="round"/>' +
  '<rect x="32" y="28" width="62" height="48" rx="5" fill="#fff" stroke="#2a1636" stroke-width="4"/><path d="M34 73L55 52M92 73L71 52" stroke="#c9c3cf" stroke-width="3"/><path d="M33 31L60 55.5a4.5 4.5 0 0 0 6 0L93 31a4 4 0 0 0-3-3H36a4 4 0 0 0-3 3z" fill="#d5efff" stroke="#2a1636" stroke-width="4" stroke-linejoin="round"/>' +
  ball(63, 53, 7.5, '#ff5a5f', '#d63f48');

/* nimi: word, name */
D.label =
  '<path d="M34 5L50 29L66 5" stroke="#8f7fa3" stroke-width="4" fill="none" stroke-linecap="round" stroke-linejoin="round"/><rect x="44" y="21" width="12" height="13" rx="3" fill="#6f5f84"/>' +
  '<rect x="11" y="29" width="78" height="58" rx="8" fill="#ff5a5f"/><path d="M72 29h9a8 8 0 0 1 8 8v42a8 8 0 0 1-8 8h-9C77 70 77 46 72 29z" fill="#d63f48"/><rect x="42" y="34" width="16" height="4.5" rx="2.25" fill="#fff"/>' +
  '<rect x="18" y="45" width="64" height="35" rx="4" fill="#fff"/><circle cx="33" cy="57.5" r="5.5" fill="#f2b38a"/><path d="M23 75a10 9 0 0 1 20 0z" fill="#3aa0ff"/><path d="M51 57h24M51 68h15" stroke="#2a1636" stroke-width="4.5" stroke-linecap="round"/>';

D.abc = HP.nimi;

/* pali: work, make */
D.hammer =
  sh(50, 43) +
  '<rect x="6" y="75" width="88" height="16" rx="3" fill="#c4874f"/><path d="M70 75h21a3 3 0 0 1 3 3v10a3 3 0 0 1-3 3H70z" fill="#a0673f"/><path d="M14 83h22M44 86h18" stroke="#a0673f" stroke-width="2" stroke-linecap="round"/>' +
  '<path d="M29 58h5v18h-5z" fill="#9aa0ad"/><rect x="23" y="54" width="17" height="5.5" rx="2" fill="#7a7f8c"/>' +
  // Raised over the nail, about to come down.
  '<g transform="translate(6 -3) rotate(-32 50 32)"><rect x="46" y="28" width="9.5" height="46" rx="4" fill="#8a5a3b"/><path d="M51 28h4.5v42a4 4 0 0 1-4 4H51z" fill="#6b4226"/>' +
  '<rect x="28" y="12" width="42" height="19" rx="3.5" fill="#7a7f8c"/><path d="M31.5 12h35a3.5 3.5 0 0 1 3.5 3.5V19H28v-3.5a3.5 3.5 0 0 1 3.5-3.5z" fill="#9aa0ad"/><path d="M28 15.5a3.5 3.5 0 0 1 3.5-3.5H35v19h-3.5a3.5 3.5 0 0 1-3.5-3.5z" fill="#5c6170"/></g>' +
  '<path d="M14 58l-7-3M17 49l-5-6M48 58l7-3" stroke="#ffab2e" stroke-width="3.5" stroke-linecap="round"/>';

/* toki: talk */
D.chat =
  '<path d="M12 12h46a7 7 0 0 1 7 7v24a7 7 0 0 1-7 7H33L21 60.5a1.8 1.8 0 0 1-3-1.3V50h-6a7 7 0 0 1-7-7V19a7 7 0 0 1 7-7z" fill="#5bb8ff"/><circle cx="21" cy="29" r="4" fill="#fff"/><circle cx="34" cy="29" r="4" fill="#fff"/><circle cx="47" cy="29" r="4" fill="#fff"/>' +
  '<path d="M42 41h46a7 7 0 0 1 7 7v24a7 7 0 0 1-7 7h-6v9.2a1.8 1.8 0 0 1-3 1.3L67 79H42a7 7 0 0 1-7-7V48a7 7 0 0 1 7-7z" fill="#ff8fb1" stroke="#eaf6ff" stroke-width="3" paint-order="stroke"/><path d="M85 41h3a7 7 0 0 1 7 7v24a7 7 0 0 1-7 7h-3C89 66 89 54 85 41z" fill="#e0668c"/><circle cx="52" cy="60" r="4" fill="#fff"/><circle cx="65" cy="60" r="4" fill="#fff"/><circle cx="78" cy="60" r="4" fill="#fff"/>';

/* nasin: way, road */
D.signpost =
  sh(50, 16) +
  '<path d="M46 10a3 3 0 0 1 3-3h2a3 3 0 0 1 3 3v81h-8z" fill="#8a5a3b"/><path d="M50 7h1a3 3 0 0 1 3 3v81h-4z" fill="#6b4226"/>' +
  '<path d="M20 17h54l12 10.5L74 38H20z" fill="#ffc93c" stroke="#ffc93c" stroke-width="4" stroke-linejoin="round"/><path d="M20 32h60.7L74 38H20z" fill="#e3a417" stroke="#e3a417" stroke-width="4" stroke-linejoin="round"/>' +
  '<path d="M80 47H26L14 57.5 26 68h54z" fill="#3aa0ff" stroke="#3aa0ff" stroke-width="4" stroke-linejoin="round"/><path d="M80 62H19.3L26 68h54z" fill="#1f78d6" stroke="#1f78d6" stroke-width="4" stroke-linejoin="round"/>';
D.trail =
  '<path d="M27 80C44 72 70 84 66 64S36 46 48 34Q55 28 67 37" stroke="#8f7fa3" stroke-width="5" stroke-dasharray=".1 9.5" stroke-linecap="round" fill="none"/>' +
  '<circle cx="16" cy="84" r="9" fill="#3cb371"/><circle cx="16" cy="84" r="4" fill="#fff"/>' +
  sh(79, 7, 46) +
  '<path d="M79 46C69 33 65 27 65 20a14 14 0 0 1 28 0c0 7-4 13-14 26z" fill="#ff5a5f"/><path d="M79 6a14 14 0 0 1 14 14c0 7-4 13-14 26C84 33 87 27 87 20S84 8 79 6z" fill="#d63f48"/><circle cx="79" cy="20" r="5.5" fill="#fff"/>';

/* sin: new, again */
D.loop = turn(50, 50, 31, 10, 192, 312, '#3cb371') + turn(50, 50, 31, 10, 12, 132, '#2f9e60');

/* moku: food */
D.fish =
  sh(50, 32, 88) +
  '<ellipse cx="50" cy="70" rx="45" ry="18" fill="#b5cfe6"/><ellipse cx="50" cy="67" rx="45" ry="18" fill="#fff"/><ellipse cx="50" cy="67" rx="35" ry="12" fill="#e3eef8"/>' +
  '<path d="M40 44C46 34 56 34 62 40L58 50z" fill="#d97706"/><path d="M14 58C24 39 52 37 68 55L84 43C81 53 81 64 84 74L68 62C52 79 24 77 14 58z" fill="#ff9f1c" stroke="#ff9f1c" stroke-width="2" stroke-linejoin="round"/><path d="M14 58C30 66 50 66 68 58.5L82 60C82 65 82.5 70 84 74L68 62C52 79 24 77 14 58z" fill="#e8820a" stroke="#e8820a" stroke-width="2" stroke-linejoin="round"/>' +
  '<path d="M37 46q6 12 0 24" stroke="#c46a08" stroke-width="2.5" fill="none" stroke-linecap="round"/><path d="M48 52q3.5 3.5 0 7M57 52q3.5 3.5 0 7" stroke="#c46a08" stroke-width="2.2" fill="none" stroke-linecap="round"/><circle cx="27" cy="54" r="3" fill="#2a1636"/><circle cx="26" cy="53" r="1" fill="#fff"/>';
D.cheese =
  sh(51, 38) +
  '<path d="M12 57L63 28a4 4 0 0 1 5 1L89 57z" fill="#ffe08a" stroke="#ffe08a" stroke-width="2" stroke-linejoin="round"/><path d="M11 57h53v34H14a3 3 0 0 1-3-3z" fill="#ffd23f"/><path d="M64 57h26v31a3 3 0 0 1-3 3H64z" fill="#e8b51f"/>' +
  '<circle cx="28" cy="73" r="6.5" fill="#e8b51f"/><path d="M28 66.5a6.5 6.5 0 0 1 0 13q4-6.5 0-13z" fill="#d49c10"/><circle cx="48" cy="82" r="4" fill="#e8b51f"/><circle cx="50" cy="66" r="3.5" fill="#e8b51f"/><ellipse cx="60" cy="43" rx="6" ry="3" fill="#f0bd23"/><ellipse cx="42" cy="51" rx="4" ry="2" fill="#f0bd23"/><path d="M90 70a5 5 0 0 0 0 10z" fill="#c48a10"/>';
D.mug =
  sh(46, 26) +
  '<path d="M38 27q-5-6 0-11t0-11M53 27q-5-6 0-11t0-11" stroke="#2a1636" stroke-width="3" fill="none" stroke-linecap="round" opacity=".3"/>' +
  '<path d="M68 48h7a12 12 0 0 1 0 26h-8" stroke="#1f78d6" stroke-width="7" fill="none"/>' +
  '<path d="M21 40V81a10 10 0 0 0 10 10H60a10 10 0 0 0 10-10V40z" fill="#3aa0ff"/><path d="M60 40H70V81a10 10 0 0 1-10 10H54C61 80 62 60 60 40z" fill="#1f78d6"/>' +
  '<ellipse cx="45.5" cy="40" rx="24.5" ry="8" fill="#8accff"/><ellipse cx="45.5" cy="40.8" rx="20" ry="5.6" fill="#6b4226"/><path d="M28 39.5q8-3 17-3" stroke="#a0673f" stroke-width="2" fill="none" stroke-linecap="round"/>';
D.carrot =
  '<path d="M30 28C22 18 18 12 19 4C27 9 31 17 33 26zM33 27C31 15 35 7 43 3C44 12 40 20 36 28zM28 30C18 29 10 23 6 15C15 15 23 20 31 27z" fill="#3cb371" stroke="#3cb371" stroke-width="2" stroke-linejoin="round"/>' +
  '<path d="M27 29C36 20 52 23 57 33L89 87C91 93 87 96 82 92L28 49C20 43 21 35 27 29z" fill="#ff9f1c"/><path d="M57 33L89 87C91 93 87 96 82 92L55 70.5C62 60 63 46 57 33z" fill="#e8820a"/>' +
  '<path d="M36 47l9-6M50 41l7-4M50 61l10-7M68 74l7-5" stroke="#c46a08" stroke-width="3" stroke-linecap="round"/>';

/* kili: fruit */
D.pear =
  sh(50, 20) +
  '<path d="M50 24c-8 0-10 10-10 18 0 8-14 14-14 28a24 21 0 0 0 48 0c0-14-14-20-14-28 0-8-2-18-10-18z" fill="#b5d334"/>' +
  '<path d="M50 24c8 0 10 10 10 18 0 8 14 14 14 28a24 21 0 0 1-24 21c12-6 16-16 14-26-2-10-10-14-12-22-1-6 0-13-2-19z" fill="#93b021"/>' +
  '<path d="M50 26q0-10 5-15" stroke="#8a5a3b" stroke-width="4" fill="none" stroke-linecap="round"/><path d="M53 19C57 9 67 5 79 9C76 19 65 24 53 19z" fill="#3cb371"/><path d="M53 19C63 18 72 15 79 9C76 19 65 24 53 19z" fill="#2f9e60"/>' +
  '<ellipse cx="38" cy="66" rx="4" ry="8" fill="#fff" opacity=".45" transform="rotate(20 38 66)"/>';
D.cherry =
  sh(31, 13) + sh(69, 13) +
  '<path d="M31 60Q38 32 57 12M69 60Q66 34 57 12" stroke="#2f9e60" stroke-width="4" fill="none" stroke-linecap="round"/><path d="M57 14C62 3 77 2 90 10C82 21 67 23 57 14z" fill="#3cb371"/><path d="M57 14C68 15 80 14 90 10C82 21 67 23 57 14z" fill="#2f9e60"/>' +
  ball(31, 74, 17, '#e23b56', '#b3243e') + ball(69, 74, 17, '#e23b56', '#b3243e') +
  '<path d="M27 60q4 3 8 0M65 60q4 3 8 0" stroke="#8f1a30" stroke-width="2.2" fill="none" stroke-linecap="round"/><circle cx="24" cy="68" r="3.8" fill="#fff" opacity=".6"/><circle cx="62" cy="68" r="3.8" fill="#fff" opacity=".6"/>';
D.melon =
  sh(50, 20) +
  '<path d="M6 46H94a44 44 0 0 1-88 0z" fill="#3cb371"/><path d="M70 46H94a44 44 0 0 1-44 44C66 82 74 64 70 46z" fill="#2f9e60"/><path d="M12 46h76a38 38 0 0 1-76 0z" fill="#eaffd6"/><path d="M17 46h66a33 33 0 0 1-66 0z" fill="#ff5a5f"/>' +
  '<path d="M65 46h18a33 33 0 0 1-27 32.4C66 70 68 58 65 46z" fill="#e23b46"/>' +
  [[29, 54], [43, 54], [57, 54], [71, 54], [36, 64], [50, 64], [64, 64], [50, 73]].map(([x, y]) => `<ellipse cx="${x}" cy="${y}" rx="1.9" ry="3" fill="#2a1636"/>`).join('');
D.strawberry =
  sh(50, 12) +
  '<path d="M50 91C28 80 14 56 19 40c4-11 19-13 31-7 12-6 27-4 31 7 5 16-9 40-31 51z" fill="#ff4b5c"/><path d="M50 33c12-6 27-4 31 7 5 16-9 40-31 51 14-16 19-34 15-50-2-7-7-9-15-8z" fill="#d6304a"/>' +
  [[33, 50], [48, 52], [64, 52], [40, 63], [56, 65], [48, 77], [27, 60], [71, 63]].map(([x, y]) => `<ellipse cx="${x}" cy="${y}" rx="1.7" ry="2.6" fill="#ffe58a"/>`).join('') +
  '<path d="M50 34V20" stroke="#24834f" stroke-width="4" stroke-linecap="round"/><path d="M50 30C43 19 30 17 20 24C28 25 33 27 36 31C30 33 27 37 26 43C35 38 43 38 50 44C57 38 65 38 74 43C73 37 70 33 64 31C67 27 72 25 80 24C70 17 57 19 50 30z" fill="#3cb371"/><path d="M50 30C57 19 70 17 80 24C72 25 67 27 64 31C70 33 73 37 74 43C65 38 57 38 50 44z" fill="#2f9e60"/>';

/* soweli: animals */
D.cow =
  sh(55, 34) +
  '<path d="M88 54q8 8 3 22" stroke="#c9c3cf" stroke-width="3.5" fill="none" stroke-linecap="round"/><ellipse cx="91" cy="78" rx="3" ry="4.5" fill="#2a1636"/>' +
  '<path d="M46 72h9v16a3 3 0 0 1-3 3h-6zM66 72h9v16a3 3 0 0 1-3 3h-6z" fill="#b9acc8"/><ellipse cx="67" cy="77" rx="8" ry="6" fill="#ffb3c1"/>' +
  '<path d="M36 46H76C86 46 91 52 91 61C91 72 86 79 76 79H46C38 79 33 73 33 64z" fill="#fff"/><path d="M76 46C86 46 91 52 91 61C91 72 86 79 76 79H68C80 72 82 58 76 46z" fill="#e0d9e8"/>' +
  '<path d="M35 70h10v18a3 3 0 0 1-3 3h-4a3 3 0 0 1-3-3z" fill="#fff"/><path d="M77 66h11v22a3 3 0 0 1-3 3h-5a3 3 0 0 1-3-3z" fill="#e0d9e8"/><path d="M35 86h10v2a3 3 0 0 1-3 3h-4a3 3 0 0 1-3-3zM77 86h11v2a3 3 0 0 1-3 3h-5a3 3 0 0 1-3-3z" fill="#5a4a66"/>' +
  '<path d="M54 46H69C70 54 66 60 60 59C54 58 52 52 54 46zM78 58C84 55 90 58 90 63C89 70 82 71 78 68C75 65 75 60 78 58z" fill="#2a1636"/>' +
  '<path d="M15 26Q8 20 11 12M37 26Q44 20 41 12" stroke="#e0c080" stroke-width="4.5" fill="none" stroke-linecap="round"/><path d="M14 33C8 29 4 30 2 34C5 39 10 40 15 38z" fill="#c9c3cf"/><path d="M38 33C44 29 48 30 50 34C47 39 42 40 37 38z" fill="#c9c3cf"/>' +
  '<path d="M26 22C35 22 40 28 40 36L38 54C37 62 32 65 26 65S15 62 14 54L12 36C12 28 17 22 26 22z" fill="#fff"/><path d="M26 22C35 22 40 28 40 36L38 54C37 62 32 65 26 65C33 56 35 32 26 22z" fill="#e0d9e8"/><path d="M27 22C36 22 41 29 40 38C35 43 28 40 27 32z" fill="#2a1636"/>' +
  '<ellipse cx="26" cy="57" rx="14" ry="9.5" fill="#ffb3c1"/><ellipse cx="21" cy="56" rx="1.9" ry="2.6" fill="#8a3a4e"/><ellipse cx="31" cy="56" rx="1.9" ry="2.6" fill="#8a3a4e"/><circle cx="19" cy="39" r="2.7" fill="#2a1636"/><circle cx="33.5" cy="37.5" r="2.7" fill="#fff"/><circle cx="33.5" cy="38" r="1.7" fill="#2a1636"/>';
D.bear =
  sh(50, 32) +
  oval(50, 69, 27, 22, '#8a5a3b', '#6b4226') +
  '<ellipse cx="50" cy="73" rx="14" ry="14.5" fill="#c4874f"/><path d="M27 60Q20 66 24 76" stroke="#7a4e31" stroke-width="10" fill="none" stroke-linecap="round"/><path d="M73 60Q80 66 76 76" stroke="#5a3620" stroke-width="10" fill="none" stroke-linecap="round"/>' +
  '<circle cx="32" cy="19" r="8.5" fill="#8a5a3b"/><circle cx="68" cy="19" r="8.5" fill="#6b4226"/><circle cx="32.5" cy="19.5" r="4.5" fill="#c4874f"/><circle cx="67.5" cy="19.5" r="4.5" fill="#a86d3c"/>' +
  oval(50, 34, 22, 21, '#8a5a3b', '#6b4226') +
  '<ellipse cx="50" cy="42" rx="10.5" ry="8.5" fill="#c4874f"/><ellipse cx="50" cy="38.5" rx="4.5" ry="3.2" fill="#2a1636"/><path d="M50 41v3.5M45.5 45.5q2.5 2 4.5-1 2 3 4.5 1" stroke="#2a1636" stroke-width="1.6" fill="none" stroke-linecap="round" stroke-linejoin="round"/><circle cx="41" cy="31" r="2.7" fill="#2a1636"/><circle cx="59" cy="31" r="2.7" fill="#2a1636"/>' +
  '<ellipse cx="32" cy="85" rx="10.5" ry="6.5" fill="#8a5a3b"/><ellipse cx="68" cy="85" rx="10.5" ry="6.5" fill="#6b4226"/><ellipse cx="31" cy="85.5" rx="5" ry="3.2" fill="#c4874f"/><ellipse cx="69" cy="85.5" rx="5" ry="3.2" fill="#a86d3c"/>';
D.mouse =
  sh(48, 32) +
  '<path d="M78 85C94 88 98 76 92 64" stroke="#ff9aa2" stroke-width="4" fill="none" stroke-linecap="round"/><circle cx="51" cy="46" r="11" fill="#9a90a8"/><circle cx="51" cy="46" r="6.5" fill="#e07f88"/>' +
  '<path d="M7 74C10 60 24 54 36 54C62 46 84 60 83 80C83 85 80 88 75 88H28C16 88 5 84 7 74z" fill="#b8b0c4"/><path d="M60 52C76 56 84 66 83 80C83 85 80 88 75 88H62C72 78 71 62 60 52z" fill="#9a90a8"/>' +
  ball(37, 50, 13.5, '#b8b0c4', '#a89fb5') + '<circle cx="37" cy="50" r="8" fill="#ff9aa2"/>' +
  '<circle cx="24" cy="68" r="2.9" fill="#2a1636"/><circle cx="23" cy="67" r="1" fill="#fff"/><circle cx="7.5" cy="74" r="3.6" fill="#ff5a5f"/><path d="M16 74L27 71M16 77L28 78" stroke="#2a1636" stroke-width="1.3" opacity=".45" stroke-linecap="round"/><path d="M11 80q4 2.5 8 .5" stroke="#2a1636" stroke-width="1.5" fill="none" stroke-linecap="round"/>' +
  '<rect x="26" y="85" width="14" height="6.5" rx="3.25" fill="#ff9aa2"/><rect x="58" y="85" width="17" height="6.5" rx="3.25" fill="#ff9aa2"/>';
D.sheep =
  sh(54, 29) +
  '<path d="M46 70h7v18a3 3 0 0 1-3 3h-4zM68 70h7v18a3 3 0 0 1-3 3h-4z" fill="#1d0f28"/><path d="M36 70h8v18a3 3 0 0 1-3 3h-2a3 3 0 0 1-3-3zM76 70h8v18a3 3 0 0 1-3 3h-2a3 3 0 0 1-3-3z" fill="#3d2d4a"/>' +
  [[44, 46, 13], [59, 40, 14], [74, 46, 13], [83, 58, 12], [76, 69, 11], [60, 71, 12], [44, 69, 12], [37, 58, 12]].map(([x, y, r]) => `<circle cx="${x + 1}" cy="${y + 2}" r="${r}" fill="#cfc4dc"/>`).join('') +
  [[44, 46, 13], [59, 40, 14], [73, 46, 12.5], [81, 57, 11.5], [74, 67, 11], [60, 69, 12], [44, 67, 12], [37, 57, 12]].map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#fff"/>`).join('') +
  '<ellipse cx="60" cy="56" rx="22" ry="14" fill="#fff"/><path d="M53 58q4 5 9 0M66 50q4 5 9 0M66 65q4 4 8 0" stroke="#d9cfe3" stroke-width="2.6" fill="none" stroke-linecap="round"/>' +
  '<path d="M17 47C10 42 5 44 4 48C7 53 13 54 18 52z" fill="#3d2d4a"/><path d="M37 47C44 42 48 44 49 48C46 53 41 54 36 52z" fill="#2a1636"/>' +
  '<path d="M27 38C36 38 39 45 38 54C37 64 33 70 27 70S17 64 16 54C15 45 18 38 27 38z" fill="#3d2d4a"/><path d="M27 38C36 38 39 45 38 54C37 64 33 70 27 70C33 60 34 46 27 38z" fill="#2a1636"/>' +
  '<circle cx="20" cy="39" r="6" fill="#fff"/><circle cx="28" cy="35" r="7" fill="#fff"/><circle cx="35" cy="40" r="6" fill="#fff"/><circle cx="22.5" cy="52" r="2.9" fill="#fff"/><circle cx="31.5" cy="52" r="2.9" fill="#fff"/><circle cx="22.5" cy="52.5" r="1.5" fill="#1d0f28"/><circle cx="31.5" cy="52.5" r="1.5" fill="#1d0f28"/><path d="M25 62q2 2 4 0" stroke="#fff" stroke-width="1.6" fill="none" stroke-linecap="round"/>';

/* kasi: plants */
D.cactus =
  sh(50, 18) +
  '<path d="M42 55H31a6 6 0 0 1-6-6V37" stroke="#3cb371" stroke-width="10" fill="none" stroke-linecap="round"/><path d="M58 48H69a6 6 0 0 0 6-6V30" stroke="#24834f" stroke-width="10" fill="none" stroke-linecap="round"/>' +
  '<path d="M38 26a12 12 0 0 1 24 0V74H38z" fill="#3cb371"/><path d="M50 14a12 12 0 0 1 12 12V74H52C57 56 57 30 50 14z" fill="#2f9e60"/>' +
  '<path d="M45 28v5M45 44v5M45 60v5M56 36v5M56 53v5M25 42v4M75 35v4" stroke="#d6f5e2" stroke-width="2.2" stroke-linecap="round"/><circle cx="45" cy="12" r="4.5" fill="#ff8fb1"/><circle cx="55" cy="12" r="4.5" fill="#f0749c"/><circle cx="50" cy="8.5" r="4.5" fill="#ff8fb1"/><circle cx="50" cy="13" r="3" fill="#ffc93c"/>' +
  '<path d="M34 74h32l-3.5 14.5a3 3 0 0 1-3 2.5h-19a3 3 0 0 1-3-2.5z" fill="#d9744a"/><path d="M56 74h10l-3.5 14.5a3 3 0 0 1-3 2.5H53z" fill="#b65a35"/><rect x="31" y="69" width="38" height="8" rx="2.5" fill="#e8875b"/><path d="M58 69h8.5a2.5 2.5 0 0 1 2.5 2.5v3a2.5 2.5 0 0 1-2.5 2.5H57z" fill="#cc6c42"/>';
D.pine =
  sh(50, 24) +
  '<path d="M44 74h12v15a2 2 0 0 1-2 2h-8a2 2 0 0 1-2-2z" fill="#8a5a3b"/><path d="M50 74h6v15a2 2 0 0 1-2 2h-4z" fill="#6b4226"/>' +
  '<g stroke-width="4" stroke-linejoin="round"><path d="M50 40L84 78H16z" fill="#2f9e60" stroke="#2f9e60"/><path d="M50 40L84 78H58z" fill="#24834f" stroke="#24834f"/><path d="M50 24L78 58H22z" fill="#36aa69" stroke="#36aa69"/><path d="M50 24L78 58H57z" fill="#2a9158" stroke="#2a9158"/><path d="M50 8L71 37H29z" fill="#3cb371" stroke="#3cb371"/><path d="M50 8L71 37H55z" fill="#2f9e60" stroke="#2f9e60"/></g>';
D.tulip =
  sh(50, 16) +
  '<path d="M50 50V90" stroke="#24834f" stroke-width="4.5" stroke-linecap="round"/><path d="M50 88C36 86 27 73 29 58C42 62 50 74 50 88z" fill="#3cb371"/><path d="M50 88C64 87 73 76 72 61C60 64 50 75 50 88z" fill="#2f9e60"/>' +
  '<path d="M38 20L50 8L62 20V40H38z" fill="#d63f48" stroke="#d63f48" stroke-width="3" stroke-linejoin="round"/><path d="M31 15C38 19 46 25 50 32C54 25 62 19 69 15C74 34 68 54 50 54S26 34 31 15z" fill="#ff5a5f" stroke="#ff5a5f" stroke-width="2" stroke-linejoin="round"/><path d="M69 15C74 34 68 54 50 54C60 46 64 30 69 15z" fill="#e8434c" stroke="#e8434c" stroke-width="2" stroke-linejoin="round"/>';
D.grass =
  sh(50, 32) +
  '<path d="M38 91C33 62 36 36 48 13C52 40 50 66 48 91zM27 91C26 70 20 54 8 41C26 48 36 68 37 91z" fill="#3cb371"/>' +
  '<path d="M54 91C52 64 58 40 73 22C72 46 66 68 65 91zM66 91C68 74 78 58 94 51C84 62 78 76 77 91z" fill="#2f9e60"/><path d="M43 91C40 74 34 60 27 50C42 57 52 72 54 91z" fill="#24834f"/><path d="M52 91C52 76 56 64 63 55C62 68 61 80 62 91z" fill="#6fd39a"/><path d="M17 91C17 82 14 75 9 70C19 73 26 81 27 91z" fill="#2f9e60"/>';

/* lukin: look, check */
D.binoc =
  sh(50, 38) +
  '<rect x="21" y="14" width="19" height="16" rx="4" fill="#5c6170"/><rect x="60" y="14" width="19" height="16" rx="4" fill="#3f4350"/><rect x="38" y="34" width="24" height="20" rx="4" fill="#5c6170"/><circle cx="50" cy="44" r="5" fill="#9aa0ad"/>' +
  '<path d="M20 26H41L46 60V66H8V60z" fill="#3d2d4a" stroke="#3d2d4a" stroke-width="4" stroke-linejoin="round"/><path d="M59 26H80L92 60V66H54V60z" fill="#3d2d4a" stroke="#3d2d4a" stroke-width="4" stroke-linejoin="round"/><path d="M33 26H41L46 60V66H38zM72 26H80L92 60V66H82z" fill="#2a1636" stroke="#2a1636" stroke-width="4" stroke-linejoin="round"/>' +
  '<circle cx="27" cy="70" r="21" fill="#2a1636"/><circle cx="73" cy="70" r="21" fill="#2a1636"/>' + ball(27, 70, 14, '#3aa0ff', '#1f78d6') + ball(73, 70, 14, '#3aa0ff', '#1f78d6') + '<circle cx="22" cy="65" r="4" fill="#fff"/><circle cx="68" cy="65" r="4" fill="#fff"/>';
D.magnify =
  '<rect x="8" y="9" width="58" height="80" rx="6" fill="#fff" stroke="#2a1636" stroke-width="4"/><path d="M19 25h36M19 38h36M19 51h15M19 64h11M19 77h16" stroke="#8f7fa3" stroke-width="4" stroke-linecap="round"/>' +
  '<path d="M73 74l5 5" stroke="#7a7f8c" stroke-width="6"/><path d="M79 80l11 11" stroke="#8a5a3b" stroke-width="10" stroke-linecap="round"/><circle cx="59" cy="60" r="19" fill="#dff1ff" stroke="#2a1636" stroke-width="5"/>' +
  '<path d="M49.5 61l7 7 12-14" stroke="#22a45d" stroke-width="5" fill="none" stroke-linecap="round" stroke-linejoin="round"/>';

/* luka: tap, hand */
D.press =
  sh(50, 36) +
  '<path d="M16 76h68v9a6 6 0 0 1-6 6H22a6 6 0 0 1-6-6z" fill="#8f7fa3"/><path d="M66 76h18v9a6 6 0 0 1-6 6H66z" fill="#6f5f85"/><ellipse cx="50" cy="76" rx="34" ry="8" fill="#b3a5c4"/><path d="M27 70v5a23 6.5 0 0 0 46 0v-5z" fill="#b52f38"/><ellipse cx="50" cy="69" rx="23" ry="7" fill="#ff5a5f"/>' +
  `<g transform="translate(37.4 69.5) scale(.84 -.84)">${point('#3aa0ff', '#1f78d6')}</g>` +
  '<path d="M20 60l-8-4M80 60l8-4M13 71H5M87 71h8" stroke="#ffab2e" stroke-width="4" stroke-linecap="round"/>';
D.palm = HP.luka;

/* sitelen: picture, writing */
D.camera =
  sh(50, 38) +
  '<path d="M32 30l4-10a4 4 0 0 1 3.7-2.5h20.6A4 4 0 0 1 64 20l4 10z" fill="#3f4350"/><rect x="15" y="22" width="13" height="8" rx="2.5" fill="#ff5a5f"/><rect x="8" y="27" width="84" height="64" rx="9" fill="#5c6170"/><path d="M76 27h7a9 9 0 0 1 9 9v46a9 9 0 0 1-9 9h-7C82 72 82 46 76 27z" fill="#3f4350"/><path d="M8 42h84v5H8z" fill="#3f4350"/>' +
  '<circle cx="50" cy="60" r="24" fill="#c9c3cf"/><circle cx="50" cy="60" r="20" fill="#2a1636"/>' + ball(50, 60, 13, '#3aa0ff', '#1f78d6') + '<circle cx="45" cy="55" r="4" fill="#fff" opacity=".85"/><rect x="74" y="32" width="11" height="6" rx="2" fill="#ffc93c"/>';
D.brush =
  '<path d="M10 82C22 66 34 90 48 78S68 66 84 78" stroke="#ff5a5f" stroke-width="11" fill="none" stroke-linecap="round"/>' +
  '<g transform="translate(-3 9) rotate(40 60 45)"><path d="M55 -6a5 5 0 0 1 10 0L66.5 32h-13z" fill="#8a5a3b"/><path d="M60-11a5 5 0 0 1 5 5L66.5 32H60z" fill="#6b4226"/><rect x="52" y="30" width="16" height="12" rx="1.5" fill="#9aa0ad"/><path d="M61 30h5.5a1.5 1.5 0 0 1 1.5 1.5v9a1.5 1.5 0 0 1-1.5 1.5H61z" fill="#7a7f8c"/><path d="M52 42h16C70 54 65 62 60 68C55 62 50 54 52 42z" fill="#ff5a5f"/><path d="M61 42h7C70 54 65 62 60 68C63 58 63 50 61 42z" fill="#d63f48"/></g>';

/* open: open, start, first */
/** An open cardboard box in two parts, so something can sit inside. */
const BOX_BACK = '<path d="M18 52L28 40H72L82 52z" fill="#6b4226"/><path d="M28 40H72V52H28z" fill="#8a5a3b"/>';
const BOX_FRONT =
  '<path d="M18 52H82V88a3 3 0 0 1-3 3H21a3 3 0 0 1-3-3z" fill="#f4a259"/><path d="M66 52H82V88a3 3 0 0 1-3 3H66z" fill="#d9823b"/><path d="M45 52h10v14H45z" fill="#ffd9ad"/>' +
  '<g stroke-width="2" stroke-linejoin="round"><path d="M18 52L28 40L13 31L4 44z" fill="#ffc78f" stroke="#ffc78f"/><path d="M82 52L72 40L87 31L96 44z" fill="#e8964a" stroke="#e8964a"/></g>';
D.openbox =
  sh(50, 34) + BOX_BACK + BOX_FRONT +
  '<path d="M50 30V8M34 28L27 12M66 28L73 12" stroke="#ffab2e" stroke-width="5" stroke-linecap="round"/>';
D.golight =
  sh(50, 14) +
  '<rect x="45" y="70" width="10" height="21" fill="#5c6170"/><path d="M50 70h5v21h-5z" fill="#3f4350"/><path d="M24 14h52l-8 11H32zM24 35h52l-8 11H32zM24 56h52l-8 11H32z" fill="#3d2d4a"/><rect x="31" y="4" width="38" height="72" rx="10" fill="#3d2d4a"/><path d="M59 4a10 10 0 0 1 10 10v52a10 10 0 0 1-10 10C64 56 64 24 59 4z" fill="#2a1636"/>' +
  '<circle cx="50" cy="18" r="8.5" fill="#6d343c"/><circle cx="50" cy="39" r="8.5" fill="#6d5a2a"/><circle cx="50" cy="60" r="13" fill="#2ee67a" opacity=".3"/><circle cx="50" cy="60" r="9.5" fill="#2ee67a"/><circle cx="47" cy="57" r="2.6" fill="#d5ffe6"/>';
D.medal =
  '<path d="M66 4H82L60 46H46z" fill="#1f78d6"/><path d="M18 4H34L54 46H40z" fill="#3aa0ff"/><path d="M23.5 4h5L49 46h-5z" fill="#fff"/><path d="M71.5 4h5L55 46h-4z" fill="#d5e6f7"/>' +
  '<circle cx="50" cy="66" r="28" fill="#e3a417"/>' + ball(50, 65, 27, '#ffc93c', '#ffab2e') + '<circle cx="50" cy="65" r="20" fill="none" stroke="#fff0b8" stroke-width="2.5"/>' +
  '<text x="50" y="76.5" text-anchor="middle" font-family="Fredoka,sans-serif" font-weight="700" font-size="33" fill="#a8700c">1</text>';

/* Joe's picture review (2026-12-21): new pictures he asked for, and kama and lon's chosen ones. */
const tick = (x: number, y: number, r: number) =>
  `<circle cx="${x}" cy="${y}" r="${r}" fill="#22a45d"/><path d="M${x - r * 0.45} ${y}l${r * 0.3} ${r * 0.32} ${r * 0.55}-${r * 0.6}" stroke="#fff" stroke-width="${r * 0.32}" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`;
const cross = (x: number, y: number, r: number) =>
  `<circle cx="${x}" cy="${y}" r="${r}" fill="#ff5a5f"/><path d="M${x - r * 0.44} ${y - r * 0.44}l${r * 0.88} ${r * 0.88}M${x + r * 0.44} ${y - r * 0.44}l-${r * 0.88} ${r * 0.88}" stroke="#fff" stroke-width="${r * 0.32}" stroke-linecap="round"/>`;
/** A short arrow pointing down at (x, y). */
const downArrow = (x: number, y: number) =>
  `<path d="M${x} ${y - 14}V${y}M${x - 6} ${y - 6}l6 6 6-6" stroke="#2a1636" stroke-width="4" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`;

/* tawa: someone walking, with movement lines and an arrow (the car read as its own word). Seen from the side, with
   knees and elbows, so the legs and arms swing opposite ways (Joe, 2026-12-23: the old one was a bit messed up). */
D.walk =
  sh(48, 27) +
  '<path d="M8 38h15M3 52h17M9 66h13" stroke="#8f7fa3" stroke-width="4.5" stroke-linecap="round"/>' +
  '<g fill="none" stroke-linecap="round" stroke-linejoin="round">' +
  // The far side first: arm forward, leg pushing off behind.
  '<path d="M54 40L63 49L73 45" stroke="#d63f48" stroke-width="7.5"/><circle cx="75" cy="44" r="4.2" fill="#dd9468"/>' +
  '<path d="M48 61L44 74L32 82" stroke="#1f78d6" stroke-width="9.5"/><path d="M29.5 80.5L33.5 88" stroke="#1d0f28" stroke-width="7"/>' +
  '<path d="M49 61L60 72L62 84" stroke="#3aa0ff" stroke-width="10"/><path d="M62 87.5H69" stroke="#2a1636" stroke-width="7"/></g>' +
  '<path d="M49 26h9v10h-9z" fill="#dd9468"/>' +
  '<path d="M52 32C60 31 64 36 63 43L59 62a3 3 0 0 1-3 2.5H45a3 3 0 0 1-3-3.5L44 41C45 35 48 32.5 52 32z" fill="#ff5a5f"/><path d="M55 32C61 32 64 37 63 43L59 62a3 3 0 0 1-3 2.5H52C57 54 59 43 55 32z" fill="#d63f48"/>' +
  sleeve('M49 40L40 51L42 62', '#ff5a5f', '#d63f48', 7) +
  '<circle cx="42.5" cy="65.5" r="4.2" fill="#f2b38a"/>' +
  '<path d="M66 18.5L69 22L65.5 23z" fill="#f2b38a" stroke="#f2b38a" stroke-width="2" stroke-linejoin="round"/><circle cx="55.5" cy="18.5" r="12" fill="#f2b38a"/>' +
  '<path d="M43.5 22C40 11 46 4 56 4C63 4 68 8 67.5 13.5C63 11.5 58 12 55 14.5C55 17 54 18.5 51.5 18.5C49.5 20 49.5 23 50 26C47 27.5 44.5 26 43.5 22z" fill="#2a1636"/><circle cx="53" cy="20.5" r="2.9" fill="#dd9468"/>' +
  '<circle cx="62" cy="18" r="1.8" fill="#2a1636"/><path d="M58 24.5q2.5 2.2 5.5 .5" stroke="#2a1636" stroke-width="1.7" fill="none" stroke-linecap="round"/>' +
  '<path d="M77 25h17M87 17.5l7.5 7.5-7.5 7.5" stroke="#2a1636" stroke-width="4.5" fill="none" stroke-linecap="round" stroke-linejoin="round"/>';

/* nimi: a name tag on a person, with an arrow at it */
D.nametag =
  JP('#8e5bd0', '#6f3fb3', '#f2b38a', '#dd9468', '#2a1636') +
  '<rect x="28" y="66" width="27" height="19" rx="3" fill="#fff" stroke="#2a1636" stroke-width="2"/><path d="M29 72v-3a2 2 0 0 1 2-2h21a2 2 0 0 1 2 2v3z" fill="#ff5a5f"/>' +
  '<path d="M33 76.5h17M33 81h10" stroke="#2a1636" stroke-width="2" stroke-linecap="round"/>' +
  '<path d="M7 38Q6 60 18 70" stroke="#2a1636" stroke-width="4.5" fill="none" stroke-linecap="round"/><path d="M24 75L12.5 73.5L19.5 64.5z" fill="#2a1636" stroke="#2a1636" stroke-width="2" stroke-linejoin="round"/>';

/* lukin: someone reading a book */
D.reading =
  JP('#3cb371', '#2a9157', '#f2b38a', '#dd9468', '#2a1636') +
  '<path d="M50 65C40 58 28 58 18 61V88C28 85 40 85 50 91C60 85 72 85 82 88V61C72 58 60 58 50 65z" fill="#3aa0ff" stroke="#1f78d6" stroke-width="2" stroke-linejoin="round"/><path d="M50 63C41 56 30 56 21 59V84C30 81 41 81 50 87z" fill="#fff"/><path d="M50 63C59 56 70 56 79 59V84C70 81 59 81 50 87z" fill="#dcebf8"/>' +
  '<path d="M27 65.5c6-1 11 0 17 2.5M27 73c6-1 11 0 17 2.5M56 68c6-2.5 11-3.5 17-2.5M56 75.5c6-2.5 11-3.5 17-2.5" stroke="#8f7fa3" stroke-width="2.2" fill="none" stroke-linecap="round"/>' +
  '<rect x="15" y="69" width="9" height="13" rx="4.5" fill="#f2b38a"/><rect x="76" y="69" width="9" height="13" rx="4.5" fill="#dd9468"/>';

/* sitelen: a screen showing a picture */
D.monitor =
  sh(50, 26) +
  '<path d="M43 70h14v16H43z" fill="#7a7f8c"/><path d="M50 70h7v16h-7z" fill="#5c6170"/><rect x="28" y="84" width="44" height="7" rx="3.5" fill="#7a7f8c"/><path d="M58 84h10.5a3.5 3.5 0 0 1 0 7H58z" fill="#5c6170"/>' +
  '<rect x="5" y="9" width="90" height="65" rx="7" fill="#2a1636"/><rect x="11" y="15" width="78" height="48" rx="2.5" fill="#cdebff"/><circle cx="50" cy="68.5" r="1.8" fill="#8f7fa3"/>' +
  '<circle cx="72" cy="28" r="7" fill="#ffc93c"/><path d="M11 57L30 38a3 3 0 0 1 4.4 0L59 63H13.5A2.5 2.5 0 0 1 11 60.5z" fill="#3cb371"/><path d="M42 63L57 49a3 3 0 0 1 4.2 0L89 61.5a2.5 2.5 0 0 1-2.5 1.5z" fill="#2f9e60"/>';

/* kalama: a drum being hit, and someone calling out */
D.drum =
  sh(50, 29) +
  '<path d="M18 46V79C18 87 32 93 50 93S82 87 82 79V46z" fill="#ff5a5f"/><path d="M66 46H82V79C82 85 74 90 62 92C67 78 68 60 66 46z" fill="#d63f48"/>' +
  '<path d="M20 52L30 88L41 58L50 92L59 58L70 88L80 52" stroke="#ffc93c" stroke-width="3" fill="none" stroke-linejoin="round"/><path d="M18 79C18 87 32 93 50 93S82 87 82 79" stroke="#e3a417" stroke-width="4" fill="none" stroke-linecap="round"/>' +
  '<ellipse cx="50" cy="46" rx="32" ry="12" fill="#e3a417"/><ellipse cx="50" cy="44" rx="32" ry="12" fill="#ffc93c"/><ellipse cx="50" cy="44" rx="26.5" ry="8.5" fill="#fff6d6"/>' +
  '<path d="M89 9L60 38" stroke="#8a5a3b" stroke-width="5.5" stroke-linecap="round"/>' + ball(58, 39.5, 6, '#a0673f', '#6b4226') +
  '<path d="M30 25l-7-8M43 21l-3-11M19 34l-9-4" stroke="#3aa0ff" stroke-width="4.5" stroke-linecap="round"/>';
D.shout =
  sh(32, 24) +
  `<g transform="translate(-13 10) scale(.89)">${bust('#ffc93c', '#e3a417', undefined, undefined, undefined, undefined, '<ellipse cx="50" cy="41.5" rx="4.5" ry="5" fill="#2a1636"/><path d="M46.5 43.5a4 3 0 0 1 7 0a4 3 0 0 1-7 0z" fill="#ff5a5f"/>')}</g>` +
  '<path d="M60 38a13 13 0 0 1 0 18M71 29a27 27 0 0 1 0 36M82 20a41 41 0 0 1 0 54" stroke="#3aa0ff" stroke-width="5.5" fill="none" stroke-linecap="round"/>';

/* mute: one faded dot beside many bright ones (not one: many) */
D.manydots =
  // No arrow between them (Joe: just one faded dot, then many).
  ball(17, 50, 9, '#c9c3cf', '#b3abbb') +
  [29, 50, 71].map((y) => [47, 67, 87].map((x) => ball(x, y, 8, '#ff5a5f', '#d63f48')).join('')).join('');

/* mute: one ball, times lots (Joe chose 99+ so it doesn't read as exactly ten) */
D.ball99 =
  sh(25, 14, 71) +
  ball(25, 50, 20, '#ff5a5f', '#d63f48') +
  '<circle cx="17.5" cy="42.5" r="4" fill="#fff" opacity=".55"/>' +
  '<text x="73" y="58.5" text-anchor="middle" font-size="23" font-weight="700" font-family="Fredoka,sans-serif" fill="#2a1636">×99+</text>';

/* ma: dirt, a country on a map, a region of a country */
D.dirt =
  sh(50, 46) +
  // Behind the pile, so the blade is in it.
  '<path d="M67 48L73 14" stroke="#8a5a3b" stroke-width="6" stroke-linecap="round"/><path d="M66 8L81 10.5" stroke="#6b4226" stroke-width="6" stroke-linecap="round"/><path d="M57 40L77 43.5L74 62L60 64L54 58z" fill="#9aa0ad" stroke="#9aa0ad" stroke-width="3" stroke-linejoin="round"/><path d="M68 42L77 43.5L74 62L66 63z" fill="#7a7f8c" stroke="#7a7f8c" stroke-width="3" stroke-linejoin="round"/>' +
  '<path d="M5 91C7 74 18 70 24 62C30 53 40 48 50 50C60 51 66 57 74 62C84 68 93 76 95 91z" fill="#8a5a3b"/><path d="M58 52.5C65 56 68 59 74 62C84 68 93 76 95 91H66C72 76 68 62 58 52.5z" fill="#6b4226"/>' +
  '<circle cx="24" cy="74" r="3.5" fill="#a0673f"/><circle cx="43" cy="60" r="3" fill="#a0673f"/><circle cx="54" cy="74" r="3.5" fill="#6b4226"/><circle cx="78" cy="76" r="3.5" fill="#4a3020"/><circle cx="84" cy="85" r="2.5" fill="#4a3020"/>' +
  '<path d="M28 84q4.5-7 9 0t9 0" stroke="#ff8fb1" stroke-width="4.5" fill="none" stroke-linecap="round"/>';
const LAND = 'M14 34Q20 16 46 18Q70 14 84 28Q94 44 88 60Q82 80 58 84Q36 90 22 76Q8 60 14 34z';
D.country =
  // The globe turned to Europe with Italy picked out and an arrow at it (Joe, 2026-12-21: a made-up
  // shape read as nothing; Italy's boot is known, and joined to the mainland it isn't an island).
  '<circle cx="48" cy="52" r="40" fill="#3aa0ff"/><path d="M48 12a40 40 0 0 1 0 80a28 40 0 0 0 0-80z" fill="#1f78d6"/>' +
  '<path d="M15 35C24 18 68 13 81 31L84.5 44L78 51L72 53L69.5 60L66 65L62 60L60 52L56 46L52 44L44 44L38 46L34 48L32 54L28 61L20 63L14.5 59L12.5 50z" fill="#3cb371" stroke="#3cb371" stroke-width="3" stroke-linejoin="round"/>' +
  '<path d="M22.5 83Q48 78 73.5 83A40 40 0 0 1 22.5 83z" fill="#e8c27a"/>' +
  '<path d="M42 44L54 44L56 50L62 58L68 62L72 64L70 67L66 66L64 70L63 76L60 77L59 72L56 66L50 58L46 52L42 48z" fill="#ff9f1c" stroke="#fff" stroke-width="4" stroke-linejoin="round" paint-order="stroke"/>' +
  '<path d="M53 80L62 78L59 83.5z" fill="#ff9f1c" stroke="#fff" stroke-width="3.5" stroke-linejoin="round" paint-order="stroke"/>' +
  '<ellipse cx="29" cy="26" rx="7" ry="4.5" fill="#fff" opacity=".28" transform="rotate(-42 29 26)"/>' +
  '<path d="M94 22Q98 47 81 61" stroke="#2a1636" stroke-width="4.5" fill="none" stroke-linecap="round"/><path d="M74.5 66L86.5 65L80 55.5z" fill="#2a1636" stroke="#2a1636" stroke-width="2" stroke-linejoin="round"/>';
D.region =
  `<path d="${LAND}" fill="#e3a94c" transform="translate(0 3)"/><path d="${LAND}" fill="#ffd98a"/>` +
  '<path d="M50 54H89.5Q84 78 58 84Q54 85 50 85.5z" fill="#ff9f1c"/>' +
  '<path d="M50 18V85M11.5 54H89M30 20.5Q34 37 30 54" stroke="#fff" stroke-width="2.5" stroke-dasharray="5 4" fill="none" stroke-linecap="round"/>' +
  '<path d="M68 79C61 70 58.5 66 58.5 61.5a9.5 9.5 0 0 1 19 0C77.5 66 75 70 68 79z" fill="#2a1636"/><circle cx="68" cy="61.5" r="3.6" fill="#fff"/>';

/* ike: a little devil */
D.devil =
  '<path d="M23 42L17 9L44 27z" fill="#b8302f" stroke="#b8302f" stroke-width="3" stroke-linejoin="round"/><path d="M77 42L83 9L56 27z" fill="#8f2323" stroke="#8f2323" stroke-width="3" stroke-linejoin="round"/>' +
  ball(50, 56, 35, '#e8423f', '#b8302f') +
  '<path d="M29 43l14 6.5M71 43l-14 6.5" stroke="#2a1636" stroke-width="4.5" stroke-linecap="round"/><circle cx="38" cy="55" r="4" fill="#2a1636"/><circle cx="62" cy="55" r="4" fill="#2a1636"/>' +
  '<path d="M37 70l4.5 7 4-5.5zM63 70l-4.5 7-4-5.5z" fill="#fff" stroke="#fff" stroke-linejoin="round"/><path d="M33 68q17 9 34 0" stroke="#2a1636" stroke-width="4.5" fill="none" stroke-linecap="round"/>';

/* ijo: a few different things */
D.things =
  sh(26, 20) + sh(68, 17) +
  '<rect x="8" y="56" width="36" height="35" rx="3" fill="#3aa0ff"/><path d="M33 56h8a3 3 0 0 1 3 3v29a3 3 0 0 1-3 3h-8z" fill="#1f78d6"/><path d="M14 63v20" stroke="#fff" stroke-width="3.5" stroke-linecap="round" opacity=".55"/>' +
  '<path d="M79 62h3a8.5 8.5 0 0 1 0 17h-3" stroke="#e3a417" stroke-width="5" fill="none"/><path d="M54 54h28v29a8 8 0 0 1-8 8H62a8 8 0 0 1-8-8z" fill="#ffc93c"/><path d="M74 54h8v29a8 8 0 0 1-8 8h-4C75 80 75 66 74 54z" fill="#e3a417"/>' +
  ball(26, 38, 18, '#ff5a5f', '#d63f48') + '<path d="M9 33.5q17 9 34 0" stroke="#fff" stroke-width="3.5" fill="none"/>' +
  '<g fill="none" stroke="#8f7fa3" stroke-width="5.5" stroke-linecap="round" stroke-linejoin="round"><circle cx="65" cy="17" r="9.5"/><path d="M72 24L92 44M83 35l5-5M89 41l4-4"/></g>';

/* sin: a long new pencil beside a worn stub (the sprout read as growing) */
D.pencil =
  sh(77, 16) +
  '<rect x="63" y="80" width="8" height="11" rx="2.5" fill="#e8b6c0"/><path d="M69 80h12v11H69z" fill="#c9c3cf"/><path d="M69 86h12v5H69z" fill="#b0a8ba"/><path d="M81 80l9 5.5-9 5.5z" fill="#e8cfa6"/>' +
  '<g transform="translate(-5 2) rotate(-34 50 50)"><rect x="4" y="42" width="13" height="17" rx="4" fill="#ff8fb1"/><path d="M13 42h7v17h-7z" fill="#9aa0ad"/><path d="M19 42h58v17H19z" fill="#ffc93c"/><path d="M19 53h58v6H19z" fill="#e3a417"/><path d="M19 42h58v4.5H19z" fill="#ffdf80"/>' +
  '<path d="M77 42l19 8.5L77 59z" fill="#f0d9b0"/><path d="M89 47.4l7 3.1-7 3.1z" fill="#2a1636" stroke="#2a1636" stroke-width="1.5" stroke-linejoin="round"/></g>' +
  '<path d="M57 6l2.8 6.7 6.7 2.8-6.7 2.8L57 25l-2.8-6.7-6.7-2.8 6.7-2.8z" fill="#ffc93c"/><path d="M90 45l2 5 5 2-5 2-2 5-2-5-5-2 5-2z" fill="#5bb8ff"/>';

/* kama: someone coming in through a door */
D.kamaDoor =
  sh(52, 38) +
  '<path d="M16 9a4 4 0 0 1 4-4h54a4 4 0 0 1 4 4v82H16z" fill="#8a5a3b"/><path d="M24 13h46v78H24z" fill="#ffe58a"/>' +
  '<path d="M70 13L90 5V96L70 91z" fill="#c4874f" stroke="#c4874f" stroke-width="2" stroke-linejoin="round"/><path d="M75 20L85 16V46L75 47zM75 55L85 54V87L75 84z" fill="#a0673f"/><circle cx="86" cy="51" r="2.5" fill="#ffc93c"/>' +
  g(9.5, 23.5, 0.75, bust('#3aa0ff', '#1f78d6')) +
  '<rect x="10" y="87" width="66" height="7" rx="3" fill="#ff5a5f"/><path d="M60 87h13a3 3 0 0 1 3 3v1a3 3 0 0 1-3 3H60z" fill="#d63f48"/>';

/* lon, being there: in a box, on a table */
D.lonBox =
  sh(50, 34) + BOX_BACK +
  '<path d="M34 32L33 13L46 23zM66 32L67 13L54 23z" fill="#ff9f1c" stroke="#ff9f1c" stroke-width="3" stroke-linejoin="round"/><path d="M36.5 26L36 18L42 23zM63.5 26L64 18L58 23z" fill="#ffd3a1"/><path d="M34 40H66V60H34z" fill="#ff9f1c"/>' + oval(50, 37, 19, 16, '#ff9f1c', '#e8820a') +
  '<circle cx="42.5" cy="36" r="2.7" fill="#2a1636"/><circle cx="57.5" cy="36" r="2.7" fill="#2a1636"/><path d="M48 41.5h4L50 44z" fill="#ff5a5f" stroke="#ff5a5f" stroke-linejoin="round"/><path d="M50 44q-1 3-4 2.5M50 44q1 3 4 2.5" stroke="#2a1636" stroke-width="1.5" fill="none" stroke-linecap="round"/>' +
  BOX_FRONT +
  '<path d="M94 6Q95 20 80 27" stroke="#2a1636" stroke-width="4.5" fill="none" stroke-linecap="round"/><path d="M73 30.5L79.5 21L84 31z" fill="#2a1636" stroke="#2a1636" stroke-width="2" stroke-linejoin="round"/>';
D.lonTable =
  sh(50, 38) +
  '<path d="M17 66h8v23a2 2 0 0 1-2 2h-4a2 2 0 0 1-2-2z" fill="#8a5a3b"/><path d="M75 66h8v23a2 2 0 0 1-2 2h-4a2 2 0 0 1-2-2z" fill="#5a3620"/><path d="M17 66h66v6H17z" fill="#6b4226"/><rect x="8" y="58" width="84" height="9" rx="3" fill="#c4874f"/><path d="M72 58h17a3 3 0 0 1 3 3v3a3 3 0 0 1-3 3H72z" fill="#a0673f"/>' +
  ball(50, 40.5, 17.5, '#ff5a5f', '#d63f48') + '<path d="M33.5 36q16.5 9 33 0" stroke="#fff" stroke-width="3.5" fill="none"/><circle cx="43" cy="31" r="3" fill="#fff" opacity=".6"/>' +
  downArrow(50, 18);
/* lon, real: a horse, not a unicorn; a cat on one chair, nothing on the other */
const HORSE = (body: string, dark: string, mane: string, hoof = '#4a3020', horn = '') =>
  `<path d="M17 46C5 48 3 62 7 76C13 72 17 66 18 56z" fill="${mane}"/>` +
  `<path d="M29 60H38L36 91H29zM56 60H65L64 91H57z" fill="${dark}"/><path d="M29 86h7.3l-.3 5H29zM57 86h7.2l-.2 5H57z" fill="${hoof}"/>` +
  `<path d="M14 52C16 42 26 40 38 42C48 43 53 41 57 34L64 18C67 11 74 10 79 14L93 29C96 33 94 38 89 38.5L79 37C76 42 74 50 72 58C70 67 62 70 52 69L36 68C22 70 12 64 14 52z" fill="${body}"/>` +
  `<path d="M14 52C15 62 26 64 38 62C52 61 66 62 72 57C70 67 62 70 52 69L36 68C22 70 12 64 14 52zM93 29C96 33 94 38 89 38.5L83 37.6C88 36 90 33 88.5 24z" fill="${dark}"/>` +
  `<path d="M15 56H28L25 74V91H17V74zM61 56H72L71 91H63z" fill="${body}"/><path d="M17 86h8v5h-8zM63 86h8.2l-.2 5H63z" fill="${hoof}"/>` +
  `<path d="M66 15L66 5L73 11z" fill="${body}" stroke="${body}" stroke-width="2" stroke-linejoin="round"/>${horn}<path d="M69 11C60 9 54 16 53 24C52 30 49 34 45 40C53 43 60 40 62 32C64 25 66 20 72 17z" fill="${mane}"/>` +
  '<circle cx="78" cy="22.5" r="2.5" fill="#2a1636"/><circle cx="89" cy="32" r="1.3" fill="#2a1636"/>';
D.lonReal =
  sh(24, 20) + sh(75, 20) +
  g(0, 44, 0.52, HORSE('#b0703f', '#8a5632', '#4a3020')) +
  tick(24, 26, 11) +
  g(50, 44, 0.52, HORSE('#fff', '#d9cfe3', '#ff8fb1', '#ce82ff', '<path d="M73 12L85-10L80 14z" fill="#ffc93c" stroke="#ffc93c" stroke-width="2" stroke-linejoin="round"/>')) +
  cross(74, 26, 11);
const CHAIR = (x: number) =>
  sh(x + 17, 18) +
  `<rect x="${x + 28}" y="62" width="6" height="29" rx="2" fill="#6b4226"/><rect x="${x}" y="32" width="6" height="59" rx="3" fill="#8a5a3b"/><rect x="${x}" y="61" width="36" height="7" rx="3" fill="#a0673f"/><path d="M${x + 26} 61h7a3 3 0 0 1 3 3v1a3 3 0 0 1-3 3h-7z" fill="#8a5a3b"/>`;
D.lonThere =
  CHAIR(7) +
  CHAIR(57) +
  '<path d="M38 58Q49 58 45 46" stroke="#e8820a" stroke-width="4.5" fill="none" stroke-linecap="round"/><path d="M28 44C19 46 16 54 17 61H40C41 54 37 46 28 44z" fill="#ff9f1c"/><path d="M30 44C37 47 41 54 40 61H32C35 54 34 48 30 44z" fill="#e8820a"/><path d="M18.5 38L18 27L26 32zM37.5 38L38 27L30 32z" fill="#ff9f1c" stroke="#ff9f1c" stroke-width="2" stroke-linejoin="round"/>' + oval(28, 40, 11, 9.5, '#ff9f1c', '#e8820a') + '<circle cx="24" cy="39.5" r="1.7" fill="#2a1636"/><circle cx="32" cy="39.5" r="1.7" fill="#2a1636"/><path d="M26 43.5q2 1.8 4 0" stroke="#2a1636" stroke-width="1.3" fill="none" stroke-linecap="round"/>' +
  tick(26, 13, 11) +
  cross(76, 13, 11);
/* lon, yes: a question answered with a tick; a ticked box */
D.lonYes =
  sh(24, 18) + sh(76, 18) +
  g(-7, 34, 0.625, bust('#ff5a5f', '#d63f48')) +
  g(45, 34, 0.625, bust('#3aa0ff', '#1f78d6')) +
  '<path d="M9 5h29a6 6 0 0 1 6 6v17a6 6 0 0 1-6 6H28l-5 5v-5H9a6 6 0 0 1-6-6V11a6 6 0 0 1 6-6z" fill="#fff" stroke="#2a1636" stroke-width="3" stroke-linejoin="round"/><text x="23.5" y="28" text-anchor="middle" font-size="24" font-weight="700" font-family="Fredoka,sans-serif" fill="#2a1636">?</text>' +
  '<path d="M62 5h29a6 6 0 0 1 6 6v17a6 6 0 0 1-6 6H77v5l-5-5h-10a6 6 0 0 1-6-6V11a6 6 0 0 1 6-6z" fill="#22a45d" stroke="#22a45d" stroke-width="3" stroke-linejoin="round"/><path d="M68 20l6 6 12-12.5" stroke="#fff" stroke-width="5" fill="none" stroke-linecap="round" stroke-linejoin="round"/>';
D.lonForm =
  '<rect x="16" y="8" width="68" height="84" rx="7" fill="#fff" stroke="#2a1636" stroke-width="4"/>' +
  '<rect x="26" y="20" width="20" height="20" rx="4" fill="#22a45d"/><path d="M30.5 30l4.5 4.5 7.5-8.5" stroke="#fff" stroke-width="3.8" fill="none" stroke-linecap="round" stroke-linejoin="round"/><path d="M54 30h20" stroke="#8f7fa3" stroke-width="5" stroke-linecap="round"/>' +
  '<rect x="27.5" y="48.5" width="17" height="17" rx="3.5" fill="#fff" stroke="#c9c3cf" stroke-width="3"/><path d="M54 57h15" stroke="#c9c3cf" stroke-width="5" stroke-linecap="round"/>' +
  '<path d="M29 79h42" stroke="#c9c3cf" stroke-width="5" stroke-linecap="round"/>';
/* lon as a grid: being somewhere (the pin), being real, yes. */
D.lonAt = HP.lon;
VAR.lon = ['lonAt', 'lonReal', 'lonYes'];


VAR.tomo = ['tomo', 'flats', 'shop', 'room'];
VAR.pali = ['pali', 'saw', 'paintRoll', 'laptop'];
// A picture that's unclear alone is part of a collage (Joe, 2026-12-23): a moon says "night", and a smile says "happy",
// but a smile, a thumbs up, a rosette and a mended cup have only "good" in common.
Object.assign(VAR, {
  lape: ['lape', 'bed', 'sleepFace', 'hammock'],
  pona: ['pona', 'thumbup', 'gold', 'fixed'],
  ike: ['ike', 'thumbdown', 'rotten', 'broken'],
  ma: ['ma', 'globe', 'country', 'soil'],
  tawa: ['tawa', 'walk', 'tawaBird', 'prints'],
  sona: ['sona', 'aha', 'sonaCap', 'sonaBoard'],
  ala: ['ala', 'bigX', 'emptyPlate', 'zero'],
  pana: ['pana', 'gift', 'mail', 'delivery'],
  toki: ['toki', 'twoTalk', 'phoneCall', 'languages'],
  nasin: ['nasin', 'signpost', 'method', 'compass'],
  sin: ['newer', 'newShoes', 'again', 'plusOne'],
  kama: ['kama', 'comeHome', 'butterfly', 'nextDay'],
  // A sound, and someone making one: four things that sound said only the first (the rule for moku below).
  kalama: ['kalama', 'shout', 'bell', 'drum'],
});
// A word for a kind of thing is a collage of different ones, even when one alone would be clear (Joe, 2026-12-24: one
// bird beside soweli's four animals "seems really inconsistent"). The words still on one picture are in SINGLE.
Object.assign(VAR, {
  waso: ['waso', 'owl', 'duck', 'chicken'],
  suno: ['suno', 'sunLamp', 'candle', 'sunTorch'],
  telo: ['telo', 'wave', 'rain', 'faucet'],
  suli: ['suli', 'suliTree', 'suliTomo', 'suliBall'],
  lili: ['lili', 'liliTree', 'liliTomo', 'liliBall'],
  // Eating and drinking beside food and a drink: four kinds of food only said "food" (Joe, 2026-12-29).
  moku: ['moku', 'eating', 'glass', 'drinking'],
});

/**
 * The only words shown as one picture, because four would say no more: mi and sina point at someone, a colour is
 * the same splash each time so only the colour changes, a is one feeling (four faces are pilin), and nimi's picture
 * already has four things in it. Every other word with a picture is a collage (a test checks).
 */
export const SINGLE = ['mi', 'sina', 'a', 'nimi', 'loje', 'jelo', 'walo', 'pimeja'];

/**
 * Alternative pictures, keyed by picture: the first entry is the picture itself (the one a word
 * is met with), then the others in browsing order. A word's picture is keyed by the word; a grid
 * word (VAR) has a list for each of its pictures, so a word with several meanings (open: door,
 * start, first) keeps a set per meaning, and a phrase that means one of them (SEN in common.tsx)
 * only ever shows that meaning's set.
 */
export const ALT: Record<string, string[]> = {
  // In a collage one list is three long where it can be, so a picture that can't show beside another word (NOT_FOR)
  // still leaves two versions to swap between.
  suno: ['suno', 'sunCloud', 'sunset'],
  sunLamp: ['sunLamp'],
  candle: ['candle', 'sunHills'],
  sunTorch: ['sunTorch'],
  telo: ['telo', 'bathtub', 'bucket'],
  wave: ['wave', 'river'],
  rain: ['rain'],
  faucet: ['faucet', 'shower'],
  waso: ['waso', 'parrot', 'flamingo'],
  owl: ['owl'],
  duck: ['duck', 'flyer'],
  chicken: ['chicken', 'penguin'],
  lape: ['lape'],
  bed: ['bed'],
  sleepFace: ['sleepFace'],
  hammock: ['hammock', 'pillow'],
  pona: ['pona'],
  thumbup: ['thumbup', 'okHand'],
  gold: ['gold', 'friends'],
  fixed: ['fixed'],
  ike: ['ike', 'devil'],
  thumbdown: ['thumbdown'],
  rotten: ['rotten', 'poison'],
  broken: ['broken'],
  // Four things in two sizes, so it isn't "a big apple".
  suli: ['suli', 'heavy', 'suliEle'],
  suliTree: ['suliTree'],
  suliTomo: ['suliTomo', 'suliTall'],
  suliBall: ['suliBall', 'grownUp'],
  lili: ['lili', 'bit', 'liliEle'],
  liliTree: ['liliTree'],
  liliTomo: ['liliTomo'],
  liliBall: ['liliBall', 'young'],
  mi: ['mi', 'mi2', 'miArrow', 'weTwo'],
  sina: ['sina', 'sina2', 'youNotMe', 'youTwo'],
  ma: ['ma', 'mountains', 'island'],
  globe: ['globe', 'deskGlobe'],
  country: ['country', 'region'],
  soil: ['soil', 'field', 'desert', 'dirt'],
  tawa: ['tawa', 'toFlag'],
  walk: ['walk', 'leave'],
  tawaBird: ['tawaBird'],
  // Never a rolling ball: Joe turned one down, and it says "ball" (2026-12-24).
  prints: ['prints', 'run', 'steps'],
  // Never a book (it read as lipu), and the cap never on its own (it read as a hat).
  sona: ['sona', 'headBrain'],
  aha: ['aha'],
  sonaCap: ['sonaCap'],
  sonaBoard: ['sonaBoard'],
  ala: ['ala', 'armsX'],
  bigX: ['bigX', 'stopHand'],
  emptyPlate: ['emptyPlate'],
  zero: ['zero', 'shake'],
  pana: ['pana', 'giveFlower'],
  gift: ['gift', 'coinHand'],
  mail: ['mail', 'paperPlane'],
  delivery: ['delivery'],
  // Things with their names under them (Joe, 2026-12-23). In a sentence, a plain label (abc).
  nimi: ['nimi', 'nametag'],
  toki: ['toki', 'chat'],
  twoTalk: ['twoTalk', 'hello'],
  phoneCall: ['phoneCall'],
  languages: ['languages'],
  nasin: ['nasin', 'fieldRoad'],
  signpost: ['signpost', 'trail'],
  method: ['method'],
  compass: ['compass', 'maze'],
  // Grid words: a set for each picture in the grid.
  jan: ['jan', 'jan5', 'janBeard', 'janGlasses'],
  jan2: ['jan2', 'jan6', 'janCurly', 'janScarf'],
  jan3: ['jan3', 'jan7', 'janPig', 'janBaby'],
  jan4: ['jan4', 'jan8', 'janGran', 'janGramps'],
  moku: ['moku', 'fish', 'pizza', 'burger', 'egg', 'sandwich', 'carrot'],
  glass: ['glass', 'bread', 'mug', 'cheese', 'tea', 'cake', 'juice', 'iceCream'],
  // The third of each is an animal, so beside a question for jan, jo and the like moku can have no person in it.
  eating: ['eating', 'eatBurger', 'eatRabbit'],
  drinking: ['drinking', 'drinkMug', 'drinkCat'],
  kili: ['kili', 'pear', 'tomato', 'kiwi'],
  banana: ['banana', 'cherry', 'lemon', 'pineapple'],
  orange: ['orange', 'melon', 'eggplant'],
  grapes: ['grapes', 'strawberry', 'blueberries', 'mushroom'],
  soweli: ['soweli', 'cow', 'fox', 'panda'],
  dog: ['dog', 'bear', 'lion', 'giraffe'],
  rabbit: ['rabbit', 'mouse', 'hedgehog'],
  pig: ['pig', 'sheep', 'elephant'],
  kasi: ['kasi', 'cactus', 'monstera', 'bush'],
  tree: ['tree', 'pine', 'palmTree', 'maple'],
  flower: ['flower', 'tulip', 'sunflower'],
  leaf: ['leaf', 'grass', 'clover'],
  // A building, a home, a room: any place inside (Joe, 2026-12-23).
  tomo: ['tomo', 'hut'],
  flats: ['flats', 'castle'],
  shop: ['shop', 'tent'],
  room: ['room', 'igloo'],
  // Several kinds of work, so it isn't only building (Joe, 2026-12-23).
  pali: ['pali', 'hammer'],
  saw: ['saw', 'cook'],
  paintRoll: ['paintRoll'],
  laptop: ['laptop'],
  look: ['look', 'binoc', 'reading', 'eyes', 'seek', 'watchTv'],
  check: ['check', 'magnify'],
  tap: ['tap', 'press', 'lightSwitch'],
  arm: ['arm', 'palm'],
  frame: ['frame', 'camera', 'monitor', 'paintings', 'photos', 'film', 'symbols', 'kidDraw'],
  write: ['write', 'brush', 'quill'],
  newer: ['newer', 'pencil'],
  newShoes: ['newShoes'],
  again: ['again', 'loop', 'replay', 'repeat'],
  plusOne: ['plusOne'],
  door: ['door', 'openbox', 'window', 'unlockKey'],
  start: ['start', 'golight', 'power'],
  first: ['first', 'medal'],
};
// A grid word can also show as one picture (in a sentence, or scaled by suli and lili): then it
// uses its own main picture and that meaning's alternatives.
ALT.lukin = ['lukin', 'binoc', 'reading', 'eyes', 'seek', 'watchTv'];
ALT.luka = ['luka', 'press', 'lightSwitch'];
ALT.sitelen = ['sitelen', 'camera', 'monitor', 'paintings', 'photos', 'film', 'symbols', 'kidDraw'];
ALT.sin = ['sin', 'pencil'];
ALT.open = ['open', 'openbox', 'window', 'unlockKey'];
// Words with only a hint picture can have alternatives too: the first is the hint picture itself.
D.kama = HP.kama;
ALT.kama = ['kama', 'kamaDoor'];
Object.assign(ALT, { comeHome: ['comeHome'], butterfly: ['butterfly'], nextDay: ['nextDay'] });
ALT.lon = ['lon', 'lonBox', 'lonTable', 'mapPin'];
ALT.lonAt = ['lonAt', 'lonBox', 'lonTable', 'mapPin'];
ALT.lonReal = ['lonReal', 'lonThere', 'realGhost', 'realDino'];
ALT.lonYes = ['lonYes', 'lonForm', 'yesBubbles', 'yesOffer'];
D.kalama = HP.kalama;
ALT.kalama = ['kalama', 'notes', 'guitar'];
// The third has no person in it, as for eating.
Object.assign(ALT, { drum: ['drum', 'trumpet'], bell: ['bell', 'alarm'], shout: ['shout', 'sing', 'beeLoud'] });
ALT.mute = ['mute', 'manydots', 'ball99'];
ALT.ijo = ['ijo', 'things'];
// (kule's are in colours.ts.)


/**
 * The pictures a word may take inside a sentence, where they differ from ALT. There, a picture that shows
 * another thing or person reads as part of the sentence: moku's fish made "jan li moku e kili" a person, a
 * fish and an apple; lukin's reader and lape's person in bed added a person; ike's rotten apple and devil
 * added a thing and a character; telo's rain put a cloud in "soweli li moku e telo" (user experience test, 2026-12-22).
 */
export const SENT_ALT: Record<string, string[]> = {
  moku: ['moku'],
  lukin: ['lukin', 'binoc'],
  lape: ['lape'],
  ike: ['ike', 'thumbdown'],
  telo: ['telo', 'wave'],
  // No chicken or penguin: alone, a bird that walks about was taken for soweli (Joe, 2026-12-29). They stay in the collage, and so
  // does the flying one, which can't also eat or sleep.
  waso: ['waso', 'owl', 'duck', 'parrot', 'flamingo'],
  // Of the 2026-12-23 pictures, only other examples of the same thing go in sentences (people, animals, birds, fruit,
  // plants). The rest add a person or a thing, or show another of the word's meanings.
  suno: ['suno', 'sunset'],
  pona: ['pona', 'thumbup', 'okHand'],
  suli: ['suli', 'suliTree', 'suliTomo'],
  lili: ['lili', 'liliTree', 'liliTomo'],
  mi: ['mi', 'mi2'],
  sina: ['sina', 'sina2'],
  ma: ['ma', 'globe', 'island'],
  tawa: ['tawa', 'walk'],
  sona: ['sona'],
  ala: ['ala', 'bigX'],
  tomo: ['tomo', 'flats', 'hut', 'shop'],
  nimi: ['abc'],
  nasin: ['nasin', 'signpost'],
  // Never the builder: "mi pali kepeken ilo" was me and someone in green with a hammer (check, 2026-12-23).
  pali: ['hammer'],
  toki: ['toki', 'chat'],
  luka: ['luka', 'press'],
  sitelen: ['sitelen', 'camera', 'monitor'],
  sin: ['sin', 'pencil'],
  open: ['open', 'openbox'],
  kule: ['kule', 'palette'],
  kama: ['kama', 'kamaDoor'],
  lon: ['lon', 'lonBox', 'lonTable'],
  kalama: ['kalama', 'drum'],
};

/**
 * Pictures left out of a picture question's wrong choices when it asks for this word, because they show it too: the
 * sun sets over the sea, and the duck swims. (Words that clash whatever the picture are in the core's `clash`.)
 * A new picture needs adding under every other word it shows.
 */
const PEOPLE = [
  'eating', 'eatBurger', 'drinking', 'drinkMug', 'shower', 'grownUp', 'young', 'lonThere', 'lonYes', 'armsX', 'kidDraw', 'photos', 'paintings', 'friends', 'shout', 'sing',
  'aha', 'headBrain', 'twoTalk', 'phoneCall', 'hello', 'comeHome', 'kamaDoor', 'realGhost', 'yesOffer', 'devil', 'aStars',
  'laptop', 'cook', 'pali', 'watchTv', 'reading', 'bed', 'hammock', 'walk', 'run', 'steps', 'leave', 'pana', 'giveFlower', 'delivery', 'nametag', 'jo', 'joPalm', 'joBook', 'joHouse', 'joUp',
  'semePuzzled', 'semeWho', 'oJan', 'niPoint',
];
export const NOT_FOR: Record<string, string[]> = {
  suno: ['window', 'desert', 'watchTv', 'kidDraw', 'paintings', 'sona', 'aha'],
  telo: ['sunset', 'duck', 'paintings', 'bit', 'nimi'],
  jan: PEOPLE,
  mi: PEOPLE,
  sina: PEOPLE,
  ona: PEOPLE,
  mama: PEOPLE,
  meli: PEOPLE,
  mije: PEOPLE,
  moku: ['cook', 'soil', 'method', 'emptyPlate', 'rotten', 'bit', 'enPlus', 'yesOffer', 'ijoShelf', 'nimi'],
  kili: ['rotten', 'emptyPlate', 'semeWhich', 'ijoShelf', 'enPlus', 'nimi'],
  soweli: ['eatRabbit', 'drinkCat', 'suliEle', 'liliEle', 'photos', 'realDino', 'lonBox', 'lonThere', 'enPets', 'ijoToys', 'nimi'],
  waso: ['tawaBird'],
  tomo: ['joHouse', 'suliTomo', 'liliTomo', 'suliTall', 'photos', 'kidDraw', 'comeHome', 'nimi'],
  kasi: ['suliTree', 'liliTree', 'sunHills', 'river', 'fieldRoad', 'giveFlower', 'paintings', 'photos', 'watchTv'],
  ma: ['sunHills', 'river', 'fieldRoad', 'window', 'photos', 'watchTv'],
  ike: ['armsX', 'bigX'],
  suli: ['elephant', 'giraffe'],
  lili: ['mouse'],
  tawa: ['paperPlane', 'delivery', 'comeHome', 'trail', 'symbols', 'miArrow'],
  pana: ['yesOffer'],
  pali: ['write', 'brush', 'field', 'dirt'],
  toki: ['yesOffer', 'yesBubbles', 'lonYes'],
  luka: ['stopHand', 'coinHand', 'giveFlower', 'hello', 'youTwo', 'youNotMe', 'friends'],
  sitelen: ['watchTv', 'palette', 'crayons', 'nimi', 'languages'],
  nimi: ['write', 'quill', 'languages'],
  ala: ['check', 'realGhost', 'realDino'],
  pona: ['check', 'lonReal', 'realGhost', 'realDino', 'yesOffer', 'yesBubbles'],
  open: ['leave', 'kamaDoor', 'replay', 'film'],
  sin: ['fixed'],
  jo: ['eating', 'eatBurger', 'drinking', 'drinkMug'],
  ilo: ['eating'],
  kepeken: ['eating'],
  ijo: ['binoc', 'reading', 'seek', 'watchTv', 'magnify'],
  ni: ['miArrow', 'country', 'region'],
  a: ['aha'],
  len: ['shout', 'sing', 'eating', 'eatBurger', 'drinking', 'drinkMug'],
  lipu: ['reading', 'write', 'quill', 'paintings', 'photos', 'languages', 'kidDraw', 'method'],
  seli: ['cook', 'candle'],
  olin: ['friends', 'weTwo'],
  tenpo: ['alarm', 'nextDay'],
  anu: ['semeWhich', 'signpost', 'maze', 'seek'],
  sama: ['friends', 'weTwo'],
  kulupu: ['friends', 'weTwo', 'youTwo', 'photos'],
  mani: ['coinHand', 'gold'],
  esun: ['shop'],
  musi: ['guitar', 'sing', 'ijoToys', 'things', 'symbols'],
  wawa: ['power'],
  pakala: ['broken', 'rotten', 'fixed'],
  moli: ['poison', 'rotten', 'devil'],
  lete: ['igloo', 'penguin', 'iceCream'],
  kiwen: ['mountains'],
  ko: ['soil', 'dirt', 'desert'],
  jaki: ['rotten', 'dirt', 'soil'],
  poki: ['drinkCat', 'eating', 'openbox', 'lonBox', 'gift', 'delivery', 'bucket', 'bathtub', 'ijoShelf'],
  supa: ['lonTable'],
  sike: ['globe', 'joPalm', 'ijoBall', 'suliBall', 'liliBall'],
  palisa: ['pencil', 'write', 'brush', 'crayons'],
  tu: ['enPlus', 'enPets'],
};

/** The swap button's icon: a turning arrow with a small picture. */
IC.swap =
  '<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="M17.5 9.5A7 7 0 1 0 12 19" stroke="currentColor" stroke-width="2.4" fill="none" stroke-linecap="round"/><path d="M19 3.5v6.5h-6.5" stroke="currentColor" stroke-width="2.4" fill="none" stroke-linecap="round" stroke-linejoin="round"/><rect x="13.5" y="13.5" width="9" height="8" rx="1.6" fill="currentColor"/><circle cx="20" cy="15.8" r="1" fill="#ce82ff"/><path d="M14.3 20.6l2.6-3 1.8 1.8 1.2-1.1 1.9 2.3z" fill="#ce82ff"/></svg>';
