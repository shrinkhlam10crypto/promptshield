import { useState } from 'react';
import { Headphones, Pause, Play, Volume2 } from 'lucide-react';
import { ambientAudio } from '../audio/ambientEngine';

const AURA_MAP = {
  ALLOW: {
    color: '#10B981',
    label: 'Shield Aura: SAFE (ALLOW)',
    textCls: 'text-emerald-300',
  },
  WARN: {
    color: '#F59E0B',
    label: 'Shield Aura: SUSPICIOUS (WARN)',
    textCls: 'text-amber-300',
  },
  BLOCK: {
    color: '#FB7185',
    label: 'Shield Aura: THREAT BLOCKED',
    textCls: 'text-rose-300',
  },
};

export default function TopNavbar({ latestVerdict, apiOnline }) {
  const [playing, setPlaying] = useState(false);
  const [mode, setMode] = useState('calm');
  const [volume, setVolume] = useState(40);

  const aura = AURA_MAP[latestVerdict] || {
    color: '#22D3EE',
    label: 'Shield Aura: STANDBY',
    textCls: 'text-cyan-300',
  };

  const handleToggleAudio = () => {
    const next = ambientAudio.toggle();
    setPlaying(next);
  };

  const handleModeChange = (e) => {
    const nextMode = e.target.value;
    setMode(nextMode);
    ambientAudio.setMode(nextMode);
  };

  const handleVolumeChange = (e) => {
    const val = Number(e.target.value);
    setVolume(val);
    ambientAudio.setVolume(val);
  };

  return (
    <header className="glass-card mb-6 flex flex-wrap items-center justify-between gap-4 rounded-2xl px-5 py-3">
      {/* Dynamic Shield Aura Status */}
      <div className="flex items-center gap-3">
        <span
          className="aura-orb h-3.5 w-3.5 shrink-0 rounded-full transition-all duration-500"
          style={{
            backgroundColor: aura.color,
            boxShadow: `0 0 12px 3px ${aura.color}, 0 0 28px 6px ${aura.color}55`,
          }}
        />
        <div>
          <div className={`text-xs font-semibold tracking-wide ${aura.textCls}`}>
            {aura.label}
          </div>
          <div className="text-[11px] text-slate-400">
            Middleware Status:{' '}
            <span className={apiOnline ? 'text-emerald-300' : 'text-rose-300'}>
              {apiOnline ? 'FastAPI Connected' : 'Backend Offline'}
            </span>
          </div>
        </div>
      </div>

      {/* Focus Audio / Ambient Shield Mini-Player (Muted/Off by Default) */}
      <div className="flex flex-wrap items-center gap-2.5 rounded-xl border border-cyan-400/20 bg-slate-950/60 px-3 py-1.5 text-xs">
        <span className="inline-flex items-center gap-1.5 font-medium text-cyan-300">
          <Headphones className="h-3.5 w-3.5 text-fuchsia-400" />
          <span className="hidden sm:inline">Ambient Shield</span>
        </span>

        <button
          type="button"
          onClick={handleToggleAudio}
          aria-label="Toggle Focus Audio"
          className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1 text-[11px] font-semibold transition ${
            playing
              ? 'bg-gradient-to-r from-fuchsia-500 to-cyan-400 text-slate-950 shadow-md shadow-cyan-500/25'
              : 'border border-cyan-400/25 bg-slate-900/80 text-slate-200 hover:border-cyan-400/50'
          }`}
        >
          {playing ? <Pause className="h-3 w-3" /> : <Play className="h-3 w-3" />}
          {playing ? 'On' : 'Off'}
        </button>

        <select
          value={mode}
          onChange={handleModeChange}
          aria-label="Ambient Soundscape Mode"
          className="rounded-md border border-cyan-400/20 bg-slate-900/90 px-2 py-1 text-[11px] text-slate-200 focus:border-cyan-400 focus:outline-none"
        >
          <option value="calm">Deep Abyss Calm</option>
          <option value="rain">Bioluminescent Rain</option>
        </select>

        <div className="flex items-center gap-1.5">
          <Volume2 className="h-3.5 w-3.5 text-slate-400" />
          <input
            type="range"
            min={0}
            max={100}
            value={volume}
            onChange={handleVolumeChange}
            aria-label="Focus Audio Volume"
            className="h-1 w-16 cursor-pointer accent-cyan-400"
          />
        </div>
      </div>
    </header>
  );
}
