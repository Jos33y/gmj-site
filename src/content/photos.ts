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
  prophetPreaching: { src: prophetPreaching, alt: 'Prophet S.S.A. Oruku preaching at the altar, with sunflowers behind him', caption: 'Early 2026' },
} as const;

