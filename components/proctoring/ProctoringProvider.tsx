'use client';

import React, { createContext, useContext, useEffect, useRef, useState, useCallback } from 'react';
import { useProctoringWebSocket, Warning } from '@/app/hooks/useProctoringWebSocket';
import { startFrameCapture, getWebcamStream, stopWebcamStream } from '@/lib/proctoring/frameCapture';
import { ProctoringWarnings } from './ProctoringWarnings';

interface ProctoringContextType {
  isConnected: boolean;
  isActive: boolean;
  warnings: Warning[];
  warningCount: number;
  isTerminated: boolean;
  terminationReason: string | null;
  startProctoring: (sessionId: string) => Promise<void>;
  stopProctoring: () => void;
  videoRef: React.RefObject<HTMLVideoElement>;
}

const ProctoringContext = createContext<ProctoringContextType | null>(null);

export const useProctoringContext = () => {
  const context = useContext(ProctoringContext);
  if (!context) {
    throw new Error('useProctoringContext must be used within ProctoringProvider');
  }
  return context;
};

interface ProctoringProviderProps {
  children: React.ReactNode;
  profileImageUrl?: string;
  selectedDeviceId?: string;
  onTermination?: () => void;
  showWarnings?: boolean;
}

const PROCTORING_API_URL = process.env.NEXT_PUBLIC_PROCTORING_API_URL || 'http://localhost:8002';

export const ProctoringProvider: React.FC<ProctoringProviderProps> = ({
  children,
  profileImageUrl,
  selectedDeviceId,
  onTermination,
  showWarnings = true
}) => {
  const [isActive, setIsActive] = useState(false);
  const [sessionId, setSessionId] = useState<string | null>(null);
  
  const videoRef = useRef<HTMLVideoElement>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const stopCaptureRef = useRef<(() => void) | null>(null);
  
  const {
    isConnected,
    warnings,
    warningCount,
    isTerminated,
    terminationReason,
    sendFrame,
    connect,
    disconnect
  } = useProctoringWebSocket();

  // Store sendFrame in a ref to avoid closure issues
  const sendFrameRef = useRef(sendFrame);
  sendFrameRef.current = sendFrame;

  // Start proctoring session
  const startProctoring = useCallback(async (userId: string) => {
    // Prevent multiple sessions from being created
    if (isActive || sessionId) {
      console.log('[Proctoring] Already active, skipping start');
      return;
    }

    try {
      // 1. Start proctoring session via API
      console.log('[Proctoring] Starting session for user:', userId);
      const response = await fetch(`${PROCTORING_API_URL}/session/start`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          user_id: userId,
          profile_image_url: profileImageUrl || ''
        })
      });

      if (!response.ok) {
        throw new Error('Failed to start proctoring session');
      }

      const data = await response.json();
      const newSessionId = data.session_id;
      setSessionId(newSessionId);
      console.log('[Proctoring] Session created:', newSessionId);

      // 2. Get webcam stream
      const stream = await getWebcamStream(selectedDeviceId);
      streamRef.current = stream;
      console.log('[Proctoring] Webcam stream obtained');

      // 3. Attach stream to video element
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        await videoRef.current.play();
        console.log('[Proctoring] Video element ready, dimensions:', videoRef.current.videoWidth, 'x', videoRef.current.videoHeight);
      }

      // 4. Connect WebSocket
      connect(newSessionId);

      // 5. Start frame capture after a delay to ensure WebSocket is connected
      // Use ref to get the latest sendFrame function
      const startCapture = () => {
        if (videoRef.current) {
          const video = videoRef.current;
          console.log('[Proctoring] Checking video ready state:', video.readyState, 'dimensions:', video.videoWidth, 'x', video.videoHeight);
          
          // Wait for video to have valid dimensions
          if (video.videoWidth === 0 || video.videoHeight === 0) {
            console.log('[Proctoring] Video not ready yet, retrying in 500ms...');
            setTimeout(startCapture, 500);
            return;
          }
          
          console.log('[Proctoring] Starting frame capture');
          stopCaptureRef.current = startFrameCapture(
            video,
            (frameData) => {
              sendFrameRef.current(frameData);
            }
          );
        } else {
          console.log('[Proctoring] Video ref not available');
        }
      };
      
      setTimeout(startCapture, 1500); // Wait 1.5 seconds for WebSocket to connect

      setIsActive(true);
      console.log('[Proctoring] Started with session:', newSessionId);

    } catch (error) {
      console.error('[Proctoring] Error starting:', error);
      throw error;
    }
  }, [isActive, sessionId, profileImageUrl, connect]);

  // Stop proctoring session
  const stopProctoring = useCallback(async () => {
    // Stop frame capture
    if (stopCaptureRef.current) {
      stopCaptureRef.current();
      stopCaptureRef.current = null;
    }

    // Stop webcam
    if (streamRef.current) {
      stopWebcamStream(streamRef.current);
      streamRef.current = null;
    }

    // Clear video
    if (videoRef.current) {
      videoRef.current.srcObject = null;
    }

    // Disconnect WebSocket
    disconnect();

    // End session via API
    if (sessionId) {
      try {
        await fetch(`${PROCTORING_API_URL}/session/${sessionId}/end`, {
          method: 'POST'
        });
      } catch (error) {
        console.error('[Proctoring] Error ending session:', error);
      }
    }

    setIsActive(false);
    setSessionId(null);
    console.log('[Proctoring] Stopped');
  }, [sessionId, disconnect]);

  // Handle termination
  useEffect(() => {
    if (isTerminated && onTermination) {
      onTermination();
    }
  }, [isTerminated, onTermination]);

  // Cleanup on unmount - use refs to avoid dependency issues
  const isActiveRef = useRef(isActive);
  const stopProctoringRef = useRef(stopProctoring);
  isActiveRef.current = isActive;
  stopProctoringRef.current = stopProctoring;

  useEffect(() => {
    return () => {
      if (isActiveRef.current) {
        stopProctoringRef.current();
      }
    };
  }, []); // Empty deps - only run on unmount

  const handleDismissTermination = useCallback(() => {
    stopProctoring();
    if (onTermination) {
      onTermination();
    }
  }, [stopProctoring, onTermination]);

  const contextValue: ProctoringContextType = {
    isConnected,
    isActive,
    warnings,
    warningCount,
    isTerminated,
    terminationReason,
    startProctoring,
    stopProctoring,
    videoRef
  };

  return (
    <ProctoringContext.Provider value={contextValue}>
      {children}
      
      {/* Hidden video element for webcam - use visibility instead of display:none to keep dimensions */}
      <video
        ref={videoRef}
        style={{ position: 'absolute', width: '1px', height: '1px', opacity: 0, pointerEvents: 'none' }}
        playsInline
        muted
        autoPlay
      />
      
      {/* Warning display */}
      {showWarnings && isActive && (
        <ProctoringWarnings
          warnings={warnings}
          warningCount={warningCount}
          isTerminated={isTerminated}
          terminationReason={terminationReason}
          onDismissTermination={handleDismissTermination}
        />
      )}
    </ProctoringContext.Provider>
  );
};

export default ProctoringProvider;
