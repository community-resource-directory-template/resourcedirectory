export function digits(p: string): string {
  return p.replace(/\D/g, '');
}

export function dialable(p: string): boolean {
  return digits(p).length >= 7;
}
