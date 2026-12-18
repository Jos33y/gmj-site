// The Prophet's own voice, cut from the streams, with the words timed to the audio (seconds).
// Words confirmed by Joseey on 16 Dec 2026. A phrase the recording leaves unclear is not shown.
export interface Voice {
  id: string;
  src: string;
  title: string;
  when: string;
  watch: string; // the moment on YouTube
  lines: { t: number; text: string }[];
}

export const storyWillChange: Voice = {
  id: 'story-will-change',
  src: '/audio/prayer-story-will-change.mp3',
  title: 'The story will change',
  when: 'Prophet S.S.A. Oruku, 16\u00a0December\u00a02026',
  watch: 'https://www.youtube.com/watch?v=g5zzMyJOUSk&t=6933s',
  lines: [
    { t: 0.4, text: 'I believe God.' },
    { t: 2.5, text: 'Before you descend, the story will change.' },
    { t: 6.4, text: 'Oh my God, the story will change.' },
    { t: 8.8, text: 'I said, the story will change.' },
    { t: 14.6, text: 'In the name of Jesus.' },
    { t: 16.6, text: 'Thank you, Father.' },
  ],
};

export const gloryOfYourFathersHouse: Voice = {
  id: 'glory-fathers-house',
  src: '/audio/prayer-glory-fathers-house.mp3',
  title: 'The glory of your father’s house',
  when: 'Prophet S.S.A. Oruku, 16\u00a0December\u00a02026',
  watch: 'https://www.youtube.com/watch?v=g5zzMyJOUSk&t=7394s',
  lines: [
    { t: 0.2, text: 'Once you are here, and you are online,' },
    { t: 3.9, text: 'you are watching from America,' },
    { t: 5.8, text: 'from the UK,' },
    { t: 7.8, text: 'from Canada,' },
    { t: 9.8, text: 'from Dublin,' },
    { t: 11.6, text: 'from South Africa,' },
    { t: 13.6, text: 'from Mozambique,' },
    { t: 15.0, text: 'from India,' },
    { t: 17.2, text: 'from Italy,' },
    { t: 20.6, text: 'around Nigeria,' },
    { t: 24.1, text: 'around Africa.' },
    { t: 28.2, text: 'Whoever you are,' },
    { t: 29.9, text: 'whatever position you occupy in your family,' },
    { t: 33.0, text: 'the glory of your father’s house' },
    { t: 34.9, text: 'shall rest upon your shoulders.' },
  ],
};

// Building 01: Minister Hope at the Thursday Anointing Service, 2 July 2026 (2:30 to 2:37 of Joseey's cut; Watch the moment starts at 5:29:01 as Joseey asked,
// 5:32:00 into the stream). Not the Prophet. One time per word (seconds into the clip), from faster-whisper.
export const buildingCall = {
  srcs: [{ src: '/audio/building-call.webm', type: 'audio/webm; codecs=opus' }, { src: '/audio/building-call.m4a', type: 'audio/mp4' }],
  credit: 'Minister Hope, 2\u00a0July\u00a02026',
  watch: 'https://www.youtube.com/watch?v=psNxDBz7UKs&t=19741s',
  words: [
    { t: 0.27, w: 'Make' }, { t: 0.51, w: 'sure' }, { t: 0.85, w: 'that' }, { t: 1.59, w: 'your' }, { t: 1.81, w: 'name' },
    { t: 2.41, w: 'is' }, { t: 2.97, w: 'written' }, { t: 3.45, w: 'on' }, { t: 4.07, w: 'a' }, { t: 4.55, w: 'block' },
    { t: 4.97, w: 'of' }, { t: 5.53, w: 'this' }, { t: 5.75, w: 'building.' },
  ],
};
