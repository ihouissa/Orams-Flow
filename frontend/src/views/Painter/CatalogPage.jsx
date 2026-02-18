import { useState } from 'react'
import { Search, ShoppingCart, Plus, Minus, Send, AlertTriangle } from 'lucide-react'
import { useItems, useCategories } from '../../hooks/useItems'
import { useCreateOrder } from '../../hooks/useOrders'
import { useToast } from '../../components/Toast'

export default function CatalogPage() {
  const [search, setSearch] = useState('')
  const [categoryId, setCategoryId] = useState('')
  const [cart, setCart] = useState({}) // { item_id: { item, qty, note } }
  const [orderNote, setOrderNote] = useState('')
  const [showCart, setShowCart] = useState(false)

  const { data: itemsData, isLoading } = useItems({
    q: search || undefined,
    category_id: categoryId || undefined,
  })
  const { data: categories } = useCategories()
  const createOrder = useCreateOrder()
  const toast = useToast()

  const items = itemsData?.items || []
  const cartItems = Object.values(cart)
  const cartCount = cartItems.reduce((s, c) => s + c.qty, 0)

  function setQty(item, qty) {
    if (qty <= 0) {
      setCart((c) => { const n = { ...c }; delete n[item.id]; return n })
    } else {
      setCart((c) => ({ ...c, [item.id]: { ...(c[item.id] || { item, note: '' }), qty } }))
    }
  }

  function getQty(itemId) {
    return cart[itemId]?.qty || 0
  }

  async function submitOrder() {
    if (cartItems.length === 0) return
    try {
      await createOrder.mutateAsync({
        painter_note: orderNote || undefined,
        lines: cartItems.map(({ item, qty, note }) => ({
          item_id: item.id,
          requested_qty: qty,
          line_note: note || undefined,
        })),
      })
      setCart({})
      setOrderNote('')
      setShowCart(false)
      toast('Order submitted successfully!', 'success')
    } catch (err) {
      toast(err.message, 'error')
    }
  }

  if (showCart) {
    return (
      <div className="max-w-2xl mx-auto">
        <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-xl font-bold text-slate-900">Review Request</h2>
            <button onClick={() => setShowCart(false)} className="text-slate-500 hover:text-slate-700 text-sm">
              Back to catalog
            </button>
          </div>

          <div className="space-y-3 mb-6">
            {cartItems.map(({ item, qty, note }) => (
              <div key={item.id} className="border border-slate-200 rounded-lg p-3">
                <div className="flex items-center justify-between mb-2">
                  <span className="font-medium text-slate-900 text-sm">{item.name}</span>
                  <div className="flex items-center gap-2">
                    <button onClick={() => setQty(item, qty - 1)} className="w-7 h-7 rounded border border-slate-300 flex items-center justify-center hover:bg-slate-100">
                      <Minus size={12} />
                    </button>
                    <span className="w-8 text-center text-sm font-medium">{qty}</span>
                    <button onClick={() => setQty(item, qty + 1)} className="w-7 h-7 rounded border border-slate-300 flex items-center justify-center hover:bg-slate-100">
                      <Plus size={12} />
                    </button>
                    <span className="text-slate-500 text-xs ml-1">{item.unit}</span>
                  </div>
                </div>
                <input
                  type="text"
                  placeholder="Line note (optional)"
                  value={note}
                  onChange={(e) => setCart((c) => ({ ...c, [item.id]: { ...c[item.id], note: e.target.value } }))}
                  className="w-full border border-slate-200 rounded px-2 py-1 text-xs text-slate-700 focus:outline-none focus:ring-1 focus:ring-blue-500"
                />
              </div>
            ))}
          </div>

          <div className="mb-4">
            <label className="block text-sm font-medium text-slate-700 mb-1">Order note (e.g. bay number)</label>
            <textarea
              value={orderNote}
              onChange={(e) => setOrderNote(e.target.value)}
              className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
              rows={2}
              placeholder="Bay 3, hull section A..."
            />
          </div>

          <button
            onClick={submitOrder}
            disabled={createOrder.isPending}
            className="w-full bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white font-medium py-3 rounded-lg flex items-center justify-center gap-2 transition-colors"
          >
            <Send size={16} />
            {createOrder.isPending ? 'Submitting…' : 'Submit Request'}
          </button>
        </div>
      </div>
    )
  }

  return (
    <div>
      <div className="flex flex-col sm:flex-row gap-3 mb-4">
        <div className="relative flex-1">
          <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            placeholder="Search items…"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-9 pr-3 py-2 border border-slate-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>
        <select
          value={categoryId}
          onChange={(e) => setCategoryId(e.target.value)}
          className="border border-slate-300 rounded-lg px-3 py-2 text-sm text-slate-700 focus:outline-none focus:ring-2 focus:ring-blue-500"
        >
          <option value="">All categories</option>
          {(categories || []).map((c) => (
            <option key={c.id} value={c.id}>{c.name}</option>
          ))}
        </select>
        {cartCount > 0 && (
          <button
            onClick={() => setShowCart(true)}
            className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg text-sm font-medium flex items-center gap-2 transition-colors"
          >
            <ShoppingCart size={16} />
            Cart ({cartCount})
          </button>
        )}
      </div>

      {isLoading ? (
        <div className="text-center py-12 text-slate-500">Loading items…</div>
      ) : items.length === 0 ? (
        <div className="text-center py-12 text-slate-500">No items found</div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {items.map((item) => {
            const qty = getQty(item.id)
            return (
              <div key={item.id} className="bg-white rounded-xl border border-slate-200 p-4 flex flex-col gap-3 shadow-sm">
                <div>
                  <div className="flex items-start justify-between gap-2">
                    <span className="font-medium text-slate-900 text-sm leading-tight">{item.name}</span>
                    {item.is_low_stock && (
                      <span className="flex-shrink-0 flex items-center gap-1 text-amber-600 text-xs font-medium">
                        <AlertTriangle size={12} />
                        Low
                      </span>
                    )}
                  </div>
                  <span className="text-xs text-slate-500">{item.category.name} · {item.unit}</span>
                </div>
                <div className="flex items-center gap-2 mt-auto">
                  {qty === 0 ? (
                    <button
                      onClick={() => setQty(item, 1)}
                      className="flex-1 bg-blue-50 hover:bg-blue-100 text-blue-700 text-sm font-medium py-2 rounded-lg flex items-center justify-center gap-1 transition-colors"
                    >
                      <Plus size={14} />
                      Add
                    </button>
                  ) : (
                    <div className="flex items-center gap-2 flex-1 justify-center">
                      <button onClick={() => setQty(item, qty - 1)} className="w-8 h-8 rounded-lg border border-slate-300 flex items-center justify-center hover:bg-slate-100">
                        <Minus size={14} />
                      </button>
                      <span className="w-8 text-center font-semibold text-slate-900">{qty}</span>
                      <button onClick={() => setQty(item, qty + 1)} className="w-8 h-8 rounded-lg border border-slate-300 flex items-center justify-center hover:bg-slate-100">
                        <Plus size={14} />
                      </button>
                    </div>
                  )}
                </div>
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}
