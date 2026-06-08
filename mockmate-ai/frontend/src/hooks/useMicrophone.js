import { useCallback, useState } from 'react';
import { requestMicPermission } from '../utils/mediaDevices';

export function useMicrophone() {
  const [enabled, setEnabled] = useState(false);
  const [error, setError] = useState('');

  const requestMicrophone = useCallback(async () => {
    setError('');
    try {
      await requestMicPermission();
      setEnabled(true);
      return true;
    } catch (err) {
      const message =
        err.name === 'NotAllowedError'
          ? 'Microphone permission denied. Click the lock icon in the address bar and allow microphone.'
          : err.message || 'Unable to access microphone.';
      setError(message);
      setEnabled(false);
      return false;
    }
  }, []);

  const stopMicrophone = useCallback(() => {
    setEnabled(false);
  }, []);

  return { enabled, error, requestMicrophone, stopMicrophone };
}
