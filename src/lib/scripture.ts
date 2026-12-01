// Normalise loose flyer references ("Pro23vs18", "Ps 34:10", "1 Sam 16:13") to full book names
// ("Proverbs 23:18"). Unknown books are returned as written rather than guessed.

const BOOKS: [RegExp, string][] = [
  [/^gen(esis)?$/i, 'Genesis'], [/^ex(od|odus)?$/i, 'Exodus'], [/^lev(iticus)?$/i, 'Leviticus'], [/^num(bers)?$/i, 'Numbers'],
  [/^deut(eronomy)?$|^dt$/i, 'Deuteronomy'], [/^josh(ua)?$/i, 'Joshua'], [/^judg(es)?$/i, 'Judges'], [/^ruth$/i, 'Ruth'],
  [/^(1|i)\s*sam(uel)?$/i, '1 Samuel'], [/^(2|ii)\s*sam(uel)?$/i, '2 Samuel'], [/^(1|i)\s*k(in)?gs?$/i, '1 Kings'], [/^(2|ii)\s*k(in)?gs?$/i, '2 Kings'],
  [/^(1|i)\s*chr(on|onicles)?$/i, '1 Chronicles'], [/^(2|ii)\s*chr(on|onicles)?$/i, '2 Chronicles'], [/^ezra$/i, 'Ezra'], [/^neh(emiah)?$/i, 'Nehemiah'],
  [/^esth(er)?$/i, 'Esther'], [/^job$/i, 'Job'], [/^ps(a|alm|alms)?$/i, 'Psalm'], [/^pro(v|verbs)?$/i, 'Proverbs'], [/^ecc(l|les|lesiastes)?$/i, 'Ecclesiastes'],
  [/^song|^sos$/i, 'Song of Solomon'], [/^isa(iah)?$/i, 'Isaiah'], [/^jer(emiah)?$/i, 'Jeremiah'], [/^lam(entations)?$/i, 'Lamentations'],
  [/^ezek(iel)?$/i, 'Ezekiel'], [/^dan(iel)?$/i, 'Daniel'], [/^hos(ea)?$/i, 'Hosea'], [/^joel$/i, 'Joel'], [/^amos$/i, 'Amos'], [/^obad(iah)?$/i, 'Obadiah'],
  [/^jon(ah)?$/i, 'Jonah'], [/^mic(ah)?$/i, 'Micah'], [/^nah(um)?$/i, 'Nahum'], [/^hab(akkuk)?$/i, 'Habakkuk'], [/^zeph(aniah)?$/i, 'Zephaniah'],
  [/^hag(gai)?$/i, 'Haggai'], [/^zech(ariah)?$/i, 'Zechariah'], [/^mal(achi)?$/i, 'Malachi'],
  [/^matt?(hew)?$|^mt$/i, 'Matthew'], [/^m(ar)?k$|^mark$/i, 'Mark'], [/^luke?$|^lk$/i, 'Luke'], [/^john$|^jn$/i, 'John'], [/^acts?$/i, 'Acts'],
  [/^rom(ans)?$/i, 'Romans'], [/^(1|i)\s*cor(inthians)?$/i, '1 Corinthians'], [/^(2|ii)\s*cor(inthians)?$/i, '2 Corinthians'], [/^gal(atians)?$/i, 'Galatians'],
  [/^eph(esians)?$/i, 'Ephesians'], [/^phil(ippians)?$/i, 'Philippians'], [/^col(ossians)?$/i, 'Colossians'],
  [/^(1|i)\s*thess?(alonians)?$/i, '1 Thessalonians'], [/^(2|ii)\s*thess?(alonians)?$/i, '2 Thessalonians'], [/^(1|i)\s*tim(othy)?$/i, '1 Timothy'],
  [/^(2|ii)\s*tim(othy)?$/i, '2 Timothy'], [/^tit(us)?$/i, 'Titus'], [/^philem(on)?$/i, 'Philemon'], [/^heb(rews)?$/i, 'Hebrews'], [/^jas$|^james$/i, 'James'],
  [/^(1|i)\s*pet(er)?$/i, '1 Peter'], [/^(2|ii)\s*pet(er)?$/i, '2 Peter'], [/^(1|i)\s*j(oh)?n$/i, '1 John'], [/^(2|ii)\s*j(oh)?n$/i, '2 John'],
  [/^(3|iii)\s*j(oh)?n$/i, '3 John'], [/^jude$/i, 'Jude'], [/^rev(elation|elations)?$/i, 'Revelation'],
];

function one(ref: string): string {
  const r = ref.trim().replace(/(\d)\s*vs?\.?\s*(\d)/i, '$1:$2').replace(/\.$/, '');
  const m = r.match(/^((?:[1-3]|i{1,3})\s*[a-z]+|[a-z]+)\s*(\d.*)$/i);
  if (!m) return ref.trim();
  const book = BOOKS.find(([re]) => re.test(m[1]!.replace(/\s+/g, ' ').trim()))?.[1];
  if (!book) return ref.trim();
  const rest = m[2]!.replace(/\s+/g, ' ').replace(/\s*-\s*/g, '-').replace(/\s*:\s*/g, ':').replace(/,\s*/g, ', ');
  // A whole Psalm reads "Psalm 23"; several verses of one still read "Psalm 121:7-8"
  return `${book} ${rest}`;
}

/** "Heb 4:16; Gen 41:14, 41-46" -> ["Hebrews 4:16", "Genesis 41:14, 41-46"] */
export function normaliseRefs(raw: string | undefined | null): string[] {
  if (!raw) return [];
  return raw.split(';').map((x) => x.trim()).filter(Boolean).map(one);
}
