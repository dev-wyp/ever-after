"use client";

import Link from "next/link";
import { useActionState, useEffect, useState } from "react";
import Button from "@mui/material/Button";
import type { ActionState } from "@/lib/validation";
import { InlineError } from "@/components/system-notice";

type AuthMode = "login" | "register" | "forgot" | "reset";
type AuthAction = (state: ActionState, formData: FormData) => Promise<ActionState>;
type Language = "en" | "my";

const authCopy: Record<Language, Record<string, string>> = {
  en: {
    name: "Your name",
    email: "Email address",
    password: "Password",
    language: "Invitation language",
    login: "Sign in",
    register: "Create account",
    forgot: "Send recovery link",
    reset: "Update password",
    working: "Please wait…",
    forgotLink: "Forgot password?",
    invalid_credentials: "Email or password is incorrect.",
    validation: "Check the form fields and try again.",
    missing_config: "Supabase is not configured for this application.",
    site_url_required: "Set NEXT_PUBLIC_SITE_URL before using email links.",
    account_creation_failed: "Account creation failed. Check the email and try again.",
    recovery_failed: "This recovery link is invalid or has expired.",
    check_email: "If the address is eligible, an email with the next step has been sent.",
  },
  my: {
    name: "အမည်",
    email: "အီးမေးလ်လိပ်စာ",
    password: "စကားဝှက်",
    language: "ဖိတ်စာ ဘာသာစကား",
    login: "ဝင်ရောက်ရန်",
    register: "အကောင့်ဖွင့်ရန်",
    forgot: "ပြန်လည်ရယူရန် လင့်ခ်ပို့ရန်",
    reset: "စကားဝှက်ပြောင်းရန်",
    working: "ခဏစောင့်ပါ…",
    forgotLink: "စကားဝှက်မေ့နေပါသလား။",
    invalid_credentials: "အီးမေးလ် သို့မဟုတ် စကားဝှက် မှားယွင်းနေပါသည်။",
    validation: "အချက်အလက်များကို စစ်ဆေးပြီး ထပ်မံကြိုးစားပါ။",
    missing_config: "ဤအက်ပ်တွင် Supabase ကို မသတ်မှတ်ရသေးပါ။",
    site_url_required: "အီးမေးလ်လင့်ခ်များအတွက် NEXT_PUBLIC_SITE_URL ကို သတ်မှတ်ပါ။",
    account_creation_failed: "အကောင့်ဖွင့်၍ မရပါ။ အီးမေးလ်ကို စစ်ဆေးပြီး ထပ်ကြိုးစားပါ။",
    recovery_failed: "ပြန်လည်ရယူရန် လင့်ခ်သည် မမှန်ကန်တော့ပါ သို့မဟုတ် သက်တမ်းကုန်သွားပါသည်။",
    check_email: "ဆက်လက်လုပ်ဆောင်ရန် အီးမေးလ်ပို့ပြီးပါပြီ။",
  },
};

const initialState: ActionState = { status: "idle" };

export function AuthForm({ mode, action }: { mode: AuthMode; action: AuthAction }) {
  const [language, setLanguage] = useState<Language>("en");
  const [state, formAction, pending] = useActionState(action, initialState);
  const t = authCopy[language];
  const submitLabel = t[mode];

  useEffect(() => {
    const saved = window.localStorage.getItem("ever-after-language");
    if (saved === "en" || saved === "my") setLanguage(saved);
  }, []);

  const changeLanguage = (next: Language) => {
    setLanguage(next);
    window.localStorage.setItem("ever-after-language", next);
  };

  return (
    <form className="auth-form" action={formAction} noValidate>
      <div className="auth-language" role="group" aria-label={t.language}>
        <button type="button" aria-pressed={language === "en"} onClick={() => changeLanguage("en")}>EN</button>
        <span aria-hidden="true">/</span>
        <button type="button" aria-pressed={language === "my"} onClick={() => changeLanguage("my")}>မြန်မာ</button>
      </div>

      {mode === "register" && (
        <label>
          <span>{t.name}</span>
          <input name="full_name" autoComplete="name" required maxLength={120} />
        </label>
      )}
      {mode !== "reset" && (
        <label>
          <span>{t.email}</span>
          <input name="email" type="email" autoComplete="email" required maxLength={320} />
        </label>
      )}
      {(mode === "login" || mode === "register" || mode === "reset") && (
        <label>
          <span>{t.password}</span>
          <input
            name="password"
            type="password"
            autoComplete={mode === "login" ? "current-password" : "new-password"}
            required
            minLength={8}
            maxLength={128}
          />
        </label>
      )}
      {mode === "register" && (
        <input type="hidden" name="preferred_language" value={language} />
      )}
      {state.status === "error" && state.code && (
        <InlineError>{t[state.code] ?? t.validation}</InlineError>
      )}
      {state.status === "success" && state.code && (
        <p className="form-message form-message--success" role="status">
          {t[state.code] ?? t.check_email}
        </p>
      )}
      <Button type="submit" variant="contained" disabled={pending} className="premium-submit">
        {pending ? t.working : submitLabel}
      </Button>
      {mode === "login" && (
        <Link className="auth-forgot" href="/forgot-password">{t.forgotLink}</Link>
      )}
    </form>
  );
}
