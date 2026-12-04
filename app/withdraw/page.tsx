import { AuthLayout } from "@/components/page/AuthLayout";
import { WithdrawForm } from "@/components/withdraw-form";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata("/withdraw");

export default function WithdrawPage() {
  return (
    <AuthLayout>
      <WithdrawForm />
    </AuthLayout>
  );
}
