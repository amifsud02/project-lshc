'use client'

import { useRouter } from 'next/navigation'
import { useState } from 'react'
import { Lock } from 'lucide-react'
import { QuantityStepper } from '@/components/Shop/OptionControls'
import { CURRENCY, toGaItem, trackEvent } from '@/lib/analytics/gtag'
import { MAX_QUANTITY, useCart } from '@/lib/shop/cart'
import { formatPrice } from '@/lib/shop/types'
import type { TicketProduct } from '@/lib/events/types'

/** Picks how many of each kind of ticket, then goes to the cart (when tickets ask questions) or to checkout. */
export default function TicketPicker({ product }: { product: TicketProduct }) {
  const addItem = useCart((s) => s.addItem)
  const router = useRouter()
  const { options, questions } = product
  const onSale = options.filter((o) => o.left === undefined || o.left > 0)
  // With a single kind of ticket there's nothing to choose but the number, so start at one.
  const [counts, setCounts] = useState<Record<string, number>>(options.length === 1 ? { [options[0].name]: 1 } : {})
  const [error, setError] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)

  const picked = onSale.map((o) => ({ ...o, count: counts[o.name] ?? 0 })).filter((o) => o.count > 0)
  const total = picked.reduce((sum, o) => sum + o.price * o.count, 0)

  const onBuy = () => {
    if (!picked.length) {
      setError('Choose at least one ticket.')
      return
    }
    setBusy(true)
    for (const o of picked) {
      addItem({
        productId: product.id,
        productSlug: product.slug,
        productTitle: product.title,
        productType: 'ticket',
        imageUrl: product.imageUrl,
        unitPrice: o.price,
        quantity: o.count,
        ...(o.variantId ? { variantId: o.variantId, variantTitle: o.name } : {}),
        unitTemplates: [{ productId: product.id, productTitle: product.title, customFields: questions }],
      })
    }
    const items = picked.map((o) => toGaItem({ id: product.id, title: `${product.title} (${o.name})`, type: 'ticket', price: o.price, quantity: o.count }))
    trackEvent('add_to_cart', { currency: CURRENCY, value: total / 100, items })
    router.push(questions.length ? '/cart' : '/checkout')
  }

  return (
    <div className="ticket-picker">
      <ul className="ticket-picker__options">
        {options.map((o) => {
          const soldOut = o.left === 0
          return (
            <li key={o.variantId ?? o.name} className="ticket-picker__option">
              <div>
                <p className="ticket-picker__name">{o.name}</p>
                <p className="ticket-picker__price">
                  {o.price ? formatPrice(o.price) : 'Free'}
                  {o.left !== undefined && o.left > 0 && o.left <= 10 ? <span className="ticket-picker__left"> · {o.left} left</span> : null}
                </p>
              </div>
              {soldOut ? (
                <span className="badge badge--muted">Sold out</span>
              ) : (
                <QuantityStepper
                  label={`${o.name} tickets`}
                  value={counts[o.name] ?? 0}
                  min={0}
                  max={Math.min(MAX_QUANTITY, o.left ?? MAX_QUANTITY)}
                  onChange={(n) => {
                    setCounts((prev) => ({ ...prev, [o.name]: n }))
                    setError(null)
                  }}
                />
              )}
            </li>
          )
        })}
      </ul>
      {questions.length ? <p className="ticket-picker__hint">Next we&apos;ll ask for: {questions.map((q) => q.label.toLowerCase()).join(', ')}.</p> : null}
      {error ? (
        <p role="alert" className="alert alert--error">
          {error}
        </p>
      ) : null}
      <button type="button" className="btn btn--block" onClick={onBuy} disabled={busy}>
        {busy ? (
          'One moment…'
        ) : (
          <>
            {total ? `Buy tickets · ${formatPrice(total)}` : 'Buy tickets'}
          </>
        )}
      </button>
      <p className="ticket-picker__secure">
        <Lock size={13} aria-hidden /> Secure payment by Stripe. Your tickets are confirmed by email.
      </p>
    </div>
  )
}
