/**
 * Utility for sanitizing and validating custom fighter display names and phrases.
 */
export class NameSanitizer {
  public static readonly MAX_NAME_LENGTH = 20;
  public static readonly MAX_PHRASE_LENGTH = 40;

  /**
   * Sanitizes fighter display name.
   * Strips HTML tags, trims whitespace, enforces length limits, and falls back to default.
   */
  public static sanitizeName(input: string | undefined | null, fallbackDefault: string): string {
    if (!input || typeof input !== 'string') {
      return fallbackDefault;
    }

    // Strip HTML/Script tags and dangerous chars
    const cleaned = input
      .replace(/<[^>]*>/g, '') // remove HTML tags
      .replace(/[<>{}[\]\\\/]/g, '') // remove brackets and slashes
      .trim();

    if (cleaned.length === 0) {
      return fallbackDefault;
    }

    return cleaned.slice(0, this.MAX_NAME_LENGTH);
  }

  /**
   * Sanitizes special phrases.
   */
  public static sanitizePhrase(input: string | undefined | null, fallbackDefault: string = 'خُذ هذه!'): string {
    if (!input || typeof input !== 'string') {
      return fallbackDefault;
    }

    const cleaned = input
      .replace(/<[^>]*>/g, '')
      .replace(/[<>{}[\]\\\/]/g, '')
      .trim();

    if (cleaned.length === 0) {
      return fallbackDefault;
    }

    return cleaned.slice(0, this.MAX_PHRASE_LENGTH);
  }

  /**
   * Checks whether a string is primarily Arabic (RTL).
   */
  public static isRTL(text: string): boolean {
    const arabicRegex = /[\u0600-\u06FF\u0750-\u077F\u08A0-\u08FF]/;
    return arabicRegex.test(text);
  }
}
