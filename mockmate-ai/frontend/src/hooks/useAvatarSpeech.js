import { useCallback, useEffect, useRef, useState } from 'react';

export function useAvatarSpeech() {
  const [speaking, setSpeaking] = useState(false);
  const supported = typeof window !== 'undefined' && 'speechSynthesis' in window;
  const voicesLoaded = useRef(false);

  const loadVoices = useCallback(() => {
    if (!supported) return [];
    const voices = window.speechSynthesis.getVoices();
    if (voices.length > 0) voicesLoaded.current = true;
    return voices;
  }, [supported]);

  const stopSpeaking = useCallback(() => {
    if (!supported) return;
    window.speechSynthesis.cancel();
    setSpeaking(false);
  }, [supported]);

  const speak = useCallback(
    (text, { onStart, onEnd, rate = 0.92, pitch = 1.05 } = {}) => {
      if (!supported || !text?.trim()) {
        onEnd?.();
        return Promise.resolve();
      }

      return new Promise((resolve) => {
        stopSpeaking();

        // Chrome bug: resume if paused
        if (window.speechSynthesis.paused) {
          window.speechSynthesis.resume();
        }

        const doSpeak = () => {
          const utterance = new SpeechSynthesisUtterance(text);
          utterance.rate = rate;
          utterance.pitch = pitch;
          utterance.volume = 1;
          utterance.lang = 'en-US';

          const voices = loadVoices();
          const preferred =
            voices.find((v) => v.name.includes('Google UK English Female')) ||
            voices.find((v) => v.name.includes('Google') && v.lang.startsWith('en')) ||
            voices.find((v) => v.lang.startsWith('en-US')) ||
            voices.find((v) => v.lang.startsWith('en'));
          if (preferred) utterance.voice = preferred;

          let resolved = false;
          const finish = () => {
            if (resolved) return;
            resolved = true;
            setSpeaking(false);
            onEnd?.();
            resolve();
          };

          utterance.onstart = () => {
            setSpeaking(true);
            onStart?.();
          };
          utterance.onend = finish;
          utterance.onerror = finish;

          window.speechSynthesis.speak(utterance);

          // Chrome pause bug workaround
          setTimeout(() => {
            if (window.speechSynthesis.paused) {
              window.speechSynthesis.resume();
            }
          }, 100);
        };

        if (!voicesLoaded.current) {
          window.speechSynthesis.onvoiceschanged = () => {
            loadVoices();
            doSpeak();
          };
          loadVoices();
          setTimeout(doSpeak, 250);
        } else {
          doSpeak();
        }
      });
    },
    [supported, stopSpeaking, loadVoices]
  );

  useEffect(() => {
    loadVoices();
    window.speechSynthesis?.addEventListener('voiceschanged', loadVoices);
    return () => {
      stopSpeaking();
      window.speechSynthesis?.removeEventListener('voiceschanged', loadVoices);
    };
  }, [loadVoices, stopSpeaking]);

  return { supported, speaking, speak, stopSpeaking };
}
