import { Smartphone, X } from 'lucide-react';

export default function InstallBanner({
  canPromptInstall,
  onInstall,
  onDismiss,
}) {
  return (
    <div className="card mt-3 text-sm relative pr-10">
      <button
        type="button"
        aria-label="Dismiss install banner"
        className="absolute right-3 top-3"
        onClick={onDismiss}
      >
        <X size={18} />
      </button>
      <p className="font-semibold flex gap-2 items-center">
        <Smartphone size={18} />
        Install on Phone
      </p>
      <p>Safari: tap Share, then Add to Home Screen.</p>
      <p>Chrome: open the ⋮ menu, then Install app.</p>
      {canPromptInstall && (
        <button type="button" className="btn mt-2" onClick={onInstall}>
          Install app
        </button>
      )}
    </div>
  );
}
