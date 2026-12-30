import PageHeader from '@/components/PageHeader/PageHeader'
import { canViewShop } from '@/lib/shop/access'
import { getStoreRules } from '@/lib/shop/storeRules'
import CartView from './CartView'

export const metadata = { title: 'Cart' }

export default async function CartPage() {
  const [rules, shopOpen] = await Promise.all([getStoreRules(), canViewShop()])
  return (
    <>
      <PageHeader pageName="Cart" />
      <section className="parent">
        <CartView rules={rules} shopOpen={shopOpen} />
      </section>
    </>
  )
}
