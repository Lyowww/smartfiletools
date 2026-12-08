/** Neutralise spreadsheet formula injection in exported text tables (=, +, @, or "-" not starting a number). */
export function guardCell(v: string): string {
  return /^[=+@]/.test(v) || /^-(?![\d.])/.test(v) ? `'${v}` : v;
}
