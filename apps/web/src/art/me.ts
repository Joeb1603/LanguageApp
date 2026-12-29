/* eslint-disable */
/*
 * The learner's own character (Joe, 2026-12-24): how each choice is drawn, and putting it in the pictures where the red
 * person is mi. The body and head are the ones in kit.ts, so it matches everyone else.
 */
import { HATS, TRIM_BLUE, type Look } from '@toki/core';
import { bust } from './kit';
import { INK, S1, SMILE, R } from './pen';

/* ---- Colours: light and dark ---- */
export const SKIN = [['#fbdcc4','#e9bd9c'],['#f6c9a6','#e0a880'],['#f2b38a','#dd9468'],['#c68a5e','#a86f47'],['#8d5a3b','#6e4429'],['#64402d','#4a2c1d']];
export const HAIR = [['#2a1636','#170a20'],['#6b4226','#4f2e19'],['#a8703f','#87552b'],['#f0bf4c','#d69f2a'],['#d8602a','#b1481a'],['#d3cedb','#aea6ba'],['#ff8fb8','#e26c98'],['#3a9bff','#1f74d6']];
/* Facial hair is a shade off the hair, or a beard melts into long hair (Joe, 2026-12-24). Two shades for each hair colour
   [light side, dark side, edge]: the first, unless it's too close to the skin or the hair. */
const BEARD=[[['#4f3d5e','#3e2f4c','#170a20'],['#685578','#554463','#170a20']],[['#8c5d3a','#724829','#35200f'],['#aa7848','#8d6037','#35200f']],[['#7c4e2a','#613a1c','#432610'],['#cf9d68','#b28150','#5f3a1b']],[['#c48a22','#a36f16','#7d500d'],['#ffdf8c','#efc665','#a8741a']],[['#ad3f0e','#8c300a','#66220a'],['#f4965a','#dc7b40','#86310e']],[['#aaa1b8','#8f86a0','#6d6482'],['#f4f1f8','#d9d2e3','#857b98']],[['#db6293','#bd4a7b','#932f5b'],['#ffc4d9','#f7a0c2','#b84a77']],[['#1f6cc6','#17559f','#103f7a'],['#86c6ff','#5aaaf5','#1557a6']]];
const lab = (x: string) => {const v=[1,3,5].map(i=>{const c=parseInt(x.slice(i,i+2),16)/255;return c>.04045?((c+.055)/1.055)**2.4:c/12.92}),q=(t: number)=>t>.008856?Math.cbrt(t):7.787*t+16/116,X=q((.4124*v[0]+.3576*v[1]+.1805*v[2])/.9505),Y=q(.2126*v[0]+.7152*v[1]+.0722*v[2]),Z=q((.0193*v[0]+.1192*v[1]+.9505*v[2])/1.089);return [116*Y-16,500*(X-Y),200*(Y-Z)]};
const far = (a: string, b: string) => {const x=lab(a),y=lab(b);return Math.hypot(x[0]-y[0],x[1]-y[1],x[2]-y[2])};
const apart = (b: string[], c: Pick<Look, 'hair' | 'skin'>) => Math.min(far(b[0],HAIR[c.hair][0]),far(b[1],HAIR[c.hair][1]),far(b[0],SKIN[c.skin][0]),far(b[1],SKIN[c.skin][1]));
export const beardOf = (c: Pick<Look, 'hair' | 'skin'>): string[] => {const [a,b]=BEARD[c.hair];return apart(a,c)>=14||apart(a,c)>=apart(b,c)?a:b};
export const EYES = ['#2a1636','#7d4520','#2288ee','#269457','#8a90a3'];
export const TOP = [['#ff5a5f','#d63f48'],['#ff9f1c','#e8820a'],['#ffc93c','#e3a417'],['#3cb371','#2a9157'],['#3aa0ff','#1f78d6'],['#8e5bd0','#6f3fb3'],['#ff9ac2','#e676a4'],['#ffffff','#e2dce9'],['#4a4058','#332a42']];

/* ---- Drawing ---- */
const FULL = ['beard', 'bushy', 'longBeard', 'plaited'];
const p=(d: string,c: string,x='')=>`<path d="${d}" fill="${c}" ${x}/>`, ln=(d: string,c: string,w: number,x='')=>`<path d="${d}" stroke="${c}" stroke-width="${w}" fill="none" stroke-linecap="round" stroke-linejoin="round" ${x}/>`, ci=(x: number | string,y: number | string,r: number,c: string,a='')=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${c}" ${a}/>`;
const CAP='M34 32C31 19 40 12.5 50 12.5S69 19 66 32C65 28 63 25.5 60 23.5C52 27 43 27 38 25C36 27 35 29 34 32z';
const PART='M34 33C31 19 40 12.5 50 12.5S69 19 66 33C64.5 26 58 23 50 16.5C42 23 35.5 26 34 33z';
const ring=(n: number,a0: number,a1: number,R: number,r: number,f: (i: number) => string)=>Array.from({length:n},(_,i)=>{const t=(a0+(a1-a0)*i/(n-1))*Math.PI/180;return ci((50+R*Math.cos(t)).toFixed(1),(30+R*Math.sin(t)).toFixed(1),r,f(i))}).join('');
const LB='M50 12C36 12 31 22 31 34C31 46 30 54 27 60C34 66 66 66 73 60C70 54 69 46 69 34C69 22 64 12 50 12z', LS='M60 14C67 18 69 26 69 34C69 46 70 54 73 60C70 63 65 64 60 64.5C64 50 65 28 60 14z';
const BOBB='M50 11.5C33 11.5 29.5 24 29.5 37C29.5 45 30 49 32 52H68C70 49 70.5 45 70.5 37C70.5 24 67 11.5 50 11.5z', BOBS='M58 13C68 17 70.5 26 70.5 37C70.5 45 70 49 68 52H60z';
const FRINGE='M34 34C31 19 40 12.5 50 12.5S69 19 66 34C65.5 31 65 29 64.5 27Q50 30 35.5 27C35 29 34.5 31 34 34z';
// Shaved sides stay at the temples: carried across the forehead they read as a pale headband (Joe, 2026-12-24).
const SHAVE='M34.7 34A15.5 15.5 0 0 1 44.5 17.5V22C40.5 23 37.8 26 37 34zM65.3 34A15.5 15.5 0 0 0 55.5 17.5V22C59.5 23 62.2 26 63 34z';
const plait=(x: number,y: number,n: number,H: string,h: string,dx=0)=>Array.from({length:n},(_,i)=>`<ellipse cx="${(x+dx*i).toFixed(1)}" cy="${y+i*6.2}" rx="${(4.4-i*.12).toFixed(1)}" ry="4.1" fill="${i%2?h:H}"/>`).join('');
const blobs=(a: number[][],H: string,h: string)=>a.map(([x,y,r])=>ci(x,y,r,x>58?h:H)).join('');
const TIE='#ff5a5f';
// Swept straight back off the forehead, with a square hairline and short sideburns, ears showing.
const BACK='M34.6 31C32 19 40 9.5 50 9.5S68 19 65.4 31L63.6 29C63.6 26 62 23.3 57.8 20.4C55.5 21.8 53 23 50 23.2C47 23 44.5 21.8 42.2 20.4C38 23.3 36.4 26 36.4 29z';
const lines=(h: string)=>ln('M42.5 16.5Q43.5 13.5 46.5 11.5M47.5 18.5Q47.5 14.5 49.2 11.5M52.5 18.5Q52.5 14.5 51 11.5M57.5 16.5Q56.5 13.5 53.7 11.5',h,1.1);
const NAPE='M38 30C35.5 42 36 51 31 60C36 63.5 40 61 44 63H56C60 61 64 63.5 69 60C64 51 64.5 42 62 30z', NAPS='M60 30H62C64.5 42 64 51 69 60C65 62.5 62 62 58.5 62C62 52 62 42 60 30z';
// Heavier eyebrows with the men's long styles.
const BROW=['topKnot','manBun','messyKnot','highTail','lowBun','tiedBack','flow','swept','undercut','underChin','underBack','underTail','underPlait','mullet','halfTied','longThin'];
const SIDES='opacity=".55"', TOPS='M37.5 25C34 14 41 8.5 50 8.5S66 14 62.5 25C61.5 23 60 21.5 57.8 20.4C55.5 21.8 53 23 50 23.2C47 23 44.5 21.8 42.2 20.4C40 21.5 38.5 23 37.5 25z';
// Hair pulled up to a knot on the crown.
const PULL=(h: string)=>ln('M42.5 19Q44 14 48 10.5M46.8 20.8Q47 15 49.4 11M53.2 20.8Q53 15 50.6 11M57.5 19Q56 14 52 10.5',h,1.1);
const KNOT=(H: string,h: string)=>`<ellipse cx="50" cy="6.6" rx="7" ry="5.4" fill="${H}"/>`+p('M52 1.4C55 1.7 57 4 57 6.6C57 9.5 54 12 50 12C54 9.5 54.5 4.5 52 1.4z',h)+ln('M45.5 7Q48.5 3 53 6',h,1.2);
/** Each style: what's behind the body, and what's over the head. H, h: the hair, light and dark; K, k: a hat's colour. */
const HAIRS: Record<string, (H: string, h: string, K: string, k: string) => [string, string]> = {
  short:(H)=>['',p(CAP,H)],
  buzz:(H)=>['',p('M34.4 30C33 20 41 14.6 50 14.6S67 20 65.6 30C64 24 58 21.5 50 21.5S36 24 34.4 30z',H)],
  fade:(H)=>['',p(SHAVE,H,SIDES)+p('M37 23C35.5 15 42 10.5 50 10.5S64.5 15 63 23Q50 18.5 37 23z',H)],
  sidePart:(H,h)=>['',p('M34 32C30 19 38 11 50 11C62 11 70 19 66 32C65.3 28 64 25.5 62 23.5C54 25.5 46 22.5 42 17C41 22 36 25 34 32z',H)+ln('M42 17Q42.5 14 44.5 12',h,1.3)],
  messy:(H)=>['',p('M34 32C29.5 28 30 20 35 18C35 12 42 8.5 47 11.5C51 7.5 58 8.5 60 12.5C66 12 70 18 67.5 23.5C69 27 67.5 30 66 32C65 28.5 64 27 62 25.5C60 28.5 57 28 55.5 25C53 28.5 49 28.5 47.5 25C45 28.5 41.5 28 40 25.5C37 26.5 35 29 34 32z',H)],
  quiff:(H,h)=>['',p('M34 32C32 25 33 19 37 16C35 8 46 3 57 6C66 7.5 70 14 66.5 20C67.5 24 67 28 66 32C65 28 64 25 62 23C54 25 45 23 39 23.5C36.5 25.5 35 29 34 32z',H)+p('M57 6C66 7.5 70 14 66.5 20C58 21 50 18 45 13C52 14 58 12 57 6z',h)],
  flatTop:(H,h)=>['',p('M34.3 31C33.5 24 33.5 16 32.5 8Q50 4.5 67.5 8C66.5 16 66.5 24 65.7 31C64.5 27 63.5 24.5 61.5 22.5H38.5C36.5 24.5 35.5 27 34.3 31z',H)+p('M58 5.8Q63 6.5 67.5 8C66.5 16 66.5 24 65.7 31C64.5 27 63.5 24.5 61.5 22.5H58.5C60 17 60 11 58 5.8z',h)],
  spiky:(H)=>['',p('M34 32C32 27 32 23 33.5 20L30.5 13.5L38 14.5L40 7L46 12L51 5L55.5 12L62.5 8L63 15L69.5 15L66.5 21C68 25 67 28 66 32C65 28 63 25.5 60 23.5C52 27 43 27 38 25C36 27 35 29 34 32z',H,`stroke="${H}" stroke-width="1.5" stroke-linejoin="round"`)],
  mohawk:(H)=>['',p(SHAVE,H,'opacity=".4"')+p('M43.5 23L41 11L45.5 13L45 3.5L50 9L54.5 3L55 12.5L59 10.5L56.5 23Q50 20.5 43.5 23z',H,`stroke="${H}" stroke-width="1.5" stroke-linejoin="round"`)],
  bowl:(H,h)=>['',p('M33 36C29 19 39 11 50 11S71 19 67 36L64.5 36V28.5Q50 31.5 35.5 28.5V36z',H)+p('M59 12.5C68 16 69 26 67 36L64.5 36V28.5L61.5 29C63 23 62 17 59 12.5z',h)],
  curtains:(H)=>['',p('M33.5 38C28.5 20 39 11 50 12.5C61 11 71.5 20 66.5 38C66 29 60 25 50 16.5C40 25 34 29 33.5 38z',H)],
  pixie:(H)=>['',p('M33.5 39C28.5 20 39 11.5 50 11.5S71 20 66.5 38L64.5 31C62.5 28 60 26 58.5 21.5C54 27.5 45 30.5 36.5 30L35.8 38z',H)],
  receding:(H)=>['',p('M34.3 38C31.5 31 33 24.5 37.8 21.5C39 25.5 38.8 29 37.3 31.5L37 38zM65.7 38C68.5 31 67 24.5 62.2 21.5C61 25.5 61.2 29 62.7 31.5L63 38z',H)],
  bald:()=>['',''],
  flow:(H,h)=>[p('M38 30C36 40 36 46 30.5 52.5C35.5 57 41 54.5 44 56H56C59 54.5 64.5 57 69.5 52.5C64 46 64 40 62 30z',H)+p('M60 30H62C64 40 64 46 69.5 52.5C66 55.5 62 55 59 55C62 48 62 40 60 30z',h),p(BACK,H)+lines(h)],
  swept:(H,h)=>[p(NAPE,H)+p(NAPS,h),p(BACK,H)+lines(h)],
  undercut:(H,h)=>[p('M60 14C73 20 71 36 74 46C75 52 74 57 71 61C66 60 62 56 61 48z',h),p(SHAVE,H,SIDES)+p('M38.5 25C35.5 14 43 7.5 53 8.5C66 9.5 73 20 71.5 32C70.8 41 74 47 71.5 56C70.5 59 68 60.5 65.5 60.5C67 52 63 46 64.2 38C65 31 62 25.5 56 22.5C50 20 43 21 38.5 25z',H)+ln('M43 20Q56 14 64 25Q69 34 68 44M47 15Q61 11 67.5 25Q70 33 69.5 42',h,1.2)],
  underBack:(H,h)=>[p(NAPE,H)+p(NAPS,h),p(SHAVE,H,SIDES)+p(TOPS,H)+lines(h)],
  underTail:(H,h)=>[p('M44 40C36 50 58 56 64 47L60 38z',h),p(SHAVE,H,SIDES)+p(TOPS,H)+lines(h)+p('M60.5 50C66 47 72 51 72 59C72 66 70 72 65.5 77C64 71 60.5 66 60 60z',H)+p('M68 50.5C71 52 72 55 72 59C72 66 70 72 65.5 77C68 69 69.5 60 68 50.5z',h)+ln('M59.5 53L65 48.5',TIE,3.2)],
  underPlait:(H,h)=>[p('M44 40C36 50 58 56 64 47L60 38z',h),p(SHAVE,H,SIDES)+p(TOPS,H)+lines(h)+plait(64.5,51,5,H,h,.2)+ln('M63 81H68',TIE,3)],
  mullet:(H)=>[p('M36 26C33 38 35 48 29.5 58C34 60 37 57.5 39 60C43 57.5 46 61 50 58.5C54 61 57 57.5 61 60C63 57.5 66 60 70.5 58C65 48 67 38 64 26z',H),p('M34 33C30 27 31 19 35.5 17C37 11 44 9 48 11C53 7.5 60 9.5 61.5 13.5C67 15 69.5 21 67.5 26C68 29 67 31 66 33L64 29C62 26 60 25 57.5 24.5L54 26.5L51 23.5L46.5 26.5L43.5 24L39 26.5C37 28 36 30 34 33z',H)],
  underChin:(H,h)=>['',p(SHAVE,H,SIDES)+p('M62 25C65 14 57 8 47 9C35 10 28.5 20 29.5 31C30 37 27.5 41 29.5 47.5C33.5 47.5 36 44 36.5 39C37 32 39 26 45 22.5C51 20 57 21 62 25z',H)+ln('M57 19.5Q44 14 36 25Q32 33 32.5 41M52 14.5Q39 12 32.5 26',h,1.2)],
  halfTied:(H,h)=>[ci(50,8,5.2,h)+p(NAPE,H)+p(NAPS,h),p(BACK,H)+lines(h)+ln('M47.5 11.8H52.5',TIE,2.2)],
  longThin:(H,h)=>[p(NAPE,H)+p(NAPS,h),p('M34.3 38C31.5 31 33 24.5 37.8 21.5C39 25.5 38.8 29 37.3 31.5L37 38zM65.7 38C68.5 31 67 24.5 62.2 21.5C61 25.5 61.2 29 62.7 31.5L63 38z',H)],
  curly:(H,h)=>[ring(9,165,375,15.5,6,i=>i>5?h:H),ring(7,195,345,12.8,5.4,i=>i>4?h:H)+ci(43,20.5,4.2,H)+ci(50,19,4.4,H)+ci(57,20.5,4.2,h)],
  afro:(H,h)=>[ci(50,27,23,H)+p('M50 4a23 23 0 0 1 0 46a14 23 0 0 0 0-46z',h),p('M34.3 33C33 23 41 19.5 50 19.5S67 23 65.7 33C70 20 62 9 50 9S30 20 34.3 33z',H)],
  puffs:(H,h)=>[ci(31.5,16,10,H)+ci(68.5,16,10,h),p(PART,H)+ln('M36.5 21.5L39.5 18M63.5 21.5L60.5 18',TIE,2.8)],
  cornrows:(H,h)=>[ln('M36 40Q33 50 33 57M64 40Q67 50 67 57M40 44Q37 52 38 58M60 44Q63 52 62 58',H,3.6),p('M34.2 31C32.5 19 41 13.5 50 13.5S67.5 19 65.8 31C64.5 25 58 22 50 22S35.5 25 34.2 31z',H)+ln('M38 24.5Q37.5 19.5 41.5 16.5M42.5 22.8Q42 18 45.5 14.8M47.5 22Q47 18 48.5 14.2M52.5 22Q53 18 51.5 14.2M57.5 22.8Q58 18 54.5 14.8M62 24.5Q62.5 19.5 58.5 16.5',h,1.3)],
  locs:(H,h)=>[ln('M35 22Q29 30 30 42M65 22Q71 30 70 42M38 20Q33 32 34 46M62 20Q67 32 66 46',H,4.6),p(CAP,H)+ln('M39 18Q34 23 34.5 31M44 15Q39.5 21 39.5 28.5M50 14.5Q46 20 46 27M55 14.5Q54 21 53 27M60 16Q61 22 60 28.5M62 18Q67 24 65.5 31',H,4)+ln('M42 17Q37.5 22 37.3 29M47.5 16Q43 21 43 27.5M52.5 16Q50 21 49.7 27M58 16.5Q57.5 22 56.7 27.5',h,1)],
  locsLong:(H,h)=>[ln('M36 20Q28 34 29 60M64 20Q72 34 71 60M39 18Q32 36 34 63M61 18Q68 36 66 63M42 20Q38 40 39 62M58 20Q62 40 61 62',H,4.8)+ln('M33 32Q30.5 46 31.5 60M67 32Q69.5 46 68.5 60',h,1.2),p(PART,H)+ln('M46 19Q38 24 35.5 31M54 19Q62 24 64.5 31',h,1.2)],
  bob:(H,h)=>[p(BOBB,H)+p(BOBS,h),p(FRINGE,H)],
  lob:(H,h)=>[p(BOBB,H)+p(BOBS,h),p(PART,H)],
  curlBob:(H,h)=>[blobs([[50,16,9],[39,18,8],[61,18,8],[31.5,27,7.5],[68.5,27,7.5],[29,37,7.5],[71,37,7.5],[31,47,7],[69,47,7]],H,h),blobs([[39,20,5],[45,17.5,5],[51,17,5],[57,18,4.5],[62,21,4.5],[36,25,3.6],[64.5,25.5,3.4]],H,h)],
  long:(H,h)=>[p(LB,H)+p(LS,h),p(CAP,H)],
  longFringe:(H,h)=>[p(LB,H)+p(LS,h),p(FRINGE,H)],
  longPart:(H,h)=>[p(LB,H)+p(LS,h),p('M34 37C30 19 40 12 50 12S70 19 66 37C65.5 28 59 23 50 16C41 23 34.5 28 34 37z',H)],
  wavy:(H,h)=>[p('M50 11C34 11 28 22 30 32C31 37 26 40 27.5 46C29 51 24 54 26 60C31 67 38 62 42 65H58C62 62 69 67 74 60C76 54 71 51 72.5 46C74 40 69 37 70 32C72 22 66 11 50 11z',H)+p('M60 13C69 17 71 25 70 32C69 37 74 40 72.5 46C71 51 76 54 74 60C71 64 67 64 63 63.5C66 50 66 30 60 13z',h),p('M34 34C30 19 40 12 50 12S70 19 66 34C65.5 28 63 25 59 22C52 27 46 24 43 19C41 25 35.5 27 34 34z',H)],
  curlLong:(H,h)=>[blobs([[50,15,9],[39,17,8],[61,17,8],[31,26,8],[69,26,8],[28,36,8],[72,36,8],[28,46,8],[72,46,8],[30,56,7.5],[70,56,7.5],[38,54,8],[62,54,8]],H,h),blobs([[38,21,5],[44,17.5,5.5],[51,17,5.5],[58,18.5,5],[63,22,4.5],[35.5,27,3.5],[65,27,3.3]],H,h)],
  halfUp:(H,h)=>[p(LB,H)+p(LS,h)+ci(50,8.5,6.5,H)+p('M50 2a6.5 6.5 0 0 1 0 13a4 6.5 0 0 0 0-13z',h),p(CAP,H)+ln('M46.5 13.5Q50 12.3 53.5 13.5',TIE,2.4)],
  pony:(H,h)=>[p('M60 14C78 8 88 24 82 40C80 47 84 52 79 60C71 56 69 47 70.5 39C72 29 68 23 60 20z',H)+p('M79 16C88 24 85 33 82 40C80 47 84 52 79 60C76 50 80 40 81 32C81.5 26 81 20 79 16z',h),p(CAP,H)+ln('M65 17L69 22',TIE,4)],
  highPony:(H,h)=>[p('M48 12C46 2 62 -1 71 6C80 13 79 28 76 38C75 44 78 48 74 54C68 50 67 42 69 34C71 24 66 14 55 13z',H)+p('M71 6C80 13 79 28 76 38C75 44 78 48 74 54C72 46 74 38 74.5 30C75 20 75 12 71 6z',h),p(CAP,H)+ln('M46.5 12L54.5 12',TIE,3.4)],
  bunches:(H,h)=>[p('M34 24C22 20 17 32 20 42C21 47 19 50 21 54C28 53 32 46 32 39C32 33 33 29 36 28z',H)+p('M66 24C78 20 83 32 80 42C79 47 81 50 79 54C72 53 68 46 68 39C68 33 67 29 64 28z',h),p(PART,H)+ln('M33 23.5L34.5 28.5M67 23.5L65.5 28.5',TIE,3.2)],
  plaits:(H,h)=>['',p(PART,H)+plait(33,41,5,H,h,-.4)+plait(67,41,5,h,H,.4)+ln('M28.8 70H34M66 70H71.2',TIE,3.2)],
  sidePlait:(H,h)=>[p('M60 14C70 18 71 30 69 42L62 46z',h),p('M34 32C31 19 40 12 50 12S70 19 67 38L64.5 34C64 28 58 27 46 18.5C44 24 36 26 34 32z',H)+plait(67,42,6,H,h,-.5)+ln('M61.5 78H66.5',TIE,3.2)],
  bun:(H,h)=>[ci(50,10,7.5,H)+p('M50 2.5a7.5 7.5 0 0 1 0 15a4.6 7.5 0 0 0 0-15z',h),p(CAP,H)],
  twoBuns:(H,h)=>[ci(35,13,7,H)+ci(65,13,7,h),p(PART,H)+ln('M31.5 13Q35 9.5 38 13',h,1.3)+ln('M62 13Q65 9.5 68.5 13',H,1.3)],
  topKnot:(H,h)=>[KNOT(H,h),p(SHAVE,H,SIDES)+p(TOPS,H)+PULL(h)],
  messyKnot:(H,h)=>[ln('M44.5 5Q42 4.5 41.5 2M55.5 4Q58 3.5 58.5 1.5M56 9Q59 8.5 60 10.5M44 9Q41 8.5 40 10.5',H,1.9)+KNOT(H,h),p(BACK,H)+PULL(h)+ln('M38.5 21Q36 26 38 31.5M61.5 21Q64.5 27 62.3 33',H,1.7)],
  manBun:(H,h)=>[KNOT(H,h),p(BACK,H)+PULL(h)],
  lowBun:(H,h)=>[`<ellipse cx="65" cy="47" rx="7.5" ry="6.5" fill="${H}"/>`+p('M66 40.6C70 41 72.5 44 72.5 47C72.5 50.5 69 53.5 65 53.5C69 50 69 44 66 40.6z',h)+ln('M60 45Q65 41.5 69 46',h,1.2),p(BACK,H)+lines(h)],
  tiedBack:(H,h)=>[p('M44 40C36 50 58 56 64 47L60 38z',h),p(BACK,H)+lines(h)+p('M60.5 50C66 47 72 51 72 59C72 66 70 72 65.5 77C64 71 60.5 66 60 60z',H)+p('M68 50.5C71 52 72 55 72 59C72 66 70 72 65.5 77C68 69 69.5 60 68 50.5z',h)+ln('M59.5 53L65 48.5',h,3)],
  highTail:(H,h)=>[p('M49 10C50 1 63 -1 70 6C77 13 77 25 74 35C72 42 74 46 71 51C66 47 65.5 40 66.5 33C68 23 64 13 55 11.5z',H)+p('M70 6C77 13 77 25 74 35C72 42 74 46 71 51C69 44 71.5 36 72 28C72.5 18 73 12 70 6z',h),p(SHAVE,H,SIDES)+p(TOPS,H)+PULL(h)+ln('M48 9.5H54',h,3)],
  scarf:()=>['',''],
  turban:(_H,_h,K,k)=>['',p('M32 29C27 13 38 4 50 4S73 13 68 29Q61 21.5 50 19.5Q39 21.5 32 29z',K,K==='#ffffff'?'stroke="#bdb4ca" stroke-width="1.4"':'')+p('M58 5C71 9 72 20 68 29Q64.5 25 60 22.5C64 17 63 10 58 5z',k)+ln('M33 23Q42 11 57 8.5M34.5 26Q46 15 64 13.5M50 19.5Q45 12 40.5 8.5',k,1.7)],
  beanie:(H,_h,K,k)=>['',p('M34 34L33.5 26H37.5L36.5 31zM66 34L66.5 26H62.5L63.5 31z',H)+ci(50,6,4.8,K==='#ffffff'?'#e2dce9':'#fff')+p('M34 24C33 13 41 8.5 50 8.5S67 13 66 24z',K)+p('M57 9.5C64 12 67 17 66 24H60C61 18 60 13 57 9.5z',k)+`<rect x="32" y="20.5" width="36" height="7.5" rx="3.4" fill="${k}"/>`+ln('M38 22.5V26M43 22.5V26M48 22.5V26M53 22.5V26M58 22.5V26M63 22.5V26',K,1.3)],
  cap:(H,_h,K,k)=>['',p('M34 35L33.5 25H37.5L36.5 31zM66 35L66.5 25H62.5L63.5 31z',H)+p('M33.5 25C32 14 41 9.5 50 9.5S68 14 66.5 25z',K)+p('M57 10.5C64.5 13 67.5 18 66.5 25H60C61.5 19 60 14 57 10.5z',k)+ci(50,9.6,1.5,k)+p('M32 24.5Q50 18.5 68 24.5C72 27 71 29.5 67 28.8Q50 25 33 28.8C29 29.5 28 27 32 24.5z',k)]
};
/** The character from the chest up, as `bust` in kit.ts draws anyone else. mouth: a smile, or sad. */
export function person(c: Look, mouth: 's' | 'x' = 's'): string {
  const [S,s]=SKIN[c.skin],[H,h]=HAIR[c.hair],[T,t]=TOP[c.top],[K,k]=TOP[c.scarf],sc=c.style==='scarf',[back,front]=HAIRS[c.style](H,h,K,k),f=c.face,full=FULL.includes(f),[F1,F2,FE]=beardOf(c),lip=far(INK,F1)>far('#fbdcc4',F1)?INK:'#fbdcc4',rim=(d: string)=>ln(d,FE,1.3);
  const white=c.top===7, edge=white?'stroke="#bdb4ca" stroke-width="1.6"':'', trim=TRIM_BLUE.includes(c.top)?'#3aa0ff':'#fff', eye=EYES[c.eyes];
  const ears=!['bob','lob','curlBob','long','longFringe','longPart','wavy','curlLong','halfUp','curtains','bowl','pixie','locsLong'].includes(c.style)&&!sc;
  let o=back+p('M43 42h14v12a7 7 0 0 1-14 0z',s)+p('M24 88V77C24 63 32 56 43 54Q50 61 57 54C68 56 76 63 76 77V88a4 4 0 0 1-4 4H28a4 4 0 0 1-4-4z',T,edge)+p('M57 54C68 56 76 63 76 77V88a4 4 0 0 1-4 4H64C67 78 66 64 57 54z',t);
  if(c.cut==='stripes')o+=p('M25.7 69.5Q50 73 74.3 69.5L75.4 74.5Q50 78 24.6 74.5zM24 81Q50 84.5 76 81V86Q50 89.5 24 86z',trim,'opacity=".9"');
  if(c.cut==='hood')o+=p('M35 57.5C39 52 43 52 45 54Q50 59 55 54C57 52 61 52 65 57.5Q58 71 50 71T35 57.5z',t)+p('M42.5 54.5Q50 64 57.5 54.5Q56 62 50 62T42.5 54.5z',s)+ln('M44.5 67V78M55.5 67V78',trim,2.2);
  if(c.cut==='collar')o+=p('M43 53.5L50 62L42 68L36 57zM57 53.5L50 62L58 68L64 57z',trim)+ln('M50 64V91',INK,1.2,'opacity=".25"')+ci(50,72,1.5,trim)+ci(50,82,1.5,trim);
  if(sc)o+=p('M50 9.5C33 9.5 29 22 29 36C29 48 31 54 27 63C36 72 64 72 73 63C69 54 71 48 71 36C71 22 67 9.5 50 9.5z',K,c.scarf===7?'stroke="#bdb4ca" stroke-width="1.6"':'')+p('M58 11C68 15 71 25 71 36C71 48 69 54 73 63C69 67 63 69 57 69.5C64 56 66 30 58 11z',k)+ln('M36 52Q48 62 66 50',k,2.2);
  if(ears)o+=ci(35,34,3.4,S)+ci(65,34,3.4,s);
  o+=sc?`<ellipse cx="50" cy="33" rx="13.3" ry="14.8" fill="${S}"/>`+p('M50 18.2a13.3 14.8 0 0 1 0 29.6a9 14.8 0 0 0 0-29.6z',s):ci(50,32,15.5,S)+p('M50 16.5a15.5 15.5 0 0 1 0 31a11 15.5 0 0 0 0-31z',s);
  const TOPB='C63.5 38 60.5 38.5 57 37.5Q50 35 43 37.5C39.5 38.5 36.5 38 34.6 33.5z', two=(d: string)=>ln(d,FE,1)+p(d,F1)+`<g transform="matrix(-1 0 0 1 100 0)">${ln(d,FE,1)+p(d,F2)}</g>`;
  if(f==='beard')o+=rim('M34.6 33.5C34.6 47 42 50.5 50 50.5S65.4 47 65.4 33.5')+p('M34.6 33.5C34.6 47 42 50.5 50 50.5S65.4 47 65.4 33.5'+TOPB,F1)+p('M57 37.5C60.5 38.5 63.5 38 65.4 33.5C65.4 45 60 49.5 53 50.4C57 47 58.5 42 57 37.5z',F2);
  if(f==='stubble')o+=p('M34.8 35A15.5 15.5 0 0 0 65.2 35C63.5 39 60.5 39 57 38Q50 36 43 38C39.5 39 36.5 39 34.6 35z',F1,'opacity=".42"');
  if(f==='bushy')o+=rim('M34.6 33.5C29 41 31 52 38 54C41 58.5 46 57 50 59C54 57 59 58.5 62 54C69 52 71 41 65.4 33.5')+p('M34.6 33.5C29 41 31 52 38 54C41 58.5 46 57 50 59C54 57 59 58.5 62 54C69 52 71 41 65.4 33.5'+TOPB,F1)+p('M57 37.5C60.5 38.5 63.5 38 65.4 33.5C71 41 69 52 62 54C60 57 57 57.2 54 57.7C59 52 60 44 57 37.5z',F2);
  if(f==='longBeard')o+=rim('M34.6 33.5C33 46 38 60 50 68C62 60 67 46 65.4 33.5')+p('M34.6 33.5C33 46 38 60 50 68C62 60 67 46 65.4 33.5'+TOPB,F1)+p('M57 37.5C60.5 38.5 63.5 38 65.4 33.5C67 46 62 60 50 68C57 58 60 47 57 37.5z',F2);
  if(f==='plaited')o+=rim('M34.6 33.5C34.6 47 42 51.5 50 52S65.4 47 65.4 33.5')+p('M34.6 33.5C34.6 47 42 51.5 50 52S65.4 47 65.4 33.5'+TOPB,F1)+p('M57 37.5C60.5 38.5 63.5 38 65.4 33.5C65.4 45 60 50 53 51.7C57 47 58.5 42 57 37.5z',F2)+plait(50,54,3,H,F2)+ln('M47.6 70.5H52.4',TIE,3);
  if(f==='strap')o+=rim('M34.6 31C34.6 47 42 50.5 50 50.5S65.4 47 65.4 31L62.9 33C62.5 43.5 57 46.8 50 46.8S37.5 43.5 37.1 33z')+p('M34.6 31C34.6 47 42 50.5 50 50.5S65.4 47 65.4 31L62.9 33C62.5 43.5 57 46.8 50 46.8S37.5 43.5 37.1 33z',F1);
  if(f==='sideburns')o+=two('M34.4 29L37.8 30.5L38.6 41.5Q36.5 41 35.3 38z');
  if(f==='mutton')o+=two('M34.4 29L37.5 30.5C38 36.5 40.5 38 44 37.5L43.5 41C42.5 46 38 45.5 36.3 42C35 39 34.4 34 34.4 29z');
  if(f==='goatee')o+=p('M45.5 45Q50 43 54.5 45Q54.5 50.5 50 51Q45.5 50.5 45.5 45z',F1);
  if(f==='circle')o+=p('M42.5 38.5Q46 35.3 50 36.8Q54 35.3 57.5 38.5C59.5 44 57 50.5 50 51C43 50.5 40.5 44 42.5 38.5z',F1)+p('M45 39.6Q50 38.2 55 39.6Q55 44.6 50 44.8Q45 44.6 45 39.6z',S);
  o+=front;
  for(const x of [44.5,55.5])o+=c.eyes?`<ellipse cx="${x}" cy="33.5" rx="2.9" ry="2.7" fill="#fff"/>`+ci(x,33.6,2.2,eye)+ci(x,33.6,1.05,INK)+ci(x-.8,32.7,.6,'#fff'):(c.skin>3?`<ellipse cx="${x}" cy="33.5" rx="3" ry="2.8" fill="#fff"/>`:'')+ci(x,33.8,2,INK);
  const up=['tache','handlebar','walrus','mutton'].includes(f), my=f==='walrus'?42:up||f==='pencil'?40.6:39.5;
  o+=f==='walrus'?ln(mouth==='x'?'M46.5 44.5q3.5-2 7 0':'M46.5 43q3.5 2.5 7 0',INK,1.8):ln(mouth==='x'?`M45 ${my+3}q5-4.5 10 0`:`M45 ${my}q5 4.5 10 0`,full?lip:INK,1.9);
  if(f==='tache'||f==='mutton')o+=p('M41 40.5Q43 36 47 36.8Q49 37.2 50 38Q51 37.2 53 36.8Q57 36 59 40.5Q55 41.2 50 39.5Q45 41.2 41 40.5z',F1);
  if(f==='pencil')o+=ln('M44.3 39Q47 37.4 49.4 38.3M50.6 38.3Q53 37.4 55.7 39',F1,1.3);
  if(f==='walrus')o+=p('M40.5 43C40 37 45.5 35.8 50 37.3C54.5 35.8 60 37 59.5 43C56.5 44 53 42 50 42S43.5 44 40.5 43z',F1);
  if(f==='handlebar')o+=p('M50 38.2Q46.5 35.8 43.5 38.2Q41.5 40.2 39.5 39.5L40.5 41.5Q46 42 50 39.8Q54 42 59.5 41.5L60.5 39.5Q58.5 40.2 56.5 38.2Q53.5 35.8 50 38.2z',F1)+ln('M41 40.7Q37.3 40.8 38 37.3M59 40.7Q62.7 40.8 62 37.3',F1,1.7);
  if(BROW.includes(c.style))o+=ln('M41.2 28.6Q44 26.6 47.3 28.2M52.7 28.2Q56 26.6 58.8 28.6',H==='#2a1636'&&c.skin<5?H:h,1.9);
  if(c.spec!=='none'){const d=c.spec==='sun',F=d?INK:'#fff',a=d?'':'fill-opacity=".28"',col=c.skin>3&&!d?'#ffc93c':INK,b=`stroke="${col}" stroke-width="1.7"`;
    o+=[44,56].map(x=>c.spec==='round'?ci(x,33.2,4.7,F,a+b):`<rect x="${x-5.2}" y="29.2" width="10.4" height="8.6" rx="${d?3.6:2}" fill="${F}" ${a} ${b}/>`).join('')+ln('M49.2 33Q50 32.3 50.8 33M38.9 33L35 32M61.1 33L65 32',col,1.7)+(d?ln('M41.5 32l2-1.5M53.5 32l2-1.5','#fff',1.3,'opacity=".7"'):'')}
  return o;
}

/* ---- In the pictures ---- */
/** The learner's character, or null: then mi is the person in red. */
let worn: Look | null = null;
const done = new Map<string, string>();
/** Which character the pictures show. App sets it before anything draws. */
export function wear(l: Look | null) {
  if (l !== worn) done.clear();
  worn = l;
}
export const wearing = (): Look | null => worn;

/** Where a sad mouth is drawn, in the scenes of wanting and not getting. */
const SAD = /^<path d="M45 42q5-4\.5 10 0"[^>]*>/;
/** Everyone in a picture, as `bust` draws them without long hair or mouth. */
const ANYONE = /<path d="M43 42h14v12a7 7 0 0 1-14 0z"[\s\S]*?<circle cx="55\.5" cy="34" r="1\.9" fill="#2a1636"\/>/g;
/** The person in red, who is the learner in the pictures below. */
const RED = bust(R[0], R[1], S1[0], S1[1], INK, 0, '');
/** An arm in a red sleeve, as `sleeve` draws it. */
const ARM = /(<g fill="none" stroke-linecap="round" stroke-linejoin="round"><path d="[^"]*" stroke=")#d63f48(" stroke-width="[^"]*"\/><path d="[^"]*" stroke=")#ff5a5f(")/g;
const SLEEVE = /<g fill="none" stroke-linecap="round" stroke-linejoin="round"><path [^>]*><path [^>]*><\/g>/g;
/** The hair of someone asleep in bed. */
const ASLEEP = /(<path d="M19\.5 49C16[^"]*" fill=")#2a1636/g;

/**
 * A picture with the learner's character in place of the person in red: face, sleeves, hands and all. Only for pictures
 * where that person is mi; the same drawing is also jan.
 */
export function mine(html: string): string {
  const l = worn;
  if (!l || !html) return html;
  let out = done.get(html);
  if (out !== undefined) return out;
  const [T, t] = TOP[l.top], [S, s] = SKIN[l.skin];
  const hair = l.style === 'bald' ? 'none' : HATS.includes(l.style) ? TOP[l.scarf][0] : HAIR[l.hair][0];
  // Everyone's own drawing is set aside first, so changing the hands doesn't change someone else's face.
  const people: string[] = [];
  // Someone else in the learner's colour changes their top (sleeves too) to one nobody in the picture has.
  // Only what people wear counts, not what they hold: the same people keep their colours in a sentence's row and in its one
  // picture (code review).
  const clothes = (html.match(ANYONE) ?? []).join('');
  const other = TOP[[4, 3, 5, 1, 6, 8].find((i) => i !== l.top && !clothes.includes(TOP[i][0]))!];
  const change = (b: string) => (l.top ? b.replaceAll(T, other[0]).replaceAll(t, other[1]) : b);
  out = html
    .replace(SLEEVE, change)
    .replace(ANYONE, (b) => `\u0001${people.push(b === RED ? b : change(b)) - 1}\u0002`)
    .replace(ARM, `$1\u0003$2\u0004$3`)
    .replaceAll(S1[0], S)
    .replaceAll(S1[1], s)
    .replace(ASLEEP, `$1${hair}`)
    .replace(/\u0001(\d+)\u0002(<path [^>]*>)?/g, (_, i, m = '') => {
      const b = people[+i];
      if (b === RED) return m === SMILE ? person(l) : SAD.test(m) ? person(l, 'x') : person(l) + m;
      return b + m;
    })
    .replaceAll('\u0003', t)
    .replaceAll('\u0004', T);
  done.set(html, out);
  return out;
}
