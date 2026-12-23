/**
 * Приводит номер к виду +996700123456. Понимает, как его пишут на самом деле:
 * 0700 123 456, 700123456, 996700123456, +996 700 123 456, 00996...,
 * а также иностранные номера, если они начинаются с «+».
 * Возвращает null, если номер неполный или лишние цифры.
 */
export const normalizePhone = (input: string): string | null => {
  const raw = input.trim();
  let digits = raw.replace(/\D/g, "");
  let international = raw.startsWith("+");
  if (!international && digits.startsWith("00")) {
    digits = digits.slice(2);
    international = true;
  }

  if (digits.startsWith("996")) {
    // бывает и «+996 0700 123 456»
    const local = digits.slice(3).replace(/^0/, "");
    if (local.length === 9) return `+996${local}`;
    if (international || digits.length > 9) return null;
  }
  if (international) {
    return digits.length >= 10 && digits.length <= 15 ? `+${digits}` : null;
  }
  const local = digits.replace(/^0/, "");
  return local.length === 9 ? `+996${local}` : null;
};

/** +996700123456 -> +996 700 123 456 */
export const formatPhone = (phone: string) =>
  phone.replace(/^\+996(\d{3})(\d{3})(\d{3})$/, "+996 $1 $2 $3");
