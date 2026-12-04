import { pageMetadata } from "@/lib/seo";
import { AuthForm } from "@/components/page/AuthForm";
import { AuthLayout } from "@/components/page/AuthLayout";

export const metadata = pageMetadata("/login");

export default function LoginPage() {
  return (
    <AuthLayout>
      <AuthForm mode="login" />
    </AuthLayout>
  );
}
