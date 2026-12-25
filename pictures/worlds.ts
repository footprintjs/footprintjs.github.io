/** The colours of each picture. Every library has its own place, so a visitor finds it again by its colour. */
import type { World } from './kit/iso.ts';

export const WORLDS = {
  run: { near: '#1d3f8f', far: '#0a1638', top: '#3f68cf', left: '#17306f', right: '#2549a0', edge: '#a9c4ff' },
  footprintjs: { near: '#a2431c', far: '#3d1109', top: '#cf6430', left: '#6b260f', right: '#96401b', edge: '#ffc7a1' },
  agentfootprint: { near: '#8c6400', far: '#2f2000', top: '#b98a12', left: '#5a3f00', right: '#7f5c05', edge: '#ffe08a' },
  hcifootprint: { near: '#0b6a67', far: '#042d33', top: '#17898a', left: '#07464a', right: '#0e6567', edge: '#83ece6' },
  vizfootprint: { near: '#5b2fb0', far: '#1c0d45', top: '#8156dc', left: '#3b1c80', right: '#532cab', edge: '#c9adff' },
  foottrace: { near: '#3c5fae', far: '#0d1a44', top: '#7f9fe0', left: '#2a4688', right: '#4b6ebd', edge: '#dbe6ff' },
  stories: { near: '#9a2a63', far: '#350a22', top: '#c94a86', left: '#641a40', right: '#8e2c5e', edge: '#ffb3d6' },
  blueprint: { near: '#11699a', far: '#052436', top: '#2f8dbd', left: '#0c4869', right: '#17648c', edge: '#b5e4ff' },
  smallbusiness: { near: '#2f7a3b', far: '#0b2a13', top: '#4f9f55', left: '#1f5429', right: '#34783c', edge: '#c9f5c4' },
} as const satisfies Record<string, World>;
