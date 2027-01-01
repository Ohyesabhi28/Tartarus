export const VERDICTS = ['found', 'nothing', 'error', 'timeout', 'skipped'];

// The API's `status` is only ok/error/skipped; the finer verdict is in `output`.
export function verdictOf(result) {
  const detailed = result.output?.analyzer_status;
  if (VERDICTS.includes(detailed)) return detailed;
  if (result.status === 'ok') return 'nothing';
  return result.status === 'skipped' ? 'skipped' : 'error';
}

// The submission's lifecycle comes first, so an unfinished or failed run never reads as clean.
export function overallVerdict(submission) {
  const verdicts = (submission.results ?? []).map(verdictOf);
  const found = verdicts.filter((v) => v === 'found').length;
  const findings = found > 0 ? `Findings from ${found} of ${verdicts.length} tools` : '';
  const withFindings = (state) => (findings ? `${state}. ${findings}` : state);

  if (submission.status === 'expired') return 'Expired';
  if (submission.status === 'failed') return withFindings('Analysis failed');
  if (submission.status === 'queued' || submission.status === 'running') {
    return withFindings('Analysing…');
  }

  // Skipped tools do not apply to this image, but at least one tool must have run.
  const incomplete =
    verdicts.includes('error') ||
    verdicts.includes('timeout') ||
    !verdicts.some((v) => v === 'found' || v === 'nothing') ||
    verdicts.length < (submission.total_tools ?? 0);
  if (incomplete) return withFindings('Analysis incomplete');
  return findings || 'Nothing found';
}
