/**
 * Frame Capture Utility
 * Captures frames from video element for proctoring
 */

/**
 * Capture a single frame from a video element as base64 JPEG
 */
export function captureFrame(videoElement: HTMLVideoElement): string | null {
  if (!videoElement || videoElement.readyState < 2) {
    return null;
  }

  const canvas = document.createElement('canvas');
  canvas.width = videoElement.videoWidth;
  canvas.height = videoElement.videoHeight;

  const ctx = canvas.getContext('2d');
  if (!ctx) {
    return null;
  }

  ctx.drawImage(videoElement, 0, 0);

  // Convert to base64 JPEG (without the data:image/jpeg;base64, prefix)
  const dataUrl = canvas.toDataURL('image/jpeg', 0.8);
  const base64Data = dataUrl.split(',')[1];

  return base64Data;
}

/**
 * Start interval-based frame capture
 * @param videoElement - The video element to capture from
 * @param onFrame - Callback function that receives the base64 frame data
 * @param intervalMs - Capture interval in milliseconds (default: 1000ms = 1 frame per second)
 * @returns Cleanup function to stop capture
 */
export function startFrameCapture(
  videoElement: HTMLVideoElement,
  onFrame: (frameData: string) => void,
  intervalMs: number = 1000
): () => void {
  let isCapturing = true;

  const captureLoop = () => {
    if (!isCapturing) return;

    const frameData = captureFrame(videoElement);
    if (frameData) {
      console.log('[FrameCapture] Captured frame, size:', frameData.length);
      onFrame(frameData);
    } else {
      console.log('[FrameCapture] Failed to capture frame - video ready state:', videoElement?.readyState);
    }

    if (isCapturing) {
      setTimeout(captureLoop, intervalMs);
    }
  };

  // Start capture after a short delay to ensure video is ready
  console.log('[FrameCapture] Starting frame capture loop');
  setTimeout(captureLoop, 500);

  // Return cleanup function
  return () => {
    isCapturing = false;
  };
}

/**
 * Get list of available webcam devices
 */
export async function getAvailableWebcams(): Promise<MediaDeviceInfo[]> {
  try {
    const devices = await navigator.mediaDevices.enumerateDevices();
    return devices.filter(device => device.kind === 'videoinput');
  } catch (error) {
    console.error('Error enumerating devices:', error);
    return [];
  }
}

/**
 * Check if webcam is available and get stream
 * @param deviceId - Optional specific device ID to use
 */
export async function getWebcamStream(deviceId?: string): Promise<MediaStream> {
  try {
    const videoConstraints: MediaTrackConstraints = deviceId
      ? { deviceId: { exact: deviceId }, width: { ideal: 640 }, height: { ideal: 480 } }
      : { width: { ideal: 640 }, height: { ideal: 480 }, facingMode: 'user' };

    const stream = await navigator.mediaDevices.getUserMedia({
      video: videoConstraints,
      audio: false
    });
    return stream;
  } catch (error) {
    console.error('Error accessing webcam:', error);
    throw new Error('Could not access webcam. Please ensure camera permissions are granted.');
  }
}

/**
 * Stop webcam stream
 */
export function stopWebcamStream(stream: MediaStream): void {
  stream.getTracks().forEach(track => track.stop());
}
