import React, { useState, useRef, useEffect } from "react";
import ReactPlayer from "react-player";
import { 
  Loader2, AlertCircle, RotateCcw, Play, Pause, 
  Volume2, VolumeX, Maximize, Minimize, Settings,
  SkipForward, SkipBack, FastForward
} from "lucide-react";
import screenfull from "screenfull";

const Player = ReactPlayer as any;

interface VideoPlayerProps {
  src: string;
  poster?: string;
  title: string;
  onEnded?: () => void;
}

export function VideoPlayer({ src, poster, title, onEnded }: VideoPlayerProps) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [playing, setPlaying] = useState(false);
  const [volume, setVolume] = useState(0.8);
  const [muted, setMuted] = useState(false);
  const [played, setPlayed] = useState(0);
  const [duration, setDuration] = useState(0);
  const [seeking, setSeeking] = useState(false);
  const [showControls, setShowControls] = useState(true);
  const [buffering, setBuffering] = useState(false);

  const playerRef = useRef<any>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const controlsTimeoutRef = useRef<NodeJS.Timeout | null>(null);

  const handleReady = () => {
    setLoading(false);
    setBuffering(false);
  };

  const handleBuffer = () => {
    setBuffering(true);
  };

  const handleBufferEnd = () => {
    setBuffering(false);
  };

  const handleError = (e: any) => {
    console.error("Video Player Error:", e);
    setError("This video format might not be supported. Please check the source link.");
    setLoading(false);
  };

  const togglePlay = () => setPlaying(!playing);
  const toggleMute = () => setMuted(!muted);
  
  const handleToggleFullScreen = () => {
    if (screenfull.isEnabled && containerRef.current) {
      screenfull.toggle(containerRef.current);
    }
  };

  const handleProgress = (state: { played: number }) => {
    if (!seeking) {
      setPlayed(state.played);
    }
  };

  const handleSeekChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setPlayed(parseFloat(e.target.value));
  };

  const handleSeekMouseDown = () => {
    setSeeking(true);
  };

  const handleSeekMouseUp = (e: any) => {
    setSeeking(false);
    playerRef.current?.seekTo(parseFloat(e.target.value));
  };

  const handleMouseMove = () => {
    setShowControls(true);
    if (controlsTimeoutRef.current) clearTimeout(controlsTimeoutRef.current);
    controlsTimeoutRef.current = setTimeout(() => {
      if (playing) setShowControls(false);
    }, 3000);
  };

  const formatTime = (seconds: number) => {
    const date = new Date(seconds * 1000);
    const hh = date.getUTCHours();
    const mm = date.getUTCMinutes();
    const ss = date.getUTCSeconds().toString().padStart(2, "0");
    if (hh) {
      return `${hh}:${mm.toString().padStart(2, "0")}:${ss}`;
    }
    return `${mm}:${ss}`;
  };

  useEffect(() => {
    return () => {
      if (controlsTimeoutRef.current) clearTimeout(controlsTimeoutRef.current);
    };
  }, []);

  return (
    <div 
      ref={containerRef}
      className="relative w-full h-full bg-black flex items-center justify-center group overflow-hidden rounded-2xl border border-white/5 shadow-2xl"
      onMouseMove={handleMouseMove}
      onMouseLeave={() => playing && setShowControls(false)}
    >
      <div className="w-full h-full aspect-video" onClick={togglePlay}>
        <Player
          ref={playerRef}
          url={src}
          width="100%"
          height="100%"
          playing={playing}
          muted={muted}
          volume={volume}
          playsinline
          onReady={handleReady}
          onPlay={() => setPlaying(true)}
          onPause={() => setPlaying(false)}
          onBuffer={handleBuffer}
          onBufferEnd={handleBufferEnd}
          onError={handleError}
          onProgress={handleProgress}
          onDuration={(d: number) => setDuration(d)}
          onEnded={onEnded}
          config={{
            file: {
              attributes: {
                controlsList: "nodownload"
              }
            }
          }}
        />
      </div>

      {/* Premium Controls Overlay */}
      <div className={`absolute inset-0 z-20 transition-opacity duration-500 flex flex-col justify-between pointer-events-none ${showControls || !playing ? 'opacity-100' : 'opacity-0'}`}>
        {/* Top Bar */}
        <div className="p-6 bg-gradient-to-b from-black/80 via-black/40 to-transparent flex items-center justify-between">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-1 h-6 bg-indigo-500 rounded-full" />
            <h2 className="text-white font-black text-lg md:text-xl truncate drop-shadow-lg">{title}</h2>
          </div>
          <div className="flex items-center gap-4 pointer-events-auto">
            <button className="text-white/70 hover:text-white transition-colors">
              <Settings className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Center Play Button (Visible when paused) */}
        {!playing && !loading && !buffering && !error && (
          <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
            <button 
              onClick={togglePlay}
              className="w-20 h-20 bg-indigo-600 text-white rounded-full flex items-center justify-center shadow-2xl shadow-indigo-500/40 transform scale-100 hover:scale-110 transition-transform pointer-events-auto"
            >
              <Play className="w-8 h-8 fill-current ml-1" />
            </button>
          </div>
        )}

        {/* Bottom Controls */}
        <div className="p-6 bg-gradient-to-t from-black/90 via-black/40 to-transparent pointer-events-auto">
          {/* Progress Bar */}
          <div className="relative w-full h-1.5 mb-6 group/progress cursor-pointer">
            <input
              type="range"
              min={0}
              max={0.999999}
              step="any"
              value={played}
              onMouseDown={handleSeekMouseDown}
              onChange={handleSeekChange}
              onMouseUp={handleSeekMouseUp}
              className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10"
            />
            <div className="absolute inset-0 bg-white/10 rounded-full overflow-hidden">
              <div 
                className="h-full bg-indigo-500 relative transition-all duration-100"
                style={{ width: `${played * 100}%` }}
              >
                <div className="absolute right-0 top-1/2 -translate-y-1/2 w-3 h-3 bg-white rounded-full shadow-xl opacity-0 group-hover/progress:opacity-100 transition-opacity" />
              </div>
            </div>
          </div>

          <div className="flex items-center justify-between">
            <div className="flex items-center gap-6">
              <button onClick={togglePlay} className="text-white hover:text-indigo-400 transition-colors">
                {playing ? <Pause className="w-6 h-6 fill-current" /> : <Play className="w-6 h-6 fill-current" />}
              </button>
              
              <div className="flex items-center gap-3 group/volume">
                <button onClick={toggleMute} className="text-white hover:text-indigo-400 transition-colors">
                  {muted || volume === 0 ? <VolumeX className="w-6 h-6" /> : <Volume2 className="w-6 h-6" />}
                </button>
                <input
                  type="range"
                  min={0}
                  max={1}
                  step="any"
                  value={muted ? 0 : volume}
                  onChange={(e) => setVolume(parseFloat(e.target.value))}
                  className="w-0 group-hover/volume:w-20 transition-all duration-300 accent-indigo-500 h-1 cursor-pointer"
                />
              </div>

              <div className="text-white/70 font-mono text-sm">
                <span>{formatTime(played * duration)}</span>
                <span className="mx-2 opacity-30">/</span>
                <span className="opacity-50">{formatTime(duration)}</span>
              </div>
            </div>

            <div className="flex items-center gap-6">
              <button onClick={handleToggleFullScreen} className="text-white hover:text-indigo-400 transition-colors">
                {screenfull.isFullscreen ? <Minimize className="w-6 h-6" /> : <Maximize className="w-6 h-6" />}
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Loading Overlay */}
      {(loading || buffering) && !error && (
        <div className="absolute inset-0 flex flex-col items-center justify-center bg-black/80 z-30 backdrop-blur-sm pointer-events-none">
          <div className="relative">
            <Loader2 className="w-16 h-16 text-indigo-500 animate-spin" />
            <div className="absolute inset-0 flex items-center justify-center">
              <Play className="w-6 h-6 text-white/20" />
            </div>
          </div>
          <p className="mt-6 text-white font-bold tracking-widest uppercase text-[10px] opacity-50 animate-pulse">Initializing Stream</p>
        </div>
      )}

      {/* Error Overlay */}
      {error && (
        <div className="absolute inset-0 flex flex-col items-center justify-center bg-black/95 z-40 p-8 text-center backdrop-blur-md">
          <div className="w-20 h-20 rounded-full bg-red-500/10 flex items-center justify-center border border-red-500/20 mb-6">
            <AlertCircle className="w-10 h-10 text-red-500" />
          </div>
          <h3 className="text-2xl font-black text-white mb-3 tracking-tight">Playback Issue</h3>
          <p className="text-white/40 mb-8 max-w-sm text-sm leading-relaxed">{error}</p>
          
          <button
            onClick={() => { setError(null); setLoading(true); }}
            className="px-10 py-4 bg-white text-black font-black rounded-2xl hover:bg-white/90 transition-all flex items-center justify-center gap-2 shadow-xl"
          >
            <RotateCcw className="w-4 h-4" />
            RETRY STREAM
          </button>
        </div>
      )}
    </div>
  );
}
