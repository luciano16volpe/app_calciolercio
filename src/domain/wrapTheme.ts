export type WrapTheme = 'winter' | 'spring' | 'summer' | 'autumn';

export function wrapTheme(start: string): WrapTheme {
  const month = Number(start.slice(5, 7));
  if (month >= 3 && month <= 5) return 'spring';
  if (month >= 6 && month <= 8) return 'summer';
  if (month >= 9 && month <= 11) return 'autumn';
  return 'winter';
}

export const wrapPalette: Record<WrapTheme, { accent: string; muted: string; background: [string, string, string]; photo: [string, string]; holo: [string, string, string, string] }> = {
  winter: { accent: '#a9e8ff', muted: '#c1d4e2', background: ['#1c4160', '#10283e', '#081522'], photo: ['#6795b5', '#1a405d'], holo: ['#8fd8ff', '#c3b5ff', '#f1f9ff', '#6fa8ff'] },
  spring: { accent: '#b9ef8d', muted: '#c9d9c9', background: ['#304c3e', '#182e2d', '#0a1b20'], photo: ['#7ca77b', '#284e47'], holo: ['#b9ef8d', '#7fe8c8', '#ffb3d1', '#fff08a'] },
  summer: { accent: '#ffd277', muted: '#e0d0bd', background: ['#66402f', '#392637', '#181d2e'], photo: ['#d58c65', '#663d58'], holo: ['#ffd277', '#ff8a6b', '#ff6fb1', '#ffb347'] },
  autumn: { accent: '#e0b37b', muted: '#d7c9b9', background: ['#392c39', '#252b31', '#151c25'], photo: ['#80644d', '#334b45'], holo: ['#e0b37b', '#c9683f', '#a5527a', '#b9b766'] },
};
