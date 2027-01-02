import { parseRateLimit } from './rateLimit.js';

export function artifactUrl(submissionId, path) {
  const encodedPath = path.split('/').map(encodeURIComponent).join('/');
  return `/api/submissions/${encodeURIComponent(submissionId)}/files/${encodedPath}`;
}

function saveBlob(blob, filename) {
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  link.remove();
  // Revoking at once can cancel the download in some browsers.
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

// A plain link cannot see a 429 or its Retry-After header, so fetch the file
// first and save it from memory. A 429 is thrown with `error.rateLimit`.
export async function downloadArtifact(submissionId, path, { fetchFn = fetch, save = saveBlob } = {}) {
  const response = await fetchFn(artifactUrl(submissionId, path));

  if (response.status === 429) {
    const body = await response.json().catch(() => null);
    const error = new Error('Too many requests. Try this download again shortly.');
    error.rateLimit = parseRateLimit(response.headers.get('Retry-After'), body, 'reads');
    throw error;
  }
  if (response.status === 404) throw new Error('This file is no longer available.');
  if (response.status === 410) throw new Error('This submission has expired.');
  if (!response.ok) throw new Error(`Download failed (HTTP ${response.status}).`);

  save(await response.blob(), path.split('/').pop());
}
