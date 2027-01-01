export const VERDICTS = ['found', 'nothing', 'error', 'timeout', 'skipped'];

// The API's `status` is only ok/error/skipped; the finer verdict is in `output`.
export function verdictOf(result) {
  const detailed = result.output?.analyzer_status;
  if (VERDICTS.includes(detailed)) return detailed;
  if (result.status === 'ok') return 'nothing';
  return result.status === 'skipped' ? 'skipped' : 'error';
}
