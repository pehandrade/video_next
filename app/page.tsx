'use client';

import { useState } from 'react';
import VideoPlayer from './components/VideoPlayer';

export default function Home() {
  const videoPlaylist = [
    {
      src: "/Mamonas Assassinas - Pelados em Santos.mp4",
      title: "Mamonas Assassinas - Pelados em Santos"
    },
    {
      src: "/Mamonas Assassinas - Vira-Vira.mp4",
      title: "Mamonas Assassinas - Vira-Vira"
    }
  ];

  const [currentVideoIndex, setCurrentVideoIndex] = useState(0);

  return (
    <main className="flex min-h-screen flex-col items-center justify-center bg-gray-950 p-6 gap-6">
      <div className="w-full max-w-xl">        
        <VideoPlayer 
          videos={videoPlaylist}
          currentVideoIndex={currentVideoIndex}
          setCurrentVideoIndex={setCurrentVideoIndex}
        />

        <div className="mt-6 bg-gray-900 border border-gray-800 rounded-2xl p-4">
          <h4 className="text-sm font-semibold text-gray-400 mb-3 px-2">Playlist de Vídeos</h4>
          <div className="flex flex-col gap-1">
            {videoPlaylist.map((video, index) => {
              const isSelected = index === currentVideoIndex;
              return (
                <button
                  key={index}
                  onClick={() => setCurrentVideoIndex(index)}
                  className={`w-full flex items-center justify-between p-3 rounded-xl transition-all text-left group
                    ${isSelected 
                      ? 'bg-indigo-600/20 border border-indigo-500 text-white' 
                      : 'hover:bg-gray-800/60 border border-transparent text-gray-300'
                    }`}
                >
                  <div className="truncate">
                    <p className={`font-medium truncate ${isSelected ? 'text-indigo-400 font-bold' : ''}`}>
                      {video.title}
                    </p>
                  </div>
                  
                  {isSelected && (
                    <span className="flex h-2 w-2 relative">
                      <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-indigo-400 opacity-75"></span>
                      <span className="relative inline-flex rounded-full h-2 w-2 bg-indigo-500"></span>
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </div>

      </div>
    </main>
  );
}