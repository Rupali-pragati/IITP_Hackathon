import AIAvatar from './AIAvatar';
import BrowserCompatBanner from './BrowserCompatBanner';
import MediaPanel from './MediaPanel';

export default function VerbalInterviewSetup({
  setCameraVideoRef,
  setScreenVideoRef,
  cameraEnabled,
  screenEnabled,
  screenSupported,
  screenSharing,
  micEnabled,
  cameraError,
  screenError,
  micError,
  onToggleCamera,
  onToggleScreenShare,
  onRequestMic,
  onStartInterview,
  starting,
}) {
  return (
    <div className="pro-bg mx-auto max-w-4xl px-4 py-8 sm:px-6 lg:px-8">
      <BrowserCompatBanner />

      <div className="mb-8 text-center">
        <span className="pro-badge">Verbal Interview</span>
        <h1 className="mt-4 text-2xl font-extrabold sm:text-3xl">Setup Your Session</h1>
        <p className="mt-2 text-slate-600">
          Enable camera, microphone &amp; optionally share your screen. Alex will ask questions verbally.
        </p>
      </div>

      <div className="grid gap-8 lg:grid-cols-2">
        <div className="pro-card flex flex-col items-center justify-center bg-white">
          <AIAvatar name="Alex" status="idle" />
          <p className="mt-6 max-w-xs text-center text-sm leading-relaxed text-slate-600">
            &ldquo;Hi! I&apos;m Alex. Once your camera and mic are ready, I&apos;ll ask you questions verbally.
            Share your screen if you&apos;d like me to see your work.&rdquo;
          </p>
        </div>

        <div className="pro-card bg-white">
          <h2 className="mb-4 text-lg font-bold text-slate-800">Media Setup</h2>
          <MediaPanel
            setCameraVideoRef={setCameraVideoRef}
            setScreenVideoRef={setScreenVideoRef}
            cameraEnabled={cameraEnabled}
            screenEnabled={screenEnabled}
            screenSupported={screenSupported}
            screenSharing={screenSharing}
            cameraError={cameraError}
            screenError={screenError}
            onToggleCamera={onToggleCamera}
            onToggleScreenShare={onToggleScreenShare}
          />

          <button
            type="button"
            onClick={onRequestMic}
            className={`mt-4 flex w-full items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold transition ${
              micEnabled
                ? 'bg-violet-50 text-violet-700 ring-1 ring-violet-200'
                : 'bg-white text-slate-600 ring-1 ring-slate-200 hover:bg-slate-50'
            }`}
          >
            <span className={`h-2 w-2 rounded-full ${micEnabled ? 'bg-violet-500 animate-pulse' : 'bg-slate-300'}`} />
            {micEnabled ? 'Microphone Ready' : 'Enable Microphone'}
          </button>
          {micError && (
            <p className="mt-2 text-xs text-red-600">{micError}</p>
          )}

          <ul className="mt-6 space-y-2 text-sm text-slate-600">
            <li className="flex items-center gap-2">
              <span className={`flex h-5 w-5 items-center justify-center rounded-full text-xs font-bold ${cameraEnabled ? 'bg-emerald-100 text-emerald-700' : 'bg-slate-100 text-slate-400'}`}>
                {cameraEnabled ? '✓' : '1'}
              </span>
              Enable camera (required)
            </li>
            <li className="flex items-center gap-2">
              <span className={`flex h-5 w-5 items-center justify-center rounded-full text-xs font-bold ${micEnabled ? 'bg-violet-100 text-violet-700' : 'bg-slate-100 text-slate-400'}`}>
                {micEnabled ? '✓' : '2'}
              </span>
              Enable microphone (required)
            </li>
            <li className="flex items-center gap-2">
              <span className={`flex h-5 w-5 items-center justify-center rounded-full text-xs font-bold ${screenEnabled ? 'bg-blue-100 text-blue-700' : 'bg-slate-100 text-slate-400'}`}>
                {screenEnabled ? '✓' : '3'}
              </span>
              Share screen (optional — ask Alex &ldquo;can you see my screen?&rdquo;)
            </li>
          </ul>

          <button
            type="button"
            onClick={onStartInterview}
            disabled={!cameraEnabled || !micEnabled || starting}
            className="btn-primary mt-6 w-full py-3 disabled:opacity-50"
          >
            {starting ? 'Starting...' : 'Start Verbal Interview'}
          </button>
        </div>
      </div>
    </div>
  );
}
