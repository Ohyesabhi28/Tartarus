// Identical uploads share one submission, so the server does not send filenames
// back. Each uploader's browser keeps its own name for the current session.
const key = (submissionId) => `tartarus:filename:${submissionId}`;

export function rememberFilename(submissionId, filename) {
  try {
    sessionStorage.setItem(key(submissionId), filename);
  } catch {
    // Storage can be blocked or full; the result page then shows a neutral name.
  }
}

export function recallFilename(submissionId) {
  try {
    return sessionStorage.getItem(key(submissionId));
  } catch {
    return null;
  }
}
