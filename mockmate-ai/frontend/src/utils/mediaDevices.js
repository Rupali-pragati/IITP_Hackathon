/** Ensures media APIs are available and returns capability info. */

export function isSecureContext() {
  return typeof window !== 'undefined' && window.isSecureContext === true;
}

export function ensureMediaDevices() {
  if (typeof navigator === 'undefined') return null;

  if (!navigator.mediaDevices) {
    const legacyGetUserMedia =
      navigator.getUserMedia ||
      navigator.webkitGetUserMedia ||
      navigator.mozGetUserMedia;

    if (legacyGetUserMedia) {
      navigator.mediaDevices = {
        getUserMedia: (constraints) =>
          new Promise((resolve, reject) => {
            legacyGetUserMedia.call(navigator, constraints, resolve, reject);
          }),
      };
    } else {
      navigator.mediaDevices = {};
    }
  }

  return navigator.mediaDevices;
}

export function canUseScreenShare() {
  ensureMediaDevices();
  return typeof navigator.mediaDevices?.getDisplayMedia === 'function';
}

export function canUseSpeechRecognition() {
  return !!(window.SpeechRecognition || window.webkitSpeechRecognition);
}

export function getSpeechRecognitionClass() {
  return window.SpeechRecognition || window.webkitSpeechRecognition || null;
}

export function getMediaCapabilities() {
  ensureMediaDevices();
  return {
    secure: isSecureContext(),
    camera: typeof navigator.mediaDevices?.getUserMedia === 'function',
    screenShare: canUseScreenShare(),
    speech: canUseSpeechRecognition(),
    host: typeof window !== 'undefined' ? window.location.host : '',
    protocol: typeof window !== 'undefined' ? window.location.protocol : '',
  };
}

/** Request mic permission then release stream so SpeechRecognition can use the mic. */
export async function requestMicPermission() {
  ensureMediaDevices();
  if (!navigator.mediaDevices?.getUserMedia) {
    throw new Error('Microphone not supported in this browser.');
  }
  const stream = await navigator.mediaDevices.getUserMedia({ audio: true, video: false });
  stream.getTracks().forEach((t) => t.stop());
  return true;
}

export async function acquireDisplayStream() {
  if (!isSecureContext()) {
    throw Object.assign(
      new Error(
        'Screen sharing needs a secure page. Open http://localhost:5173 in Chrome or Edge (not a plain HTTP IP address).'
      ),
      { code: 'INSECURE_CONTEXT' }
    );
  }

  ensureMediaDevices();

  if (!navigator.mediaDevices?.getDisplayMedia) {
    throw Object.assign(
      new Error('Screen sharing is not supported. Please use Google Chrome or Microsoft Edge.'),
      { code: 'NOT_SUPPORTED' }
    );
  }

  const attempts = [
    { video: true, audio: false },
    { video: true },
  ];

  let lastErr = null;
  for (const constraints of attempts) {
    try {
      const stream = await navigator.mediaDevices.getDisplayMedia(constraints);
      if (stream.getVideoTracks().length > 0) return stream;
      stream.getTracks().forEach((t) => t.stop());
    } catch (e) {
      lastErr = e;
      if (e.name === 'NotAllowedError' || e.name === 'AbortError') throw e;
    }
  }
  throw lastErr || new Error('Could not capture screen.');
}
