import { useCallback, useEffect, useRef, useState } from 'react';

function attachAndPlay(videoEl, stream) {
  if (!videoEl || !stream) return;

  videoEl.srcObject = stream;
  videoEl.muted = true;

  const play = () => {
    videoEl.play().catch(() => {
      setTimeout(() => videoEl.play().catch(() => {}), 200);
    });
  };

  if (videoEl.readyState >= 2) {
    play();
  } else {
    videoEl.onloadedmetadata = () => play();
    videoEl.oncanplay = () => play();
  }
}

export function useCamera() {
  const streamRef = useRef(null);
  const videoElRef = useRef(null);
  const [enabled, setEnabled] = useState(false);
  const [error, setError] = useState('');
  const [attachKey, setAttachKey] = useState(0);

  const setVideoRef = useCallback(
    (node) => {
      videoElRef.current = node;
      if (node && streamRef.current) {
        attachAndPlay(node, streamRef.current);
      }
    },
    [attachKey]
  );

  const reattach = useCallback(() => {
    if (videoElRef.current && streamRef.current) {
      attachAndPlay(videoElRef.current, streamRef.current);
    }
  }, []);

  useEffect(() => {
    if (!enabled) return undefined;

    reattach();
    const t1 = setTimeout(reattach, 150);
    const t2 = setTimeout(reattach, 500);

    return () => {
      clearTimeout(t1);
      clearTimeout(t2);
    };
  }, [enabled, attachKey, reattach]);

  const startCamera = useCallback(async () => {
    setError('');
    if (!navigator.mediaDevices?.getUserMedia) {
      setError('Camera is not supported in this browser.');
      return false;
    }
    try {
      if (streamRef.current) {
        streamRef.current.getTracks().forEach((t) => t.stop());
      }
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: 'user', width: { ideal: 1280 }, height: { ideal: 720 } },
        audio: false,
      });
      streamRef.current = stream;
      setEnabled(true);
      setAttachKey((k) => k + 1);

      requestAnimationFrame(() => {
        reattach();
        setTimeout(reattach, 100);
      });

      return true;
    } catch (err) {
      const message =
        err.name === 'NotAllowedError'
          ? 'Camera permission denied. Click the lock icon in your browser address bar and allow camera access.'
          : err.name === 'NotFoundError'
            ? 'No camera found. Please connect a webcam.'
            : `Camera error: ${err.message || 'Unable to access camera'}`;
      setError(message);
      setEnabled(false);
      return false;
    }
  }, [reattach]);

  const stopCamera = useCallback(() => {
    streamRef.current?.getTracks().forEach((track) => track.stop());
    streamRef.current = null;
    if (videoElRef.current) {
      videoElRef.current.srcObject = null;
      videoElRef.current.onloadedmetadata = null;
      videoElRef.current.oncanplay = null;
    }
    setEnabled(false);
  }, []);

  useEffect(() => () => stopCamera(), [stopCamera]);

  return { setVideoRef, enabled, error, startCamera, stopCamera, reattach };
}
