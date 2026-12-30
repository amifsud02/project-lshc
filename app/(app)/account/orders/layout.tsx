import { requireCheckoutAccess } from '@/lib/shop/access'

export default async function ShopGateLayout({ children }: { children: React.ReactNode }) {
  await requireCheckoutAccess()
  return children
}
