import type { ReactNode } from 'react';
import Link from 'next/link';
import { Header } from '@/components/Header';
import { Footer } from '@/components/Footer';

const LINKS = [
  ['/terms', 'Terms & Conditions'],
  ['/refund-policy', 'Refund & Return Policy'],
  ['/delivery-policy', 'Delivery Policy'],
] as const;

export function PolicyPage({ current, children }: { current: string; children: ReactNode }) {
  return (
    <>
      <Header />
      <main className="bg-brand-surface px-6 py-10 md:px-12 md:py-16">
        <div className="mx-auto max-w-3xl">
          <div className="mb-6 flex flex-wrap gap-2">
            {LINKS.map(([href, label]) => (
              <Link
                key={href}
                href={href}
                className={`rounded-full border px-4 py-1.5 text-[13px] font-semibold ${
                  href === current
                    ? 'border-brand bg-brand text-white'
                    : 'border-brand-border bg-white text-ink-muted hover:border-brand/50'
                }`}
              >
                {label}
              </Link>
            ))}
          </div>
          <div className="rounded-2xl border border-brand-border bg-white p-6 md:p-10">{children}</div>
        </div>
      </main>
      <Footer />
    </>
  );
}
