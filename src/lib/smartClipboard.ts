// Smart Clipboard classifier: detects URLs, Colors, safe arithmetic expressions, and Emails.
// Never uses eval() or new Function().

export interface ParsedClip {
  kind: 'link' | 'color' | 'calc' | 'email' | 'text';
  summary: string;
  colorHex?: string;
}

function safeEvalSimpleMath(expr: string): number | null {
  const clean = expr.replace(/\s+/g, '');
  if (!/^[0-9+\-*/().]+$/.test(clean)) return null;
  if (!/[+\-*/]/.test(clean) || clean.length > 40) return null;

  const tokens = clean.match(/\d+(?:\.\d+)?|[+\-*/()]/g);
  if (!tokens) return null;
  let pos = 0;

  const parseExpr = (): number => {
    let left = parseTerm();
    while (tokens[pos] === '+' || tokens[pos] === '-') {
      const op = tokens[pos++];
      const right = parseTerm();
      left = op === '+' ? left + right : left - right;
    }
    return left;
  };

  const parseTerm = (): number => {
    let left = parseFactor();
    while (tokens[pos] === '*' || tokens[pos] === '/') {
      const op = tokens[pos++];
      const right = parseFactor();
      if (op === '/' && right === 0) throw new Error('div0');
      left = op === '*' ? left * right : left / right;
    }
    return left;
  };

  const parseFactor = (): number => {
    const tok = tokens[pos++];
    if (tok === '(') {
      const val = parseExpr();
      if (tokens[pos++] !== ')') throw new Error('paren');
      return val;
    }
    if (tok === '-') return -parseFactor();
    const num = Number(tok);
    if (!Number.isFinite(num)) throw new Error('nan');
    return num;
  };

  try {
    const result = parseExpr();
    if (pos !== tokens.length || !Number.isFinite(result)) return null;
    return Math.round(result * 10000) / 10000;
  } catch {
    return null;
  }
}

export function classifyClipboardText(raw: string): ParsedClip {
  const text = raw.trim();
  if (/^https?:\/\/\S+$/i.test(text)) {
    return { kind: 'link', summary: 'Link' };
  }
  if (/^#([0-9a-f]{3}|[0-9a-f]{6})$/i.test(text)) {
    return { kind: 'color', summary: text.toUpperCase(), colorHex: text };
  }
  if (/^rgb\(\s*\d{1,3}\s*,\s*\d{1,3}\s*,\s*\d{1,3}\s*\)$/i.test(text)) {
    return { kind: 'color', summary: text, colorHex: text };
  }
  if (/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(text)) {
    return { kind: 'email', summary: 'Email' };
  }
  const mathResult = safeEvalSimpleMath(text);
  if (mathResult !== null) {
    return { kind: 'calc', summary: `= ${mathResult}` };
  }
  return { kind: 'text', summary: 'Text' };
}
