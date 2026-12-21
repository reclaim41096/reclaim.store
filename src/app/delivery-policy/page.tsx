import { PolicyPage } from '@/components/PolicyPage';
import { DeliveryPolicy } from '@/components/PolicyDocs';

export const metadata = { title: 'Delivery Policy | Reclaim' };

export default function DeliveryPolicyPage() {
  return (
    <PolicyPage current="/delivery-policy">
      <DeliveryPolicy />
    </PolicyPage>
  );
}
