export function detectMetaQuestion(text) {
  const lower = text.toLowerCase().trim();

  if (
    /can you see my screen|are you able to see my screen|do you see my screen|seeing my screen|view my screen|see what.?s on my screen|screen share|sharing my screen|look at my screen/.test(lower)
  ) {
    return 'screen';
  }

  if (
    /can you see me|are you able to see me|do you see me|see my face|see my camera|camera working|video on/.test(lower)
  ) {
    return 'camera';
  }

  if (
    /can you hear me|are you able to hear me|do you hear me|microphone working|mic working|am i audible/.test(lower)
  ) {
    return 'mic';
  }

  return null;
}

export function getMetaResponse(type, { screenEnabled, cameraEnabled, micEnabled }) {
  switch (type) {
    case 'screen':
      if (screenEnabled) {
        return "Yes, I can see your screen. Your screen sharing is active and I'm able to view what you're showing. Please go ahead.";
      }
      return "No, I'm not able to see your screen right now. Screen sharing is not active. Please click the Share Screen button and select the window or screen you'd like to share.";

    case 'camera':
      if (cameraEnabled) {
        return "Yes, I can see you. Your camera is on and working properly. You look ready for the interview!";
      }
      return "No, I cannot see you at the moment. Your camera appears to be off. Please click Enable Camera and allow camera permission in your browser.";

    case 'mic':
      if (micEnabled) {
        return "Yes, I can hear you clearly. Your microphone is active and I'm listening. Please continue with your answer.";
      }
      return "No, I'm not receiving audio from your microphone. Please click Start Mic and allow microphone permission when your browser prompts you.";

    default:
      return null;
  }
}
