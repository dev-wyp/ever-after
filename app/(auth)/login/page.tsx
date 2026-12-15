import Link from "next/link";
import { AuthForm } from "@/components/auth/auth-form";
import { loginAction } from "@/app/auth/actions";

export default function LoginPage() {
  return (
    <>
      <p className="eyebrow">Welcome back</p>
      <h1 className="auth-title">Your story, continued.</h1>
      <AuthForm mode="login" action={loginAction} />
      <p className="auth-switch">
        New to Ever After? <Link href="/register">Create an account</Link>
      </p>
    </>
  );
}
