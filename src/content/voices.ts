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
  when: 'Prophet S.S.A. Oruku, 3-Day Programme, Wednesday 16 December 2026',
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
  when: 'Prophet S.S.A. Oruku, 3-Day Programme, Wednesday 16 December 2026',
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
