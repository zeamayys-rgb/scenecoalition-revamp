type Mail = { to: string; subject: string; text: string; attachments?: { filename: string; content: string; contentType: string }[] };

// ponytail: no email service is chosen yet (PLAN.md Q3), so nothing is sent. The server log notes each message
// (recipient masked); in local development it also prints the text. Replace this body with the provider's API call.
export async function sendEmail(m: Mail) {
  const to = m.to.replace(/^(.).*(@.*)$/, '$1…$2');
  console.info(`[email not sent: no email service configured] to ${to} · "${m.subject}" · ${m.attachments?.length ?? 0} attachment(s)`);
  if (process.env.NODE_ENV === 'development') console.info(m.text);
}
