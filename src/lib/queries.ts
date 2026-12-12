import { createClient } from '@/lib/supabase/server';

export type ProductSummary = {
  id: string;
  slug: string;
  name: string;
  base_price: number;
  status: 'active' | 'draft' | 'out_of_stock';
  cover_image_url: string | null;
  category: { slug: string; name: string; position?: number; section: { slug: string; name: string } };
  variant_count: number;
  price_range: { min: number; max: number } | null;
  price_unit: string | null;
};

export async function getSectionsWithCategories() {
  const supabase = createClient();
  const { data: sections } = await supabase
    .from('sections')
    .select('id, slug, name, position, categories(id, slug, name, description, position)')
    .order('position');

  return (sections ?? []).map((s) => ({
    ...s,
    categories: (s.categories ?? []).sort((a, b) => a.position - b.position),
  }));
}

export async function getActiveProducts(sectionSlug?: string) {
  const supabase = createClient();
  let query = supabase
    .from('products')
    .select(
      `id, slug, name, base_price, status, cover_image_url,
       category:categories!inner(slug, name, position, section:sections!inner(slug, name)),
       product_variants(id, price, price_unit)`,
    )
    .in('status', ['active', 'out_of_stock']);

  if (sectionSlug) {
    query = query.eq('category.section.slug', sectionSlug);
  }

  const { data } = await query;

  return (data ?? []).map((p: any) => {
    const variants = p.product_variants ?? [];
    const prices: number[] = variants.map((v: any) => Number(v.price));
    const units = new Set(variants.map((v: any) => v.price_unit).filter(Boolean));
    return {
      id: p.id,
      slug: p.slug,
      name: p.name,
      base_price: Number(p.base_price),
      status: p.status,
      cover_image_url: p.cover_image_url ?? null,
      category: p.category,
      variant_count: prices.length,
      price_range: prices.length ? { min: Math.min(...prices), max: Math.max(...prices) } : null,
      price_unit: units.size === 1 ? ([...units][0] as string) : null,
    } satisfies ProductSummary;
  });
}

export async function getProductBySlug(slug: string) {
  const supabase = createClient();
  const { data: product } = await supabase
    .from('products')
    .select(
      `*, category:categories(slug, name, section:sections(slug, name)),
       product_images(url, position),
       product_options(id, name, position, product_option_values(id, value, position)),
       product_variants(id, sku, price, stock, image_url, price_unit, variant_option_values(option_value_id))`,
    )
    .eq('slug', slug)
    .neq('status', 'draft')
    .maybeSingle();

  return product;
}

export async function getRelatedProducts(categorySlug: string, excludeSlug: string, limit = 4) {
  const supabase = createClient();
  const { data } = await supabase
    .from('products')
    .select('id, slug, name, base_price, cover_image_url, category:categories!inner(slug)')
    .eq('category.slug', categorySlug)
    .neq('slug', excludeSlug)
    .neq('status', 'draft')
    .limit(limit);

  return data ?? [];
}

const SIZE_RE = /\s+(\d+(?:\.\d+)?)\s*(ML|LTR|L|G|KG)$/i;

function familyAndSize(name: string) {
  const m = name.match(SIZE_RE);
  if (!m) return { family: name.toLowerCase(), ml: 0 };
  const n = Number(m[1]);
  const unit = m[2].toUpperCase();
  return { family: name.replace(SIZE_RE, '').trim().toLowerCase(), ml: unit === 'ML' || unit === 'G' ? n : n * 1000 };
}

/** Listing order: by category, then product family together, sizes smallest to largest. */
export function groupRelatedProducts(products: ProductSummary[]): ProductSummary[] {
  return products
    .map((p) => ({ p, ...familyAndSize(p.name) }))
    .sort(
      (a, b) =>
        (a.p.category.position ?? 0) - (b.p.category.position ?? 0) ||
        a.p.category.slug.localeCompare(b.p.category.slug) ||
        a.family.localeCompare(b.family) ||
        a.ml - b.ml ||
        a.p.name.localeCompare(b.p.name),
    )
    .map((x) => x.p);
}
