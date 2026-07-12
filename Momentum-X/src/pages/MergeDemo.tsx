import { useState } from 'react'
import { mergeAndReplay } from '../utils/mergeQueues'
import type { QueuedAction } from '../db/database'
import type { CartItem } from '../types/cart'

const deviceAQueue: QueuedAction[] = [
  { id: 1, productId: 'abc123', name: 'Air Jordan', price: 205, size: 8, color: 'black', quantity: 1, timestamp: 1000 },
  { id: 2, productId: 'def456', name: 'Air Force 1', price: 110, size: 9, color: 'white', quantity: 1, timestamp: 3000 },
]

const deviceBQueue: QueuedAction[] = [
  { id: 3, productId: 'abc123', name: 'Air Jordan', price: 205, size: 8, color: 'black', quantity: 2, timestamp: 2000 },
  { id: 4, productId: 'ghi789', name: 'Blazer', price: 80, size: 7, color: 'orange', quantity: 1, timestamp: 4000 },
]

const MergeDemo = () => {
  const [mergedCart, setMergedCart] = useState<CartItem[] | null>(null)

  const runMerge = () => {
    const result = mergeAndReplay(deviceAQueue, deviceBQueue)
    setMergedCart(result)
  }

  return (
    <div className="p-8 max-w-3xl mx-auto">
      <h1 className="text-2xl font-bold text-gray-900 mb-2">Multi-Device Merge Demo</h1>
      <p className="text-gray-500 mb-6 text-sm">
        Simulates two devices that queued actions offline, then reconnect and sync.
      </p>

      <div className="grid grid-cols-2 gap-4 mb-6">
        <div className="bg-white p-4 rounded-xl shadow-sm">
          <h2 className="font-semibold text-gray-900 mb-2">Device A (phone)</h2>
          {deviceAQueue.map((action) => (
            <p key={action.id} className="text-sm text-gray-600">
              t={action.timestamp}: +{action.quantity} {action.name}
            </p>
          ))}
        </div>
        <div className="bg-white p-4 rounded-xl shadow-sm">
          <h2 className="font-semibold text-gray-900 mb-2">Device B (laptop)</h2>
          {deviceBQueue.map((action) => (
            <p key={action.id} className="text-sm text-gray-600">
              t={action.timestamp}: +{action.quantity} {action.name}
            </p>
          ))}
        </div>
      </div>

      <button
        onClick={runMerge}
        className="bg-blue-600 text-white px-6 py-2 rounded-md hover:bg-blue-700 transition mb-6"
      >
        Simulate Reconnect & Merge
      </button>

      {mergedCart && (
        <div className="bg-green-50 border border-green-300 rounded-xl p-4">
          <h2 className="font-semibold text-gray-900 mb-3">Merged Cart Result</h2>
          {mergedCart.map((item) => (
            <p key={item.productId} className="text-sm text-gray-700">
              {item.name} — Qty: {item.quantity} — ${item.price * item.quantity}
            </p>
          ))}
        </div>
      )}
    </div>
  )
}

export default MergeDemo