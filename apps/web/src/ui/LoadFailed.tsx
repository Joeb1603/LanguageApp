import { Pic } from '../art/Art';

/** Saved progress couldn't be read. In plain English, like Settings: it's about the learner's data, not a lesson. */
export function LoadFailed({ onRetry, onSkip }: { onRetry: () => void; onSkip: () => void }) {
  return (
    <div className="stage">
      <div id="app" lang="en" data-scr="failed">
        <div className="body cen loadf" role="alert">
          <Pic k="ike" />
          <h2>Your progress couldn't be opened</h2>
          <p>It should still be on this device, but the app couldn't read it just now. Trying again usually helps, or close the app fully and reopen it.</p>
          <p>You can also carry on without it. Nothing you do then is saved.</p>
        </div>
        <div className="act">
          <button className="btn" onClick={onRetry}>
            Try again
          </button>
          <button className="btn gh" onClick={onSkip}>
            Carry on without it
          </button>
        </div>
      </div>
    </div>
  );
}
