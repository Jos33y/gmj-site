// Photos used on the site. Graded copies live in src/assets/photos (tools/grade_photos.py);
// Astro makes the AVIF and WebP sizes. Captions name the event; alt text describes the picture.
import hallHands from '@/assets/photos/hall-hands-raised.jpg';
import worshipPacked from '@/assets/photos/worship-packed.jpg';
import covenantArms from '@/assets/photos/covenant-arms-raised.jpg';
import covenantWhite from '@/assets/photos/covenant-white-day.jpg';
import anniversaryBanner from '@/assets/photos/anniversary-banner.jpg';
import rallyStreet from '@/assets/photos/rally-street.jpg';
import womenLaughing from '@/assets/photos/women-laughing.jpg';
import saxophone from '@/assets/photos/saxophone.jpg';
import programmePrayer from '@/assets/photos/programme-prayer.jpg';
import hallRear from '@/assets/photos/hall-from-rear.jpg';
import buildingModel from '@/assets/photos/building-model.jpg'; // still from the 9 Jul 2026 stream
import prophetPortrait from '@/assets/photos/prophet-portrait.jpg';
import prophetPreaching from '@/assets/photos/prophet-preaching.jpg';
import hallHandsHigh from '@/assets/photos/hall-hands-high.jpg';
import programmeBibles from '@/assets/photos/programme-bibles.jpg';
import hallFull from '@/assets/photos/hall-arms-raised.jpg';
import ministers from '@/assets/photos/ministers-praying.jpg';
import covenantCloths from '@/assets/photos/covenant-handkerchiefs.jpg';
import prayWomen from '@/assets/photos/pray-women-blue.jpg';
import testimonyOrange from '@/assets/photos/testimony-orange.jpg';
import welcomeSmiles from '@/assets/photos/welcome-smiles.jpg';
import praiseManyChurches from '@/assets/photos/praise-many-churches.jpg';
import womenPrayingStill from '@/assets/photos/women-praying-still.jpg';
import manFistsRaised from '@/assets/photos/man-fists-raised.jpg';
import womanHandsOpen from '@/assets/photos/woman-hands-open.jpg';
import covenantWhiteJoy from '@/assets/photos/covenant-white-joy.jpg';
import covenantChoir from '@/assets/photos/covenant-choir.jpg';
import covenantWhiteCloth from '@/assets/photos/covenant-white-cloth.jpg';
import covenantDrama from '@/assets/photos/covenant-drama.jpg';
import covenantHall from '@/assets/photos/covenant-hall.jpg';
import covenantRotimi from '@/assets/photos/covenant-rotimi.jpg';
import annivHandsUp from '@/assets/photos/anniv-hands-up.jpg';
import annivProphet from '@/assets/photos/anniv-prophet.jpg';
import annivRallyDance from '@/assets/photos/anniv-rally-dance.jpg';
import annivShirt from '@/assets/photos/anniv-shirt.jpg';
import annivHall from '@/assets/photos/anniv-hall.jpg';
import annivDance from '@/assets/photos/anniv-dance.jpg';
import annivRedCap from '@/assets/photos/anniv-red-cap.jpg';
import annivWorship from '@/assets/photos/anniv-worship.jpg';
import annivSmiles from '@/assets/photos/anniv-smiles.jpg';
import annivWhite from '@/assets/photos/anniv-white.jpg';
import annivMic from '@/assets/photos/anniv-mic.jpg';
import annivSmile from '@/assets/photos/anniv-smile.jpg';
import annivPraise from '@/assets/photos/anniv-praise.jpg';
import covenantLastDay from '@/assets/photos/covenant-last-day.jpg';
import covenantWord from '@/assets/photos/covenant-word.jpg';
import covenantHands from '@/assets/photos/covenant-handkerchiefs-raised.jpg';

export const photos = {
  hallHands: { src: hallHands, alt: 'A full hall on the mountain, hands raised in worship down the length of the aisle', caption: '15th Anniversary, November 2026' },
  worshipPacked: { src: worshipPacked, alt: 'Worshippers standing with arms raised, singing', caption: '15th Anniversary, November 2026' },
  covenantArms: { src: covenantArms, alt: 'Women in bright prints with arms raised in prayer', caption: 'Covenant of His Mercy, May 2026' },
  covenantWhite: { src: covenantWhite, alt: 'Ministers in white dancing at the altar', caption: 'Covenant of His Mercy, May 2026' },
  buildingModel: { src: buildingModel, alt: 'The glass-cased scale model of the new building carried before the Prophet, with sunflowers behind', caption: 'The scale model of the new building, Covenant of His Mercy 2026' },
  anniversaryBanner: { src: anniversaryBanner, alt: 'Men in purple agbada praising beneath the 11.11.2011 anniversary banner', caption: '15th Anniversary, November 2026' },
  rallyStreet: { src: rallyStreet, alt: 'A crowd gathered on the street in Abule Egba during the anniversary rally', caption: '15th Anniversary Rally, Abule Egba' },
  womenLaughing: { src: womenLaughing, alt: 'Three women in lavender lace laughing together during a service', caption: 'Early 2026' },
  saxophone: { src: saxophone, alt: 'A musician playing saxophone in the ministration', caption: 'Early 2026' },
  programmePrayer: { src: programmePrayer, alt: 'A woman praying with both hands on her head', caption: '3-Day Programme, June 2026' },
  hallRear: { src: hallRear, alt: 'The hall on the mountain seen from the back, full of worshippers', caption: '3-Day Programme, June 2026' },
  prophetPortrait: { src: prophetPortrait, alt: 'Prophet S.S.A. Oruku, seated, in a cream suit', caption: 'Prophet S.S.A. Oruku' },
  hallHandsHigh: { src: hallHandsHigh, alt: 'Worshippers in the hall with both hands lifted high in prayer', caption: '15th Anniversary, November 2026' },
  programmeBibles: { src: programmeBibles, alt: 'Men in the hall with their Bibles open on their laps, following the word', caption: '3-Day Programme, June 2026' },
  hallFull: { src: hallFull, alt: 'A full hall on the mountain, every arm raised in praise', caption: 'Early 2026' },
  ministers: { src: ministers, alt: 'Three of the ministers praying with joy in the hall, eyes closed', caption: 'Covenant of His Mercy, May 2026' },
  covenantCloths: { src: covenantCloths, alt: 'Worshippers waving white handkerchiefs above their heads in praise', caption: 'Covenant of His Mercy, May 2026' },
  prayWomen: { src: prayWomen, alt: 'Women in royal blue crying out in prayer in the hall, eyes closed, hands open', caption: '3-Day Programme, 2026' },
  testimonyOrange: { src: testimonyOrange, alt: 'A member in orange giving his testimony in the hall, microphone in hand, smiling', caption: '3-Day Programme, June 2026' },
  welcomeSmiles: { src: welcomeSmiles, alt: 'Two women and a man in green on the mountain, smiling warmly as they greet someone', caption: 'Covenant of His Mercy, May 2026' },
  praiseManyChurches: { src: praiseManyChurches, alt: 'Worshippers in bright prints singing with open hands in the hall', caption: 'Covenant of His Mercy, May 2026' },
  womenPrayingStill: { src: womenPrayingStill, alt: 'A woman in white standing in quiet prayer, eyes closed and hands folded, among others praying', caption: 'Covenant of His Mercy, May 2026' },
  manFistsRaised: { src: manFistsRaised, alt: 'A man in a blue kaftan raising both fists in praise, smiling', caption: '3-Day Programme, June 2026' },
  womanHandsOpen: { src: womanHandsOpen, alt: 'A woman in a bright print singing with both hands open, eyes full', caption: '3-Day Programme, June 2026' },
  covenantWhiteJoy: { src: covenantWhiteJoy, alt: 'Ministers and a woman in white dancing at the altar on the last day of the Covenant', caption: 'The grand finale, Covenant of His Mercy, 16 May 2026' },
  covenantChoir: { src: covenantChoir, alt: 'The choir in blue and gold prints singing at their microphones', caption: 'The choir, Covenant of His Mercy 2026' },
  covenantWhiteCloth: { src: covenantWhiteCloth, alt: 'Prophet S.S.A. Oruku, seated, holding up a white cloth over a worshipper during the ministration', caption: 'The ministration, Covenant of His Mercy 2026' },
  covenantDrama: { src: covenantDrama, alt: 'In the drama ministration, a man in naval white with a sword sets free a man bound in cloth', caption: 'The drama ministration, Covenant of His Mercy 2026' },
  covenantHall: { src: covenantHall, alt: 'Worshippers praying aloud in the hall, rows of the congregation behind them', caption: 'In the hall, Covenant of His Mercy 2026' },
  covenantRotimi: { src: covenantRotimi, alt: 'Evang. Shola Rotimi preaching at the pulpit', caption: 'Evang. Shola Rotimi, Covenant of His Mercy 2026' },
  annivHandsUp: { src: annivHandsUp, alt: 'A woman in blue sings with both hands raised in the hall', caption: '15th Anniversary, November 2026' },
  annivProphet: { src: annivProphet, alt: 'Prophet S.S.A. Oruku in white, seated with a microphone at the 15th Anniversary', caption: 'Prophet S.S.A. Oruku, 15th Anniversary' },
  annivRallyDance: { src: annivRallyDance, alt: 'A man in a 15th Anniversary shirt dances on the street with his arms out', caption: '15th Anniversary rally, Abule Egba' },
  annivShirt: { src: annivShirt, alt: 'A man in a 15th Anniversary shirt and cap on the rally route', caption: '15th Anniversary rally, Abule Egba' },
  annivHall: { src: annivHall, alt: 'The hall full of worshippers singing and dancing at the 15th Anniversary', caption: '15th Anniversary, November 2026' },
  annivDance: { src: annivDance, alt: 'Women in bright prints dance in the hall', caption: '15th Anniversary, November 2026' },
  annivRedCap: { src: annivRedCap, alt: 'A man in a red cap and GMJ@15 prints points to the sky on the rally route', caption: '15th Anniversary rally, Abule Egba' },
  annivWorship: { src: annivWorship, alt: 'A woman in a check shirt worships with her eyes closed and her arms raised', caption: '15th Anniversary, November 2026' },
  annivSmiles: { src: annivSmiles, alt: 'Women in white caps and 15th Anniversary shirts laugh together on the rally route', caption: '15th Anniversary rally, Abule Egba' },
  annivWhite: { src: annivWhite, alt: 'A man in white holds a microphone on the rally route', caption: '15th Anniversary rally, Abule Egba' },
  annivMic: { src: annivMic, alt: 'A man in a GMJ@15 shirt holds a microphone on the rally route', caption: '15th Anniversary rally, Abule Egba' },
  annivSmile: { src: annivSmile, alt: 'A woman in a bright print and cap smiles, a 15th Anniversary badge on her shoulder', caption: '15th Anniversary, November 2026' },
  annivPraise: { src: annivPraise, alt: 'A woman in a white blouse and purple headwrap sings with her arms open', caption: '15th Anniversary, November 2026' },
  covenantLastDay: { src: covenantLastDay, alt: 'A minister in white preaching with one arm raised on the last day', caption: 'The last day, Covenant of His Mercy 2026' },
  covenantWord: { src: covenantWord, alt: 'A guest minister preaching with his hand raised, microphone in hand', caption: 'The word, Covenant of His Mercy 2026' },
  covenantHands: { src: covenantHands, alt: 'Two men singing with white handkerchiefs raised above their heads', caption: 'Handkerchiefs raised, Covenant of His Mercy 2026' },
  prophetPreaching: { src: prophetPreaching, alt: 'Prophet S.S.A. Oruku preaching at the altar, with sunflowers behind him', caption: 'Early 2026' },
} as const;

