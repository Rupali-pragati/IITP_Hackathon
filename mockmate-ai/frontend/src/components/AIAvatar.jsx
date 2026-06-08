const STATUS_LABELS = {
  idle: 'Ready',
  speaking: 'Speaking...',
  listening: 'Listening to you...',
  thinking: 'Preparing next question...',
};

export default function AIAvatar({ name = 'Alex', status = 'idle', speaking = false, listening = false }) {
  const label = listening ? STATUS_LABELS.listening : speaking ? STATUS_LABELS.speaking : STATUS_LABELS[status] || STATUS_LABELS.idle;

  return (
    <div className="flex flex-col items-center">
      <div className="relative">
        {speaking && (
          <>
            <span className="absolute inset-0 animate-ping rounded-full bg-primary-400/30" />
            <span className="absolute -inset-2 animate-pulse rounded-full bg-accent-400/20" />
          </>
        )}
        {listening && (
          <span className="absolute -inset-2 animate-pulse rounded-full bg-emerald-400/25" />
        )}

        <div
          className={`relative flex h-32 w-32 items-center justify-center rounded-full bg-gradient-to-br from-primary-600 via-primary-500 to-accent-500 shadow-xl shadow-primary-500/30 transition-transform ${
            speaking ? 'scale-105' : listening ? 'scale-102' : ''
          }`}
        >
          <div className="flex h-28 w-28 flex-col items-center justify-center rounded-full bg-slate-900/20">
            <div className="mb-2 flex gap-3">
              <span className={`h-3 w-3 rounded-full bg-white/90 ${speaking || listening ? 'animate-pulse' : ''}`} />
              <span className={`h-3 w-3 rounded-full bg-white/90 ${speaking || listening ? 'animate-pulse' : ''}`} />
            </div>
            <div
              className={`h-2 rounded-full bg-white/80 transition-all duration-300 ${
                speaking ? 'w-10 animate-pulse' : listening ? 'w-8' : 'w-6'
              }`}
            />
          </div>
        </div>

        <div className="absolute -bottom-1 -right-1 flex h-8 w-8 items-center justify-center rounded-full border-2 border-white bg-emerald-500 text-xs font-bold text-white shadow-md">
          AI
        </div>
      </div>

      <h3 className="mt-4 text-lg font-bold text-slate-800">{name}</h3>
      <p className="text-sm font-medium text-primary-600">AI Interviewer</p>
      <p className="mt-1 text-xs font-medium text-slate-500">{label}</p>
    </div>
  );
}
