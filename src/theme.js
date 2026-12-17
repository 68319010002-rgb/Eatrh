export const colors = {
  bg: '#F4F7FA',
  surface: '#FFFFFF',
  text: '#0F2942',
  muted: '#5B6B7C',
  faint: '#94A3B8',
  line: '#DCE4EC',
  black: '#0F2942',
  white: '#FFFFFF',
  navy: '#0F2942',
  navyLight: '#1E3F5E',
  accent: '#D95360',
  accentLight: '#FDECEE',
  success: '#1B7F4E',
  successBg: '#E8F6EE',
};

export function formatPrice(amount) {
  const safeAmount = Number.isFinite(Number(amount)) ? Math.max(0, Number(amount)) : 0;
  const text = String(safeAmount).replace(/\B(?=(\d{3})+(?!\d))/g, ',');
  return `฿${text}`;
}
