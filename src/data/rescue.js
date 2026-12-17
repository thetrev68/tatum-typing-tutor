import { wordList } from './words';

const critters = [
  { name: 'fox', emoji: '🦊' },
  { name: 'rabbit', emoji: '🐰' },
  { name: 'owl', emoji: '🦉' }
];

function pickFourWords(list) {
  const pool = [...list];
  return Array.from({ length: 4 }, () => {
    const index = Math.floor(Math.random() * pool.length);
    return pool.splice(index, 1)[0];
  });
}

export function makeRescueRound(previousCritter) {
  const choices = critters.filter(critter => critter !== previousCritter);
  return {
    critter: choices[Math.floor(Math.random() * choices.length)],
    words: [
      ...pickFourWords(wordList.firstGradePhonics),
      ...pickFourWords(wordList.firstGradeStretch)
    ]
  };
}
