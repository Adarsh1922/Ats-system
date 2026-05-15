'use client';

import React, { useEffect, useState, useRef } from 'react';
import { FaVideo, FaVideoSlash, FaCircle } from 'react-icons/fa';
import { useProctoringContext } from './ProctoringProvider';

interface WebcamPreviewProps {
  isActive: boolean;
  isConnected: boolean;
  className?: string;
}

export const WebcamPreview: React.FC<WebcamPreviewProps> = ({
  isActive,
  isConnected,
  className = ''
}) => {
  const [hasStream, setHasStream] = useState(false);
  const { videoRef } = useProctoringContext();
  const localVideoRef = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    const checkStream = () => {
      const stream = videoRef.current?.srcObject as MediaStream;
      if (stream) {
        setHasStream(true);
        // Attach stream to local video element
        if (localVideoRef.current && localVideoRef.current.srcObject !== stream) {
          localVideoRef.current.srcObject = stream;
        }
      } else {
        setHasStream(false);
        if (localVideoRef.current) {
          localVideoRef.current.srcObject = null;
        }
      }
    };
    checkStream();
    const interval = setInterval(checkStream, 1000);
    return () => clearInterval(interval);
  }, [isActive, videoRef]);

  if (!isActive) return null;

  return (
    <div className={`fixed bottom-4 left-4 z-40 ${className}`}>
      <div className="bg-gray-900 rounded-lg overflow-hidden shadow-lg">
        <div className="flex items-center justify-between px-2 py-1 bg-gray-800">
          <div className="flex items-center gap-2">
            {hasStream ? <FaVideo className="text-green-400 text-xs" /> : <FaVideoSlash className="text-red-400 text-xs" />}
            <span className="text-xs text-gray-300">Proctoring</span>
          </div>
          <div className="flex items-center gap-1">
            <FaCircle className={`text-xs ${isConnected ? 'text-green-400' : 'text-red-400'}`} />
            <span className="text-xs text-gray-400">{isConnected ? 'Live' : 'Offline'}</span>
          </div>
        </div>
        <div className="relative w-40 h-30 bg-gray-800">
          {hasStream ? (
            <video ref={localVideoRef} autoPlay playsInline muted className="w-full h-full object-cover" />
          ) : (
            <div className="absolute inset-0 flex items-center justify-center">
              <FaVideoSlash className="text-gray-500 text-2xl" />
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default WebcamPreview;

