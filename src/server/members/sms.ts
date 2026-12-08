import "server-only";
import { env } from "../config";

/**
 * SMS delivery for member login codes.
 *
 * No provider is connected yet. In development the code is logged on the server
 * and returned so the login screen can show it (clearly marked "development only").
 * In production, connect a provider (MSG91, Twilio, or WhatsApp Business) here
 * and set SMS_PROVIDER. Until then, production refuses to send.
 */
export type SmsResult = { delivered: true } | { delivered: false; devCode: string };

export class SmsNotConfiguredError extends Error {}

/** Whether login by SMS code can work here: development only until a provider is connected below. */
export function smsLoginAvailable(): boolean {
  return !env.isProduction;
}

export async function sendLoginCode(phone: string, code: string): Promise<SmsResult> {
  const provider = process.env.SMS_PROVIDER ?? "";

  if (provider) {
    // Example shape for a provider integration (left unimplemented on purpose):
    // await fetch("https://api.provider.example/send", { method: "POST", body: JSON.stringify({ to: `+91${phone}`, text }) })
    throw new SmsNotConfiguredError(`SMS provider "${provider}" is not implemented yet.`);
  }

  if (env.isProduction) throw new SmsNotConfiguredError("No SMS provider is configured.");

  console.info(`[sms:dev] Login code for ******${phone.slice(-4)}: ${code}`);
  return { delivered: false, devCode: code };
}
