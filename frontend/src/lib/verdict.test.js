import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { overallVerdict } from './verdict.js';

const tool = (verdict) => ({ output: { analyzer_status: verdict } });
const submission = (status, verdicts, total = verdicts.length) => ({
  status,
  total_tools: total,
  results: verdicts.map(tool),
});

describe('overallVerdict', () => {
  it('says nothing found only for a complete, clean run', () => {
    assert.equal(overallVerdict(submission('done', ['nothing', 'skipped'])), 'Nothing found');
  });

  it('reports incomplete analyses', () => {
    for (const verdicts of [['nothing', 'timeout'], ['nothing', 'error'], ['skipped'], []]) {
      assert.equal(overallVerdict(submission('done', verdicts)), 'Analysis incomplete');
    }
    assert.equal(overallVerdict(submission('done', ['nothing'], 2)), 'Analysis incomplete');
  });

  it('keeps findings visible next to the lifecycle state', () => {
    assert.equal(
      overallVerdict(submission('failed', ['found'])),
      'Analysis failed. Findings from 1 of 1 tools',
    );
    assert.equal(
      overallVerdict(submission('done', ['found', 'timeout'])),
      'Analysis incomplete. Findings from 1 of 2 tools',
    );
    assert.equal(overallVerdict(submission('done', ['found'])), 'Findings from 1 of 1 tools');
  });

  it('handles running and expired submissions', () => {
    assert.equal(overallVerdict(submission('running', [])), 'Analysing…');
    assert.equal(overallVerdict(submission('expired', [])), 'Expired');
  });
});
