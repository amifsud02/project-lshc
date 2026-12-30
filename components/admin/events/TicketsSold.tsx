import type { CSSProperties } from 'react'
import type { UIFieldServerComponent } from 'payload'
import { hasRole } from '@/lib/auth/roles'
import { idOf } from '@/lib/shop/orderSummary'
import { summarizeOrderFor } from '@/lib/shop/orderQuestions'
import { formatPrice } from '@/lib/shop/types'

const cell: CSSProperties = { padding: '8px 12px 8px 0', verticalAlign: 'top', textAlign: 'left' }
const muted: CSSProperties = { color: 'var(--theme-elevation-500)' }

/**
 * The door list: every paid ticket for this event, with the buyer and their answers. Only for
 * staff who may see orders.
 */
export const TicketsSold: UIFieldServerComponent = async ({ id, payload, user }) => {
  if (!id || !hasRole(user, 'admin', 'shop-manager')) return null
  const { docs } = await payload.find({
    collection: 'orders',
    where: { and: [{ 'items.event': { equals: id } }, { status: { in: ['paid', 'ready', 'shipped', 'fulfilled'] } }] },
    depth: 0,
    limit: 2000,
    pagination: false,
    sort: 'customerName',
  })
  const rows = await Promise.all(
    docs.map(async (order) => {
      const lines = (order.items ?? []).filter((line) => idOf(line.event) === String(id))
      return { order, lines, summary: await summarizeOrderFor(payload, lines) }
    }),
  )
  const count = rows.reduce((sum, r) => sum + r.lines.length, 0)
  const takings = rows.reduce((sum, r) => sum + r.lines.reduce((s, l) => s + (l.unitPrice ?? 0), 0), 0)
  const kinds = new Map<string, number>()
  for (const r of rows) for (const l of r.lines) kinds.set(l.variantTitle || 'Ticket', (kinds.get(l.variantTitle || 'Ticket') ?? 0) + 1)

  return (
    <div style={{ marginTop: 8 }}>
      <h4 style={{ margin: '0 0 4px' }}>Tickets sold: {count}</h4>
      {count === 0 ? (
        <p style={muted}>Buyers are listed here once they have paid.</p>
      ) : (
        <>
          <p style={muted}>
            {[...kinds].map(([kind, n]) => `${n} × ${kind}`).join(', ')} · {formatPrice(takings)} before discounts
          </p>
          <table style={{ width: '100%', borderCollapse: 'collapse' }}>
            <thead>
              <tr>
                {['Buyer', 'Tickets', 'Order'].map((h) => (
                  <th key={h} style={{ ...cell, ...muted, fontWeight: 400 }}>
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {rows.map(({ order, lines, summary }) => (
                <tr key={order.id} style={{ borderTop: '1px solid var(--theme-elevation-100)' }}>
                  <td style={cell}>
                    {order.customerName || order.customerEmail}
                    <div style={muted}>{[order.customerEmail, order.customerPhone].filter(Boolean).join(' · ')}</div>
                  </td>
                  <td style={cell}>
                    {summary.lines.map((line, i) => (
                      <div key={i}>
                        {lines[i]?.variantTitle || 'Ticket'}
                        {line.answers.length ? <span style={muted}> · {line.answers.map((a) => `${a.label}: ${a.value}`).join(', ')}</span> : null}
                      </div>
                    ))}
                  </td>
                  <td style={cell}>
                    <a href={`/admin/collections/orders/${order.id}`}>{order.orderNumber}</a>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </>
      )}
    </div>
  )
}
