/** The colours of each picture. Every library has its own place, so a visitor finds it again by its colour. */
import type { World } from './kit/iso.ts';

export const WORLDS = {
  // the whiteboard, and on it blocks in the blue of the marker
  run: { near: '#ffffff', far: '#ffffff', top: '#3f6bdc', left: '#1d3a8f', right: '#2b51b8', edge: '#16224f' },
  footprintjs: { near: '#a2431c', far: '#3d1109', top: '#cf6430', left: '#6b260f', right: '#96401b', edge: '#ffc7a1' },
  agentfootprint: { near: '#8c6400', far: '#2f2000', top: '#b98a12', left: '#5a3f00', right: '#7f5c05', edge: '#ffe08a' },
  hcifootprint: { near: '#0b6a67', far: '#042d33', top: '#17898a', left: '#07464a', right: '#0e6567', edge: '#83ece6' },
  vizfootprint: { near: '#5b2fb0', far: '#1c0d45', top: '#8156dc', left: '#3b1c80', right: '#532cab', edge: '#c9adff' },
  foottrace: { near: '#3c5fae', far: '#0d1a44', top: '#7f9fe0', left: '#2a4688', right: '#4b6ebd', edge: '#dbe6ff' },
  stories: { near: '#9a2a63', far: '#350a22', top: '#c94a86', left: '#641a40', right: '#8e2c5e', edge: '#ffb3d6' },
  blueprint: { near: '#11699a', far: '#052436', top: '#2f8dbd', left: '#0c4869', right: '#17648c', edge: '#b5e4ff' },
  smallbusiness: { near: '#fffaf6', far: '#fbe6e0', top: '#f4c9c7', left: '#cc9293', right: '#dfadac', edge: '#fff6f3' },
} as const satisfies Record<string, World>;
