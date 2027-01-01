import CopyButton from './CopyButton';
import { verdictOf } from '../lib/verdict';

function formatSize(bytes) {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(0)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

function overallVerdict(submission) {
  const results = submission.results ?? [];
  const found = results.filter((r) => verdictOf(r) === 'found').length;
  if (found > 0) return `Findings from ${found} of ${results.length} tools`;
  if (submission.status === 'queued' || submission.status === 'running') return 'Analysing…';
  if (submission.status === 'failed') return 'Analysis failed';
  if (submission.status === 'expired') return 'Expired';
  return 'Nothing found';
}

const PILL = 'rounded-full border border-line bg-paper-raised px-3 py-1 text-xs text-ink';

export default function SubmissionSummary({ submission }) {
  const { filename, mime, size, sha256 } = submission;

  return (
    <div className="space-y-3 rounded-2xl border border-line bg-paper-raised p-4 sm:p-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="min-w-0 break-all font-sans text-xl font-semibold text-ink">
          {filename ?? 'Uploaded image'}
        </h2>
        <CopyButton
          value={`${window.location.origin}${window.location.pathname}`}
          label="Copy share link"
          className="btn btn-outline btn-sm"
        />
      </div>

      <div className="flex flex-wrap items-center gap-2">
        {mime && <span className={PILL}>{mime}</span>}
        {Number.isFinite(size) && <span className={PILL}>{formatSize(size)}</span>}
        {sha256 && (
          <span className={`${PILL} inline-flex items-center gap-2`}>
            SHA-256
            <code className="font-mono" title={sha256}>
              {sha256.slice(0, 8)}…{sha256.slice(-6)}
            </code>
            <CopyButton value={sha256} label="Copy" className="btn btn-ghost btn-sm" />
          </span>
        )}
      </div>

      <div className="flex items-center gap-4">
        {(submission.results ?? []).some((r) => verdictOf(r) === 'found') && (
          <span
            aria-hidden="true"
            className="flex h-24 w-24 shrink-0 -rotate-12 items-center justify-center rounded-full border-[6px] border-double border-crimson font-display text-xs font-extrabold uppercase text-crimson"
          >
            Captured
          </span>
        )}
        <p role="status" className="text-sm font-semibold text-ink">
          {overallVerdict(submission)}
        </p>
      </div>
    </div>
  );
}
