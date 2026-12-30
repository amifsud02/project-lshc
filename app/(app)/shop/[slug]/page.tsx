import Link from 'next/link'
import { notFound, redirect } from 'next/navigation'
import { RichText } from '@payloadcms/richtext-lexical/react'
import { Check, Home, ChevronRight, Lock, ShieldCheck, Store, Truck } from 'lucide-react'
import PageHeader from '@/components/PageHeader/PageHeader'
import AddToCartButton from '@/components/Shop/AddToCartButton'
import ProductGallery from '@/components/Shop/ProductGallery'
import BuyMembershipForm from '@/components/Shop/BuyMembershipForm'
import { Badge } from '@/components/ui/badge'
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from '@/components/ui/breadcrumb'
import { Separator } from '@/components/ui/separator'
import { getMembrsPlan, includedProductField, serviceFeeCents } from '@/lib/membrs/client'
import { checkMembrsCompatibility } from '@/lib/membrs/compatibility'
import { getProductBySlug } from '@/lib/shop/products'
import { requireShopCatalogueAccess } from '@/lib/shop/access'
import { formatPrice, type CustomFieldDef } from '@/lib/shop/types'
import { orList } from '@/lib/shop/units'
import type { Metadata, ResolvingMetadata } from 'next'
import TrackEvent from '@/components/Analytics/TrackEvent'
import JsonLd from '@/components/Seo/JsonLd'
import { CURRENCY, toGaItem } from '@/lib/analytics/gtag'
import { seoDescription, seoImage, seoTitle, seoTitleText } from '@/lib/seo/meta'
import { paths } from '@/lib/seo/site'
import { breadcrumbJsonLd, productJsonLd } from '@/lib/seo/structuredData'
import { siteOpenGraph } from '@/lib/utils/metadata'
import { getStoreRules } from '@/lib/shop/storeRules'
import { matchZone } from '@/lib/shop/pricing'
import { priceLabel } from '@/lib/shop/variants'

export const revalidate = 60

// Nothing is pre-built; each page renders on its first visit and is then cached (see `revalidate`).
export function generateStaticParams() {
  return []
}

type Params = Promise<{ slug: string }>

export async function generateMetadata({ params }: { params: Params }, parent: ResolvingMetadata): Promise<Metadata> {
  await requireShopCatalogueAccess()
  const { slug } = await params
  const product = await getProductBySlug(slug)
  if (!product) return { title: 'Product not found' }
  const description = seoDescription(product.meta)
  const image = seoImage(product.meta, product.imageUrl)
  return {
    title: seoTitle(product.meta, `${product.title} — Shop`),
    description,
    alternates: { canonical: paths.product(product.slug) },
    openGraph: await siteOpenGraph(parent, {
      title: seoTitleText(product.meta, product.title),
      description,
      url: paths.product(product.slug),
      ...(image ? { images: [image] } : {}),
    }),
  }
}

export default async function ProductPage({ params }: { params: Params }) {
  await requireShopCatalogueAccess()
  const { slug } = await params
  const product = await getProductBySlug(slug)
  if (product?.type === 'ticket') redirect(`/tickets/${product.slug}`)
  if (!product || !product.active) notFound()

  const included = product.unitTemplates.filter((t) => t.productId !== product.id)
  const rules = await getStoreRules()
  // How a buyer in the store's own country gets it, as offered at checkout.
  const methods = matchZone(rules.zones, rules.defaultCountry)?.methods ?? []
  const taxNote = !rules.tax ? '' : rules.tax.inclusive ? ' · VAT incl.' : ' + VAT'

  // Products that come with a Rypple plan (e.g. a merchandise pack) need a pick per member,
  // unless one of our included products already asks for it (e.g. a T-shirt size).
  let memberFields: CustomFieldDef[] = []
  let serviceFee = 0
  const planId = product.type === 'membership' ? product.membership?.membrsPlanId : undefined
  if (planId) {
    try {
      const plan = await getMembrsPlan(planId, revalidate)
      memberFields = checkMembrsCompatibility(product, plan).pickers.map(includedProductField)
      serviceFee = plan ? serviceFeeCents(plan) : 0
    } catch (err) {
      console.error('[membrs] failed to load plan for product page', err)
    }
  }

  const gaItem = toGaItem({ id: product.id, title: product.title, type: product.type, price: product.price })

  return (
    <>
      <JsonLd
        data={[
          productJsonLd({
            path: paths.product(product.slug),
            name: product.title,
            description: seoDescription(product.meta),
            image: product.imageUrl,
            price: product.price,
            currency: CURRENCY,
            inStock: product.active,
          }),
          breadcrumbJsonLd([
            ['Shop', '/shop'],
            [product.title, paths.product(product.slug)],
          ]),
        ]}
      />
      <TrackEvent name="view_item" params={{ currency: CURRENCY, value: gaItem.price, items: [gaItem] }} />
      <PageHeader pageName={product.title} asHeading />
      <section className="parent">
        <div className="flex flex-col gap-6 lg:gap-8">
          <Breadcrumb>
            <BreadcrumbList>
              <BreadcrumbItem>
                <BreadcrumbLink render={<Link href="/" />}>
                  <Home className="size-4" />
                  <span className="sr-only">Home</span>
                </BreadcrumbLink>
              </BreadcrumbItem>
              <BreadcrumbSeparator>
                <ChevronRight className="size-4" />
              </BreadcrumbSeparator>
              <BreadcrumbItem>
                <BreadcrumbLink render={<Link href="/shop" />}>Shop</BreadcrumbLink>
              </BreadcrumbItem>
              <BreadcrumbSeparator>
                <ChevronRight className="size-4" />
              </BreadcrumbSeparator>
              <BreadcrumbItem>
                <BreadcrumbPage>{product.title}</BreadcrumbPage>
              </BreadcrumbItem>
            </BreadcrumbList>
          </Breadcrumb>

          <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-12 lg:gap-10">
            <div className="lg:col-span-7">
              <ProductGallery
                images={[product.imageUrl, ...product.gallery].filter((url): url is string => Boolean(url))}
                title={product.title}
              />
            </div>

            <div className="lg:col-span-5">
              <div className="sticky top-8 flex flex-col gap-6 border bg-card p-6 md:p-8">
                <div className="flex flex-col gap-3">
                  <Badge variant="secondary" className="w-fit px-3 py-0.5">
                    {product.type === 'membership'
                      ? `Membership ${product.membership?.season ?? ''}`.trim()
                      : product.type === 'bundle'
                        ? 'Club bundle'
                        : 'Club item'}
                  </Badge>
                  <h2 className="text-2xl font-semibold tracking-tight md:text-3xl">
                    {product.title}
                  </h2>
                  <div className="flex items-baseline gap-3">
                    <span className="text-3xl font-semibold">{priceLabel(product.variants, product.price, formatPrice)}</span>
                    {(serviceFee > 0 || taxNote) && (
                      <span className="text-sm text-muted-foreground">
                        {serviceFee > 0 ? `+ ${formatPrice(serviceFee)} platform fee${taxNote}` : taxNote.replace(/^ · /, '')}
                      </span>
                    )}
                  </div>
                </div>

                {product.description ? (
                  <div className="text-base leading-relaxed text-muted-foreground [&_a]:text-primary [&_a]:underline [&_li]:mb-1 [&_ol]:list-decimal [&_ol]:pl-5 [&_p]:mb-3 [&_ul]:list-disc [&_ul]:pl-5">
                    <RichText data={product.description as any} />
                  </div>
                ) : null}

                {product.type !== 'single' && included.length > 0 && (
                  <div className="flex flex-col gap-3 bg-muted/60 p-4">
                    <p className="text-sm font-semibold text-foreground">What&apos;s included</p>
                    <ul className="flex flex-col gap-2">
                      {included.map((t, i) => (
                        <li key={i} className="flex items-center gap-2 text-sm text-foreground">
                          <Check className="size-4 shrink-0 text-primary" />
                          {t.choices ? `Your choice of ${orList(t.choices.map((c) => c.productTitle))}` : t.productTitle}
                        </li>
                      ))}
                    </ul>
                  </div>
                )}

                <Separator />

                {product.type === 'membership' ? (
                  <BuyMembershipForm product={product} memberFields={memberFields} serviceFee={serviceFee} />
                ) : (
                  <AddToCartButton product={product} />
                )}

                {product.type !== 'membership' && (
                  <ul className="flex flex-col gap-2 bg-muted/60 p-4 text-sm">
                    {methods.map((m) => {
                      const Icon = m.kind === 'local_pickup' ? Store : Truck
                      const price =
                        m.kind === 'free_shipping'
                          ? m.requires === 'none'
                            ? 'Free'
                            : m.requires === 'coupon'
                              ? 'Free with a coupon'
                              : `Free over ${formatPrice(m.minAmount)}`
                          : m.cost || (m.kind === 'flat_rate' && m.perItem)
                            ? formatPrice(m.cost + (m.kind === 'flat_rate' ? m.perItem : 0))
                            : 'Free'
                      const details = m.kind === 'free_shipping' ? '' : m.details
                      return (
                        <li key={m.id} className="flex items-start gap-3">
                          <Icon className="mt-0.5 size-4 shrink-0 text-primary" />
                          <span>
                            <strong className="font-semibold">
                              {m.title} · {price}
                            </strong>
                            {details ? ` · ${details}` : ''}
                          </span>
                        </li>
                      )
                    })}
                  </ul>
                )}

                <div className="flex flex-col gap-3">
                  <div className="flex items-center gap-3">
                    <Lock className="size-4 text-muted-foreground" />
                    <span className="text-sm font-medium">
                      {product.type === 'membership' ? 'Secure payment through Rypple' : 'Secure payment by Stripe'}
                    </span>
                  </div>
                  <div className="flex items-center gap-3">
                    <ShieldCheck className="size-4 text-muted-foreground" />
                    <span className="text-sm font-medium">Receipt sent to your email</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  )
}
