import { useCallback, useEffect, useRef, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import Layout from '../components/Layout';
import AIAvatar from '../components/AIAvatar';
import MediaPanel from '../components/MediaPanel';
import VerbalInterviewSetup from '../components/VerbalInterviewSetup';
import { answerAPI, evaluateAPI, interviewAPI } from '../api';
import { useAvatarSpeech } from '../hooks/useAvatarSpeech';
import { useCamera } from '../hooks/useCamera';
import { useMicrophone } from '../hooks/useMicrophone';
import { useScreenShare } from '../hooks/useScreenShare';
import { useSpeechRecognition } from '../hooks/useSpeechRecognition';
import { detectMetaQuestion, getMetaResponse } from '../utils/interviewAssistant';

export default function VerbalInterviewScreen() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [phase, setPhase] = useState('setup');
  const [questions, setQuestions] = useState([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [answer, setAnswer] = useState('');
  const [answers, setAnswers] = useState({});
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [evaluating, setEvaluating] = useState(false);
  const [error, setError] = useState('');
  const [avatarStatus, setAvatarStatus] = useState('idle');
  const [aiMessage, setAiMessage] = useState('');
  const [screenSharing, setScreenSharing] = useState(false);
  const questionSpokenRef = useRef(-1);
  const handlingMetaRef = useRef(false);

  const camera = useCamera();
  const screenShare = useScreenShare();
  const microphone = useMicrophone();
  const { speak, speaking, stopSpeaking } = useAvatarSpeech();

  const speakRef = useRef(speak);
  const speechRef = useRef(null);
  const mediaStateRef = useRef({ screen: false, camera: false, mic: false });

  useEffect(() => {
    speakRef.current = speak;
    mediaStateRef.current = {
      screen: screenShare.enabled,
      camera: camera.enabled,
      mic: microphone.enabled,
    };
  }, [speak, screenShare.enabled, camera.enabled, microphone.enabled]);

  const handleMetaQuestion = useCallback(async (finalPhrase) => {
    const metaType = detectMetaQuestion(finalPhrase);
    if (!metaType || handlingMetaRef.current) return false;

    handlingMetaRef.current = true;
    speechRef.current?.stopListening();

    const response = getMetaResponse(metaType, mediaStateRef.current);
    setAiMessage(response);
    setAvatarStatus('speaking');

    await speakRef.current(response, {
      onEnd: async () => {
        setAvatarStatus('listening');
        handlingMetaRef.current = false;
        await speechRef.current?.startListening();
      },
    });

    return true;
  }, []);

  const speech = useSpeechRecognition({
    onResult: (text) => {
      if (!handlingMetaRef.current) setAnswer(text);
    },
    onFinalResult: async (finalPhrase) => {
      const handled = await handleMetaQuestion(finalPhrase);
      if (!handled && !handlingMetaRef.current) {
        setAnswer((prev) => (prev ? prev : finalPhrase));
      }
    },
  });

  speechRef.current = speech;

  const currentQuestion = questions[currentIndex];
  const progress = questions.length ? ((currentIndex + 1) / questions.length) * 100 : 0;

  useEffect(() => {
    interviewAPI.getQuestions(id)
      .then((res) => {
        setQuestions(res.data);
        if (res.data.length === 0) setError('No questions found.');
      })
      .catch(() => setError('Failed to load interview'))
      .finally(() => setLoading(false));
  }, [id]);

  const speakQuestion = useCallback(
    async (question, index) => {
      if (!question || questionSpokenRef.current === index) return;
      questionSpokenRef.current = index;

      speech.stopListening();
      setAvatarStatus('thinking');
      setAiMessage('');

      const intro =
        index === 0
          ? "Hello! I'm Alex, your AI interviewer. I'll be asking you questions verbally. You can ask me if I can see your screen or camera at any time. Let's begin. "
          : '';
      const prompt = `${intro}Question ${index + 1}. ${question.question_text}`;
      setAiMessage(prompt);

      setAvatarStatus('speaking');
      await speak(prompt, {
        onEnd: async () => {
          setAvatarStatus('listening');
          speech.resetTranscript();
          const existing = answers[question.id] || '';
          setAnswer(existing);
          if (existing) speech.setTranscriptValue(existing);
          await speech.startListening();
        },
      });
    },
    [speak, speech, answers]
  );

  useEffect(() => {
    if (phase === 'interview' && currentQuestion) {
      const timer = setTimeout(() => {
        camera.reattach();
        screenShare.reattach();
        speakQuestion(currentQuestion, currentIndex);
      }, 300);
      return () => clearTimeout(timer);
    }
  }, [phase, currentIndex, currentQuestion?.id]);

  useEffect(
    () => () => {
      stopSpeaking();
      speech.stopListening();
      camera.stopCamera();
      screenShare.stopScreenShare();
      microphone.stopMicrophone();
    },
    []
  );

  const handleToggleCamera = async () => {
    if (camera.enabled) camera.stopCamera();
    else await camera.startCamera();
  };

  const handleToggleScreenShare = async () => {
    if (screenShare.enabled) {
      screenShare.stopScreenShare();
      return;
    }
    setScreenSharing(true);
    try {
      await screenShare.startScreenShare();
    } finally {
      setScreenSharing(false);
    }
  };

  const handleRequestMic = async () => {
    await microphone.requestMicrophone();
  };

  const handleStartInterview = async () => {
    if (!camera.enabled) {
      const camOk = await camera.startCamera();
      if (!camOk) return;
    }
    if (!microphone.enabled) {
      const micOk = await microphone.requestMicrophone();
      if (!micOk) return;
    }
    setPhase('interview');
  };

  const handleSaveAnswer = async () => {
    const text = (speech.displayTranscript || answer).trim();
    if (!text || !currentQuestion) return false;

    setSubmitting(true);
    speech.stopListening();
    try {
      await answerAPI.submit({ question_id: currentQuestion.id, answer_text: text });
      setAnswers((prev) => ({ ...prev, [currentQuestion.id]: text }));
      return true;
    } catch {
      setError('Failed to save answer');
      return false;
    } finally {
      setSubmitting(false);
    }
  };

  const handleNext = async () => {
    const saved = await handleSaveAnswer();
    if (!saved) return;

    if (currentIndex < questions.length - 1) {
      const nextIndex = currentIndex + 1;
      questionSpokenRef.current = -1;
      setCurrentIndex(nextIndex);
      const nextAnswer = answers[questions[nextIndex].id] || '';
      setAnswer(nextAnswer);
      speech.setTranscriptValue(nextAnswer);
    }
  };

  const handleFinish = async () => {
    const saved = await handleSaveAnswer();
    if (!saved) return;

    setEvaluating(true);
    setAvatarStatus('speaking');
    speech.stopListening();

    const msg = "Great job! I'm analyzing your responses now. You'll see your feedback shortly.";
    setAiMessage(msg);
    await speak(msg, {
      onEnd: async () => {
        try {
          await evaluateAPI.evaluate(parseInt(id, 10));
          camera.stopCamera();
          screenShare.stopScreenShare();
          microphone.stopMicrophone();
          navigate(`/feedback/${id}`);
        } catch (err) {
          setError(err.response?.data?.detail || 'Evaluation failed');
          setEvaluating(false);
        }
      },
    });
  };

  const handleRepeatQuestion = () => {
    if (!currentQuestion) return;
    speech.stopListening();
    setAvatarStatus('speaking');
    speak(currentQuestion.question_text, {
      onEnd: async () => {
        setAvatarStatus('listening');
        await speech.startListening();
      },
    });
  };

  const handleAskScreenStatus = () => {
    const response = getMetaResponse('screen', {
      screenEnabled: screenShare.enabled,
      cameraEnabled: camera.enabled,
      micEnabled: microphone.enabled,
    });
    setAiMessage(response);
    speech.stopListening();
    setAvatarStatus('speaking');
    speak(response, {
      onEnd: async () => {
        setAvatarStatus('listening');
        await speech.startListening();
      },
    });
  };

  if (loading) {
    return (
      <Layout>
        <div className="flex min-h-[60vh] items-center justify-center bg-slate-50">
          <div className="h-10 w-10 animate-spin rounded-full border-4 border-primary-500 border-t-transparent" />
        </div>
      </Layout>
    );
  }

  if (error && !questions.length) {
    return (
      <Layout>
        <div className="mx-auto max-w-2xl px-4 py-16 text-center">
          <p className="text-red-500">{error}</p>
        </div>
      </Layout>
    );
  }

  if (phase === 'setup') {
    return (
      <Layout>
        <VerbalInterviewSetup
          setCameraVideoRef={camera.setVideoRef}
          setScreenVideoRef={screenShare.setVideoRef}
          cameraEnabled={camera.enabled}
          screenEnabled={screenShare.enabled}
          screenSupported={screenShare.supported}
          screenSharing={screenSharing}
          micEnabled={microphone.enabled}
          cameraError={camera.error}
          screenError={screenShare.error}
          micError={microphone.error}
          onToggleCamera={handleToggleCamera}
          onToggleScreenShare={handleToggleScreenShare}
          onRequestMic={handleRequestMic}
          onStartInterview={handleStartInterview}
          starting={false}
        />
      </Layout>
    );
  }

  return (
    <Layout>
      <div className="pro-bg min-h-screen">
        <div className="mx-auto max-w-6xl px-4 py-6 sm:px-6 lg:px-8">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
            <div>
              <h1 className="text-xl font-extrabold text-slate-800">Verbal Interview</h1>
              <p className="text-sm text-slate-500">
                Question {currentIndex + 1} of {questions.length}
              </p>
            </div>
            <div className="flex items-center gap-2">
              {screenShare.enabled && (
                <span className="rounded-full bg-blue-100 px-3 py-1 text-xs font-bold text-blue-700">
                  Screen Visible to AI
                </span>
              )}
              <span className="rounded-full bg-primary-100 px-3 py-1 text-xs font-semibold text-primary-700">
                {currentQuestion?.category}
              </span>
            </div>
          </div>

          <div className="mb-4 h-2 overflow-hidden rounded-full bg-slate-200">
            <div
              className="h-full rounded-full bg-gradient-to-r from-primary-500 to-accent-500 transition-all"
              style={{ width: `${progress}%` }}
            />
          </div>

          {error && (
            <div className="mb-4 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-600">{error}</div>
          )}

          <div className="grid gap-6 lg:grid-cols-3">
            <div className="pro-card flex flex-col items-center bg-white lg:col-span-1">
              <AIAvatar
                name="Alex"
                status={avatarStatus}
                speaking={speaking}
                listening={speech.listening && !speaking}
              />

              {aiMessage && (
                <div className="mt-4 w-full rounded-xl border border-primary-100 bg-primary-50/50 p-3">
                  <p className="text-[10px] font-bold uppercase tracking-wider text-primary-600">Alex says</p>
                  <p className="mt-1 text-sm leading-relaxed text-slate-700">{aiMessage}</p>
                </div>
              )}

              <div className="mt-4 w-full rounded-xl border border-slate-100 bg-slate-50 p-4">
                <p className="text-[10px] font-bold uppercase tracking-wider text-slate-500">Current Question</p>
                <p className="mt-2 text-sm leading-relaxed text-slate-700">{currentQuestion?.question_text}</p>
              </div>

              <button
                type="button"
                onClick={handleAskScreenStatus}
                disabled={speaking}
                className="mt-3 w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-50"
              >
                Ask: Can you see my screen?
              </button>
            </div>

            <div className="space-y-4 lg:col-span-2">
              <div className="pro-card bg-white">
                <MediaPanel
                  setCameraVideoRef={camera.setVideoRef}
                  setScreenVideoRef={screenShare.setVideoRef}
                  cameraEnabled={camera.enabled}
                  screenEnabled={screenShare.enabled}
                  screenSupported={screenShare.supported}
                  screenSharing={screenSharing}
                  cameraError={camera.error}
                  screenError={screenShare.error}
                  onToggleCamera={handleToggleCamera}
                  onToggleScreenShare={handleToggleScreenShare}
                />
              </div>

              <div className="pro-card bg-white">
                <div className="mb-3 flex items-center justify-between">
                  <label className="text-sm font-semibold text-slate-700">Your Verbal Answer</label>
                  <div className="flex items-center gap-2">
                    {speech.listening && (
                      <span className="flex items-center gap-1 text-xs font-semibold text-emerald-600">
                        <span className="h-2 w-2 animate-pulse rounded-full bg-emerald-500" />
                        Listening
                      </span>
                    )}
                    <button
                      type="button"
                      onClick={() => (speech.listening ? speech.stopListening() : speech.startListening())}
                      className="rounded-lg bg-slate-100 px-3 py-1.5 text-xs font-semibold text-slate-600 hover:bg-slate-200"
                    >
                      {speech.listening ? 'Stop Mic' : 'Start Mic'}
                    </button>
                  </div>
                </div>

                {(speech.error || microphone.error) && (
                  <p className="mb-3 text-xs text-red-600">{speech.error || microphone.error}</p>
                )}

                {!speech.supported && (
                  <p className="mb-3 text-xs text-amber-700">Use Chrome or Edge for best speech recognition.</p>
                )}

                <textarea
                  value={speech.displayTranscript || answer}
                  onChange={(e) => {
                    setAnswer(e.target.value);
                    speech.setTranscriptValue(e.target.value);
                  }}
                  rows={5}
                  className="input-field resize-none"
                  placeholder="Speak your answer — it appears here as text. Ask Alex 'can you see my screen?' anytime."
                />

                <div className="mt-4 flex flex-wrap gap-3">
                  <button type="button" onClick={handleRepeatQuestion} disabled={speaking} className="btn-secondary text-xs">
                    Repeat Question
                  </button>

                  {currentIndex < questions.length - 1 ? (
                    <button
                      type="button"
                      onClick={handleNext}
                      disabled={submitting || !(speech.displayTranscript || answer).trim() || speaking}
                      className="btn-primary ml-auto"
                    >
                      {submitting ? 'Saving...' : 'Save & Next'}
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={handleFinish}
                      disabled={evaluating || !(speech.displayTranscript || answer).trim() || speaking}
                      className="btn-primary ml-auto"
                    >
                      {evaluating ? 'Evaluating...' : 'Finish Interview'}
                    </button>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </Layout>
  );
}
