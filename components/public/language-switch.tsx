"use client";

type Language = "en" | "my";

export function LanguageSwitch({
  language,
  label,
  onChange,
}: {
  language: Language;
  label: string;
  onChange: (language: Language) => void;
}) {
  return (
    <div className="language-switch public-language" aria-label={label}>
      <button
        type="button"
        aria-pressed={language === "en"}
        onClick={() => onChange("en")}
      >
        EN
      </button>
      <span aria-hidden="true">·</span>
      <button
        type="button"
        aria-pressed={language === "my"}
        onClick={() => onChange("my")}
      >
        MY
      </button>
    </div>
  );
}

export type PublicLanguage = Language;
