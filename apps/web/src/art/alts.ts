/* eslint-disable */
// Alternative pictures. A word is met with its main picture; later questions rotate these in,
// and the intro and hint cards let you browse them. Same flat style as pictures.ts: light from
// the top-left, a darker plane on the right, a soft ground shadow. Trusted constant strings.
import { D, G, HP, IC, J, JP, KILI, VAR } from './pictures';

const g = (x: number, y: number, k: number, body: string) => `<g transform="translate(${x} ${y}) scale(${k})">${body}</g>`;
/** Swap colours in a picture string (for recoloured people and food). */
const recolor = (s: string, m: Record<string, string>) => Object.entries(m).reduce((a, [f, t]) => a.split(f).join(t), s);

/* suno: sun, light */
D.sunset =
  '<circle cx="50" cy="62" r="24" fill="#ff9f1c"/><circle cx="50" cy="62" r="17" fill="#ffc93c"/><path d="M50 26v-12M26 38l-8-8M74 38l8-8M16 62H4M84 62h12" stroke="#ff9f1c" stroke-width="5" stroke-linecap="round"/>' +
  '<path d="M4 64h92v32H4z" fill="#3aa0ff"/><path d="M4 64h92" stroke="#1f78d6" stroke-width="2"/><path d="M34 74h32M40 82h20M45 90h10" stroke="#ffc93c" stroke-width="3" stroke-linecap="round"/>';
D.candle =
  G +
  '<circle cx="50" cy="26" r="22" fill="#ffd23f" opacity=".22"/><rect x="38" y="42" width="24" height="46" rx="3" fill="#fff6d6"/><rect x="52" y="42" width="10" height="46" rx="3" fill="#ecd9b0"/>' +
  '<path d="M38 46v10a3 3 0 0 0 6 0v-10z" fill="#fff6d6"/><path d="M50 42v-6" stroke="#2a1636" stroke-width="2.5" stroke-linecap="round"/>' +
  '<path d="M50 12c-7 9-9 14-9 18a9 9 0 0 0 18 0c0-4-2-9-9-18z" fill="#ffab2e"/><path d="M50 20c-4 6-5 9-5 11a5 5 0 0 0 10 0c0-2-1-5-5-11z" fill="#ffe58a"/>' +
  '<rect x="28" y="86" width="44" height="6" rx="3" fill="#8f7fa3"/>';

/* telo: water */
D.wave =
  '<path d="M6 60c10-22 34-34 54-24 12 6 14 20 4 24-6 2-10-4-6-8 4 6 14 2 10-8-6-14-30-14-44 0-8 8-12 20-12 30h88v16H6z" fill="#5bb8ff"/><path d="M6 76c14-6 24 6 38 0s24-6 38 0 12 2 12 2v14H6z" fill="#3aa0ff"/>' +
  '<circle cx="70" cy="28" r="3" fill="#a9dcff"/><circle cx="78" cy="38" r="2" fill="#a9dcff"/>';
D.rain =
  '<path d="M24 50a14 14 0 0 1 4-27 20 20 0 0 1 38-2 15 15 0 0 1 10 29z" fill="#c3d2e0"/><path d="M28 50h48a15 15 0 0 0 4-4H24a14 14 0 0 0 4 4z" fill="#a3b4c6"/>' +
  '<path d="M32 60q-4 8 0 10t4-4zM50 64q-4 8 0 10t4-4zM68 60q-4 8 0 10t4-4zM41 78q-4 8 0 10t4-4zM59 78q-4 8 0 10t4-4z" fill="#3aa0ff"/>';

/* tomo: building, home */
D.flats =
  G +
  '<rect x="22" y="10" width="56" height="82" rx="3" fill="#ff9a8b"/><rect x="60" y="10" width="18" height="82" fill="#e0806f"/><rect x="20" y="8" width="60" height="6" rx="2" fill="#e0715f"/>' +
  // A home on each floor: curtained windows, then a balcony with a rail; plants and washing on some.
  [20, 44, 68].map((y) => `<rect x="28" y="${y}" width="16" height="14" rx="1.5" fill="#bfe6ff"/><path d="M28 ${y}h16v4c-3 2-5 2-8 0-3 2-5 2-8 0z" fill="#ffd23f"/><rect x="56" y="${y}" width="16" height="14" rx="1.5" fill="#bfe6ff"/><path d="M56 ${y}h16v4c-3 2-5 2-8 0-3 2-5 2-8 0z" fill="#8e5bd0"/>` +
    `<rect x="24" y="${y + 14}" width="52" height="3" rx="1" fill="#5c6170"/><path d="M26 ${y + 17}v6M34 ${y + 17}v6M42 ${y + 17}v6M58 ${y + 17}v6M66 ${y + 17}v6M74 ${y + 17}v6" stroke="#5c6170" stroke-width="1.6"/><rect x="24" y="${y + 22}" width="52" height="2" fill="#5c6170"/>`).join('') +
  '<rect x="30" y="29" width="7" height="5" rx="1" fill="#c4874f"/><circle cx="31" cy="27" r="3.5" fill="#3cb371"/><circle cx="35.5" cy="26" r="3.5" fill="#2f9e60"/>' +
  '<rect x="62" y="77" width="7" height="5" rx="1" fill="#c4874f"/><circle cx="63.5" cy="75" r="3.5" fill="#3cb371"/><circle cx="67.5" cy="74" r="3.5" fill="#2f9e60"/>' +
  '<path d="M56 49q8 3 16 0" stroke="#fff" stroke-width="1.2" fill="none"/><path d="M58 50h5v7h-5z" fill="#ff5a5f"/><path d="M65 50.5h5l-1 5h-3z" fill="#3aa0ff"/>' +
  '<path d="M28 74q8 3 16 0" stroke="#fff" stroke-width="1.2" fill="none"/><path d="M30 75h5v6h-5z" fill="#ffc93c"/><path d="M37 75.5h5v5h-5z" fill="#fff"/>';
D.hut =
  G +
  '<rect x="22" y="50" width="56" height="42" fill="#f0d9a8"/><rect x="56" y="50" width="22" height="42" fill="#d9bc84"/><rect x="43" y="64" width="14" height="28" rx="2" fill="#8a5a3b"/>' +
  '<path d="M10 54L50 18l40 36z" fill="#e3a417"/><path d="M50 18l40 36H66z" fill="#b9801a"/><path d="M22 46l10-9M34 44l12-11M56 33l12 11M66 37l10 9" stroke="#b9801a" stroke-width="2.5" stroke-linecap="round"/>';

/* waso: birds in general */
D.duck =
  '<path d="M6 84q11-7 22 0t22 0t22 0t22 0v8H6z" fill="#5bb8ff"/><path d="M6 84q11-7 22 0t22 0t22 0t22 0" stroke="#3aa0ff" stroke-width="3" fill="none"/>' +
  '<path d="M24 66c0-12 12-18 26-18h10c10 0 18 6 18 14s-8 18-26 18H36c-7 0-12-6-12-14z" fill="#ffd23f"/><path d="M60 48c10 0 18 6 18 14s-8 18-26 18c10-6 14-12 12-20-1-6-2-9-4-12z" fill="#f4b400"/><path d="M40 64c6 6 16 6 22 0" stroke="#e3a417" stroke-width="3" fill="none" stroke-linecap="round"/>' +
  '<circle cx="34" cy="40" r="13" fill="#ffd23f"/><path d="M14 42q-2-6 9-6l3 6q-8 3-12 0z" fill="#ff9f1c"/><circle cx="31" cy="37" r="2.4" fill="#2a1636"/>';
D.owl =
  G +
  '<path d="M26 54c0-22 10-36 24-36s24 14 24 36-10 34-24 34-24-12-24-34z" fill="#9a6a3e"/><path d="M50 18c14 0 24 14 24 36s-10 34-24 34c10-8 14-20 14-34s-4-28-14-36z" fill="#7d5430"/><path d="M26 34l6-16 10 10zM74 34l-6-16-10 10z" fill="#9a6a3e"/>' +
  '<path d="M36 62c0 12 6 20 14 20s14-8 14-20c0-7-6-10-14-10s-14 3-14 10z" fill="#e8cfa6"/><path d="M42 66l3 3 3-3M52 66l3 3 3-3M46 74l3 3 3-3" stroke="#9a6a3e" stroke-width="2" fill="none"/>' +
  '<circle cx="40" cy="40" r="10" fill="#fff"/><circle cx="60" cy="40" r="10" fill="#fff"/><circle cx="40" cy="40" r="5" fill="#2a1636"/><circle cx="60" cy="40" r="5" fill="#2a1636"/><path d="M46 48l4 7 4-7z" fill="#ff9f1c"/>' +
  '<path d="M42 88v4M58 88v4" stroke="#ff9f1c" stroke-width="3" stroke-linecap="round"/>';
D.flyer =
  '<ellipse cx="50" cy="93" rx="18" ry="3.5" fill="#2a1636" opacity=".1"/>' +
  '<path d="M44 52C40 32 48 14 64 8C64 26 60 40 56 52z" fill="#ff8a8d"/>' +
  '<path d="M72 54l18-9-3 15z" fill="#d63f48"/><ellipse cx="52" cy="58" rx="24" ry="12" fill="#ff5a5f"/><path d="M52 46a24 12 0 0 1 0 24a16 12 0 0 0 0-24z" fill="#d63f48"/>' +
  '<path d="M44 66c4 4 12 5 18 2" stroke="#ffd3a1" stroke-width="4" fill="none" stroke-linecap="round"/>' +
  '<circle cx="31" cy="50" r="10" fill="#ff5a5f"/><path d="M22 48l-11 4 11 3z" fill="#ff9f1c"/><circle cx="29" cy="48" r="2.2" fill="#2a1636"/>' +
  '<path d="M50 56C58 42 72 34 88 34C82 46 70 54 58 58z" fill="#d63f48"/>';

/* lape: sleep */
D.bed =
  G +
  '<rect x="8" y="48" width="8" height="42" rx="2" fill="#8a5a3b"/><rect x="84" y="60" width="8" height="30" rx="2" fill="#6b4226"/><rect x="10" y="68" width="80" height="12" rx="3" fill="#8a5a3b"/>' +
  '<ellipse cx="28" cy="62" rx="13" ry="6" fill="#fff"/><circle cx="30" cy="55" r="9" fill="#f2b38a"/><path d="M21 53a9 9 0 0 1 17-3c-6-2-12-1-17 3z" fill="#2a1636"/><path d="M27 57q2 2 4 0" stroke="#2a1636" stroke-width="1.6" fill="none" stroke-linecap="round"/>' +
  '<path d="M38 56h48a4 4 0 0 1 4 4v10H38z" fill="#3aa0ff"/><path d="M70 56h16a4 4 0 0 1 4 4v10H70z" fill="#1f78d6"/>' +
  '<text x="46" y="40" font-size="18" font-weight="700" fill="#5bb8ff" font-family="Fredoka,sans-serif">z</text><text x="60" y="26" font-size="13" font-weight="700" fill="#5bb8ff" font-family="Fredoka,sans-serif">z</text>';

/* pona and ike: thumbs, a rotten apple */
const THUMB =
  '<rect x="10" y="50" width="22" height="34" rx="3" fill="#3aa0ff"/><rect x="24" y="50" width="8" height="34" fill="#1f78d6"/>' +
  '<path d="M38 22a7 7 0 0 1 14 0c0 9-2 16-4 26h22a8 8 0 0 1 2 16 7 7 0 0 1-2 11 6 6 0 0 1-4 9H32V50c4-6 6-14 6-28z" fill="#f2b38a"/>' +
  '<path d="M72 64H58M70 75H58" stroke="#dd9468" stroke-width="3" stroke-linecap="round"/><path d="M56 48h14a8 8 0 0 1 2 16 7 7 0 0 1-2 11 6 6 0 0 1-4 9h-6c8-10 6-26-4-36z" fill="#dd9468" opacity=".6"/>';
D.thumbup = G + THUMB;
D.thumbdown = G + `<g transform="rotate(180 50 50)">${THUMB.split('#3aa0ff').join('#a48fb8').split('#1f78d6').join('#8a73a0')}</g>`;
D.rotten =
  recolor(KILI, { '#e8423f': '#a3864a', '#b8302f': '#7f6534', '#3cb371': '#8f9a5a' }) +
  '<circle cx="36" cy="62" r="5" fill="#6b4c22"/><circle cx="58" cy="70" r="4" fill="#6b4c22"/><circle cx="44" cy="44" r="3" fill="#6b4c22"/>' +
  '<path d="M64 52q10-8 12 2t10-2" stroke="#9bd36a" stroke-width="5" fill="none" stroke-linecap="round"/><circle cx="64" cy="52" r="4" fill="#4a3216"/>';

/* suli and lili: a big and a small one, like the main pictures */
const sizes = (body: string, bigFirst: boolean) =>
  `<g${bigFirst ? ' opacity=".3"' : ''} transform="translate(2 55.8) scale(.4)">${body}</g><g${bigFirst ? '' : ' opacity=".3"'} transform="translate(28 24) scale(.74)">${body}</g>`;
D.suliTree = sizes(D.tree, true);
D.suliTomo = sizes(D.tomo, true);
D.liliTree = sizes(D.tree, false);
D.liliTomo = sizes(D.tomo, false);

/* mi and sina: other people */
D.mi2 = recolor(D.mi, { '#ff5a5f': '#3cb371', '#d63f48': '#2a9157', '#f2b38a': '#c68a5e', '#dd9468': '#a86f47' });
D.sina2 = recolor(D.sina, { '#3aa0ff': '#ffc93c', '#1f78d6': '#e3a417', '#f2b38a': '#8d5a3b', '#dd9468': '#6e4429', '#ff5a5f': '#8e5bd0' });

/* jan: more people for the grid */
D.jan5 = JP('#ff9f1c', '#e8820a', '#8d5a3b', '#6e4429', '#2a1636', 1);
D.jan6 = JP('#3cb371', '#2a9157', '#f6c9a6', '#e0a880', '#e3a417');
D.jan7 = g(14, 26, 0.72, JP('#ff8fb1', '#e0668c', '#c68a5e', '#a86f47', '#2a1636', 1));
D.jan8 = JP('#5c6170', '#3f4350', '#f2b38a', '#dd9468', '#e8e4ee');

/* ma: land, the world */
D.globe =
  '<circle cx="50" cy="50" r="38" fill="#3aa0ff"/><path d="M50 12a38 38 0 0 1 0 76a27 38 0 0 0 0-76z" fill="#1f78d6"/>' +
  '<path d="M30 22c8 2 14 8 12 16-2 6-10 6-12 14-2 6 2 12-2 16-8-8-12-20-10-32 2-6 6-10 12-14z" fill="#3cb371"/>' +
  '<path d="M58 18c8 0 16 6 20 14-6 2-12-2-16 4-4 6 6 10 4 18-2 6-8 10-12 14 0-10-6-14-4-22 2-6 8-8 6-14-1-6-6-10 2-14z" fill="#2f9e60"/>' +
  '<circle cx="38" cy="36" r="6" fill="#fff" opacity=".25"/>';
D.island =
  '<path d="M4 78h92v16H4z" fill="#3aa0ff"/><path d="M4 86q11-5 22 0t22 0t22 0t22 0" stroke="#1f78d6" stroke-width="3" fill="none"/>' +
  '<path d="M16 80c8-18 60-18 68 0z" fill="#ffd98a"/><path d="M58 66c14 2 22 6 26 14H62c0-6-2-10-4-14z" fill="#f0c060"/>' +
  '<path d="M46 72q0-26 12-44" stroke="#8a5a3b" stroke-width="5" fill="none" stroke-linecap="round"/>' +
  '<path d="M58 28C48 18 34 18 24 26c12-2 24 0 34 2zM58 28C62 16 74 10 86 14c-12 2-20 8-28 14zM58 28c10-2 22 2 28 12-10-6-20-8-28-12zM58 28c-10 2-20 10-24 20 6-8 14-14 24-20z" fill="#3cb371"/>' +
  '<circle cx="54" cy="32" r="3" fill="#8a5a3b"/><circle cx="60" cy="33" r="3" fill="#6b4226"/>';

/* sona: knowing */
D.book =
  G +
  '<path d="M6 30v54c14-4 30-4 44 4 14-8 30-8 44-4V30z" fill="#3aa0ff"/>' +
  '<path d="M50 30C40 22 22 22 10 26v52c12-4 30-4 40 4z" fill="#fff"/><path d="M50 30c10-8 28-8 40-4v52c-12-4-30-4-40 4z" fill="#eaf6ff"/>' +
  '<path d="M18 38c8-2 16-2 24 2M18 48c8-2 16-2 24 2M18 58c8-2 16-2 24 2M58 40c8-4 16-4 24-2M58 50c8-4 16-4 24-2M58 60c8-4 16-4 24-2" stroke="#8f7fa3" stroke-width="2.5" stroke-linecap="round" fill="none"/>';

/* ala: no */
D.shake =
  '<circle cx="50" cy="50" r="30" fill="#c3b1d4"/><path d="M50 20a30 30 0 0 1 0 60a21 30 0 0 0 0-60z" fill="#a48fb8"/>' +
  '<circle cx="40" cy="46" r="3.5" fill="#2a1636"/><circle cx="60" cy="46" r="3.5" fill="#2a1636"/><path d="M40 62h20" stroke="#2a1636" stroke-width="4" stroke-linecap="round"/>' +
  '<path d="M12 36q-6 14 0 28M5 30q-7 20 0 40M88 36q6 14 0 28M95 30q7 20 0 40" stroke="#ff5a5f" stroke-width="4" fill="none" stroke-linecap="round"/>';

/* pana: give, send */
D.gift =
  G +
  '<rect x="40" y="26" width="40" height="34" rx="3" fill="#8e5bd0"/><rect x="64" y="26" width="16" height="34" fill="#6f3fb3"/><rect x="56" y="26" width="8" height="34" fill="#ffc93c"/>' +
  '<path d="M60 26c-6-10-16-8-12-2 2 3 8 2 12 2zM60 26c6-10 16-8 12-2-2 3-8 2-12 2z" fill="#ffc93c"/>' +
  '<path d="M14 62h26l6-2h38a5 5 0 0 1 0 10H54l-6 8H14z" fill="#f2b38a"/><path d="M54 70h30a5 5 0 0 0 4-6c-2 2-4 2-6 2H56z" fill="#dd9468"/>' +
  '<rect x="2" y="58" width="16" height="24" rx="2" fill="#3aa0ff"/><rect x="12" y="58" width="6" height="24" fill="#1f78d6"/>';
D.mail =
  '<path d="M8 50h20M4 62h22M10 74h16" stroke="#8f7fa3" stroke-width="4" stroke-linecap="round"/>' +
  '<rect x="32" y="34" width="60" height="44" rx="4" fill="#fff" stroke="#2a1636" stroke-width="3"/><path d="M34 37l28 22 28-22" stroke="#2a1636" stroke-width="3" fill="none" stroke-linejoin="round"/>' +
  '<rect x="76" y="40" width="10" height="12" fill="#ff5a5f"/>';

/* nimi: word, name */
D.label =
  '<path d="M50 6v20" stroke="#8f7fa3" stroke-width="3"/><rect x="14" y="26" width="72" height="52" rx="7" fill="#ff5a5f"/><rect x="56" y="26" width="30" height="52" rx="7" fill="#d63f48"/>' +
  '<rect x="20" y="40" width="60" height="32" rx="4" fill="#fff"/><circle cx="50" cy="32" r="3" fill="#fff"/>' +
  '<circle cx="32" cy="56" r="7" fill="#f2b38a"/><path d="M44 52h28M44 62h18" stroke="#2a1636" stroke-width="4" stroke-linecap="round"/>';

/* pali: work, make */
D.hammer =
  G +
  '<rect x="8" y="74" width="84" height="16" rx="2" fill="#c4874f"/><rect x="60" y="74" width="32" height="16" rx="2" fill="#a0673f"/>' +
  '<rect x="31" y="58" width="4" height="17" fill="#9aa0ad"/><rect x="26" y="55" width="14" height="5" rx="2" fill="#7a7f8c"/>' +
  // Raised over the nail, about to come down.
  '<g transform="rotate(-30 70 60)"><rect x="64" y="24" width="10" height="56" rx="4" fill="#8a5a3b"/><rect x="69" y="24" width="5" height="56" rx="2" fill="#6b4226"/>' +
  '<rect x="52" y="10" width="40" height="16" rx="3" fill="#7a7f8c"/><rect x="52" y="10" width="40" height="6" rx="3" fill="#9aa0ad"/></g>' +
  '<path d="M18 52l-6-4M48 52l6-4M33 46v-6" stroke="#ffc93c" stroke-width="3" stroke-linecap="round"/>' +
  '<path d="M40 30q6-10 14-12" stroke="#c9c3cf" stroke-width="3" fill="none" stroke-linecap="round"/>';

/* toki: talk */
D.chat =
  '<path d="M10 14h48a6 6 0 0 1 6 6v24a6 6 0 0 1-6 6H30L18 60V50h-8a6 6 0 0 1-6-6V20a6 6 0 0 1 6-6z" fill="#5bb8ff"/>' +
  '<path d="M42 44h48a6 6 0 0 1 6 6v24a6 6 0 0 1-6 6h-8v10L70 80H42a6 6 0 0 1-6-6V50a6 6 0 0 1 6-6z" fill="#ff8fb1"/>' +
  '<circle cx="56" cy="62" r="4" fill="#fff"/><circle cx="66" cy="62" r="4" fill="#fff"/><circle cx="76" cy="62" r="4" fill="#fff"/>';

/* nasin: way, road */
D.signpost =
  G +
  '<rect x="46" y="12" width="8" height="80" rx="2" fill="#8a5a3b"/><rect x="50" y="12" width="4" height="80" fill="#6b4226"/>' +
  '<path d="M22 20h52l10 9-10 9H22z" fill="#ffc93c"/><path d="M78 46H26l-10 9 10 9h52z" fill="#3aa0ff"/>';
D.trail =
  '<path d="M16 84C32 60 72 82 62 54S40 30 76 28" stroke="#8f7fa3" stroke-width="4" stroke-dasharray="2 7" stroke-linecap="round" fill="none"/>' +
  '<circle cx="16" cy="84" r="7" fill="#3cb371"/><circle cx="16" cy="84" r="3" fill="#fff"/>' +
  '<path d="M78 36c-8-10-11-14-11-19a11 11 0 0 1 22 0c0 5-3 9-11 19z" fill="#ff5a5f"/><circle cx="78" cy="17" r="4.5" fill="#fff"/>';

/* sin: new, again */
D.loop =
  G +
  '<path d="M26 50a24 24 0 0 1 38-19.5" stroke="#3cb371" stroke-width="9" fill="none" stroke-linecap="round"/><path d="M74 50a24 24 0 0 1-38 19.5" stroke="#2f9e60" stroke-width="9" fill="none" stroke-linecap="round"/>' +
  '<path d="M57 19l17 7-6 17z" fill="#3cb371"/><path d="M43 81l-17-7 6-17z" fill="#2f9e60"/>';

/* moku: food */
D.fish =
  G +
  '<ellipse cx="50" cy="74" rx="42" ry="14" fill="#eaf6ff"/><ellipse cx="50" cy="72" rx="34" ry="9" fill="#fff"/>' +
  '<path d="M16 60c10-16 42-18 58 0-16 18-48 16-58 0z" fill="#ff9f1c"/><path d="M48 46c14-2 20 4 26 14-6 8-14 12-26 12 8-8 8-18 0-26z" fill="#e8820a"/>' +
  '<path d="M72 60l16-10v20z" fill="#e8820a"/><circle cx="27" cy="57" r="2.5" fill="#2a1636"/><path d="M40 51q4 9 0 18M50 50q4 10 0 20" stroke="#c46a08" stroke-width="2" fill="none"/>';
D.cheese =
  G +
  '<path d="M14 58L64 30l24 28z" fill="#ffe08a"/><path d="M14 58h74v30H14z" fill="#ffd23f"/><path d="M64 58h24v30H64z" fill="#e8b51f"/>' +
  '<circle cx="30" cy="72" r="5" fill="#e8b51f"/><circle cx="48" cy="80" r="3.5" fill="#e8b51f"/><circle cx="50" cy="66" r="3" fill="#e8b51f"/><ellipse cx="58" cy="46" rx="5" ry="2.5" fill="#e8b51f"/>';
D.mug =
  G +
  '<path d="M38 30q-5-6 0-11t0-11M52 30q-5-6 0-11t0-11" stroke="#2a1636" stroke-width="3" fill="none" stroke-linecap="round" opacity=".3"/>' +
  '<path d="M66 48h8a11 11 0 0 1 0 22h-8" stroke="#1f78d6" stroke-width="6" fill="none"/>' +
  '<rect x="22" y="36" width="48" height="54" rx="6" fill="#3aa0ff"/><rect x="54" y="36" width="16" height="54" rx="6" fill="#1f78d6"/><rect x="22" y="36" width="48" height="8" rx="4" fill="#7a4a2a"/>';
D.carrot =
  G +
  '<path d="M26 26C36 18 50 22 54 30L84 84C86 90 82 92 78 88L24 44C18 38 20 30 26 26z" fill="#ff9f1c"/><path d="M54 30L84 84C86 90 82 92 78 88L46 58C56 50 58 40 54 30z" fill="#e8820a"/>' +
  '<path d="M26 26C18 16 14 10 16 4 22 10 26 16 28 24zM28 24C26 14 30 6 36 4 36 12 34 18 30 26zM24 30C14 28 8 22 6 16 14 18 20 22 24 28z" fill="#3cb371"/>' +
  '<path d="M36 42l7-4M50 56l7-4M62 70l6-4" stroke="#c46a08" stroke-width="3" stroke-linecap="round"/>';

/* kili: fruit */
D.pear =
  G +
  '<path d="M50 24c-8 0-10 10-10 18 0 8-14 14-14 28a24 20 0 0 0 48 0c0-14-14-20-14-28 0-8-2-18-10-18z" fill="#b5d334"/>' +
  '<path d="M50 24c8 0 10 10 10 18 0 8 14 14 14 28a24 20 0 0 1-24 20c12-6 16-16 14-26-2-10-10-14-12-22-1-6 0-12-2-18z" fill="#93b021"/>' +
  '<path d="M50 26q0-10 5-14" stroke="#8a5a3b" stroke-width="3.5" fill="none" stroke-linecap="round"/><ellipse cx="62" cy="14" rx="8" ry="4" fill="#3cb371" transform="rotate(-20 62 14)"/>' +
  '<ellipse cx="38" cy="66" rx="4" ry="8" fill="#fff" opacity=".45" transform="rotate(20 38 66)"/>';
D.cherry =
  G +
  '<path d="M32 58Q40 32 58 14M68 58Q64 34 58 14" stroke="#3cb371" stroke-width="3.5" fill="none" stroke-linecap="round"/><ellipse cx="68" cy="16" rx="10" ry="5" fill="#3cb371" transform="rotate(-20 68 16)"/>' +
  '<circle cx="32" cy="72" r="16" fill="#d62f4b"/><path d="M32 56a16 16 0 0 1 0 32a10 16 0 0 0 0-32z" fill="#a8203a"/>' +
  '<circle cx="68" cy="72" r="16" fill="#d62f4b"/><path d="M68 56a16 16 0 0 1 0 32a10 16 0 0 0 0-32z" fill="#a8203a"/>' +
  '<circle cx="26" cy="66" r="3.5" fill="#fff" opacity=".6"/><circle cx="62" cy="66" r="3.5" fill="#fff" opacity=".6"/>';
D.melon =
  G +
  '<path d="M8 42h84a42 42 0 0 1-84 0z" fill="#3cb371"/><path d="M13 42h74a37 37 0 0 1-74 0z" fill="#eaffd6"/><path d="M17 42h66a33 33 0 0 1-66 0z" fill="#ff5a5f"/>' +
  '<path d="M62 42h21a33 33 0 0 1-23 31c6-10 6-22 2-31z" fill="#e8423f"/>' +
  [[34, 52], [50, 50], [66, 52], [42, 62], [58, 62], [50, 70]].map(([x, y]) => `<ellipse cx="${x}" cy="${y}" rx="2" ry="3.2" fill="#2a1636"/>`).join('');
D.strawberry =
  G +
  '<path d="M50 88C30 78 18 56 22 40c4-10 18-12 28-8 10-4 24-2 28 8 4 16-8 38-28 48z" fill="#ff4b5c"/><path d="M50 32c10-4 24-2 28 8 4 16-8 38-28 48 12-14 18-34 14-48-2-6-8-8-14-8z" fill="#d6304a"/>' +
  [[36, 48], [50, 46], [62, 50], [42, 60], [56, 62], [48, 74], [32, 56]].map(([x, y]) => `<ellipse cx="${x}" cy="${y}" rx="1.6" ry="2.4" fill="#ffe58a"/>`).join('') +
  '<path d="M50 36c-6-8-16-10-24-6 8 1 12 3 14 6-6 1-10 4-12 9 8-4 14-5 22-5s14 1 22 5c-2-5-6-8-12-9 2-3 6-5 14-6-8-4-18-2-24 6z" fill="#3cb371"/><path d="M50 36V24" stroke="#2f9e60" stroke-width="3" stroke-linecap="round"/>';

/* soweli: animals */
D.cow =
  G +
  '<rect x="34" y="74" width="8" height="18" rx="3" fill="#e8e4ee"/><rect x="68" y="74" width="8" height="18" rx="3" fill="#c9c3cf"/><path d="M86 58q8 6 4 18" stroke="#c9c3cf" stroke-width="3" fill="none" stroke-linecap="round"/>' +
  '<ellipse cx="58" cy="64" rx="30" ry="18" fill="#fff"/><path d="M58 46a30 18 0 0 1 0 36a20 18 0 0 0 0-36z" fill="#e8e4ee"/>' +
  '<path d="M52 52c6-4 14 0 12 6s-10 6-14 2-2-6 2-8zM74 62c4-2 10 2 8 6s-8 4-10 0z" fill="#2a1636"/>' +
  '<path d="M17 32q-5-7-1-11M35 32q5-7 1-11" stroke="#e0c080" stroke-width="3.5" fill="none" stroke-linecap="round"/><path d="M14 40l-8-4 6 8zM38 40l8-4-6 8z" fill="#c9c3cf"/>' +
  '<rect x="13" y="30" width="26" height="32" rx="12" fill="#fff"/><path d="M26 30h1a12 12 0 0 1 12 12v8a12 12 0 0 1-12 12h-1c6-4 8-10 8-16s-2-12-8-16z" fill="#e8e4ee"/>' +
  '<ellipse cx="26" cy="56" rx="13" ry="9" fill="#ffb3c1"/><circle cx="22" cy="56" r="1.8" fill="#2a1636"/><circle cx="30" cy="56" r="1.8" fill="#2a1636"/><circle cx="20" cy="41" r="2.2" fill="#2a1636"/><circle cx="32" cy="41" r="2.2" fill="#2a1636"/>';
D.bear =
  G +
  '<ellipse cx="50" cy="70" rx="26" ry="22" fill="#8a5a3b"/><path d="M50 48a26 22 0 0 1 0 44a17 22 0 0 0 0-44z" fill="#6b4226"/><ellipse cx="50" cy="74" rx="13" ry="14" fill="#c4874f"/>' +
  '<circle cx="32" cy="22" r="8" fill="#8a5a3b"/><circle cx="68" cy="22" r="8" fill="#6b4226"/><circle cx="32" cy="22" r="4" fill="#c4874f"/><circle cx="68" cy="22" r="4" fill="#c4874f"/>' +
  '<circle cx="50" cy="36" r="20" fill="#8a5a3b"/><path d="M50 16a20 20 0 0 1 0 40a13 20 0 0 0 0-40z" fill="#6b4226"/>' +
  '<ellipse cx="50" cy="44" rx="9" ry="7" fill="#c4874f"/><ellipse cx="50" cy="41" rx="4" ry="3" fill="#2a1636"/><circle cx="42" cy="32" r="2.4" fill="#2a1636"/><circle cx="58" cy="32" r="2.4" fill="#2a1636"/>' +
  '<ellipse cx="32" cy="89" rx="9" ry="5" fill="#8a5a3b"/><ellipse cx="68" cy="89" rx="9" ry="5" fill="#6b4226"/>';
D.mouse =
  G +
  '<path d="M80 84q16 0 12-18" stroke="#ff9aa2" stroke-width="3" fill="none" stroke-linecap="round"/>' +
  '<path d="M26 84c0-20 14-32 30-32s26 14 24 32z" fill="#b8b0c4"/><path d="M60 52c14 2 22 14 20 32H64c4-12 2-24-4-32z" fill="#9a90a8"/>' +
  '<circle cx="36" cy="52" r="12" fill="#b8b0c4"/><circle cx="36" cy="52" r="7" fill="#ff9aa2"/>' +
  '<path d="M12 74c0-12 10-22 22-22l10 32H22c-6 0-10-4-10-10z" fill="#b8b0c4"/>' +
  '<circle cx="26" cy="66" r="2.4" fill="#2a1636"/><circle cx="12" cy="74" r="3" fill="#ff5a5f"/><path d="M14 70l-8-4M14 76l-9 2" stroke="#2a1636" stroke-width="1" opacity=".5"/>' +
  '<ellipse cx="44" cy="86" rx="6" ry="3" fill="#ff9aa2"/><ellipse cx="66" cy="86" rx="6" ry="3" fill="#ff9aa2"/>';
D.sheep =
  G +
  '<rect x="36" y="72" width="6" height="20" rx="3" fill="#3d2d4a"/><rect x="64" y="72" width="6" height="20" rx="3" fill="#2a1636"/>' +
  [[42, 56, 13], [56, 50, 14], [70, 56, 13], [46, 70, 12], [62, 70, 12], [76, 66, 10]].map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#fff"/>`).join('') +
  [[72, 58, 9], [64, 72, 8], [78, 66, 6]].map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#ebe6f0"/>`).join('') +
  '<ellipse cx="16" cy="50" rx="7" ry="3.5" fill="#3d2d4a" transform="rotate(-20 16 50)"/><ellipse cx="26" cy="58" rx="10" ry="13" fill="#3d2d4a"/>' +
  '<circle cx="30" cy="44" r="7" fill="#fff"/><circle cx="24" cy="56" r="2" fill="#fff"/>';

/* kasi: plants */
D.cactus =
  G +
  '<path d="M36 72h28l-4 20H40z" fill="#d9744a"/><path d="M52 72h12l-4 20h-8z" fill="#b65a35"/>' +
  '<path d="M40 52H30a6 6 0 0 1-6-6V34a5 5 0 0 1 10 0v8h6z" fill="#3cb371"/><path d="M60 46h10a6 6 0 0 0 6-6V28a5 5 0 0 0-10 0v8h-6z" fill="#2f9e60"/>' +
  '<rect x="40" y="18" width="20" height="56" rx="10" fill="#3cb371"/><path d="M50 18a10 10 0 0 1 10 10v46H50z" fill="#2f9e60"/>' +
  '<path d="M45 30v4M45 46v4M45 60v4M55 38v4M55 54v4M29 38v3" stroke="#1d7a48" stroke-width="2" stroke-linecap="round"/><circle cx="50" cy="16" r="4" fill="#ff8fb1"/>';
D.pine =
  G +
  '<rect x="45" y="74" width="10" height="18" fill="#8a5a3b"/><rect x="50" y="74" width="5" height="18" fill="#6b4226"/>' +
  '<path d="M50 8L26 40h10L20 60h12L14 80h72L68 60h12L64 40h10z" fill="#2f9e60"/><path d="M50 8l24 32H64l16 20H68l18 20H54C62 56 58 30 50 8z" fill="#24834f"/>';
D.tulip =
  G +
  '<path d="M50 50V92" stroke="#24834f" stroke-width="4"/><path d="M50 80C38 80 30 70 32 60 42 62 50 70 50 80z" fill="#3cb371"/><path d="M50 84c10 0 18-10 16-22-8 2-16 10-16 22z" fill="#2f9e60"/>' +
  '<path d="M32 18l9 10 9-14 9 14 9-10v20a18 16 0 0 1-36 0z" fill="#ff5a5f"/><path d="M59 28l9-10v20a18 16 0 0 1-18 16c8-6 10-14 9-26z" fill="#d63f48"/>';
D.grass =
  G +
  '<path d="M22 92C20 72 16 58 8 46c12 10 18 24 20 46zM36 92c0-26 2-46 10-66 2 24-2 44 0 66zM28 92c-2-14 0-30 6-40-2 14-2 28 2 40z" fill="#3cb371"/>' +
  '<path d="M52 92c2-22 6-40 18-56-4 20-8 38-8 56zM66 92c4-16 12-28 26-34-10 10-16 22-18 34zM46 92c-2-18-6-30-14-38 10 8 16 20 18 38z" fill="#2f9e60"/>';

/* lukin: look, check */
D.binoc =
  G +
  '<rect x="20" y="24" width="20" height="18" rx="5" fill="#5c6170"/><rect x="60" y="24" width="20" height="18" rx="5" fill="#3f4350"/>' +
  '<rect x="14" y="36" width="30" height="46" rx="10" fill="#2a1636"/><rect x="56" y="36" width="30" height="46" rx="10" fill="#3d2d4a"/><rect x="40" y="44" width="20" height="16" rx="4" fill="#5c6170"/>' +
  '<circle cx="29" cy="68" r="10" fill="#3aa0ff"/><circle cx="71" cy="68" r="10" fill="#3aa0ff"/><circle cx="26" cy="65" r="3" fill="#fff"/><circle cx="68" cy="65" r="3" fill="#fff"/>';
D.magnify =
  G +
  '<rect x="10" y="14" width="56" height="72" rx="5" fill="#fff" stroke="#2a1636" stroke-width="3"/><path d="M20 28h36M20 40h36M20 52h22" stroke="#8f7fa3" stroke-width="3.5" stroke-linecap="round"/>' +
  '<path d="M68 70l18 18" stroke="#8a5a3b" stroke-width="9" stroke-linecap="round"/><circle cx="56" cy="58" r="17" fill="#eaf6ff" stroke="#2a1636" stroke-width="5"/>' +
  '<path d="M48 58l6 6 10-12" stroke="#22a45d" stroke-width="4" fill="none" stroke-linecap="round" stroke-linejoin="round"/>';

/* luka: tap, hand */
D.press =
  G +
  '<path d="M20 74h60v12a6 6 0 0 1-6 6H26a6 6 0 0 1-6-6z" fill="#8f7fa3"/><path d="M60 74h20v12a6 6 0 0 1-6 6H60z" fill="#6f5f85"/><ellipse cx="50" cy="72" rx="22" ry="7" fill="#e5484d"/>' +
  '<rect x="44" y="34" width="12" height="38" rx="6" fill="#f2b38a"/><rect x="32" y="6" width="36" height="34" rx="11" fill="#f2b38a"/><path d="M56 6h1a11 11 0 0 1 11 11v12a11 11 0 0 1-11 11h-3c6-4 8-10 8-17s-2-13-6-17z" fill="#dd9468"/>' +
  '<path d="M26 62l-8-4M74 62l8-4M22 72h-8M78 72h8" stroke="#ffc93c" stroke-width="3" stroke-linecap="round"/>';
D.palm = HP.luka;

/* sitelen: picture, writing */
D.camera =
  G +
  '<rect x="30" y="20" width="22" height="14" rx="3" fill="#3f4350"/><rect x="10" y="30" width="80" height="54" rx="8" fill="#5c6170"/><path d="M60 30h22a8 8 0 0 1 8 8v38a8 8 0 0 1-8 8H60z" fill="#3f4350"/>' +
  '<circle cx="50" cy="57" r="19" fill="#2a1636"/><circle cx="50" cy="57" r="12" fill="#3aa0ff"/><circle cx="46" cy="53" r="4" fill="#fff" opacity=".7"/><rect x="72" y="36" width="10" height="6" rx="2" fill="#ffc93c"/>';
D.brush =
  '<path d="M10 80c14-14 26 4 40-8s22-6 30-14" stroke="#ff5a5f" stroke-width="9" fill="none" stroke-linecap="round"/>' +
  '<g transform="rotate(40 70 36)"><rect x="64" y="2" width="10" height="40" rx="4" fill="#8a5a3b"/><rect x="69" y="2" width="5" height="40" rx="2" fill="#6b4226"/><rect x="62" y="40" width="14" height="10" fill="#9aa0ad"/><path d="M62 50h14c0 10-4 16-7 18-3-2-7-8-7-18z" fill="#ff5a5f"/></g>';

/* open: open, start, first */
D.openbox =
  G +
  '<path d="M20 46h60v44H20z" fill="#f4a259"/><path d="M58 46h22v44H58z" fill="#d9823b"/><path d="M24 46h52l-4-8H28z" fill="#6b4226"/>' +
  '<path d="M20 46L4 28l22 6z" fill="#ffc78f"/><path d="M80 46l16-18-22 6z" fill="#d9823b"/>' +
  '<path d="M50 30V8M36 26l-6-12M64 26l6-12" stroke="#ffc93c" stroke-width="4" stroke-linecap="round"/>';
D.golight =
  G +
  '<rect x="46" y="72" width="8" height="20" fill="#5c6170"/><rect x="32" y="6" width="36" height="68" rx="10" fill="#2a1636"/><path d="M50 6h8a10 10 0 0 1 10 10v48a10 10 0 0 1-10 10h-8z" fill="#3d2d4a"/>' +
  '<circle cx="50" cy="22" r="8" fill="#5a2a30"/><circle cx="50" cy="40" r="8" fill="#5a4a20"/><circle cx="50" cy="58" r="14" fill="#2ee67a" opacity=".25"/><circle cx="50" cy="58" r="9" fill="#2ee67a"/>';
D.medal =
  G +
  '<path d="M28 4h16l12 36H40zM72 4H56L44 40h16z" fill="#3aa0ff"/><path d="M56 4h16L60 40h-8z" fill="#1f78d6"/>' +
  '<circle cx="50" cy="62" r="24" fill="#ffc93c"/><path d="M50 38a24 24 0 0 1 0 48a16 24 0 0 0 0-48z" fill="#ffab2e"/><circle cx="50" cy="62" r="17" fill="none" stroke="#fff6d6" stroke-width="2"/>' +
  '<text x="50" y="72" text-anchor="middle" font-family="Fredoka,sans-serif" font-weight="700" font-size="28" fill="#b9801a">1</text>';

/* Joe's picture review (2026-12-21): new pictures he asked for, and kama and lon's chosen ones. */
const tick = (x: number, y: number, r: number) =>
  `<circle cx="${x}" cy="${y}" r="${r}" fill="#22a45d"/><path d="M${x - r * 0.45} ${y}l${r * 0.3} ${r * 0.32} ${r * 0.55}-${r * 0.6}" stroke="#fff" stroke-width="${r * 0.32}" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`;
const cross = (x: number, y: number, r: number) =>
  `<circle cx="${x}" cy="${y}" r="${r}" fill="#ff5a5f"/><path d="M${x - r * 0.44} ${y - r * 0.44}l${r * 0.88} ${r * 0.88}M${x + r * 0.44} ${y - r * 0.44}l-${r * 0.88} ${r * 0.88}" stroke="#fff" stroke-width="${r * 0.32}" stroke-linecap="round"/>`;
/** A short arrow pointing down at (x, y). */
const downArrow = (x: number, y: number) =>
  `<path d="M${x} ${y - 14}V${y}M${x - 6} ${y - 6}l6 6 6-6" stroke="#2a1636" stroke-width="4" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`;

/* tawa: someone walking, with movement lines and an arrow (the car read as its own word) */
D.walk =
  G +
  '<path d="M8 44h14M4 56h16M8 68h12" stroke="#8f7fa3" stroke-width="4" stroke-linecap="round"/>' +
  '<path d="M48 62L36 88" stroke="#1f78d6" stroke-width="10" stroke-linecap="round"/><path d="M54 62l12 26" stroke="#3aa0ff" stroke-width="10" stroke-linecap="round"/>' +
  '<ellipse cx="33" cy="90" rx="7" ry="3.5" fill="#2a1636"/><ellipse cx="71" cy="90" rx="7" ry="3.5" fill="#2a1636"/>' +
  '<path d="M50 44L36 60" stroke="#d63f48" stroke-width="8" stroke-linecap="round"/>' +
  '<path d="M40 40a12 12 0 0 1 24 0v22a4 4 0 0 1-4 4H44a4 4 0 0 1-4-4z" fill="#ff5a5f"/><path d="M56 30a12 12 0 0 1 8 10v22a4 4 0 0 1-4 4h-6c4-8 6-24 2-36z" fill="#d63f48"/>' +
  '<path d="M56 44l12 14" stroke="#ff5a5f" stroke-width="8" stroke-linecap="round"/><circle cx="70" cy="60" r="4.5" fill="#f2b38a"/><circle cx="35" cy="62" r="4.5" fill="#dd9468"/>' +
  '<circle cx="54" cy="18" r="11" fill="#f2b38a"/><path d="M43 17a11 11 0 0 1 20-6c-6-1-14 0-20 6z" fill="#2a1636"/><circle cx="59" cy="18" r="1.7" fill="#2a1636"/>' +
  '<path d="M74 30h18M86 24l6 6-6 6" stroke="#2a1636" stroke-width="4" fill="none" stroke-linecap="round" stroke-linejoin="round"/>';

/* sina: one person pointing at another (Joe: more than a pointing hand) */
D.sina3 =
  G +
  g(-6, 36, 0.62, J('#ff5a5f', '#d63f48')) +
  '<path d="M34 72L52 60" stroke="#ff5a5f" stroke-width="7" stroke-linecap="round"/><circle cx="54" cy="59" r="4.5" fill="#f2b38a"/><path d="M56 58l7-4" stroke="#f2b38a" stroke-width="3.5" stroke-linecap="round"/>' +
  g(40, 24, 0.72, J('#3aa0ff', '#1f78d6'));

/* nimi: a name tag on a person, with an arrow at it */
D.nametag =
  g(6, 6, 0.88, J('#8e5bd0', '#6f3fb3')) +
  '<rect x="30" y="60" width="22" height="16" rx="2.5" fill="#fff" stroke="#2a1636" stroke-width="1.5"/><rect x="30" y="60" width="22" height="5" rx="2" fill="#ff5a5f"/>' +
  '<path d="M34 69.5h14M34 73h9" stroke="#2a1636" stroke-width="1.8" stroke-linecap="round"/>' +
  '<path d="M6 30q4 22 20 32" stroke="#2a1636" stroke-width="4" fill="none" stroke-linecap="round"/><path d="M28 66l-12-2 7-9z" fill="#2a1636"/>';

/* lukin: someone reading a book */
D.reading =
  g(4, 4, 0.92, J('#3cb371', '#2f9e60')) +
  '<path d="M50 60c-8-6-18-6-26-3v24c8-3 18-3 26 3z" fill="#fff" stroke="#2a1636" stroke-width="2"/><path d="M50 60c8-6 18-6 26-3v24c-8-3-18-3-26 3z" fill="#eaf6ff" stroke="#2a1636" stroke-width="2"/>' +
  '<path d="M29 65c5-1 10-1 16 1M29 71c5-1 10-1 16 1M55 66c6-2 11-2 16-1M55 72c6-2 11-2 16-1" stroke="#8f7fa3" stroke-width="1.8" fill="none" stroke-linecap="round"/>' +
  '<circle cx="22" cy="72" r="5" fill="#f2b38a"/><circle cx="78" cy="72" r="5" fill="#dd9468"/>';

/* sitelen: a screen showing a picture */
D.monitor =
  G +
  '<rect x="44" y="70" width="12" height="16" fill="#7a7f8c"/><rect x="30" y="84" width="40" height="6" rx="3" fill="#5c6170"/>' +
  '<rect x="6" y="14" width="88" height="60" rx="6" fill="#2a1636"/><rect x="12" y="20" width="76" height="46" rx="2" fill="#bfe6ff"/>' +
  '<circle cx="72" cy="32" r="6" fill="#ffc93c"/><path d="M12 66l22-24 14 14 10-8 30 18z" fill="#3cb371"/><path d="M58 48l30 18H64z" fill="#2f9e60"/>';

/* kalama: a drum being hit, and someone calling out */
D.drum =
  G +
  '<path d="M20 44v34c0 8 14 14 30 14s30-6 30-14V44z" fill="#ff5a5f"/><path d="M62 56c10-2 18-6 18-12v34c0 8-8 12-18 14z" fill="#d63f48"/>' +
  '<path d="M20 50l12 38M38 56l8 36M56 56l-6 36M74 50l-8 40" stroke="#ffc93c" stroke-width="2.5"/>' +
  '<ellipse cx="50" cy="44" rx="30" ry="11" fill="#fff6d6" stroke="#e3a417" stroke-width="3"/>' +
  '<path d="M84 8L54 38" stroke="#8a5a3b" stroke-width="5" stroke-linecap="round"/><circle cx="53" cy="39" r="4.5" fill="#6b4226"/>' +
  '<path d="M26 26l-6-6M36 20l-2-8M16 36l-8-2" stroke="#3aa0ff" stroke-width="3.5" stroke-linecap="round"/>';
D.shout =
  g(-6, 8, 0.86, J('#ffc93c', '#e3a417')) +
  '<ellipse cx="37" cy="43.5" rx="4" ry="5" fill="#2a1636"/><ellipse cx="37" cy="45" rx="2.5" ry="2" fill="#ff5a5f"/>' +
  '<path d="M60 36a12 12 0 0 1 0 16M68 28a24 24 0 0 1 0 32M76 20a36 36 0 0 1 0 48" stroke="#3aa0ff" stroke-width="5" fill="none" stroke-linecap="round"/>';

/* mute: one faded dot beside many bright ones (not one: many) */
D.manydots =
  // No arrow between them (Joe: just one faded dot, then many).
  '<circle cx="20" cy="50" r="9" fill="#c9c3cf"/>' +
  [28, 50, 72].map((y) => [52, 70, 88].map((x) => `<circle cx="${x}" cy="${y}" r="7.5" fill="#ff5a5f"/>`).join('')).join('');

/* mute: one ball, times lots (Joe chose 99+ so it doesn't read as exactly ten) */
D.ball99 =
  '<ellipse cx="28" cy="76" rx="17" ry="3.5" fill="#2a1636" opacity=".14"/>' +
  '<circle cx="28" cy="52" r="18" fill="#ff5a5f"/><path d="M28 34a18 18 0 0 1 0 36a11 18 0 0 0 0-36z" fill="#d63f48"/><circle cx="21" cy="45" r="3.6" fill="#fff" opacity=".55"/>' +
  '<text x="70" y="59" text-anchor="middle" font-size="20" font-weight="700" font-family="Fredoka,sans-serif" fill="#2a1636">×99+</text>';

/* ma: dirt, a country on a map, a region of a country */
D.dirt =
  G +
  '<path d="M8 90c4-26 20-40 42-40s38 14 42 40z" fill="#8a5a3b"/><path d="M50 50c22 0 38 14 42 40H64c0-18-4-32-14-40z" fill="#6b4226"/>' +
  '<circle cx="30" cy="74" r="3" fill="#a0673f"/><circle cx="44" cy="64" r="2.5" fill="#a0673f"/><circle cx="58" cy="78" r="3" fill="#4a3020"/><circle cx="72" cy="70" r="2.5" fill="#4a3020"/>' +
  '<path d="M30 84q4-6 8 0t8 0" stroke="#ff8fb1" stroke-width="4" fill="none" stroke-linecap="round"/>' +
  '<path d="M66 6l-4 34" stroke="#8a5a3b" stroke-width="5" stroke-linecap="round"/><path d="M54 36h16l-2 14a6 6 0 0 1-12 0z" fill="#9aa0ad"/>';
const LAND = 'M14 34Q20 16 46 18Q70 14 84 28Q94 44 88 60Q82 80 58 84Q36 90 22 76Q8 60 14 34z';
D.country =
  // The globe turned to Europe with Italy picked out and an arrow at it (Joe, 2026-12-21: a made-up
  // shape read as nothing; Italy's boot is known, and joined to the mainland it isn't an island).
  '<circle cx="48" cy="52" r="40" fill="#3aa0ff"/><path d="M48 12a40 40 0 0 1 0 80a28 40 0 0 0 0-80z" fill="#1f78d6"/>' +
  '<path d="M14 34C22 18 70 12 82 30L86 44L78 52L72 54L70 60L66 66L62 60L60 52L56 46L52 44L44 44L38 46L34 48L32 54L28 62L20 64L14 60L12 50z" fill="#3cb371" stroke="#2f9e60" stroke-width="1" stroke-linejoin="round"/>' +
  '<path d="M24 84Q48 80 72 84A40 40 0 0 1 24 84z" fill="#e8c27a"/>' +
  '<path d="M42 44L54 44L56 50L62 58L68 62L72 64L70 67L66 66L64 70L63 76L60 77L59 72L56 66L50 58L46 52L42 48z" fill="#ff9f1c" stroke="#fff" stroke-width="1.6" stroke-linejoin="round"/>' +
  '<path d="M54 80L62 78L59 83z" fill="#ff9f1c" stroke="#fff" stroke-width="1.4" stroke-linejoin="round"/>' +
  '<circle cx="32" cy="28" r="6" fill="#fff" opacity=".2"/>' +
  '<path d="M96 24Q98 50 78 64" stroke="#2a1636" stroke-width="4" fill="none" stroke-linecap="round"/><path d="M73 67l11 1-5-10z" fill="#2a1636"/>';
D.region =
  G +
  `<path d="${LAND}" fill="#ffd98a"/><path d="M84 28Q94 44 88 60Q82 80 58 84Q78 66 72 22Q80 24 84 28z" fill="#f0c060"/>` +
  '<path d="M50 54H89Q84 78 58 84Q54 85 50 86z" fill="#ff9f1c"/>' +
  '<path d="M50 17V86M12 54H89M30 20Q34 36 30 54" stroke="#fff" stroke-width="2" stroke-dasharray="4 3" fill="none"/>' +
  '<path d="M68 72c-4-5-6-7-6-10a6 6 0 0 1 12 0c0 3-2 5-6 10z" fill="#2a1636"/><circle cx="68" cy="62" r="2.2" fill="#fff"/>';

/* ike: a little devil */
D.devil =
  '<path d="M26 34L18 8l22 16zM74 34l8-26-22 16z" fill="#b8302f"/>' +
  '<circle cx="50" cy="54" r="34" fill="#e8423f"/><path d="M50 20a34 34 0 0 1 0 68a24 34 0 0 0 0-68z" fill="#b8302f"/>' +
  '<path d="M30 42l14 6M70 42l-14 6" stroke="#2a1636" stroke-width="4" stroke-linecap="round"/><circle cx="39" cy="52" r="3.5" fill="#2a1636"/><circle cx="61" cy="52" r="3.5" fill="#2a1636"/>' +
  '<path d="M34 64q16 14 32 0" stroke="#2a1636" stroke-width="4" fill="none" stroke-linecap="round"/><path d="M38 66l4 5 4-4zM62 66l-4 5-4-4z" fill="#fff"/>';

/* ijo: a few different things */
D.things =
  G +
  '<rect x="8" y="58" width="34" height="32" rx="3" fill="#3aa0ff"/><rect x="34" y="58" width="8" height="32" fill="#1f78d6"/><rect x="12" y="62" width="4" height="24" fill="#fff" opacity=".5"/>' +
  '<path d="M50 54h26v28a6 6 0 0 1-6 6H56a6 6 0 0 1-6-6z" fill="#ffc93c"/><path d="M68 54h8v28a6 6 0 0 1-6 6h-2z" fill="#e3a417"/><path d="M76 60a8 8 0 0 1 0 16" stroke="#e3a417" stroke-width="4" fill="none"/>' +
  '<circle cx="28" cy="34" r="16" fill="#ff5a5f"/><path d="M28 18a16 16 0 0 1 0 32a10 16 0 0 0 0-32z" fill="#d63f48"/><path d="M13 30q15 8 30 0" stroke="#fff" stroke-width="3" fill="none"/>' +
  '<circle cx="70" cy="24" r="9" fill="none" stroke="#8f7fa3" stroke-width="5"/><path d="M76 31l14 14M84 39l4-4M88 43l4-4" stroke="#8f7fa3" stroke-width="5" stroke-linecap="round"/>';

/* sin: a long new pencil beside a worn stub (the sprout read as growing) */
D.pencil =
  G +
  '<rect x="66" y="80" width="14" height="9" rx="2" fill="#c9c3cf"/><path d="M80 80h5l5 4.5-5 4.5h-5z" fill="#e8cfa6"/><rect x="62" y="80" width="6" height="9" rx="2" fill="#e8b6c0"/>' +
  '<g transform="rotate(-30 58 52)"><rect x="24" y="44" width="58" height="14" rx="2" fill="#ffc93c"/><rect x="24" y="51" width="58" height="7" fill="#e3a417"/><rect x="16" y="44" width="10" height="14" rx="2" fill="#ff8fb1"/><rect x="24" y="44" width="4" height="14" fill="#9aa0ad"/>' +
  '<path d="M82 44l14 7-14 7z" fill="#f0d9b0"/><path d="M91 48.5l5 2.5-5 2.5z" fill="#2a1636"/></g>' +
  '<path d="M80 12l2.5 5.5 5.5 2.5-5.5 2.5-2.5 5.5-2.5-5.5-5.5-2.5 5.5-2.5z" fill="#ffc93c"/><path d="M92 34l2 4 4 2-4 2-2 4-2-4-4-2 4-2z" fill="#5bb8ff"/>';

/* kama: someone coming in through a door */
D.kamaDoor =
  G +
  '<rect x="20" y="8" width="60" height="86" rx="3" fill="#8a5a3b"/><rect x="27" y="15" width="46" height="79" fill="#4a3050"/>' +
  '<path d="M73 15l14 6v76l-14-3z" fill="#c4874f"/><circle cx="82" cy="58" r="2.2" fill="#ffc93c"/>' +
  '<rect x="16" y="88" width="68" height="6" rx="2" fill="#ff5a5f"/>' +
  g(12, 22, 0.76, J('#3aa0ff', '#1f78d6'));

/* lon, being there: in a box, on a table */
D.lonBox =
  G +
  '<path d="M31 36l-5-17 14 8zM61 36l5-17-14 8z" fill="#ff9f1c"/><circle cx="46" cy="40" r="18" fill="#ff9f1c"/><path d="M46 22a18 18 0 0 1 0 36a12 18 0 0 0 0-36z" fill="#e8820a"/>' +
  '<circle cx="40" cy="38" r="2.4" fill="#2a1636"/><circle cx="52" cy="38" r="2.4" fill="#2a1636"/><path d="M44 44l2 2 2-2" stroke="#2a1636" stroke-width="1.8" fill="none" stroke-linecap="round"/>' +
  '<rect x="18" y="58" width="60" height="34" rx="2" fill="#d9a066"/><rect x="58" y="58" width="20" height="34" fill="#b98148"/><path d="M18 58l-8-10h60l8 10z" fill="#e8b67c"/><path d="M78 58l10-14" stroke="#b98148" stroke-width="2"/>' +
  '<path d="M38 70h20" stroke="#a06a33" stroke-width="3" stroke-linecap="round"/>' +
  '<path d="M88 8q4 22-14 34" stroke="#2a1636" stroke-width="4" fill="none" stroke-linecap="round"/><path d="M70 36l2 10 9-4z" fill="#2a1636"/>';
D.lonTable =
  G +
  '<rect x="12" y="56" width="76" height="8" rx="2" fill="#a0673f"/><rect x="66" y="56" width="22" height="8" fill="#8a5a3b"/><rect x="18" y="64" width="7" height="28" fill="#8a5a3b"/><rect x="75" y="64" width="7" height="28" fill="#6b4226"/>' +
  '<circle cx="50" cy="40" r="16" fill="#ff5a5f"/><path d="M50 24a16 16 0 0 1 0 32a10 16 0 0 0 0-32z" fill="#d63f48"/><path d="M35 36q15 8 30 0" stroke="#fff" stroke-width="3" fill="none"/><circle cx="44" cy="32" r="3.5" fill="#fff" opacity=".6"/>' +
  downArrow(50, 18);
/* lon, real: a horse, not a unicorn; a cat on one chair, nothing on the other */
const HORSE = (body: string, dark: string, mane: string, hoof = '#4a3020') =>
  `<path d="M18 46q-12 6-10 28 4-6 8-8 2-10 6-16z" fill="${mane}"/>` +
  `<rect x="24" y="58" width="8" height="30" rx="4" fill="${dark}"/><rect x="58" y="58" width="8" height="30" rx="4" fill="${dark}"/>` +
  `<ellipse cx="42" cy="54" rx="26" ry="15" fill="${body}"/><path d="M42 39a26 15 0 0 1 0 30c10-4 14-10 14-15s-4-11-14-15z" fill="${dark}" opacity=".35"/>` +
  `<rect x="18" y="60" width="8" height="30" rx="4" fill="${body}"/><rect x="50" y="60" width="8" height="30" rx="4" fill="${body}"/>` +
  `<path d="M18 88h8v4h-8zM50 88h8v4h-8zM24 86h8v4h-8zM58 86h8v4h-8z" fill="${hoof}"/>` +
  `<path d="M56 48L64 18q4-4 10 0l14 14q3 5-2 8l-6 2q-3 0-6-3l-4-4-6 22z" fill="${body}"/>` +
  `<path d="M86 32q3 5-2 8l-6 2q-3 0-6-3z" fill="${dark}" opacity=".5"/>` +
  `<path d="M64 18l-4 30-6-2 6-28zM66 14l4-8 4 9z" fill="${mane}"/><circle cx="76" cy="24" r="2.2" fill="#2a1636"/>`;
D.lonReal =
  G +
  g(-2, 40, 0.5, HORSE('#b0703f', '#7d4f2e', '#4a3020')) +
  tick(24, 30, 8) +
  g(50, 40, 0.5, HORSE('#f1ecf6', '#b9acc8', '#ff8fb1', '#ce82ff') + '<path d="M72 16l8-20 1 21z" fill="#ffc93c"/>') +
  cross(76, 30, 8);
const CHAIR = (x: number) =>
  `<rect x="${x}" y="24" width="5" height="68" rx="2" fill="#8a5a3b"/><rect x="${x}" y="56" width="32" height="6" rx="2" fill="#a0673f"/><rect x="${x + 27}" y="56" width="5" height="36" rx="2" fill="#6b4226"/><rect x="${x}" y="30" width="5" height="4" fill="#6b4226"/>`;
D.lonThere =
  G +
  CHAIR(8) +
  CHAIR(58) +
  '<path d="M17 42l-3-10 8 5zM35 42l3-10-8 5z" fill="#ff9f1c"/><ellipse cx="26" cy="50" rx="12" ry="9" fill="#ff9f1c"/><circle cx="26" cy="44" r="9" fill="#ff9f1c"/><circle cx="23" cy="43" r="1.6" fill="#2a1636"/><circle cx="29" cy="43" r="1.6" fill="#2a1636"/><path d="M38 52q8 2 6-8" stroke="#ff9f1c" stroke-width="4" fill="none" stroke-linecap="round"/>' +
  tick(24, 16, 8) +
  cross(74, 16, 8);
/* lon, yes: a question answered with a tick; a ticked box */
D.lonYes =
  G +
  g(-6, 40, 0.6, J('#ff5a5f', '#d63f48')) +
  g(46, 40, 0.6, J('#3aa0ff', '#1f78d6')) +
  '<path d="M6 8h30a5 5 0 0 1 5 5v14a5 5 0 0 1-5 5H22l-6 7v-7h-10a5 5 0 0 1-5-5V13a5 5 0 0 1 5-5z" fill="#fff" stroke="#2a1636" stroke-width="2.5"/><text x="21" y="28" text-anchor="middle" font-size="20" font-weight="700" font-family="Fredoka,sans-serif" fill="#2a1636">?</text>' +
  '<path d="M64 8h30a5 5 0 0 1 5 5v14a5 5 0 0 1-5 5h-10v7l-6-7H64a5 5 0 0 1-5-5V13a5 5 0 0 1 5-5z" fill="#22a45d"/><path d="M71 20l5 5 10-10" stroke="#fff" stroke-width="4" fill="none" stroke-linecap="round" stroke-linejoin="round"/>';
D.lonForm =
  G +
  '<rect x="18" y="10" width="64" height="82" rx="5" fill="#fff" stroke="#2a1636" stroke-width="3"/>' +
  '<rect x="26" y="24" width="16" height="16" rx="3" fill="#22a45d"/><path d="M29 32l4 4 7-8" stroke="#fff" stroke-width="3" fill="none" stroke-linecap="round" stroke-linejoin="round"/><path d="M48 32h26" stroke="#8f7fa3" stroke-width="4" stroke-linecap="round"/>' +
  '<rect x="26" y="50" width="16" height="16" rx="3" fill="#fff" stroke="#8f7fa3" stroke-width="2.5"/><path d="M48 58h20" stroke="#c9c3cf" stroke-width="4" stroke-linecap="round"/>' +
  '<path d="M30 80h40" stroke="#c9c3cf" stroke-width="4" stroke-linecap="round"/>';
/* lon as a grid: being somewhere (the pin), being real, yes. */
D.lonAt = HP.lon;
VAR.lon = ['lonAt', 'lonReal', 'lonYes'];


/**
 * Alternative pictures, keyed by picture: the first entry is the picture itself (the one a word
 * is met with), then the others in browsing order. A word's picture is keyed by the word; a grid
 * word (VAR) has a list for each of its pictures, so a word with several meanings (open: door,
 * start, first) keeps a set per meaning, and a phrase that means one of them (SEN in common.tsx)
 * only ever shows that meaning's set.
 */
export const ALT: Record<string, string[]> = {
  suno: ['suno', 'sunset', 'candle'],
  telo: ['telo', 'wave', 'rain'],
  tomo: ['tomo', 'flats', 'hut'],
  waso: ['waso', 'owl', 'duck', 'flyer'],
  lape: ['lape', 'bed'],
  pona: ['pona', 'thumbup'],
  ike: ['ike', 'thumbdown', 'rotten', 'devil'],
  suli: ['suli', 'suliTree', 'suliTomo'],
  lili: ['lili', 'liliTree', 'liliTomo'],
  mi: ['mi', 'mi2'],
  sina: ['sina', 'sina2', 'sina3'],
  ma: ['ma', 'globe', 'island', 'dirt', 'country', 'region'],
  tawa: ['tawa', 'walk'],
  // One picture only (Joe, 2026-12-19): a book read as lipu, and nothing else says "knowing" as well.
  sona: ['sona'],
  ala: ['ala', 'shake'],
  pana: ['pana', 'gift', 'mail'],
  nimi: ['nimi', 'label', 'nametag'],
  pali: ['pali', 'hammer'],
  toki: ['toki', 'chat'],
  nasin: ['nasin', 'signpost', 'trail'],
  // Grid words: a set for each picture in the grid.
  jan: ['jan', 'jan5'],
  jan2: ['jan2', 'jan6'],
  jan3: ['jan3', 'jan7'],
  jan4: ['jan4', 'jan8'],
  moku: ['moku', 'fish'],
  bread: ['bread', 'cheese'],
  glass: ['glass', 'mug'],
  egg: ['egg', 'carrot'],
  kili: ['kili', 'pear'],
  banana: ['banana', 'cherry'],
  orange: ['orange', 'melon'],
  grapes: ['grapes', 'strawberry'],
  soweli: ['soweli', 'cow'],
  dog: ['dog', 'bear'],
  rabbit: ['rabbit', 'mouse'],
  pig: ['pig', 'sheep'],
  kasi: ['kasi', 'cactus'],
  tree: ['tree', 'pine'],
  flower: ['flower', 'tulip'],
  leaf: ['leaf', 'grass'],
  look: ['look', 'binoc', 'reading'],
  check: ['check', 'magnify'],
  tap: ['tap', 'press'],
  arm: ['arm', 'palm'],
  frame: ['frame', 'camera', 'monitor'],
  write: ['write', 'brush'],
  newer: ['newer', 'pencil'],
  again: ['again', 'loop'],
  door: ['door', 'openbox'],
  start: ['start', 'golight'],
  first: ['first', 'medal'],
};
// A grid word can also show as one picture (in a sentence, or scaled by suli and lili): then it
// uses its own main picture and that meaning's alternatives.
ALT.lukin = ['lukin', 'binoc', 'reading'];
ALT.luka = ['luka', 'press'];
ALT.sitelen = ['sitelen', 'camera', 'monitor'];
ALT.sin = ['sin', 'pencil'];
ALT.open = ['open', 'openbox'];
// Words with only a hint picture can have alternatives too: the first is the hint picture itself.
ALT.kama = ['kama', 'kamaDoor'];
ALT.lon = ['lon', 'lonBox', 'lonTable'];
ALT.lonAt = ['lonAt', 'lonBox', 'lonTable'];
ALT.lonReal = ['lonReal', 'lonThere'];
ALT.lonYes = ['lonYes', 'lonForm'];
ALT.kalama = ['kalama', 'drum', 'shout'];
ALT.mute = ['mute', 'manydots', 'ball99'];
ALT.ijo = ['ijo', 'things'];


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
};

/** The swap button's icon: a turning arrow with a small picture. */
IC.swap =
  '<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="M17.5 9.5A7 7 0 1 0 12 19" stroke="currentColor" stroke-width="2.4" fill="none" stroke-linecap="round"/><path d="M19 3.5v6.5h-6.5" stroke="currentColor" stroke-width="2.4" fill="none" stroke-linecap="round" stroke-linejoin="round"/><rect x="13.5" y="13.5" width="9" height="8" rx="1.6" fill="currentColor"/><circle cx="20" cy="15.8" r="1" fill="#ce82ff"/><path d="M14.3 20.6l2.6-3 1.8 1.8 1.2-1.1 1.9 2.3z" fill="#ce82ff"/></svg>';
