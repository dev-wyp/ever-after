import { AuthForm } from "@/components/auth/auth-form";
import { resetPasswordAction } from "@/app/auth/actions";

export default function ResetPasswordPage() {
  return (
    <>
      <p className="eyebrow">Account recovery</p>
      <h1 className="auth-title">Choose a new password.</h1>
      <AuthForm mode="reset" action={resetPasswordAction} />
    </>
  );
}
