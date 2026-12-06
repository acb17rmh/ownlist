// SMTP2GO delivery. Store SMTP_API_KEY as a Worker secret.
export type MailEnv = {
  FROM_NAME?: string;
  FROM_EMAIL?: string;
  SMTP_API_KEY?: string;
} & Record<string, unknown>;

export function isEmailConfigured(env: MailEnv): boolean {
  return Boolean(env.SMTP_API_KEY?.trim() && env.FROM_EMAIL?.trim());
}

export async function sendEmail(
  env: MailEnv,
  opts: {
    to: string;
    subject: string;
    html: string;
    headers: Record<string, string>;
  },
): Promise<void> {
  if (!isEmailConfigured(env)) {
    throw new Error("Email sending requires SMTP_API_KEY and FROM_EMAIL.");
  }

  const address = env.FROM_EMAIL!.trim();
  const name = env.FROM_NAME?.trim();
  const sender = name ? `${name} <${address}>` : address;
  const response = await fetch("https://api.smtp2go.com/v3/email/send", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "X-Smtp2go-Api-Key": env.SMTP_API_KEY!.trim(),
    },
    body: JSON.stringify({
      sender,
      to: [opts.to],
      subject: opts.subject,
      html_body: opts.html,
      custom_headers: Object.entries(opts.headers).map(([header, value]) => ({ header, value })),
    }),
  });

  if (!response.ok) {
    throw new Error(`SMTP2GO send failed (HTTP ${response.status}).`);
  }

  // SMTP2GO can return HTTP 200 with a rejected email in the response body.
  const result = await response.json() as {
    data?: { succeeded?: number; failed?: number; error_code?: string };
  };
  if (result?.data?.succeeded !== 1 || result.data.failed !== 0 || result.data.error_code) {
    throw new Error("SMTP2GO did not accept the email.");
  }
}
