/** Spelling that the place search compares: lower case, without accents and punctuation. */
export const fold = (text: string): string =>
  text
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .normalize("NFC")
    .toLowerCase()
    .replace(/['’ʼ`´.]/g, "")
    .replace(/[\s,;|/()-]+/g, " ")
    .trim();
