import type { SoundType } from '../types';
import { AppError } from './errors';

export interface SoundPlayback {
  stop: () => void;
}

type AudioContextCtor = typeof AudioContext;

function getAudioContextCtor(): AudioContextCtor | null {
  if (typeof window === 'undefined') return null;
  const w = window as Window & { webkitAudioContext?: AudioContextCtor };
  return window.AudioContext ?? w.webkitAudioContext ?? null;
}

function createNoiseBuffer(ctx: AudioContext): AudioBuffer {
  const buffer = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < data.length; i += 1) {
    data[i] = Math.random() * 2 - 1;
  }
  return buffer;
}

interface BurstOptions {
  freq: number;
  q?: number;
  duration: number;
  peak: number;
}

function noiseBurst(
  ctx: AudioContext,
  noise: AudioBuffer,
  destination: AudioNode,
  time: number,
  options: BurstOptions,
): void {
  const source = ctx.createBufferSource();
  source.buffer = noise;
  const filter = ctx.createBiquadFilter();
  filter.type = 'bandpass';
  filter.frequency.value = options.freq;
  filter.Q.value = options.q ?? 6;
  const gain = ctx.createGain();
  gain.gain.setValueAtTime(0.0001, time);
  gain.gain.exponentialRampToValueAtTime(options.peak, time + options.duration * 0.3);
  gain.gain.exponentialRampToValueAtTime(0.0001, time + options.duration);
  source.connect(filter).connect(gain).connect(destination);
  source.start(time);
  source.stop(time + options.duration + 0.03);
}

function tone(
  ctx: AudioContext,
  destination: AudioNode,
  time: number,
  fromFreq: number,
  toFreq: number,
  duration: number,
  peak: number,
  type: OscillatorType = 'sine',
): void {
  const osc = ctx.createOscillator();
  osc.type = type;
  osc.frequency.setValueAtTime(fromFreq, time);
  osc.frequency.exponentialRampToValueAtTime(Math.max(40, toFreq), time + duration);
  const gain = ctx.createGain();
  gain.gain.setValueAtTime(0.0001, time);
  gain.gain.exponentialRampToValueAtTime(peak, time + 0.04);
  gain.gain.exponentialRampToValueAtTime(0.0001, time + duration);
  osc.connect(gain).connect(destination);
  osc.start(time);
  osc.stop(time + duration + 0.03);
}

/**
 * 启动示例音效（Web Audio 实时合成，无外部音频请求）。
 * 必须在用户点击的同步调用栈中执行，满足自动播放策略。
 */
export function startSpeciesSound(soundType: SoundType): SoundPlayback {
  const Ctor = getAudioContextCtor();
  if (!Ctor) throw new AppError('SOUND_FAILED');

  let ctx: AudioContext;
  try {
    ctx = new Ctor();
  } catch {
    throw new AppError('SOUND_FAILED');
  }
  void ctx.resume();

  const master = ctx.createGain();
  master.gain.setValueAtTime(0.0001, ctx.currentTime);
  master.gain.exponentialRampToValueAtTime(0.14, ctx.currentTime + 0.5);
  master.connect(ctx.destination);

  const noise = createNoiseBuffer(ctx);
  const timers: number[] = [];
  let stopped = false;

  const schedule = (intervalMs: number, run: (time: number) => void) => {
    const tick = () => {
      if (stopped) return;
      run(ctx.currentTime + 0.05);
    };
    tick();
    timers.push(window.setInterval(tick, intervalMs));
  };

  switch (soundType) {
    case 'firefly': {
      // 微光式泛音：两层高频正弦 + 缓慢呼吸
      const bus = ctx.createGain();
      bus.gain.value = 0.22;
      bus.connect(master);
      const oscA = ctx.createOscillator();
      oscA.type = 'sine';
      oscA.frequency.value = 2340;
      const oscB = ctx.createOscillator();
      oscB.type = 'sine';
      oscB.frequency.value = 3520;
      const gainB = ctx.createGain();
      gainB.gain.value = 0.4;
      const lfo = ctx.createOscillator();
      lfo.type = 'sine';
      lfo.frequency.value = 0.42;
      const lfoGain = ctx.createGain();
      lfoGain.gain.value = 0.1;
      oscA.connect(bus);
      oscB.connect(gainB).connect(bus);
      lfo.connect(lfoGain).connect(bus.gain);
      oscA.start();
      oscB.start();
      lfo.start();
      break;
    }
    case 'katydid': {
      // 织机节奏：4 声带通噪声短促连击
      schedule(1400, (time) => {
        for (let i = 0; i < 4; i += 1) {
          noiseBurst(ctx, noise, master, time + i * 0.11, {
            freq: 4300,
            q: 9,
            duration: 0.075,
            peak: 0.5,
          });
        }
      });
      break;
    }
    case 'owl': {
      // 两声低沉单音，间隔约 3.6 秒
      schedule(3800, (time) => {
        tone(ctx, master, time, 430, 380, 0.36, 0.42);
        tone(ctx, master, time + 0.62, 420, 360, 0.42, 0.34);
      });
      break;
    }
    case 'moth': {
      // 翅膜震动：低通噪声渐强 + 高频泛音
      schedule(3600, (time) => {
        const source = ctx.createBufferSource();
        source.buffer = noise;
        const filter = ctx.createBiquadFilter();
        filter.type = 'lowpass';
        filter.frequency.value = 900;
        const gain = ctx.createGain();
        gain.gain.setValueAtTime(0.0001, time);
        gain.gain.linearRampToValueAtTime(0.5, time + 0.5);
        gain.gain.linearRampToValueAtTime(0.0001, time + 1.5);
        source.connect(filter).connect(gain).connect(master);
        source.start(time);
        source.stop(time + 1.6);
        tone(ctx, master, time + 0.2, 5200, 4800, 0.9, 0.08);
      });
      break;
    }
    case 'frog': {
      // 雨后蛙鸣：三连短促低频脉冲
      schedule(1200, (time) => {
        for (let i = 0; i < 3; i += 1) {
          tone(ctx, master, time + i * 0.14, 300, 220, 0.09, 0.35, 'sawtooth');
        }
      });
      break;
    }
  }

  return {
    stop: () => {
      if (stopped) return;
      stopped = true;
      timers.forEach((timer) => window.clearInterval(timer));
      try {
        master.gain.cancelScheduledValues(ctx.currentTime);
        master.gain.setValueAtTime(master.gain.value, ctx.currentTime);
        master.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 0.2);
      } catch {
        // 关闭阶段忽略引擎异常
      }
      window.setTimeout(() => {
        void ctx.close().catch(() => undefined);
      }, 260);
    },
  };
}
