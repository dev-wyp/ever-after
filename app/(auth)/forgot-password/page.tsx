import Link from "next/link";
import { AuthForm } from "@/components/auth/auth-form";
import { forgotPasswordAction } from "@/app/auth/actions";

export default function ForgotPasswordPage() {
  return (
    <>
      <p className="eyebrow">Account recovery</p>
      <h1 className="auth-title">A way back in.</h1>
      <AuthForm mode="forgot" action={forgotPasswordAction} />
      <p className="auth-switch"><Link href="/login">Return to sign in</Link></p>
    </>
  );
}
