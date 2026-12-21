import { PolicyPage } from '@/components/PolicyPage';
import { TermsAndConditions } from '@/components/PolicyDocs';

export const metadata = { title: 'Terms & Conditions | Reclaim' };

export default function TermsPage() {
  return (
    <PolicyPage current="/terms">
      <TermsAndConditions />
    </PolicyPage>
  );
}
