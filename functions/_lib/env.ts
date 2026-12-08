/** Bindings and variables available to Pages Functions (set in Cloudflare). */
export interface Env {
  DB: D1Database;
  TURNSTILE_SECRET_KEY?: string;
  RESEND_API_KEY?: string;
  EMAIL_FROM?: string;
  EMAIL_TEAM?: string;
  PUBLIC_WHATSAPP_NUMBER?: string;
  WOMPI_PUBLIC_KEY?: string;
  WOMPI_INTEGRITY_SECRET?: string;
  WOMPI_EVENTS_SECRET?: string;
}
