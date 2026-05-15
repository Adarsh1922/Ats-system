'use client';

import { useState, useCallback, useRef, useEffect } from 'react';

export interface Warning {
  id: string;
  sessionId: string;
  type: string;
  message: string;
  timestamp: string;
  frameUrl?: string;
}

export interface UseProctoringReturn {
  isConnected: boolean;
  warnings: Warning[];
  warningCount: number;
  isTerminated: boolean;
  terminationReason: string | null;
  sendFrame: (frameData: string) => void;
  connect: (sessionId: string) => void;
  disconnect: () => void;
}

const PROCTORING_WS_URL = process.env.NEXT_PUBLIC_PROCTORING_WS_URL || 'ws://localhost:8002';
const MAX_RECONNECT_ATTEMPTS = 5;
const RECONNECT_DELAYS = [1000, 2000, 4000, 8000, 16000]; // Exponential backoff

export function useProctoringWebSocket(): UseProctoringReturn {
  const [isConnected, setIsConnected] = useState(false);
  const [warnings, setWarnings] = useState<Warning[]>([]);
  const [warningCount, setWarningCount] = useState(0);
  const [isTerminated, setIsTerminated] = useState(false);
  const [terminationReason, setTerminationReason] = useState<string | null>(null);
  
  const wsRef = useRef<WebSocket | null>(null);
  const sessionIdRef = useRef<string | null>(null);
  const reconnectAttemptsRef = useRef(0);
  const reconnectTimeoutRef = useRef<NodeJS.Timeout | null>(null);

  const cleanup = useCallback(() => {
    if (reconnectTimeoutRef.current) {
      clearTimeout(reconnectTimeoutRef.current);
      reconnectTimeoutRef.current = null;
    }
    if (wsRef.current) {
      wsRef.current.close();
      wsRef.current = null;
    }
  }, []);

  const connect = useCallback((sessionId: string) => {
    cleanup();
    sessionIdRef.current = sessionId;
    reconnectAttemptsRef.current = 0;
    
    const establishConnection = () => {
      if (!sessionIdRef.current) return;
      
      const ws = new WebSocket(`${PROCTORING_WS_URL}/ws/proctor/${sessionIdRef.current}`);
      wsRef.current = ws;

      ws.onopen = () => {
        console.log('[Proctoring] WebSocket connected');
        setIsConnected(true);
        reconnectAttemptsRef.current = 0;
      };

      ws.onmessage = (event) => {
        try {
          const message = JSON.parse(event.data);
          
          switch (message.type) {
            case 'warning':
              setWarnings(prev => [...prev, message.warning]);
              setWarningCount(message.warningCount);
              console.log('[Proctoring] Warning received:', message.warning);
              break;
              
            case 'termination':
              setIsTerminated(true);
              setTerminationReason(message.reason);
              setWarningCount(message.finalWarningCount);
              console.log('[Proctoring] Interview terminated:', message.reason);
              break;
              
            case 'ack':
              // Frame acknowledged
              break;
              
            case 'pong':
              // Ping response
              break;
              
            case 'error':
              console.error('[Proctoring] Server error:', message.message);
              break;
          }
        } catch (error) {
          console.error('[Proctoring] Error parsing message:', error);
        }
      };

      ws.onclose = (event) => {
        console.log('[Proctoring] WebSocket closed:', event.code, event.reason);
        setIsConnected(false);
        wsRef.current = null;
        
        // Don't reconnect if terminated or intentionally closed
        if (isTerminated || event.code === 1000 || event.code === 4003 || event.code === 4004) {
          return;
        }
        
        // Attempt reconnection with exponential backoff
        if (reconnectAttemptsRef.current < MAX_RECONNECT_ATTEMPTS) {
          const delay = RECONNECT_DELAYS[reconnectAttemptsRef.current] || 30000;
          console.log(`[Proctoring] Reconnecting in ${delay}ms (attempt ${reconnectAttemptsRef.current + 1})`);
          
          reconnectTimeoutRef.current = setTimeout(() => {
            reconnectAttemptsRef.current++;
            establishConnection();
          }, delay);
        } else {
          console.error('[Proctoring] Max reconnection attempts reached');
        }
      };

      ws.onerror = (error) => {
        console.error('[Proctoring] WebSocket error:', error);
      };
    };

    establishConnection();
  }, [cleanup, isTerminated]);

  const disconnect = useCallback(() => {
    sessionIdRef.current = null;
    cleanup();
    setIsConnected(false);
    console.log('[Proctoring] Disconnected');
  }, [cleanup]);

  const sendFrame = useCallback((frameData: string) => {
    if (wsRef.current && wsRef.current.readyState === WebSocket.OPEN && !isTerminated) {
      console.log('[Proctoring] Sending frame, size:', frameData.length);
      wsRef.current.send(JSON.stringify({
        type: 'frame',
        data: frameData,
        timestamp: Date.now()
      }));
    } else {
      console.log('[Proctoring] Cannot send frame - WS state:', wsRef.current?.readyState, 'terminated:', isTerminated);
    }
  }, [isTerminated]);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      cleanup();
    };
  }, [cleanup]);

  // Ping to keep connection alive
  useEffect(() => {
    if (!isConnected) return;
    
    const pingInterval = setInterval(() => {
      if (wsRef.current && wsRef.current.readyState === WebSocket.OPEN) {
        wsRef.current.send(JSON.stringify({ type: 'ping' }));
      }
    }, 30000);
    
    return () => clearInterval(pingInterval);
  }, [isConnected]);

  return {
    isConnected,
    warnings,
    warningCount,
    isTerminated,
    terminationReason,
    sendFrame,
    connect,
    disconnect
  };
}
