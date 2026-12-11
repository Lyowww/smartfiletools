/** The email that carries a sign-in code. Pure, so it can be tested and reused. */
export type MailLocale = "en" | "ru" | "hy";

const TEXT: Record<MailLocale, { subject: (c: string) => string; title: string; intro: string; expires: string; ignore: string }> = {
  en: {
    subject: (c) => `Your SmartFileTools code: ${c}`,
    title: "Your sign-in code",
    intro: "Enter this code on the page where you asked to sign in:",
    expires: "It expires soon and works only once.",
    ignore: "If you didn't ask for it, just ignore this email. Nobody can sign in without the code.",
  },
  ru: {
    subject: (c) => `Ваш код SmartFileTools: ${c}`,
    title: "Ваш код для входа",
    intro: "Введите этот код на странице, где вы запросили вход:",
    expires: "Он скоро истечёт и работает только один раз.",
    ignore: "Если вы его не запрашивали, просто проигнорируйте письмо. Без кода войти нельзя.",
  },
  hy: {
    subject: (c) => `Ձեր SmartFileTools կոդը՝ ${c}`,
    title: "Ձեր մուտքի կոդը",
    intro: "Մուտքագրեք այս կոդը այն էջում, որտեղ խնդրել եք մուտք.",
    expires: "Այն շուտով ժամկետանց կլինի և աշխատում է միայն մեկ անգամ։",
    ignore: "Եթե չեք խնդրել, պարզապես անտեսեք նամակը։ Առանց կոդի մուտք հնարավոր չէ։",
  },
};

export function otpMail(code: string, locale: MailLocale): { subject: string; html: string; text: string } {
  const t = TEXT[locale] ?? TEXT.en;
  const spaced = code.length === 6 ? `${code.slice(0, 3)} ${code.slice(3)}` : code;
  return {
    subject: t.subject(code),
    text: `${t.title}\n\n${t.intro}\n\n${spaced}\n\n${t.expires}\n${t.ignore}\n\nSmartFileTools`,
    html: `<!doctype html><html><body style="margin:0;background:#e9e9ec;font-family:system-ui,-apple-system,Segoe UI,sans-serif"><div style="max-width:440px;margin:32px auto;background:#fff;border-radius:16px;padding:32px;color:#111116"><p style="margin:0 0 4px;font-size:13px;color:#55555f">SmartFileTools</p><h1 style="margin:0 0 16px;font-size:20px">${t.title}</h1><p style="margin:0 0 16px;font-size:15px;line-height:1.5">${t.intro}</p><p style="margin:0 0 20px;padding:16px;text-align:center;font-size:34px;font-weight:700;letter-spacing:8px;background:#efeffb;border-radius:12px">${spaced}</p><p style="margin:0 0 8px;font-size:13px;color:#55555f">${t.expires}</p><p style="margin:0;font-size:13px;color:#55555f">${t.ignore}</p></div></body></html>`,
  };
}

/** Simple abuse limits: how many codes one address or one visitor may request. */
export const OTP_LIMITS = { perEmailGapSeconds: 30, perEmailPerHour: 6, perIpPerHour: 25 } as const;

export function otpAllowed(input: { lastForEmailAgeSeconds: number | null; emailInHour: number; ipInHour: number }): "ok" | "wait" | "limit" {
  if (input.lastForEmailAgeSeconds !== null && input.lastForEmailAgeSeconds < OTP_LIMITS.perEmailGapSeconds) return "wait";
  if (input.emailInHour >= OTP_LIMITS.perEmailPerHour || input.ipInHour >= OTP_LIMITS.perIpPerHour) return "limit";
  return "ok";
}

export const EMAIL_SHAPE = /^[^\s@]{1,64}@[^\s@]{1,255}\.[^\s@]{2,}$/;
