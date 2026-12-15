import Link from "next/link";
import { AuthForm } from "@/components/auth/auth-form";
import { registerAction } from "@/app/auth/actions";

export default function RegisterPage() {
  return (
    <>
      <p className="eyebrow">A world of your own</p>
      <h1 className="auth-title">Begin your story.</h1>
      <AuthForm mode="register" action={registerAction} />
      <p className="auth-switch">
        Already have an account? <Link href="/login">Sign in</Link>
      </p>
    </>
  );
}
