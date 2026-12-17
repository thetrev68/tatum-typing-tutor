import { useEffect, useRef } from 'react';

// The Web Speech API exposes voice names and languages, but no gender field.
const femaleVoiceName = /\b(?:female|samantha|karen|victoria|zira|jenny|aria|hazel)\b|^google us english$/i;

function speak(text, rate, pitch = 1) {
  const synth = window.speechSynthesis;
  if (!synth || !window.SpeechSynthesisUtterance) return;

  const voices = synth.getVoices().filter(voice =>
    /^en(?:-|$)/i.test(voice.lang) && femaleVoiceName.test(voice.name)
  );
  const isAmericanEnglish = voice => voice.lang.toLowerCase() === 'en-us';
  const voice = voices.find(voice => voice.localService && isAmericanEnglish(voice))
    ?? voices.find(voice => voice.localService)
    ?? voices.find(isAmericanEnglish)
    ?? voices[0];

  const utterance = new window.SpeechSynthesisUtterance(text);
  if (voice) utterance.voice = voice;
  utterance.lang = voice?.lang ?? 'en-US';
  utterance.rate = rate;
  utterance.pitch = pitch;

  synth.cancel();
  synth.speak(utterance);
}

const MUSIC_LEVEL = 0.085;
const QUIET_MUSIC_LEVEL = 0.028;
const BEAT_SECONDS = 0.6;
const MUSIC_BARS = [
  { bass: [48, 55], melody: [72, 76, 79, 76] },
  { bass: [45, 52], melody: [72, 76, 81, 79] },
  { bass: [41, 48], melody: [72, 77, 81, 77] },
  { bass: [43, 50], melody: [71, 74, 79, 74] }
];
const VICTORY_NOTES = [
  [523, 0, 0.12], [659, 0.12, 0.12], [784, 0.24, 0.12],
  [1047, 0.36, 0.25], [784, 0.65, 0.12], [1047, 0.77, 0.35]
];

function playNote(context, frequency, duration, {
  delay = 0, volume = 0.1, type = 'triangle', endFrequency = frequency
} = {}) {
  const start = context.currentTime + delay;
  const end = start + duration;
  const oscillator = context.createOscillator();
  const envelope = context.createGain();

  oscillator.type = type;
  oscillator.frequency.setValueAtTime(frequency, start);
  if (endFrequency !== frequency) oscillator.frequency.exponentialRampToValueAtTime(endFrequency, end);
  envelope.gain.setValueAtTime(0.001, start);
  envelope.gain.linearRampToValueAtTime(volume, start + 0.012);
  envelope.gain.exponentialRampToValueAtTime(0.001, end);
  oscillator.connect(envelope);
  envelope.connect(context.destination);

  oscillator.start(start);
  oscillator.stop(end);
}

function makeMusicBuffer(context) {
  const sampleRate = 22050;
  const barLength = 4 * BEAT_SECONDS;
  const buffer = context.createBuffer(1, Math.round(MUSIC_BARS.length * barLength * sampleRate), sampleRate);
  const samples = buffer.getChannelData(0);

  const addNote = (midiNote, start, duration, volume, attack) => {
    const phaseStep = 2 * Math.PI * 440 * 2 ** ((midiNote - 69) / 12) / sampleRate;
    const first = Math.round(start * sampleRate);
    const length = Math.round(duration * sampleRate);
    for (let sample = 0; sample < length; sample += 1) {
      const phase = sample * phaseStep;
      const fade = Math.min(1, sample / (attack * sampleRate)) * (1 - sample / length) ** 2;
      samples[first + sample] += volume * fade * (Math.sin(phase) + 0.15 * Math.sin(phase * 2));
    }
  };

  MUSIC_BARS.forEach(({ bass, melody }, index) => {
    const start = index * barLength;
    bass.forEach(note => addNote(note, start, 2.3, 0.18, 0.14));
    melody.forEach((note, beat) => addNote(note, start + beat * BEAT_SECONDS, 0.55, 0.33, 0.04));
  });
  return buffer;
}

function startMusic(audio) {
  if (audio.music) return;
  const { context } = audio;
  const source = context.createBufferSource();
  const volume = context.createGain();
  const now = context.currentTime;

  audio.musicBuffer ??= makeMusicBuffer(context);
  source.buffer = audio.musicBuffer;
  source.loop = true;
  source.connect(volume);
  volume.connect(context.destination);
  volume.gain.setValueAtTime(0, now);
  if (audio.quietUntil > now) {
    volume.gain.setTargetAtTime(QUIET_MUSIC_LEVEL, now, 0.04);
  }
  volume.gain.setTargetAtTime(MUSIC_LEVEL, Math.max(now, audio.quietUntil), 0.16);
  source.start();
  audio.music = { source, volume };
}

function stopMusic(audio) {
  if (!audio?.music) return;
  const { source, volume } = audio.music;
  const now = audio.context.currentTime;
  volume.gain.cancelScheduledValues(now);
  volume.gain.setTargetAtTime(0, now, 0.02);
  source.stop(now + 0.1);
  audio.music = null;
}

function duckMusic(audio, seconds) {
  if (!audio) return;
  const now = audio.context.currentTime;
  audio.quietUntil = Math.max(audio.quietUntil, now + seconds);
  if (audio.music) {
    const level = audio.music.volume.gain;
    level.cancelScheduledValues(now);
    level.setTargetAtTime(QUIET_MUSIC_LEVEL, now, 0.03);
    level.setTargetAtTime(MUSIC_LEVEL, audio.quietUntil, 0.14);
  }
}

export const useGameSounds = (musicEnabled) => {
  const audioRef = useRef(null);

  useEffect(() => {
    window.speechSynthesis?.getVoices();
    return () => {
      const audio = audioRef.current;
      audioRef.current = null;
      audio?.context.close().catch(() => {});
    };
  }, []);

  useEffect(() => {
    if (!musicEnabled) return;

    const updateMusic = () => {
      const audio = audioRef.current;
      if (!audio) return;
      if (document.hidden) stopMusic(audio);
      else startMusic(audio);
    };

    updateMusic();
    document.addEventListener('visibilitychange', updateMusic);
    return () => {
      document.removeEventListener('visibilitychange', updateMusic);
      stopMusic(audioRef.current);
    };
  }, [musicEnabled]);

  const getAudio = () => {
    const AudioContext = window.AudioContext || window.webkitAudioContext;
    if (!AudioContext) return null;

    if (!audioRef.current) {
      try {
        audioRef.current = { context: new AudioContext(), quietUntil: 0 };
      } catch {
        return null;
      }
    }
    const audio = audioRef.current;
    if (audio.context.state === 'suspended') audio.context.resume().catch(() => {});
    return audio;
  };

  const speakWord = (text) => {
    duckMusic(audioRef.current, Math.max(0.42, text.length * 0.12));
    speak(text, 0.8);
  };

  const playWordCheer = () => {
    const audio = getAudio();
    if (!audio) return;
    duckMusic(audio, 0.32);
    playNote(audio.context, 410, 0.24, { endFrequency: 810, volume: 0.13 });
    playNote(audio.context, 740, 0.18, { delay: 0.09, endFrequency: 1060, volume: 0.06, type: 'sine' });
  };

  const playVictory = (message) => {
    const audio = getAudio();
    if (audio) {
      VICTORY_NOTES.forEach(([note, delay, duration]) => {
        playNote(audio.context, note, duration, { delay, volume: 0.16 });
      });
      playNote(audio.context, 392, 0.25, { delay: 0.36, type: 'sine' });
      playNote(audio.context, 659, 0.35, { delay: 0.77, type: 'sine' });
    }
    return window.setTimeout(() => speak(message, 1, 1.1), 1200);
  };

  return {
    playWordCheer,
    playError: () => {
      const audio = getAudio();
      if (audio) playNote(audio.context, 150, 0.4, { type: 'sawtooth' });
    },
    playKeyClick: () => {
      const audio = getAudio();
      if (audio) playNote(audio.context, 800, 0.05);
    },
    playVictory,
    speakWord
  };
};
