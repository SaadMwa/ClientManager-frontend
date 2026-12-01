export const normalizeWhatsAppNumber = (input: string): string | undefined => {
  const trimmed = input.trim();
  if (!trimmed) return undefined;
  if (!/^[+\d\s().-]+$/.test(trimmed)) return undefined;

  const compact = trimmed.replace(/[\s().-]/g, "");
  if (/^03\d{9}$/.test(compact)) return `+92${compact.slice(1)}`;
  if (/^\+923\d{9}$/.test(compact)) return compact;
  if (compact.startsWith("+92")) return undefined;
  if (/^\+[1-9]\d{7,14}$/.test(compact)) return compact;
  return undefined;
};

export const getWhatsAppLink = (number: string) =>
  `https://wa.me/${number.replace(/\D/g, "")}`;
