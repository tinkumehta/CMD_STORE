// src/components/Music.jsx
import { useRef, useState } from 'react';
import { Play, Pause } from 'lucide-react';

// File location: frontend/public/min_piano_music.mp3  (served as /min_piano_music.mp3)
const Music = ({ src = '/min_piano_music.mp3', className = '' }) => {
  const audioRef = useRef(null);
  const [playing, setPlaying] = useState(false);
  const [failed, setFailed] = useState(false);

  const toggle = async () => {
    const audio = audioRef.current;
    if (!audio) return;

    if (audio.paused) {
      try {
        await audio.play();
      } catch (err) {
        console.error('Could not play audio:', err);
        setFailed(true);
      }
    } else {
      audio.pause();
    }
  };

  return (
    <div className={`pointer-events-auto relative ${className}`}>
      <audio
        ref={audioRef}
        src={src}
        loop
        preload="none"
        onPlay={() => { setPlaying(true); setFailed(false); }}
        onPause={() => setPlaying(false)}
        onError={() => setFailed(true)}
      />

      {/* soft pulse ring while playing */}
      {playing && (
        <span className="absolute inset-0 rounded-full bg-cyan-300/40 animate-ping" aria-hidden="true" />
      )}

      <button
        type="button"
        onClick={toggle}
        aria-label={playing ? 'Pause music' : 'Play music'}
        title={failed ? 'Could not load min_piano_music.mp3 from /public' : playing ? 'Pause music' : 'Play music'}
        className={`relative w-9 h-9 rounded-full flex items-center justify-center text-white border border-white/50 shadow-[0_0_14px_rgba(56,189,248,.7)] hover:scale-110 active:scale-95 transition-transform cursor-pointer ${
          failed ? 'bg-rose-500/80' : 'bg-gradient-to-br from-sky-400 to-indigo-600'
        }`}
      >
        {playing ? <Pause size={16} fill="currentColor" /> : <Play size={16} fill="currentColor" className="ml-0.5" />}
      </button>
    </div>
  );
};

export default Music;