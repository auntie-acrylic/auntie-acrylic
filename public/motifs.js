// 13 x 13 knitting charts. One letter per stitch, "." is background.
// r red  g green  w white  k black  p pink  y yellow  o orange  b blue  t teal  u purple  n brown  l lime  s silver
const M = {
  tooth: `............. ..www...www.. .wwwwwwwwwww. .wwwwwwwwwsw. .wwkwwwwkwsw. .wwwwwwwwwsw. ..wwwkkwwsw.. ..wwwwwwwsw.. ..www...wsw.. ..www...wsw.. ...ww...ww... ...w.....w... .............`,
  house: `......r...... .....rrr..k.. ....rrrrr.k.. ...rrrrrrrk.. ..rrrrrrrrr.. .rrrrrrrrrrr. ..wwwwwwwww.. ..wyywwwyyw.. ..wyywwwyyw.. ..wwwwnnwww.. ..wwwwnnwww.. ..wwwwnnwww.. ggggggggggggg`,
  car: `............. ............. ...rrrrrr.... ..rbbrbbbr... .rrbbrbbbrr.. rrrrrrrrrrrr. rrrrrrrrrrrry rrkkrrrrrkkrr .kkkkrrrkkkk. .kskk...kskk. ..kk.....kk.. ............. sssssssssssss`,
  mail: `............. ............. wwwwwwwwwwwww wkwwwwwwwwwkw wwkwwwwwwwkww wwwkwwwwwkwww wwwwkwwwkwwww wwwwwkrkwwwww wwwkwwrwwkwww wwkwwwwwwwkww wkwwwwwwwwwkw wwwwwwwwwwwww .............`,
  phone: `..kkkkkkk.... ..kbbbbbk.... ..kbbbbbk.y.. ..kbwwbbk..y. ..kbbbbbk.y.y ..kbbwwbk..y. ..kbbbbbk.y.. ..kbwwbbk.... ..kbbbbbk.... ..kbbbbbk.... ..kkkwkkk.... ..kkkkkkk.... .............`,
  money: `....yyyyy.... ..yyyyyyyyy.. .yyyyynyyyyy. .yyynnnnnyyy. yyynnynyyyyyy yyynnynyyyyyy yyyynnnnnyyyy yyyyyynynnyyy yyyyyynynnyyy .yyynnnnnyyy. .yyyyynyyyyy. ..yyyyyyyyy.. ....yyyyy....`,
  heart: `............. ..rrr...rrr.. .rrrrr.rrrrr. rrwwrrrrrrrrr rrwrrrrrrrrrr rrrrrrrrrrrrr rrrrrrrrrrrrr .rrrrrrrrrrr. ..rrrrrrrrr.. ...rrrrrrr... ....rrrrr.... .....rrr..... ......r......`,
  cat: `.o.........o. .oo.......oo. .opo.....opo. .ooooooooooo. ooooooooooooo oogkooooogkoo oogkooooogkoo ooooooooooooo wwwooopooowww .ooookokoooo. .ooooopooooo. ..ooooooooo.. ....ooooo....`,
  dog: `............. ..nn.....nn.. .nnnnnnnnnnn. .nnwwnnnwwnn. nnnwknnnwknnn nnnnnnnnnnnnn nn.nnkkknn.nn nn.nnnknnn.nn nn.nnnnnnn.nn ...nnkkknn... ....npppn.... .....ppp..... .............`,
  book: `............. ............. .bbbbb.bbbbb. bwwwwwbwwwwwb bwkkkwbwkkkwb bwwwwwbwwwwwb bwkkkwbwkkkwb bwwwwwbwwwwwb bwkkwwbwkkwwb bwwwwwbwwwwwb bbbbbbbbbbbbb ............. .............`,
  gym: `............. ............. .ss.......ss. .sss.....sss. ssss.....ssss sssskkkkkssss sssskkkkkssss sssskkkkkssss ssss.....ssss .sss.....sss. .ss.......ss. ............. .............`,
  plane: `......w...... .....www..... .....wbw..... .....www..... ....wwwww.... ..wwwwwwwww.. wwwwwwwwwwwww ww..wwwww..ww .....www..... .....www..... ....wwwww.... ...wwrrrww... .............`,
  cake: `...y..y..y... ...r..r..r... ...w..w..w... ..ppppppppp.. .ppppppppppp. .pwpppwpppwp. .nnnnnnnnnnn. .nnnnnnnnnnn. .wwwwwwwwwww. .nnnnnnnnnnn. .nnnnnnnnnnn. sssssssssssss .............`,
  gift: `...rr...rr... ..r..r.r..r.. ..r...r...r.. ...rrrrrrr... .gggggrggggg. .gggggrggggg. .rrrrrrrrrrr. .gggggrggggg. .gggggrggggg. .gggggrggggg. .gggggrggggg. ............. .............`,
  broom: `.........nn.. ........nn... .......nn.... ......nn..... .....nn...... ....rr....... ...yyyy...... ..yyyyyy..... .yyyyyyyy.... .yoyoyoyy.... yoyoyoyoy.... yoyoyoyoy.... .............`,
  plant: `.....g.g..... ..gg.ggg.gg.. .gggggggggg.. ..ggglggggg.. ...ggggggg... .....ggg..... ......g...... ..ooooooooo.. ..ooooooooo.. ...ooooooo... ...ooooooo... ....ooooo.... .............`,
  laptop: `............. .kkkkkkkkkkk. .kbbbbbbbbbk. .kbllbbbbbbk. .kbblllbbbbk. .kbbbbllbbbk. .kbbbbbbbbbk. .kkkkkkkkkkk. sssssssssssss swsswsswsswss sssssssssssss ............. .............`,
  bug: `...k.....k... ....k...k.... .....kkk..... k...rrrrr...k .k.rrkrkrr.k. ..krrrkrrrk.. kkkrkrkrkrkkk ..krrrkrrrk.. .k.rkrkrkr.k. k...rrkrr...k .....rkr..... ............. .............`,
  coffee: `...s...s..... ....s...s.... ...s...s..... ............. .wwwwwwwww... .wnnnnnnnwww. .wwwwwwwww.w. .wwwwwwwww.w. .wwwwwwwwwww. ..wwwwwww.... ...wwwww..... .sssssssssss. .............`,
  pizza: `.nnnnnnnnnnn. nnnnnnnnnnnnn .yyyyyyyyyyy. .yyrryyyyyyy. ..yrryyyrry.. ..yyyyyyrry.. ...yyygyyy... ...yrryyyy... ....rryyy.... ....yyyyy.... .....yyy..... .....yyy..... ......y......`,
  cart: `kk........... .k........... .kkkkkkkkkkk. ..krgrgrgrgk. ..kgrgrgrgrk. ..krgrgrgrgk. ...kkkkkkkk.. ...k......... ...kkkkkkkk.. ....k....k... ...ksk..ksk.. ....k....k... .............`,
  pill: `............. ............. ............. ..rrrrwwwww.. .rrrrrwwwwww. rwwrrrwwwwwww rrrrrrwwwwwww rrrrrrwwwwwww .rrrrrwwwwww. ..rrrrwwwww.. ............. ............. .............`,
  shirt: `............. ..ppp...ppp.. .ppppp.ppppp. ppppppppppppp ppppppppppppp pp.ppppppp.pp ...ppwwwpp... ...ppwpppp... ...ppwwwpp... ...ppppwpp... ...ppwwwpp... ...ppppppp... .............`,
  star: `......y...... ......y...... .....yyy..... .....yyy..... yyyyyyyyyyyyy .yyykyyykyyy. ..yyyyyyyyy.. ...yykkkyy... ...yyyyyyy... ..yyyy.yyyy.. ..yyy...yyy.. .yy.......yy. .............`,
  skull: `...wwwwwww... ..wwwwwwwww.. .wwwwwwwwwww. .wkkkwwwkkkw. .wkkkwwwkkkw. .wwwwwkwwwww. ..wwwkkkwww.. ...wwwwwww... ...wkwkwkw... ...wkwkwkw... ....wwwww.... ............. .............`,
  clock: `....kkkkk.... ..kkwwwwwkk.. .kwwwwkwwwwk. .kwwwwkwwwwk. kwwwwwkwwwwwk kwwwwwkwwwwwk kwwwwwkkkkwwk kwwwwwwwwwwwk kwwwwwwwwwwwk .kwwwwwwwwwk. .kwwwwwwwwwk. ..kkwwwwwkk.. ....kkkkk....`,
  flamingo: `..ppp........ .pppkp....... .pp.ppk...... .pp.......... ..pp......... ...pp.ppp.... ...ppppppppp. ..ppppppppp.. ...pppppp.... .....p.p..... .....p.p..... .....p.p..... ....pp.pp....`,
  tree: `......y...... ......g...... .....ggg..... ....grggg.... .....ggg..... ....ggggg.... ...ggyggrg... ....ggggg.... ...ggggggg... ..grggygggg.. .ggggggggbgg. ......n...... .....nnn.....`,
};
export const MOTIFS = Object.fromEntries(Object.entries(M).map(([k, v]) => [k, v.split(' ')]));

// Which chart to reach for when Auntie has to guess
const HINTS = [
  ['tooth', /dentist|tooth|teeth|floss|dentista/], ['cake', /birthday|cake|bake|party|cumple|pastel/], ['gift', /gift|present|wrap|santa|christmas|xmas|regalo|navidad/],
  ['plane', /flight|fly |trip|travel|airport|vacation|passport|hotel|vuelo|viaje/], ['pill', /doctor|medicine|pill|pharmacy|meds|vitamin|medic/], ['cat', /\bcats?\b|litter|kitten|gato/],
  ['dog', /\bdogs?\b|puppy|\bvet\b|perro/], ['cart', /grocer|\bbuy\b|shop|milk|store|order|compra|tinsel/], ['shirt', /laundry|shirt|clothes|iron|suit|shoes|ropa/],
  ['broom', /clean|vacuum|sweep|dust|tidy|trash|dishes|limpi|basura/], ['plant', /plant|water|garden|flower/], ['gym', /gym|workout|\brun\b|exercise|yoga|lift/],
  ['bug', /\bbugs?\b|fix|error|crash|issue/], ['laptop', /work|report|deploy|code|slides|deck|website|ship|launch|submit|hack|trabajo/], ['book', /read|book|study|exam|homework|class|learn|leer|estudi/],
  ['house', /rent|house|home|mortgage|landlord|apartment|\bmove\b|casa|renta/], ['car', /\bcar\b|drive|\boil\b|dmv|garage|mechanic|\bgas\b|carro/], ['money', /\bpay|bill|tax|bank|money|budget|invoice|refund|pagar|banco/],
  ['mail', /mail|letter|reply|send|package|correo|enviar/], ['pizza', /dinner|lunch|cook|pizza|\beat\b|restaurant|food|cena|comida/], ['coffee', /coffee|breakfast|\btea\b|cafe/],
  ['heart', /\bdate\b|anniversary|love|wife|husband|girlfriend|boyfriend/], ['phone', /call|phone|text|voicemail|\bmom\b|\bdad\b|llamar/], ['skull', /deadline|lawyer|court/], ['clock', /meeting|alarm|wake|appointment|cita|junta/],
];
export const guess = title => {
  const t = title.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
  return (HINTS.find(([, re]) => re.test(t)) || [['star', 'flamingo', 'tree'][t.length % 3]])[0];
};
