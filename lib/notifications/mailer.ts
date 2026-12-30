import nodemailer, { type Transporter } from 'nodemailer';
import { getSmtpConfig } from './email';

export interface OutgoingMail {
  /** A plain string is parsed by the mail library (a list, a name plus an address). An object is not. */
  to: string | { name: string; address: string };
  subject: string;
  text: string;
  html: string;
}

let transporter: Transporter | null = null;

function transportTimeouts() {
  const ms = Number.parseInt(process.env.SMTP_TIMEOUT_MS ?? '', 10);
  if (ms > 0) return { connectionTimeout: ms, greetingTimeout: ms, socketTimeout: ms };
  return { connectionTimeout: 8_000, greetingTimeout: 8_000, socketTimeout: 15_000 };
}

/**
 * Sends one email over SMTP. Returns false (and sends nothing) when
 * SMTP_HOST is not configured, so self-hosters without mail still work.
 */
export async function sendMail(mail: OutgoingMail): Promise<boolean> {
  const config = getSmtpConfig();
  if (!config) return false;
  transporter ??= nodemailer.createTransport({
    host: config.host,
    port: config.port,
    secure: config.secure,
    auth: config.auth,
    // A mail server that does not answer must not hold a request up for minutes (nodemailer's defaults).
    // SMTP_TIMEOUT_MS (optional) sets all three, for tests against a fake server.
    ...transportTimeouts(),
  });
  await transporter.sendMail({ from: config.from, ...mail });
  return true;
}
