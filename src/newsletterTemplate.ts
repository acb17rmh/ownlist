import type { FeedItem } from "./rss";

type NewsletterEmailContent = {
  subject: string;
  html: string;
};

type NewsletterTemplateInput = {
  title: string;
  url: string;
  summary?: string;
};

const SITE_NAME = "What Stayed With Me";
const SITE_URL = "https://whatstayedwith.me/";

// The orange connects the reading letter to the site; warm stationery gives it its own identity.
const BRAND = {
  accent: "#ff9100",
  background: "#fffaf0",
  surface: "#e9e6df",
  text: "#26251f",
  muted: "#68645b",
};

const SERIF = "Georgia,'Times New Roman',serif";
const SANS = "Arial,Helvetica,sans-serif";
const MONO = "'Courier New',Courier,monospace";

function escapeHtml(value: string): string {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

function normalizeSummary(summary?: string): string | undefined {
  if (typeof summary !== "string") {
    return undefined;
  }

  const trimmed = summary.trim();
  return trimmed === "" ? undefined : trimmed;
}

export function renderNewsletterEmail(input: NewsletterTemplateInput): NewsletterEmailContent {
  const title = escapeHtml(input.title);
  const url = escapeHtml(input.url);
  const summary = normalizeSummary(input.summary);
  const escapedSummary = summary ? escapeHtml(summary) : undefined;

  const titleSize = input.title.length > 52 ? 36 : 48;

  const subject = `New review: ${input.title} | ${SITE_NAME}`;
  const previewText = summary ?? `A new review is live on ${SITE_NAME}: ${input.title}`;

  // Inline styles and presentation tables provide the baseline without external
  // fonts, images or stylesheets. Outlook gets an explicit container width.
  const html = `<!doctype html>
<html lang="en-GB">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <meta name="color-scheme" content="light" />
    <meta name="supported-color-schemes" content="light" />
    <title>${title}</title>
    <style>
      body { margin:0; padding:0; -webkit-text-size-adjust:100%; }
      table { border-collapse:collapse; mso-table-lspace:0pt; mso-table-rspace:0pt; }
      a:focus-visible { outline:2px solid ${BRAND.text}; outline-offset:4px; }
      @media only screen and (max-width:480px) {
        .email-outer { padding:16px 10px !important; }
        .letter-header { padding:0 24px !important; }
        .letter-brand { font-size:21px !important; }
        .email-content { padding:28px 24px 32px !important; }
        .email-title { font-size:34px !important; }
        .email-summary { font-size:20px !important; }
        .email-footer { padding:20px 16px !important; }
      }
    </style>
  </head>
  <body style="margin:0;padding:0;background-color:${BRAND.surface};color:${BRAND.text};font-family:${SERIF};">
    <div style="display:none;max-height:0;overflow:hidden;opacity:0;mso-hide:all;">${escapeHtml(previewText)}</div>
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" bgcolor="${BRAND.surface}" style="width:100%;background-color:${BRAND.surface};">
      <tr>
        <td class="email-outer" align="center" style="padding:40px 20px;">
          <!--[if mso]><table role="presentation" width="600" align="center" cellpadding="0" cellspacing="0" border="0"><tr><td><![endif]-->
          <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="width:100%;max-width:600px;table-layout:fixed;">
            <tr>
              <td class="letter-header" bgcolor="${BRAND.background}" style="padding:0 44px;background-color:${BRAND.background};">
                <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="width:100%;border-bottom:1px solid ${BRAND.text};">
                  <tr>
                    <td style="padding:28px 12px 24px 0;">
                      <a class="letter-brand" href="${SITE_URL}" style="color:${BRAND.text};font-family:${SERIF};font-size:24px;line-height:1.25;font-style:italic;text-decoration:none;">${SITE_NAME}</a>
                    </td>
                    <td width="26" valign="top" aria-hidden="true" style="width:26px;vertical-align:top;">
                      <table role="presentation" width="26" cellpadding="0" cellspacing="0" border="0"><tr><td height="64" bgcolor="${BRAND.accent}" style="height:64px;background-color:${BRAND.accent};font-size:0;line-height:0;">&nbsp;</td></tr></table>
                    </td>
                  </tr>
                </table>
              </td>
            </tr>
            <tr>
              <td class="email-content" bgcolor="${BRAND.background}" style="padding:36px 44px 40px;background-color:${BRAND.background};">
                <p style="margin:0 0 18px;color:${BRAND.muted};font-family:${MONO};font-size:11px;line-height:1.5;letter-spacing:1.5px;">A NEW REVIEW</p>
                <h1 class="email-title" style="margin:0;color:${BRAND.text};font-family:${SERIF};font-size:${titleSize}px;line-height:1.12;font-weight:400;text-transform:none;letter-spacing:-1.5px;overflow-wrap:break-word;word-wrap:break-word;">${title}</h1>
                <table role="presentation" width="48" cellpadding="0" cellspacing="0" border="0" style="margin-top:24px;"><tr><td height="3" bgcolor="${BRAND.accent}" style="height:3px;background-color:${BRAND.accent};font-size:0;line-height:0;">&nbsp;</td></tr></table>
                ${escapedSummary ? `<p class="email-summary" style="margin:24px 0 0;color:${BRAND.text};font-family:${SERIF};font-size:22px;line-height:1.6;overflow-wrap:break-word;word-wrap:break-word;">${escapedSummary}</p>` : ""}
                <table role="presentation" cellpadding="0" cellspacing="0" border="0" style="margin-top:28px;">
                  <tr>
                    <td bgcolor="${BRAND.accent}" style="background-color:${BRAND.accent};text-align:center;mso-padding-alt:13px 20px;">
                      <a href="${url}" style="display:inline-block;padding:13px 20px;border:1px solid ${BRAND.accent};color:${BRAND.text};font-family:${SANS};font-weight:700;font-size:14px;line-height:22px;text-decoration:none;mso-padding-alt:0;">Read the full review</a>
                    </td>
                  </tr>
                </table>
                <p style="margin:32px 0 0;color:${BRAND.muted};font-family:${SERIF};font-size:17px;line-height:1.6;">Thanks for reading,</p>
                <p style="margin:2px 0 0;color:${BRAND.text};font-family:${SERIF};font-size:27px;line-height:1.3;font-style:italic;">Richard</p>
              </td>
            </tr>
            <tr>
              <td class="email-footer" style="padding:0 24px;text-align:center;color:${BRAND.muted};font-family:${SANS};font-size:12px;line-height:1.7;">
                <!-- ownlist-footer -->
              </td>
            </tr>
          </table>
          <!--[if mso]></td></tr></table><![endif]-->
        </td>
      </tr>
    </table>
  </body>
</html>`;

  return { subject, html };
}

// The production feed supplies these values; no access to Hugo source files is needed.
export function renderFeedEmail(item: FeedItem): NewsletterEmailContent {
  const summary = item.summary.replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim();
  return renderNewsletterEmail({
    title: item.title || "New review",
    url: item.link,
    summary: summary.length > 300 ? `${summary.slice(0, 300)}…` : summary,
  });
}

// Add the per-recipient Ownlist footer inside the branded layout. Manual HTML
// campaigns still receive the footer, inside </body> when using a full document.
export function emailDocument(html: string, footer = ""): string {
  if (footer) {
    if (html.includes("<!-- ownlist-footer -->")) {
      html = html.replace("<!-- ownlist-footer -->", () => footer);
    } else if (/<\/body\s*>/i.test(html)) {
      html = html.replace(/<\/body\s*>/i, (closingTag) => footer + closingTag);
    } else {
      html += footer;
    }
  }
  if (/<html[\s>]/i.test(html)) return html;
  return `<!doctype html><html><head><meta charset="utf-8"></head><body>${html}</body></html>`;
}
