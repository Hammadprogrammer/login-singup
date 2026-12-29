import { notFound } from "next/navigation";

// Identity verification (KYC) is hidden from the storefront. The flow lives in
// component/kyc/KycFlow.tsx; render <KycFlow /> here again to re-enable it.
export default function KycPage() {
  notFound();
}
