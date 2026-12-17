// Every business limit lives here, so a rule change is a one-line edit.

export const NAME_MIN_LENGTH = 2;
export const NAME_MAX_LENGTH = 50;
/** Letters (any language), spaces, dot, apostrophe and hyphen. */
export const NAME_PATTERN = /^[\p{L}][\p{L} .'-]*$/u;

export const AMOUNT_MAX = 1_000_000; // 10,00,000
export const AMOUNT_MAX_DECIMALS = 2;

export const EXPIRY_MAX_YEARS_AHEAD = 20;
export const EXPIRY_DIGITS = 4; // MMYY
export const MONTHS_IN_YEAR = 12;
export const CENTURY = 2000;

export const LAST4_LENGTH = 4;

/** After this long in "processing" we reassure the user that we're still working. */
export const SLOW_NOTICE_DELAY_MS = 3_000;
