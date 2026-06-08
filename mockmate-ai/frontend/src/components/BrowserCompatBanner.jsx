import { getMediaCapabilities } from '../utils/mediaDevices';

export default function BrowserCompatBanner() {
  const caps = getMediaCapabilities();
  const issues = [];

  if (!caps.secure) {
    issues.push('Open http://localhost:5173 (not an IP address over HTTP).');
  }
  if (!caps.speech) {
    issues.push('Speech recognition requires Chrome or Edge.');
  }
  if (!caps.screenShare) {
    issues.push('Screen sharing requires Chrome or Edge.');
  }

  if (issues.length === 0) return null;

  return (
    <div className="mb-6 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-900">
      <p className="font-bold">Browser setup required</p>
      <ul className="mt-2 list-inside list-disc space-y-1">
        {issues.map((issue) => (
          <li key={issue}>{issue}</li>
        ))}
      </ul>
    </div>
  );
}
