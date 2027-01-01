import { useId, useState } from 'react';
import { AnimatePresence, motion as Motion } from 'motion/react';
import { Check, ChevronDown, Clock, Minus, X } from 'lucide-react';
import CopyButton from './CopyButton';
import { verdictOf } from '../lib/verdict';

// A very long output would freeze the page, so only this many lines render at first.
const LINE_LIMIT = 300;

const STAMPS = {
  found: { icon: Check, className: 'text-crimson border-crimson' },
  nothing: { icon: Check, className: 'text-green border-green' },
  error: { icon: X, className: 'text-paper bg-crimson border-crimson' },
  timeout: { icon: Clock, className: 'text-gold border-gold' },
  skipped: { icon: Minus, className: 'text-ink-muted border-ink-muted' },
};

function Stamp({ verdict }) {
  const { icon: Icon, className } = STAMPS[verdict];
  return (
    <span
      className={`inline-flex h-[26px] shrink-0 -rotate-2 items-center gap-1.5 rounded-[5px] border-[3px] border-double px-2 text-[11.5px] font-bold uppercase tracking-widest ${className}`}
    >
      <Icon className="h-3 w-3" aria-hidden="true" />
      {verdict}
    </span>
  );
}

function highlightLine(line, flags) {
  const hit = flags.find((flag) => line.includes(flag));
  if (!hit) return line;
  const [before, ...rest] = line.split(hit);
  return (
    <>
      {before}
      <mark className="rounded bg-blossom px-0.5 font-semibold text-ink">{hit}</mark>
      {highlightLine(rest.join(hit), flags)}
    </>
  );
}

function OutputViewer({ text, flags, id }) {
  const [showAll, setShowAll] = useState(false);
  const lines = text.replace(/\n$/, '').split('\n');
  const visible = showAll ? lines : lines.slice(0, LINE_LIMIT);

  return (
    <div id={id} className="space-y-2">
      <div
        tabIndex={0}
        role="region"
        aria-label="Tool output"
        className="max-h-80 overflow-auto rounded-lg bg-paper-high py-2 font-mono text-xs leading-relaxed text-ink focus-visible:outline-2 focus-visible:outline-crimson"
      >
        <ol className="min-w-max">
          {visible.map((line, index) => (
            <li key={index} className="flex gap-3 px-3">
              <span
                aria-hidden="true"
                className="w-8 shrink-0 select-none text-right text-ink-muted"
              >
                {index + 1}
              </span>
              <span className="whitespace-pre">{highlightLine(line, flags)}</span>
            </li>
          ))}
        </ol>
      </div>
      <div className="flex flex-wrap items-center gap-2">
        <CopyButton value={text} label="Copy output" />
        {lines.length > LINE_LIMIT && (
          <button
            type="button"
            onClick={() => setShowAll(!showAll)}
            className="btn btn-ghost btn-sm"
          >
            {showAll ? 'Show fewer lines' : `Show all ${lines.length} lines`}
          </button>
        )}
      </div>
    </div>
  );
}

export default function ToolCard({ result }) {
  const [open, setOpen] = useState(false);
  const outputId = useId();
  const verdict = verdictOf(result);
  const text = typeof result.output?.text === 'string' ? result.output.text : '';
  const highlights = result.output?.meta?.highlights;
  const flags = Array.isArray(highlights)
    ? highlights.filter((h) => h.kind === 'flag' && h.value).map((h) => String(h.value))
    : [];

  return (
    <article
      className={`min-w-0 space-y-3 rounded-xl border border-line p-4 ${
        verdict === 'found'
          ? 'bg-[color-mix(in_srgb,var(--paper-raised)_90%,var(--crimson))]'
          : 'bg-paper-raised'
      }`}
    >
      <div className="flex items-start justify-between gap-3">
        <h2 className="min-w-0 break-all font-mono text-sm font-semibold text-ink">
          {result.tool}
        </h2>
        <Stamp verdict={verdict} />
      </div>
      <p className="break-words text-sm text-ink-muted">{result.summary}</p>

      {flags.map((flag) => (
        <div key={flag} className="flex flex-wrap items-center gap-2">
          <code className="min-w-0 break-all font-mono text-sm font-semibold text-crimson">
            {flag}
          </code>
          <CopyButton value={flag} label="Copy flag" />
        </div>
      ))}

      <div className="flex flex-wrap items-center justify-between gap-2">
        {text ? (
          <button
            type="button"
            onClick={() => setOpen(!open)}
            aria-expanded={open}
            aria-controls={outputId}
            className="btn btn-ghost btn-sm"
          >
            <ChevronDown
              className={`h-3.5 w-3.5 motion-safe:transition-transform ${open ? 'rotate-180' : ''}`}
              aria-hidden="true"
            />
            {open ? 'Hide output' : 'Show output'}
          </button>
        ) : (
          <span className="text-xs text-ink-muted">No output</span>
        )}
        <span className="font-mono text-xs text-ink-muted">
          {(result.duration_ms / 1000).toFixed(1)} s
        </span>
      </div>

      <AnimatePresence initial={false}>
        {open && text && (
          <Motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="overflow-hidden"
          >
            <OutputViewer id={outputId} text={text} flags={flags} />
          </Motion.div>
        )}
      </AnimatePresence>
    </article>
  );
}
