import { Suspense } from 'react';
import { Header } from '@/components/Header';
import { Footer } from '@/components/Footer';
import { ProductListing } from '@/components/ProductListing';
import { getActiveProducts, groupRelatedProducts } from '@/lib/queries';

export const revalidate = 60;

export const metadata = {
  title: 'Cleaning Products — Reclaim',
};

export default async function ShopPage() {
  const products = groupRelatedProducts(await getActiveProducts());
  const cleaning = products.filter((p) => p.category.section.slug === 'cleaning');

  return (
    <>
      <Header />
      <Suspense fallback={null}>
        <ProductListing title="Cleaning Products" active="cleaning" products={cleaning} />
      </Suspense>
      <Footer />
    </>
  );
}
