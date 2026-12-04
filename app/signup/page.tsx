import { pageMetadata } from "@/lib/seo";
import { AuthForm } from "@/components/page/AuthForm";
import { AuthLayout } from "@/components/page/AuthLayout";

export const metadata = pageMetadata("/signup");

export default function SignupPage() {
  return (
    <AuthLayout>
      <AuthForm mode="signup" />
    </AuthLayout>
  );
}
