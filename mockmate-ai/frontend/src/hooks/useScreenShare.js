import { useCallback, useEffect, useRef, useState } from 'react';
import { acquireDisplayStream, canUseScreenShare, isSecureContext } from '../utils/mediaDevices';

function attachAndPlay(videoEl, stream) {
  if (!videoEl || !stream) return;
  videoEl.srcObject = stream;
  videoEl.muted = true;
  const play = () => videoEl.play().catch(() => setTimeout(() => videoEl.play().catch(() => {}), 300));
  if (videoEl.readyState >= 2) play();
  else {
    videoEl.onloadedmetadata = play;
    videoEl.oncanplay = play;
  }
}

export function useScreenShare() {
  const streamRef = useRef(null);
  const videoElRef = useRef(null);
  const [enabled, setEnabled] = useState(false);
  const [supported, setSupported] = useState(true);
  const [error, setError] = useState('');
  const [attachKey, setAttachKey] = useState(0);

  useEffect(() => {
    setSupported(canUseScreenShare() && isSecureContext());
  }, []);

  const setVideoRef = useCallback(
    (node) => {
      videoElRef.current = node;
      if (node && streamRef.current) attachAndPlay(node, streamRef.current);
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
    const timers = [150, 400, 800, 1500].map((ms) => setTimeout(reattach, ms));
    return () => timers.forEach(clearTimeout);
  }, [enabled, attachKey, reattach]);

  const stopScreenShare = useCallback(() => {
    streamRef.current?.getTracks().forEach((t) => t.stop());
    streamRef.current = null;
    if (videoElRef.current) {
      videoElRef.current.srcObject = null;
    }
    setEnabled(false);
    setError('');
  }, []);

  const startScreenShare = useCallback(async () => {
    setError('');

    if (!isSecureContext()) {
      setError('Use http://localhost:5173 in Chrome or Edge. Screen share does not work on unsecured HTTP URLs.');
      return false;
    }
    if (!canUseScreenShare()) {
      setError('Screen sharing requires Chrome or Edge browser.');
      return false;
    }

    try {
      if (streamRef.current) stopScreenShare();

      const stream = await acquireDisplayStream();
      const track = stream.getVideoTracks()[0];
      if (!track) {
        stream.getTracks().forEach((t) => t.stop());
        setError('No screen selected. Pick a monitor or window in the popup.');
        return false;
      }

      track.onended = () => stopScreenShare();
      streamRef.current = stream;
      setEnabled(true);
      setAttachKey((k) => k + 1);
      setTimeout(reattach, 50);
      return true;
    } catch (err) {
      if (err.name === 'NotAllowedError' || err.name === 'AbortError') {
        setError('Screen share cancelled. Click Share Screen and select a window or monitor.');
      } else if (err.code === 'INSECURE_CONTEXT') {
        setError(err.message);
      } else {
        setError(err.message || 'Screen sharing failed.');
      }
      setEnabled(false);
      return false;
    }
  }, [reattach, stopScreenShare]);

  useEffect(() => () => stopScreenShare(), [stopScreenShare]);

  return { setVideoRef, enabled, supported, error, startScreenShare, stopScreenShare, reattach };
}
