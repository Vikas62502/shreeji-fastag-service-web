export const LANGUAGES = [
  { code: "en", nativeName: "English", englishName: "English", dir: "ltr" },
  { code: "hi", nativeName: "हिन्दी", englishName: "Hindi", dir: "ltr" },
  { code: "gu", nativeName: "ગુજરાતી", englishName: "Gujarati", dir: "ltr" },
  { code: "mr", nativeName: "मराठी", englishName: "Marathi", dir: "ltr" },
  { code: "bn", nativeName: "বাংলা", englishName: "Bengali", dir: "ltr" },
  { code: "ta", nativeName: "தமிழ்", englishName: "Tamil", dir: "ltr" },
  { code: "te", nativeName: "తెలుగు", englishName: "Telugu", dir: "ltr" },
  { code: "kn", nativeName: "ಕನ್ನಡ", englishName: "Kannada", dir: "ltr" },
  { code: "ml", nativeName: "മലയാളം", englishName: "Malayalam", dir: "ltr" },
  { code: "pa", nativeName: "ਪੰਜਾਬੀ", englishName: "Punjabi", dir: "ltr" },
  { code: "or", nativeName: "ଓଡ଼ିଆ", englishName: "Odia", dir: "ltr" },
  { code: "as", nativeName: "অসমীয়া", englishName: "Assamese", dir: "ltr" },
  { code: "ur", nativeName: "اردو", englishName: "Urdu", dir: "rtl" },
  { code: "ne", nativeName: "नेपाली", englishName: "Nepali", dir: "ltr" },
  { code: "kok", nativeName: "कोंकणी", englishName: "Konkani", dir: "ltr" },
  { code: "mai", nativeName: "मैथिली", englishName: "Maithili", dir: "ltr" },
  { code: "sa", nativeName: "संस्कृतम्", englishName: "Sanskrit", dir: "ltr" },
  { code: "sd", nativeName: "سنڌي", englishName: "Sindhi", dir: "rtl" },
  { code: "ks", nativeName: "کٲشُر", englishName: "Kashmiri", dir: "rtl" },
  { code: "doi", nativeName: "डोगरी", englishName: "Dogri", dir: "ltr" },
  { code: "mni", nativeName: "মৈতৈলোন্", englishName: "Manipuri", dir: "ltr" },
  { code: "brx", nativeName: "बड़ो", englishName: "Bodo", dir: "ltr" },
  { code: "sat", nativeName: "ᱥᱟᱱᱛᱟᱲᱤ", englishName: "Santali", dir: "ltr" },
] as const;

export type Lang = (typeof LANGUAGES)[number]["code"];

export const DEFAULT_LANG: Lang = "en";
export const LANG_STORAGE_KEY = "shreeji-lang";

export function isLang(value: string | null | undefined): value is Lang {
  return LANGUAGES.some((language) => language.code === value);
}

export function detectLang(saved: string | null, browserLanguage: string): Lang {
  if (isLang(saved)) return saved;
  const normalized = browserLanguage.toLowerCase();
  const exact = LANGUAGES.find((language) => normalized === language.code || normalized.startsWith(`${language.code}-`));
  return exact?.code ?? DEFAULT_LANG;
}
