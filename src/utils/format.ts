export function formatVND(num: number): string {
  const rounded = Math.round(num);
  return rounded.toString().replace(/\B(?=(\d{3})+(?!\d))/g, '.') + ' đ';
}

export function formatVNDDong(num: number): string {
  const rounded = Math.round(num);
  return rounded.toString().replace(/\B(?=(\d{3})+(?!\d))/g, '.') + ' ₫';
}

export function formatSignedVND(num: number): string {
  const prefix = num >= 0 ? '+' : '-';
  return prefix + formatVND(Math.abs(num));
}

export function formatPlainNumber(num: number): string {
  return Math.round(num)
    .toString()
    .replace(/\B(?=(\d{3})+(?!\d))/g, '.');
}

export function parseDigits(value: string): number {
  const cleaned = value.replace(/\D/g, '');
  return cleaned ? parseInt(cleaned, 10) : 0;
}

export function formatTr(num: number): string {
  if (Math.abs(num) >= 1_000_000_000) {
    return (num / 1_000_000_000).toFixed(2).replace('.', ',').replace(/,00$/, '').replace(/0$/, '') + 'tỷ';
  }
  return (num / 1_000_000).toFixed(2).replace('.', ',').replace(/0$/, '').replace(/,$/, '') + 'tr';
}

export function formatDateShort(isoDate: string): string {
  if (!isoDate) return '';
  const parts = isoDate.split('-');
  if (parts.length !== 3) return isoDate;
  return `${parts[2]}/${parts[1]}`;
}
