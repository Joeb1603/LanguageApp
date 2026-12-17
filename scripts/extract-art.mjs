// One-off helper used to port the mockup's artwork into apps/web/src/art/pictures.ts.
// Kept for reference; the generated file is the source of truth now.
import { readFileSync, writeFileSync } from 'node:fs';

const [, , rawPath, outPath] = process.argv;
let lines = readFileSync(rawPath, 'utf8').replace(/^﻿/, '').split(/\r?\n/).filter((l) => l.trim() && !l.startsWith('const hasH='));
const rep = [
  [/^const I=\{/, 'export const I: Record<string, string> = {'],
  [/^const IC=\{/, 'export const IC: Record<string, string> = {'],
  [/^const D=\{/, 'export const D: Record<string, string> = {'],
  [/^const HP=\{/, 'export const HP: Record<string, string> = {'],
  [/^const HPAT=/, 'export const HPAT: Record<string, string[]> = '],
  [/^const VAR=/, 'export const VAR: Record<string, string[]> = '],
  [/^const (WAVE|BRAIN|TPB)=/, 'export const $1 = '],
  [/^const J=\(c,d\)=>/, 'const J = (c: string, d: string): string =>'],
  [/^const JP=\(c,d,sk,sd,h,lng\)=>/, 'const JP = (c: string, d: string, sk: string, sd: string, h: string, lng?: number): string =>'],
];
lines = lines.map((l) => rep.reduce((s, [a, b]) => s.replace(a, b), l));
const head = `/* eslint-disable */
// Pictures and icons, ported unchanged from the mockup. Flat SVG, light from the
// top-left with a shadow plane on the right. Everything here is a trusted constant
// string and is injected as SVG markup.
`;
writeFileSync(outPath, head + lines.join('\n') + '\n');
