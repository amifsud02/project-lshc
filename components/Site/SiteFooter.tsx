import Footer from '@/components/Footer/Footer'
import { getFooterGlobal, getHeaderGlobal } from '@/lib/utils/payload/globals'

export default async function SiteFooter() {
  const [data, header] = await Promise.all([getFooterGlobal(), getHeaderGlobal()])
  const sections = header.navItems.map(({ label, href, newTab }) => ({ label, href, newTab }))
  return <Footer data={data} sections={sections} />
}
