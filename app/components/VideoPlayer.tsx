'use client';

import { useState, useRef, useEffect } from 'react';

interface Video {
  src: string;
  title: string;
}

interface VideoPlayerProps {
  videos: Video[];
  currentVideoIndex: number;
  setCurrentVideoIndex: (index: number) => void;
}

type ColorFilter = 'normal' | 'Cinza' | 'Vermelho' | 'Verde' | 'Azul';

export default function VideoPlayer({ videos, currentVideoIndex, setCurrentVideoIndex }: VideoPlayerProps) {
  const currentVideo = videos[currentVideoIndex];

  const videoRef = useRef<HTMLVideoElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  
  const [isPlaying, setIsPlaying] = useState(false);
  const [volume, setVolume] = useState(0.5);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [filter, setFilter] = useState<ColorFilter>('normal');

  useEffect(() => {
    let animationFrameId: number;
    const video = videoRef.current;
    const canvas = canvasRef.current;

    if (!video || !canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const renderFrame = () => {
      if (video.paused || video.ended) return;

      ctx.drawImage(video, 0, 0, canvas.width, canvas.height);

      if (filter !== 'normal') {
        const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
        const data = imageData.data;

        for (let i = 0; i < data.length; i += 4) {
          const r = data[i];     
          const g = data[i + 1]; 
          const b = data[i + 2]; 

          if (filter === 'Cinza') {
            const gray = 0.299 * r + 0.587 * g + 0.114 * b;
            data[i] = gray;     
            data[i + 1] = gray; 
            data[i + 2] = gray; 
          } else if (filter === 'Vermelho') {
            data[i] = (r + g + b) / 3;
            data[i + 1] = 0;         
            data[i + 2] = 0;         
          } else if (filter === 'Verde') {
            data[i] = 0;
            data[i + 1] = (r + g + b) / 3;
            data[i + 2] = 0;
          } else if (filter === 'Azul') {
            data[i] = 0;
            data[i + 1] = 0;
            data[i + 2] = (r + g + b) / 3;
          }
        }
        ctx.putImageData(imageData, 0, 0);
      }

      animationFrameId = requestAnimationFrame(renderFrame);
    };

    if (isPlaying) {
      animationFrameId = requestAnimationFrame(renderFrame);
    }

    return () => cancelAnimationFrame(animationFrameId);
  }, [isPlaying, filter]);

  useEffect(() => {
    if (videoRef.current) {
      videoRef.current.load();
      setCurrentTime(0);
      if (isPlaying) {
        videoRef.current.play().catch(err => console.log(err));
      }
    }
  }, [currentVideoIndex]);

  const togglePlayPause = () => {
    if (!videoRef.current) return;
    if (isPlaying) {
      videoRef.current.pause();
    } else {
      videoRef.current.play().catch(err => console.log(err));
    }
    setIsPlaying(!isPlaying);
  };

  const handleVolumeChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const newVolume = parseFloat(e.target.value);
    setVolume(newVolume);
    if (videoRef.current) videoRef.current.volume = newVolume;
  };

  const handleSeekChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const newTime = parseFloat(e.target.value);
    setCurrentTime(newTime);
    if (videoRef.current) videoRef.current.currentTime = newTime;
  };

  const skipSeconds = (amount: number) => {
    if (videoRef.current) {
      let newTime = videoRef.current.currentTime + amount;
      if (newTime < 0) newTime = 0;
      if (newTime > duration) newTime = duration;
      videoRef.current.currentTime = newTime;
    }
  };

  const changeVideo = (direction: 'next' | 'prev') => {
    if (direction === 'next') {
      setCurrentVideoIndex((currentVideoIndex + 1) % videos.length);
    } else {
      setCurrentVideoIndex((currentVideoIndex - 1 + videos.length) % videos.length);
    }
  };

  const formatTime = (time: number) => {
    if (isNaN(time)) return "00:00";
    const minutes = Math.floor(time / 60);
    const seconds = Math.floor(time % 60);
    return `${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
  };

  return (
    <div className="bg-gray-900 text-white p-6 rounded-2xl shadow-xl w-full border border-gray-800">
      
      {/* Elemento de Vídeo Oculto (Usado apenas como buffer de dados) */}
      <video
        ref={videoRef}
        src={currentVideo.src}
        className="hidden"
        onTimeUpdate={() => videoRef.current && setCurrentTime(videoRef.current.currentTime)}
        onLoadedMetadata={() => videoRef.current && setDuration(videoRef.current.duration)}
        onEnded={() => changeVideo('next')}
      />

      {/* Tela de Exibição do Vídeo com Filtros */}
      <div className="relative w-full aspect-video bg-black rounded-xl overflow-hidden shadow-inner border border-gray-800 mb-4">
        <canvas 
          ref={canvasRef} 
          width={640} 
          height={360} 
          className="w-full h-full object-cover"
        />
      </div>

      {/* Título */}
      <div className="mb-4">
        <p className="text-sm text-indigo-400 font-medium uppercase tracking-wider">Assistindo Agora</p>
        <h3 className="text-xl font-bold truncate">{currentVideo.title}</h3>
      </div>

      {/* Seleção de Filtros de Cores */}
      <div className="mb-6">
        <p className="text-xs text-gray-400 font-semibold mb-2 uppercase">Filtros de Cor:</p>
        <div className="grid grid-cols-5 gap-1.5 text-xs text-center font-medium">
          {(['normal', 'Cinza', 'Vermelho', 'Verde', 'Azul'] as ColorFilter[]).map((f) => (
            <button
              key={f}
              onClick={() => setFilter(f)}
              className={`py-1.5 rounded-lg capitalize transition-all border ${
                filter === f 
                  ? 'bg-indigo-600 border-indigo-400 text-white shadow-sm' 
                  : 'bg-gray-800 border-transparent text-gray-400 hover:bg-gray-700'
              }`}
            >
              {f === 'Cinza' ? 'Cinza' : f === 'normal' ? 'Normal' : f}
            </button>
          ))}
        </div>
      </div>

      {/* Barra de Progresso Timeline */}
      <div className="flex flex-col gap-1">
        <input
          type="range"
          min="0"
          max={duration || 0}
          value={currentTime}
          onChange={handleSeekChange}
          className="w-full h-1.5 bg-gray-700 rounded-lg appearance-none cursor-pointer accent-indigo-500 focus:outline-none"
        />
        <div className="flex justify-between text-xs font-mono text-gray-400">
          <span>{formatTime(currentTime)}</span>
          <span>{formatTime(duration)}</span>
        </div>
      </div>

      {/* Controles de Mídia */}
      <div className="flex justify-center items-center gap-4 mt-4">
        <button onClick={() => changeVideo('prev')} className="text-gray-400 hover:text-white transition-colors p-2">
          <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-5 h-5"><path strokeLinecap="round" strokeLinejoin="round" d="M21 16.811c0 .857-.912 1.396-1.657.977l-8.516-4.799a1.125 1.125 0 0 1 0-1.954l8.516-4.799c.745-.42 1.657.12 1.657.977v9.6c0 .857-.912 1.396-1.657.977l-8.516-4.799a1.125 1.125 0 0 1 0-1.954l8.516-4.799c.745-.42 1.657.12 1.657.977v9.6ZM3 5.25v13.5" /></svg>
        </button>

        <button onClick={() => skipSeconds(-10)} className="text-gray-400 hover:text-white transition-colors p-2 text-xs font-bold font-mono">
          -10s
        </button>

        <button
          onClick={togglePlayPause}
          className="bg-indigo-600 hover:bg-indigo-500 transition-colors text-white w-14 h-14 rounded-full flex items-center justify-center shadow-lg shadow-indigo-600/30"
        >
          {isPlaying ? (
            <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2.5} stroke="currentColor" className="w-5 h-5"><path strokeLinecap="round" strokeLinejoin="round" d="M15.75 5.25v13.5m-7.5-13.5v13.5" /></svg>
          ) : (
            <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2.5} stroke="currentColor" className="w-5 h-5 ml-0.5"><path strokeLinecap="round" strokeLinejoin="round" d="M5.25 5.653c0-.856.917-1.398 1.667-.986l11.54 6.347a1.125 1.125 0 0 1 0 1.972l-11.54 6.347a1.125 1.125 0 0 1-1.667-.986V5.653Z" /></svg>
          )}
        </button>

        <button onClick={() => skipSeconds(10)} className="text-gray-400 hover:text-white transition-colors p-2 text-xs font-bold font-mono">
          +10s
        </button>

        <button onClick={() => changeVideo('next')} className="text-gray-400 hover:text-white transition-colors p-2">
          <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-5 h-5"><path strokeLinecap="round" strokeLinejoin="round" d="M3 16.811c0 .857.912 1.396 1.657.977l8.516-4.799a1.125 1.125 0 0 0 0-1.954L4.657 6.24C3.912 5.82 3 6.36 3 7.217v9.6c0 .857.912 1.396 1.657.977l8.516-4.799a1.125 1.125 0 0 0 0-1.954L4.657 6.24C3.912 5.82 3 6.36 3 7.217v9.6ZM21 5.25v13.5" /></svg>
        </button>
      </div>

      {/* Volume */}
      <div className="flex items-center gap-3 bg-gray-800/50 p-3 rounded-xl mt-5">
        <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-5 h-5 text-gray-400"><path strokeLinecap="round" strokeLinejoin="round" d="M19.114 5.636a9 9 0 0 1 0 12.728M16.463 8.288a5.25 5.25 0 0 1 0 7.424M6.75 8.25l4.72-4.72a.75.75 0 0 1 1.28.53v15.88a.75.75 0 0 1-1.28.53l-4.72-4.72H4.51c-.88 0-1.704-.507-1.938-1.354A9.009 9.009 0 0 1 2.25 12c0-.83.112-1.633.322-2.396C2.806 8.756 3.63 8.25 4.51 8.25H6.75Z" /></svg>
        <input
          type="range"
          min="0"
          max="1"
          step="0.01"
          value={volume}
          onChange={handleVolumeChange}
          className="w-full h-1.5 bg-gray-700 rounded-lg appearance-none cursor-pointer accent-indigo-500 focus:outline-none"
        />
        <span className="text-xs font-mono text-gray-400 min-w-[35px] text-right">{Math.round(volume * 100)}%</span>
      </div>
    </div>
  );
}