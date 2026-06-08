import { useCallback, useEffect, useRef, useState } from 'react';
import { canUseSpeechRecognition, getSpeechRecognitionClass, requestMicPermission } from '../utils/mediaDevices';

const RETRYABLE_ERRORS = new Set(['network', 'audio-capture', 'no-speech']);

export function useSpeechRecognition({ onResult, onFinalResult, onError } = {}) {
  const recognitionRef = useRef(null);
  const transcriptRef = useRef('');
  const shouldListenRef = useRef(false);
  const restartTimerRef = useRef(null);
  const onResultRef = useRef(onResult);
  const onFinalResultRef = useRef(onFinalResult);
  const onErrorRef = useRef(onError);
  const [listening, setListening] = useState(false);
  const [transcript, setTranscript] = useState('');
  const [interimTranscript, setInterimTranscript] = useState('');
  const [supported, setSupported] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    onResultRef.current = onResult;
    onFinalResultRef.current = onFinalResult;
    onErrorRef.current = onError;
  }, [onResult, onFinalResult, onError]);

  const scheduleRestart = useCallback((delay = 400) => {
    clearTimeout(restartTimerRef.current);
    if (!shouldListenRef.current || !recognitionRef.current) return;
    restartTimerRef.current = setTimeout(() => {
      if (!shouldListenRef.current || !recognitionRef.current) return;
      try {
        recognitionRef.current.start();
        setListening(true);
        setError('');
      } catch (e) {
        if (!String(e.message).includes('already started')) {
          scheduleRestart(600);
        }
      }
    }, delay);
  }, []);

  useEffect(() => {
    const SpeechRecognition = getSpeechRecognitionClass();
    setSupported(canUseSpeechRecognition());

    if (!SpeechRecognition) return undefined;

    const recognition = new SpeechRecognition();
    recognition.continuous = true;
    recognition.interimResults = true;
    recognition.lang = 'en-US';
    recognition.maxAlternatives = 1;

    recognition.onresult = (event) => {
      let finalText = '';
      let interimText = '';

      for (let i = event.resultIndex; i < event.results.length; i++) {
        const text = event.results[i][0].transcript;
        if (event.results[i].isFinal) finalText += text;
        else interimText += text;
      }

      if (finalText) {
        const updated = `${transcriptRef.current} ${finalText}`.trim();
        transcriptRef.current = updated;
        setTranscript(updated);
        setInterimTranscript('');
        setError('');
        onResultRef.current?.(updated, true);
        onFinalResultRef.current?.(finalText.trim(), updated);
      } else if (interimText) {
        setInterimTranscript(interimText);
        onResultRef.current?.(`${transcriptRef.current} ${interimText}`.trim(), false);
      }
    };

    recognition.onerror = (event) => {
      const code = event.error;

      if (code === 'aborted') return;

      if (code === 'no-speech') {
        scheduleRestart(300);
        return;
      }

      if (RETRYABLE_ERRORS.has(code)) {
        if (code === 'network') {
          setError('Speech service reconnecting... (needs internet)');
        }
        scheduleRestart(800);
        return;
      }

      if (code === 'not-allowed') {
        const msg = 'Microphone blocked. Allow mic access in browser settings, then click Start Mic.';
        setError(msg);
        shouldListenRef.current = false;
        setListening(false);
        onErrorRef.current?.(msg);
        return;
      }

      const msg = `Speech error (${code}). Click Start Mic to retry.`;
      setError(msg);
      shouldListenRef.current = false;
      setListening(false);
      onErrorRef.current?.(msg);
    };

    recognition.onend = () => {
      if (shouldListenRef.current) scheduleRestart(250);
      else setListening(false);
    };

    recognitionRef.current = recognition;

    return () => {
      shouldListenRef.current = false;
      clearTimeout(restartTimerRef.current);
      try { recognition.stop(); } catch { /* ignore */ }
    };
  }, [scheduleRestart]);

  const startListening = useCallback(async () => {
    if (!recognitionRef.current) {
      setError('Speech recognition needs Chrome or Edge browser.');
      return false;
    }

    setError('');
    shouldListenRef.current = true;

    try {
      await requestMicPermission();
    } catch (err) {
      const msg =
        err.name === 'NotAllowedError'
          ? 'Microphone permission denied. Allow microphone in browser settings.'
          : err.message || 'Microphone access failed.';
      setError(msg);
      shouldListenRef.current = false;
      return false;
    }

    try {
      recognitionRef.current.stop();
    } catch { /* ignore */ }

    return new Promise((resolve) => {
      setTimeout(() => {
        try {
          recognitionRef.current.start();
          setListening(true);
          resolve(true);
        } catch (e) {
          if (String(e.message).includes('already started')) {
            setListening(true);
            resolve(true);
          } else {
            scheduleRestart(500);
            resolve(true);
          }
        }
      }, 200);
    });
  }, [scheduleRestart]);

  const stopListening = useCallback(() => {
    shouldListenRef.current = false;
    clearTimeout(restartTimerRef.current);
    try { recognitionRef.current?.stop(); } catch { /* ignore */ }
    setListening(false);
  }, []);

  const resetTranscript = useCallback(() => {
    transcriptRef.current = '';
    setTranscript('');
    setInterimTranscript('');
  }, []);

  const setTranscriptValue = useCallback((value) => {
    transcriptRef.current = value;
    setTranscript(value);
    setInterimTranscript('');
  }, []);

  return {
    supported,
    listening,
    transcript,
    interimTranscript,
    error,
    startListening,
    stopListening,
    resetTranscript,
    setTranscriptValue,
    displayTranscript: `${transcript} ${interimTranscript}`.trim(),
  };
}
