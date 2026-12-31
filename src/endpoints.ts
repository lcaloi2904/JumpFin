/**
 * Spring endpoints read straight from the source text: `@GetMapping("/x")` & co., joined with the class-level
 * `@RequestMapping`. No Spring, no language server: it is quick and works while Java is still importing.
 */
export type Endpoint = { method: string; path: string; className: string; methodName: string; line: number; character: number };

const HTTP: Record<string, true> = { GET: true, POST: true, PUT: true, DELETE: true, PATCH: true, HEAD: true, OPTIONS: true, TRACE: true };
const MAX_ENDPOINTS = 4096;
const MAX_COMPONENT_LENGTH = 8192;
const MAX_ENDPOINT_TEXT = 1024 * 1024;

function afterLiteral(text: string, start: number): number {
  const quote = text[start];
  const block = quote === '"' && text.startsWith('"""', start);
  for (let i = start + (block ? 3 : 1); i < text.length; i++) {
    if (text[i] === '\\') i++;
    else if (block ? text.startsWith('"""', i) : text[i] === quote) return i + (block ? 3 : 1);
    else if (!block && text[i] === '\n') return i;
  }
  return text.length;
}

/** Same length as the input: comments become spaces (newlines stay) so offsets still point into the original. */
export function maskComments(text: string): string {
  let out = '', from = 0;
  const markers = /["']|\/\/|\/\*/g;
  for (let match = markers.exec(text); match; match = markers.exec(text)) {
    const at = match.index;
    if (match[0].length === 1) {
      markers.lastIndex = afterLiteral(text, at);
      continue;
    }
    out += text.slice(from, at);
    if (match[0] === '//') {
      while (markers.lastIndex < text.length && text[markers.lastIndex] !== '\n' && text[markers.lastIndex] !== '\r') markers.lastIndex++;
      out += ' '.repeat(markers.lastIndex - at);
    } else {
      const end = text.indexOf('*/', at + 2);
      markers.lastIndex = end < 0 ? text.length : end + 2;
      out += text.slice(at, markers.lastIndex).replace(/[^\r\n]+/g, (line) => ' '.repeat(line.length));
    }
    from = markers.lastIndex;
  }
  return from ? out + text.slice(from) : text;
}

/** Index of the closing parenthesis, skipping string literals. -1 when unbalanced. */
function closing(text: string, open: number): number {
  let depth = 1;
  for (let i = open + 1; i < text.length; i++) {
    const c = text[i];
    if (c === '"' || c === "'") i = afterLiteral(text, i) - 1;
    else if (c === '(') depth++;
    else if (c === ')' && --depth === 0) return i;
  }
  return -1;
}

/** Splits `a, b = c, {d, e}` at top-level commas. */
function* splitTop(text: string): IterableIterator<string> {
  let depth = 0, start = 0;
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (c === '"' || c === "'") i = afterLiteral(text, i) - 1;
    else if ('({['.includes(c)) depth++;
    else if (')}]'.includes(c)) depth--;
    else if (c === ',' && depth === 0) {
      yield text.slice(start, i).trim();
      start = i + 1;
    }
  }
  const tail = text.slice(start).trim();
  if (tail) yield tail;
}

function pathValues(expression: string): string[] {
  const trimmed = expression.trim();
  const inner = trimmed.startsWith('{') && trimmed.endsWith('}') ? trimmed.slice(1, -1) : trimmed;
  const values: string[] = [];
  let hasValue = false;
  for (const part of splitTop(inner)) {
    hasValue = true;
    if (part.length > MAX_COMPONENT_LENGTH) continue;
    const literal = part.match(/^"((?:[^"\\]|\\.)*)"$/);
    values.push(literal ? literal[1] : `{${part.replace(/\s+/g, '')}}`);
    if (values.length === MAX_ENDPOINTS) break;
  }
  return hasValue ? values : [''];
}

function methodValues(expression: string): string[] {
  const methods: string[] = [];
  for (const match of expression.matchAll(/\b([A-Z]{3,7})\b/g)) {
    if (Object.hasOwn(HTTP, match[1])) methods.push(match[1]);
    if (methods.length === MAX_ENDPOINTS) break;
  }
  return methods;
}

/** `value`/`path` and `method` out of an annotation's argument list (`("/x")`, `(path = {...}, method = ...)`). */
function annotationArguments(args: string): { paths: string[]; methods: string[] } {
  let paths: string[] | undefined;
  let methods: string[] = [];
  let first = true;
  for (const part of splitTop(args)) {
    const named = part.match(/^(\w+)\s*=\s*([\s\S]*)$/);
    if (named) {
      if (named[1] === 'value' || named[1] === 'path') paths = pathValues(named[2]);
      else if (named[1] === 'method') methods = methodValues(named[2]);
    } else if (first) paths = pathValues(part);
    first = false;
  }
  return { paths: paths ?? [''], methods };
}

export function joinPaths(base: string, path: string): string {
  const joined = `/${base}/${path}`.replace(/\/{2,}/g, '/');
  return joined.length > 1 ? joined.replace(/\/$/, '') : joined;
}

type Declaration = { start: number } & (
  | { kind: 'class'; name: string; bodyStart: number }
  | { kind: 'method'; name: string; nameAt: number }
  | { kind: 'other' }
);

/** Skip other annotations before looking for the class or method they decorate. */
function declarationAfter(masked: string, after: number): Declaration {
  let i = after;
  for (;;) {
    while (/\s/.test(masked[i] ?? '')) i++;
    if (masked[i] !== '@') break;
    i++; while (/[\w.]/.test(masked[i] ?? '')) i++;
    let probe = i; while (/\s/.test(masked[probe] ?? '')) probe++;
    if (masked[probe] === '(') {
      const close = closing(masked, probe);
      if (close < 0) return { start: masked.length, kind: 'other' };
      i = close + 1;
    }
  }
  const boundary = /[{;]/g;
  boundary.lastIndex = i;
  const body = boundary.exec(masked);
  if (!body) return { start: masked.length, kind: 'other' };
  const header = masked.slice(i, body.index);
  const call = header.indexOf('(');
  const typeMatch = (call < 0 ? header : header.slice(0, call)).match(/\b(?:class|interface|record|enum)\s+([A-Za-z_$][\w$]*)/);
  if (typeMatch && body[0] === '{') return { start: i, kind: 'class', name: typeMatch[1], bodyStart: body.index };
  if (call < 0) return { start: i, kind: 'other' };
  let end = i + call;
  while (end > i && /\s/.test(masked[end - 1])) end--;
  let start = end;
  while (start > i && /[\w$]/.test(masked[start - 1])) start--;
  return /[A-Za-z_$]/.test(masked[start] ?? '') && start < end
    ? { start: i, kind: 'method', name: masked.slice(start, end), nameAt: start }
    : { start: i, kind: 'other' };
}

type ClassMapping = { name: string; paths: string[] };

// Substring views can otherwise keep the entire Java source alive in the endpoint cache.
function detached(text: string): string {
  return Buffer.from(text, 'utf16le').toString('utf16le');
}

export function parseEndpoints(text: string): Endpoint[] {
  const masked = maskComments(text);
  const found: Endpoint[] = [];
  const scopes: { depth: number; mapping: ClassMapping }[] = [];
  let depth = 0;
  let lastDeclaration: Declaration | undefined;
  let pendingClass: ClassMapping | undefined;
  let lastClass = '';
  let line = 0, lineStart = 0, nextLine = masked.indexOf('\n');
  let remainingText = MAX_ENDPOINT_TEXT;
  const tokens = /@(Get|Post|Put|Delete|Patch|Request)Mapping\b|\b(?:class|interface|record)\s+([A-Za-z_$][\w$]*)|[{}"']/g;

  scan: for (let match = tokens.exec(masked); match; match = tokens.exec(masked)) {
    const token = match[0];
    if (match[2]) {
      lastClass = match[2];
    } else if (token === '{') {
      depth++;
      if (lastDeclaration?.kind === 'class' && lastDeclaration.bodyStart === match.index && pendingClass) scopes.push({ depth, mapping: pendingClass });
    } else if (token === '}') {
      if (scopes.at(-1)?.depth === depth) scopes.pop();
      depth--;
    } else if (!match[1]) {
      tokens.lastIndex = afterLiteral(masked, match.index);
    } else {
      let end = tokens.lastIndex;
      let probe = end; while (/\s/.test(masked[probe] ?? '')) probe++;
      let args = '';
      if (masked[probe] === '(') {
        const close = closing(masked, probe);
        if (close < 0) break;
        args = masked.slice(probe + 1, close);
        end = close + 1;
      }
      tokens.lastIndex = end;
      if (!lastDeclaration || lastDeclaration.start < end) {
        lastDeclaration = declarationAfter(masked, end);
        pendingClass = undefined;
      }
      if (lastDeclaration.kind === 'other' || lastDeclaration.name.length > MAX_COMPONENT_LENGTH) continue;
      if (lastDeclaration.kind === 'class') {
        pendingClass ??= { name: lastDeclaration.name, paths: annotationArguments(args).paths };
        continue;
      }
      const { name, nameAt } = lastDeclaration;
      const owner = scopes.at(-1)?.mapping;
      const className = owner?.name ?? lastClass;
      if (className.length > MAX_COMPONENT_LENGTH) continue;
      while (nextLine !== -1 && nextLine < nameAt) {
        line++;
        lineStart = nextLine + 1;
        nextLine = masked.indexOf('\n', lineStart);
      }

      const { paths, methods } = annotationArguments(args);
      const verbs = match[1] === 'Request' ? (methods.length ? methods : ['ANY']) : [match[1].toUpperCase()];
      const methodName = detached(name), detachedClass = detached(className);
      for (const base of owner?.paths ?? ['']) for (const route of paths) {
        const joined = detached(joinPaths(base, route));
        for (const method of verbs) {
          // The product of prefix aliases, paths and verbs need not be proportional to the source size.
          remainingText -= method.length + joined.length + className.length + name.length;
          if (found.length === MAX_ENDPOINTS || remainingText < 0) break scan;
          found.push({ method, path: joined, className: detachedClass, methodName, line, character: nameAt - lineStart });
        }
      }
    }
  }
  return found.sort((a, b) => a.line - b.line || a.method.localeCompare(b.method));
}
