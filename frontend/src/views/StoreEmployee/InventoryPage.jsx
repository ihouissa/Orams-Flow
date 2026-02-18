import { useState } from 'react'
import { useItems, useAdjustStock } from '../../hooks/useItems'
import { useToast } from '../../components/Toast'
import Modal from '../../components/Modal'
import Button from '../../components/Button'
import { SkeletonTableRow } from '../../components/Skeleton'
import { Search, Plus, Minus } from 'lucide-react'

function stockQtyClass(item) {
  if (item.stock_qty < item.low_stock_threshold) return 'text-red-600 font-semibold'
  if (item.stock_qty === item.low_stock_threshold) return 'text-amber-600 font-medium'
  return 'text-slate-900'
}

export default function InventoryPage() {
  const [search, setSearch] = useState('')
  const [adjusting, setAdjusting] = useState(null) // { item, delta, note }
  const { data, isLoading } = useItems({ q: search || undefined })
  const adjustStock = useAdjustStock()
  const toast = useToast()

  const items = data?.items || []

  async function submitAdjust() {
    if (!adjusting) return
    try {
      await adjustStock.mutateAsync({
        id: adjusting.item.id,
        delta: parseFloat(adjusting.delta),
        reason: 'manual_adjustment',
        note: adjusting.note,
      })
      toast(`Stock updated for ${adjusting.item.name}`, 'success')
      setAdjusting(null)
    } catch (err) {
      toast(err.message, 'error')
    }
  }

  return (
    <div>
      <div className="flex items-center gap-3 mb-4">
        <h2 className="text-xl font-semibold tracking-tight text-slate-900 flex-1">Inventory</h2>
        <div className="relative">
          <Search size={14} className="absolute left-2.5 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            placeholder="Search items…"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-8 pr-3 py-2 border border-slate-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-orams-navy"
          />
        </div>
      </div>

      {/* Adjust stock modal */}
      <Modal
        isOpen={!!adjusting}
        onClose={() => setAdjusting(null)}
        title={adjusting?.item.name}
      >
        {adjusting && (
          <>
            <p className="text-sm text-slate-500 mb-4">
              Current stock: {adjusting.item.stock_qty} {adjusting.item.unit}
            </p>

            <div className="flex items-center gap-3 mb-3 justify-center">
              <button
                onClick={() => setAdjusting((a) => ({ ...a, delta: (parseFloat(a.delta) || 0) - 1 }))}
                className="w-9 h-9 rounded-lg border border-slate-300 flex items-center justify-center hover:bg-slate-100 transition-colors"
              >
                <Minus size={16} />
              </button>
              <input
                type="number"
                step="0.5"
                value={adjusting.delta}
                onChange={(e) => setAdjusting((a) => ({ ...a, delta: e.target.value }))}
                className="w-24 border border-slate-300 rounded-lg px-3 py-2 text-center text-lg font-semibold focus:outline-none focus:ring-2 focus:ring-orams-navy"
              />
              <button
                onClick={() => setAdjusting((a) => ({ ...a, delta: (parseFloat(a.delta) || 0) + 1 }))}
                className="w-9 h-9 rounded-lg border border-slate-300 flex items-center justify-center hover:bg-slate-100 transition-colors"
              >
                <Plus size={16} />
              </button>
            </div>

            <input
              type="text"
              placeholder="Reason / note (optional)"
              value={adjusting.note}
              onChange={(e) => setAdjusting((a) => ({ ...a, note: e.target.value }))}
              className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm mb-4 focus:outline-none focus:ring-2 focus:ring-orams-navy"
            />

            <div className="flex gap-2">
              <Button variant="ghost" size="md" onClick={() => setAdjusting(null)} className="flex-1 justify-center">
                Cancel
              </Button>
              <Button
                variant="primary"
                size="md"
                onClick={submitAdjust}
                disabled={adjustStock.isPending || !adjusting.delta || parseFloat(adjusting.delta) === 0}
                className="flex-1 justify-center"
              >
                Apply
              </Button>
            </div>
          </>
        )}
      </Modal>

      {isLoading ? (
        <>
          {/* Mobile skeleton */}
          <div className="md:hidden space-y-3">
            {Array.from({ length: 5 }).map((_, i) => (
              <div key={i} className="bg-white rounded-xl border border-slate-200 p-4 animate-pulse">
                <div className="h-4 bg-slate-200 rounded w-2/3 mb-2" />
                <div className="h-3 bg-slate-200 rounded w-1/3" />
              </div>
            ))}
          </div>
          {/* Desktop skeleton */}
          <div className="hidden md:block bg-white rounded-xl border border-slate-200 overflow-hidden shadow-sm">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50">
                  <th className="text-left px-4 py-3 font-medium text-slate-600">Item</th>
                  <th className="text-left px-4 py-3 font-medium text-slate-600">Category</th>
                  <th className="text-left px-4 py-3 font-medium text-slate-600">SKU</th>
                  <th className="text-right px-4 py-3 font-medium text-slate-600">Stock</th>
                  <th className="text-right px-4 py-3 font-medium text-slate-600">Unit</th>
                  <th className="text-right px-4 py-3 font-medium text-slate-600">Adjust</th>
                </tr>
              </thead>
              <tbody>
                {Array.from({ length: 6 }).map((_, i) => <SkeletonTableRow key={i} columns={6} />)}
              </tbody>
            </table>
          </div>
        </>
      ) : (
        <>
          {/* Mobile: card stack */}
          <div className="md:hidden space-y-3">
            {items.map((item) => (
              <div
                key={item.id}
                className={`bg-white rounded-xl border border-slate-200 p-4 shadow-sm ${item.is_low_stock ? 'border-l-[3px] border-l-amber-400' : ''}`}
              >
                <div className="flex items-center justify-between">
                  <div className="flex-1 min-w-0">
                    <p className={`font-medium text-sm ${item.is_low_stock ? 'text-amber-700' : 'text-slate-900'}`}>
                      {item.name}
                    </p>
                    <p className="text-xs text-slate-500">{item.category.name}</p>
                  </div>
                  <div className="flex items-center gap-3 flex-shrink-0">
                    <span className={`text-sm font-semibold ${stockQtyClass(item)}`}>
                      {item.stock_qty} {item.unit}
                    </span>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => setAdjusting({ item, delta: 0, note: '' })}
                    >
                      Adjust
                    </Button>
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* Desktop: table */}
          <div className="hidden md:block bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50">
                  <th className="text-left px-4 py-3 font-medium text-slate-600">Item</th>
                  <th className="text-left px-4 py-3 font-medium text-slate-600">Category</th>
                  <th className="text-left px-4 py-3 font-medium text-slate-600">SKU</th>
                  <th className="text-right px-4 py-3 font-medium text-slate-600">Stock</th>
                  <th className="text-right px-4 py-3 font-medium text-slate-600">Unit</th>
                  <th className="text-right px-4 py-3 font-medium text-slate-600">Adjust</th>
                </tr>
              </thead>
              <tbody>
                {items.map((item) => (
                  <tr
                    key={item.id}
                    className={`border-b border-slate-100 hover:bg-slate-50 transition-colors ${item.is_low_stock ? 'border-l-[3px] border-l-amber-400' : ''}`}
                  >
                    <td className="px-4 py-3">
                      <span className={item.is_low_stock ? 'text-amber-700 font-medium' : 'text-slate-900'}>
                        {item.name}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-slate-500">{item.category.name}</td>
                    <td className="px-4 py-3 text-slate-400 font-mono text-xs">{item.sku || '—'}</td>
                    <td className={`px-4 py-3 text-right ${stockQtyClass(item)}`}>{item.stock_qty}</td>
                    <td className="px-4 py-3 text-right text-slate-500">{item.unit}</td>
                    <td className="px-4 py-3 text-right">
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => setAdjusting({ item, delta: 0, note: '' })}
                      >
                        Adjust
                      </Button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}
    </div>
  )
}
