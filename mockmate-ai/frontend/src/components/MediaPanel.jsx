import { getMediaCapabilities } from '../utils/mediaDevices';

export default function MediaPanel({
  setCameraVideoRef,
  setScreenVideoRef,
  cameraEnabled,
  screenEnabled,
  screenSupported,
  cameraError,
  screenError,
  onToggleCamera,
  onToggleScreenShare,
  screenSharing,
}) {
  const caps = getMediaCapabilities();

  return (
    <div className="space-y-4">
      {!caps.secure && (
        <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          <strong>Warning:</strong> Open <code className="rounded bg-red-100 px-1">http://localhost:5173</code> in Chrome/Edge.
          Camera, mic and screen share require a secure page.
        </div>
      )}

      {!screenSupported && caps.secure && (
        <div className="rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-800">
          Screen sharing requires <strong>Google Chrome</strong> or <strong>Microsoft Edge</strong>.
        </div>
      )}

      <div className="flex flex-wrap gap-2">
        <button type="button" onClick={onToggleCamera}
          className={`flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold transition ${
            cameraEnabled ? 'bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200' : 'bg-white text-slate-600 ring-1 ring-slate-200 hover:bg-slate-50'
          }`}>
          <span className={`h-2 w-2 rounded-full ${cameraEnabled ? 'bg-emerald-500 animate-pulse' : 'bg-slate-300'}`} />
          {cameraEnabled ? 'Camera On' : 'Enable Camera'}
        </button>
        <button type="button" onClick={onToggleScreenShare} disabled={screenSharing || !screenSupported}
          className={`flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold transition disabled:cursor-not-allowed disabled:opacity-50 ${
            screenEnabled ? 'bg-blue-50 text-blue-700 ring-1 ring-blue-200' : 'bg-white text-slate-600 ring-1 ring-slate-200 hover:bg-slate-50'
          }`}>
          {screenSharing ? (
            <span className="h-4 w-4 animate-spin rounded-full border-2 border-blue-500 border-t-transparent" />
          ) : (
            <span className={`h-2 w-2 rounded-full ${screenEnabled ? 'bg-blue-500 animate-pulse' : 'bg-slate-300'}`} />
          )}
          {screenSharing ? 'Select screen...' : screenEnabled ? 'Stop Sharing' : 'Share Screen'}
        </button>
      </div>

      {screenError && (
        <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          <strong>Screen:</strong> {screenError}
        </div>
      )}
      {cameraError && (
        <div className="rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-800">
          <strong>Camera:</strong> {cameraError}
        </div>
      )}

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
          <div className="flex items-center justify-between border-b border-slate-100 bg-slate-50 px-3 py-2">
            <span className="text-xs font-semibold text-slate-600">Your Camera</span>
            {cameraEnabled && <span className="rounded-full bg-emerald-100 px-2 py-0.5 text-[10px] font-bold text-emerald-700">LIVE</span>}
          </div>
          <div className="relative aspect-video bg-slate-900">
            <video ref={setCameraVideoRef} autoPlay playsInline muted className="absolute inset-0 h-full w-full object-cover mirror" />
            {!cameraEnabled && (
              <div className="absolute inset-0 z-10 flex flex-col items-center justify-center gap-2 bg-slate-100 text-slate-400">
                <span className="text-sm">Camera off</span>
              </div>
            )}
          </div>
        </div>

        <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
          <div className="flex items-center justify-between border-b border-slate-100 bg-slate-50 px-3 py-2">
            <span className="text-xs font-semibold text-slate-600">Screen Share</span>
            {screenEnabled && <span className="rounded-full bg-blue-100 px-2 py-0.5 text-[10px] font-bold text-blue-700">AI CAN SEE</span>}
          </div>
          <div className="relative aspect-video bg-slate-900">
            <video ref={setScreenVideoRef} autoPlay playsInline muted className="absolute inset-0 h-full w-full object-contain" />
            {!screenEnabled && (
              <div className="absolute inset-0 z-10 flex flex-col items-center justify-center gap-1 bg-slate-100 px-4 text-center text-slate-400">
                <span className="text-sm font-medium">Click &ldquo;Share Screen&rdquo;</span>
                <span className="text-xs">Then pick Entire Screen or a Window</span>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
