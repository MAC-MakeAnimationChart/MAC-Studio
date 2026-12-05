import { AuthLayout } from "@/components/page/AuthLayout";
import { ResetPasswordForm } from "@/components/reset-password-form";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata("/reset-password");

export default function ResetPasswordPage() {
  return (
    <AuthLayout>
      <ResetPasswordForm />
    </AuthLayout>
  );
}
