// Just what the stylesheet tests need from Node, without pulling in all of @types/node.
declare module 'node:fs' {
  export function readFileSync(path: URL | string, encoding: 'utf8'): string;
}
