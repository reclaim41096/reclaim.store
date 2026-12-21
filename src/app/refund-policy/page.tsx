import { PolicyPage } from '@/components/PolicyPage';
import { RefundPolicy } from '@/components/PolicyDocs';

export const metadata = { title: 'Refund & Return Policy | Reclaim' };

export default function RefundPolicyPage() {
  return (
    <PolicyPage current="/refund-policy">
      <RefundPolicy />
    </PolicyPage>
  );
}
