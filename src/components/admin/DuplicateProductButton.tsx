'use client';

import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { LuCopy, LuLoader } from 'react-icons/lu';
import { createClient } from '@/lib/supabase/client';

export function DuplicateProductButton({ productId }: { productId: string }) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);

  const handleDuplicate = async () => {
    setBusy(true);
    const supabase = createClient();
    const { data: newId, error } = await supabase.rpc('duplicate_product', { source_id: productId });
    if (error || !newId) {
      setBusy(false);
      alert(`Could not duplicate product. ${error?.message ?? ''}`);
      return;
    }
    router.push(`/admin/products/${newId}/edit`);
    router.refresh();
  };

  return (
    <button
      type="button"
      onClick={handleDuplicate}
      disabled={busy}
      aria-label="Duplicate"
      title="Duplicate"
      className="rounded-lg p-1.5 text-ink-light hover:bg-brand-tint disabled:opacity-60"
    >
      {busy ? <LuLoader size={18} className="animate-spin" /> : <LuCopy size={18} />}
    </button>
  );
}
