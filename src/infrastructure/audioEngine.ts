import type { PlayerSettings } from "../domain/types";

export type AudioScene = "silent" | "lobby" | "game";
export type SoundEffect = "select" | "assign" | "complete" | "warning" | "skill" | "win" | "lose";

let context: AudioContext | null = null;
let bgmGain: GainNode | null = null;
let sfxGain: GainNode | null = null;
let scene: AudioScene = "silent";
let settings: PlayerSettings | null = null;
let timer: number | null = null;
let step = 0;
let intensity = 0;
let intensityBand = 0;

const ensureContext = () => {
  if (context) return context;
  const AudioContextClass = window.AudioContext;
  context = new AudioContextClass();
  bgmGain = context.createGain();
  sfxGain = context.createGain();
  bgmGain.connect(context.destination);
  sfxGain.connect(context.destination);
  return context;
};

const tone = (frequency: number, duration: number, volume: number, destination: GainNode, type: OscillatorType = "sine", delay = 0) => {
  const audio = ensureContext();
  const oscillator = audio.createOscillator();
  const gain = audio.createGain();
  const start = audio.currentTime + delay;
  oscillator.type = type;
  oscillator.frequency.setValueAtTime(frequency, start);
  gain.gain.setValueAtTime(0.0001, start);
  gain.gain.exponentialRampToValueAtTime(Math.max(0.0001, volume), start + 0.02);
  gain.gain.exponentialRampToValueAtTime(0.0001, start + duration);
  oscillator.connect(gain).connect(destination);
  oscillator.start(start);
  oscillator.stop(start + duration + 0.03);
};

const applyVolumes = () => {
  if (!settings || !context || !bgmGain || !sfxGain) return;
  const master = settings.volume / 100;
  bgmGain.gain.setTargetAtTime(settings.bgmEnabled ? master * settings.bgmVolume / 100 : 0, context.currentTime, 0.05);
  sfxGain.gain.setTargetAtTime(settings.soundEnabled ? master * settings.soundVolume / 100 : 0, context.currentTime, 0.02);
};

const playBgmStep = () => {
  if (!settings?.bgmEnabled || scene === "silent" || !bgmGain) return;
  const lobbyNotes = [110, 146.83, 164.81, 146.83, 123.47, 164.81, 196, 164.81];
  const gamePatterns = [
    [110, 110, 130.81, 146.83, 110, 164.81, 146.83, 130.81],
    [110, 146.83, 130.81, 174.61, 146.83, 196, 164.81, 220],
    [146.83, 196, 174.61, 233.08, 220, 261.63, 233.08, 293.66],
    [174.61, 233.08, 220, 293.66, 261.63, 349.23, 293.66, 392],
  ];
  const notes = scene === "lobby" ? lobbyNotes : gamePatterns[intensityBand];
  tone(notes[step % notes.length], scene === "lobby" ? 0.7 : 0.24, scene === "lobby" ? 0.055 : 0.045, bgmGain, scene === "lobby" ? "sine" : "square");
  if (scene === "game" && step % 2 === 0) tone(notes[(step + 3) % notes.length] * 2, 0.12, 0.018 + intensity * .018, bgmGain, intensityBand >= 2 ? "sawtooth" : "triangle", 0.08);
  step += 1;
};

const restartLoop = (playImmediately = true) => {
  if (timer !== null) window.clearInterval(timer);
  timer = null;
  if (scene === "silent") return;
  if (playImmediately) playBgmStep();
  timer = window.setInterval(playBgmStep, scene === "lobby" ? 650 : Math.round(320 - intensity * 145));
};

const unlock = () => {
  const audio = ensureContext();
  void audio.resume().then(() => { applyVolumes(); restartLoop(); });
};

if (typeof window !== "undefined") {
  window.addEventListener("pointerdown", unlock, { once: true });
  window.addEventListener("keydown", unlock, { once: true });
}

export const setAudioScene = (nextScene: AudioScene, nextSettings: PlayerSettings) => {
  const sceneChanged = scene !== nextScene;
  scene = nextScene;
  settings = nextSettings;
  if (context) applyVolumes();
  if (sceneChanged && context?.state === "running") { step = 0; restartLoop(); }
};

export const setGameAudioIntensity = (value: number) => {
  intensity = Math.max(0, Math.min(1, value));
  const nextBand = intensity >= .75 ? 3 : intensity >= .5 ? 2 : intensity >= .25 ? 1 : 0;
  if (nextBand !== intensityBand) {
    intensityBand = nextBand;
    if (scene === "game" && context?.state === "running") restartLoop(false);
  }
};

export const playSfx = (effect: SoundEffect) => {
  if (!settings?.soundEnabled) return;
  const audio = ensureContext();
  if (audio.state !== "running" || !sfxGain) return;
  const patterns: Record<SoundEffect, Array<[number, number, number, OscillatorType, number]>> = {
    select: [[440, .06, .08, "sine", 0]],
    assign: [[220, .08, .09, "square", 0], [330, .1, .07, "square", .06]],
    complete: [[392, .08, .1, "sine", 0], [523.25, .16, .09, "sine", .07]],
    warning: [[110, .18, .11, "sawtooth", 0], [110, .18, .09, "sawtooth", .22]],
    skill: [[261.63, .1, .08, "triangle", 0], [523.25, .25, .1, "triangle", .08]],
    win: [[392, .12, .1, "sine", 0], [523.25, .12, .1, "sine", .12], [659.25, .35, .11, "sine", .24]],
    lose: [[220, .18, .1, "sawtooth", 0], [164.81, .22, .09, "sawtooth", .15], [110, .4, .08, "sawtooth", .32]],
  };
  patterns[effect].forEach(([frequency, duration, volume, type, delay]) => tone(frequency, duration, volume, sfxGain!, type, delay));
};
