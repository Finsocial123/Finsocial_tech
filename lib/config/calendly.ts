

export const CALENDLY_URL: string =
  process.env.NEXT_PUBLIC_CALENDLY_URL ?? "";

/** Returns true when a valid Calendly URL is configured. */
export const isCalendlyConfigured = (): boolean =>
  CALENDLY_URL.startsWith("https://calendly.com/");
