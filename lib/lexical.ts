// Plain text of a Lexical body, including pull-out and caption text. Used by the search index and reading time.
export const lexicalText = (node: unknown): string => {
  if (!node || typeof node !== 'object') return '';
  const n = node as { text?: string; root?: unknown; children?: unknown[]; fields?: { text?: string; caption?: string } };
  return [n.text, n.fields?.text, n.fields?.caption, lexicalText(n.root), ...(n.children ?? []).map(lexicalText)].filter(Boolean).join(' ');
};
