import { Fragment } from 'react';

const TERM_MATCHERS: { pattern: string; termQuery: string }[] = [
  { pattern: 'digester kedap udara', termQuery: 'Digester Kedap Udara' },
  { pattern: 'berpikir sistem', termQuery: 'Berpikir Sistem' },
  { pattern: 'turbin angin', termQuery: 'Turbin Angin' },
  { pattern: 'panel surya', termQuery: 'Panel Surya' },
  { pattern: 'pipa pesat', termQuery: 'Pipa Pesat' },
  { pattern: 'mikrohidro', termQuery: 'Mikrohidro' },
  { pattern: 'turbulensi', termQuery: 'Turbulensi' },
  { pattern: 'debit air', termQuery: 'Debit Air' },
  { pattern: 'generator', termQuery: 'Generator' },
  { pattern: 'digester', termQuery: 'Digester Kedap Udara' },
  { pattern: 'inverter', termQuery: 'Inverter' },
  { pattern: 'baterai', termQuery: 'Baterai' },
  { pattern: 'biogas', termQuery: 'Biogas' },
];

const TERM_REGEX = new RegExp(
  `\\b(${TERM_MATCHERS.map((m) => m.pattern).join('|')})\\b`,
  'gi',
);

function lookupQuery(matched: string): string {
  const lower = matched.toLowerCase();
  const found = TERM_MATCHERS.find((m) => m.pattern === lower);
  return found ? found.termQuery : matched;
}

interface TermTextProps {
  text: string;
  onOpenTerm?: (termQuery: string) => void;
}

/**
 * Highlights renewable energy glossary terms inside story/science text so
 * clicking a term opens the Kamus modal filtered to that term.
 * Never used on the XP readout.
 */
export default function TermText({ text, onOpenTerm }: TermTextProps) {
  if (!onOpenTerm) return <>{text}</>;

  const nodes: { text: string; termQuery?: string }[] = [];
  let lastIndex = 0;

  for (const match of text.matchAll(TERM_REGEX)) {
    const idx = match.index ?? 0;
    if (idx > lastIndex) {
      nodes.push({ text: text.slice(lastIndex, idx) });
    }
    const matchedText = match[0];
    nodes.push({ text: matchedText, termQuery: lookupQuery(matchedText) });
    lastIndex = idx + matchedText.length;
  }
  if (lastIndex < text.length) {
    nodes.push({ text: text.slice(lastIndex) });
  }

  return (
    <>
      {nodes.map((node, i) =>
        node.termQuery ? (
          <button
            key={i}
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onOpenTerm(node.termQuery!);
            }}
            title={`Buka arti "${node.termQuery}" di Kamus`}
            className="inline font-semibold text-[#2EE6A6] underline decoration-dotted decoration-[#2EE6A6]/80 underline-offset-4 hover:text-[#FFD23F] hover:decoration-[#FFD23F] transition-colors cursor-pointer"
          >
            {node.text}
          </button>
        ) : (
          <Fragment key={i}>{node.text}</Fragment>
        ),
      )}
    </>
  );
}
