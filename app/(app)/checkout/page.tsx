import PageHeader from '@/components/PageHeader/PageHeader'
import { getCurrentUser } from '@/lib/auth/server'
import { getGeneralGlobal } from '@/lib/utils/payload/globals'
import { canViewShop } from '@/lib/shop/access'
import { getStoreRules } from '@/lib/shop/storeRules'
import CheckoutView from './CheckoutView'

export const metadata = { title: 'Checkout' }

export default async function CheckoutPage() {
  const [user, { shop }, rules, shopOpen] = await Promise.all([getCurrentUser(), getGeneralGlobal(), getStoreRules(), canViewShop()])
  return (
    <>
      <PageHeader pageName="Checkout" />
      <section className="parent">
        <CheckoutView
          shop={shop}
          rules={rules}
          shopOpen={shopOpen}
          defaults={{
            email: user?.email ?? '',
            firstName: user?.firstName ?? '',
            lastName: user?.lastName ?? '',
            phone: user?.phone ?? '',
          }}
        />
      </section>
    </>
  )
}
