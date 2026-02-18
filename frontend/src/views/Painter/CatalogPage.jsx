import { useState } from 'react'
import { Search, ShoppingCart, Plus, Minus, Send, X } from 'lucide-react'
import { useItems, useCategories } from '../../hooks/useItems'
import { useCreateOrder } from '../../hooks/useOrders'
import { useToast } from '../../components/Toast'
import Modal from '../../components/Modal'
import Button from '../../components/Button'
import { SkeletonCard } from '../../components/Skeleton'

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

  const cartModal = (
    <Modal isOpen={showCart} onClose={() => setShowCart(false)} title="Review Request">
      <div className="space-y-3 mb-4 max-h-64 overflow-y-auto">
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
              className="w-full border border-slate-200 rounded px-2 py-1 text-xs text-slate-700 focus:outline-none focus:ring-1 focus:ring-orams-navy"
            />
          </div>
        ))}
      </div>

      <div className="mb-4">
        <label className="block text-xs font-semibold uppercase tracking-wide text-slate-500 mb-1">Order note (e.g. bay number)</label>
        <textarea
          value={orderNote}
          onChange={(e) => setOrderNote(e.target.value)}
          className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-orams-navy"
          rows={2}
          placeholder="Bay 3, hull section A..."
        />
      </div>

      <Button
        variant="primary"
        size="lg"
        onClick={submitOrder}
        disabled={createOrder.isPending}
        className="w-full justify-center"
      >
        <Send size={16} />
        {createOrder.isPending ? 'Submitting…' : 'Submit Request'}
      </Button>
    </Modal>
  )

  return (
    <div>
      {/* Search bar */}
      <div className="relative mb-3">
        <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
        <input
          type="text"
          placeholder="Search items…"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="w-full pl-10 pr-10 py-3 border border-slate-300 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-orams-navy bg-white shadow-sm"
        />
        {search && (
          <button
            onClick={() => setSearch('')}
            className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
          >
            <X size={16} />
          </button>
        )}
      </div>

      {/* Category chips */}
      <div className="flex gap-2 overflow-x-auto scrollbar-hide py-1 mb-4">
        <button
          onClick={() => setCategoryId('')}
          className={`px-3 py-1.5 rounded-full text-sm font-medium whitespace-nowrap transition-colors flex-shrink-0 ${
            categoryId === ''
              ? 'bg-orams-navy text-white'
              : 'bg-white border border-slate-300 text-slate-600 hover:border-orams-navy'
          }`}
        >
          All
        </button>
        {(categories || []).map((c) => (
          <button
            key={c.id}
            onClick={() => setCategoryId(categoryId === String(c.id) ? '' : String(c.id))}
            className={`px-3 py-1.5 rounded-full text-sm font-medium whitespace-nowrap transition-colors flex-shrink-0 ${
              categoryId === String(c.id)
                ? 'bg-orams-navy text-white'
                : 'bg-white border border-slate-300 text-slate-600 hover:border-orams-navy'
            }`}
          >
            {c.name}
          </button>
        ))}
      </div>

      {/* Desktop cart button */}
      {cartCount > 0 && (
        <div className="hidden sm:flex justify-end mb-4">
          <Button variant="primary" size="md" onClick={() => setShowCart(true)}>
            <ShoppingCart size={16} />
            Cart ({cartCount})
          </Button>
        </div>
      )}

      {/* Item grid */}
      {isLoading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {Array.from({ length: 6 }).map((_, i) => <SkeletonCard key={i} />)}
        </div>
      ) : items.length === 0 ? (
        <div className="text-center py-12 text-slate-500 text-sm">
          {search ? `No items matching "${search}"` : 'No items in this category'}
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {items.map((item) => {
            const qty = getQty(item.id)
            return (
              <div
                key={item.id}
                className="bg-white rounded-xl border border-slate-200 shadow-sm hover:shadow-md transition-shadow p-4 flex flex-col gap-3"
              >
                <div className="flex items-start justify-between gap-2">
                  <span className="text-xs bg-slate-100 text-slate-600 px-2 py-0.5 rounded-full font-medium">
                    {item.category.name}
                  </span>
                  {item.is_low_stock && (
                    <span className="text-xs bg-amber-50 text-amber-700 ring-1 ring-amber-200 px-2 py-0.5 rounded-full font-medium flex-shrink-0">
                      Low stock
                    </span>
                  )}
                </div>
                <div>
                  <p className="font-semibold text-slate-900 text-sm leading-tight">{item.name}</p>
                  <p className="text-xs text-slate-500 mt-0.5">{item.unit}</p>
                </div>
                <div className="mt-auto">
                  {qty === 0 ? (
                    <button
                      onClick={() => setQty(item, 1)}
                      className="w-full py-2 bg-orams-navy hover:bg-orams-navy-700 text-white rounded-lg text-sm font-medium flex items-center justify-center gap-1 transition-colors"
                    >
                      <Plus size={14} />
                      Add
                    </button>
                  ) : (
                    <div className="flex items-center gap-2 justify-center">
                      <button
                        onClick={() => setQty(item, qty - 1)}
                        className="w-9 h-9 rounded-lg border border-slate-300 flex items-center justify-center hover:bg-slate-100 transition-colors"
                      >
                        <Minus size={14} />
                      </button>
                      <span className="w-8 text-center font-semibold text-slate-900">{qty}</span>
                      <button
                        onClick={() => setQty(item, qty + 1)}
                        className="w-9 h-9 rounded-lg border border-slate-300 flex items-center justify-center hover:bg-slate-100 transition-colors"
                      >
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

      {/* Floating cart button (mobile only) */}
      {cartCount > 0 && (
        <button
          onClick={() => setShowCart(true)}
          className="fixed bottom-4 right-4 sm:hidden z-40 bg-orams-navy text-white rounded-full px-4 py-3 shadow-lg flex items-center gap-2 font-medium text-sm"
        >
          <ShoppingCart size={18} />
          Cart ({cartCount})
        </button>
      )}

      {cartModal}
    </div>
  )
}
