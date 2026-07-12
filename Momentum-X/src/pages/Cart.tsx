import { useCart } from '../context/CartContext'
import { useCheckout } from '../context/CheckoutContext'

const Cart = () => {
  const { items, total, sendMessage } = useCart()
  const [state] = useCheckout()

  const handleRemove = (productId: string) => {
    sendMessage({ type: 'REMOVE_ITEM', payload: { productId } })
  }

  const isBlocked = state.matches('pendingSync')

  if (items.length === 0) {
    return (
      <div className="p-8">
        <h1 className="text-2xl font-bold text-gray-900">Your Cart</h1>
        <p className="text-gray-400 mt-2">Cart is empty.</p>
      </div>
    )
  }

  return (
    <div className="p-8">
      <h1 className="text-2xl font-bold text-gray-900 mb-6">Your Cart</h1>

      {isBlocked && (
        <div className="bg-amber-50 border border-amber-300 text-amber-800 text-sm rounded-lg p-3 mb-4">
          Some items are still syncing. Checkout will unlock once you're back online.
        </div>
      )}

      <div className="space-y-4">
        {items.map((item) => (
          <div 
            key={item.productId} 
            className="flex items-center justify-between bg-white p-4 rounded-xl shadow-sm"
          >
            <div>
              <h3 className="font-medium text-gray-900">{item.name}</h3>
              <p className="text-sm text-gray-500">
                Size: {item.size} · Color: {item.color} · Qty: {item.quantity}
              </p>
            </div>
            <div className="flex items-center gap-4">
              <p className="font-semibold text-gray-900">
                ${(item.price * item.quantity).toFixed(2)}
              </p>
              <button 
                onClick={() => handleRemove(item.productId)}
                className="text-sm text-red-500 hover:text-red-700"
              >
                Remove
              </button>
            </div>
          </div>
        ))}
      </div>

      <div className="mt-6 pt-4 border-t border-gray-200 flex justify-between items-center">
        <p className="text-lg font-bold text-gray-900">Total: ${total.toFixed(2)}</p>
        <button 
          disabled={isBlocked}
          className={`px-6 py-2 rounded-md transition ${
            isBlocked 
              ? 'bg-gray-300 text-gray-500 cursor-not-allowed' 
              : 'bg-lime-400 text-white hover:bg-gray-900'
          }`}
        >
          {isBlocked ? 'Syncing...' : 'Checkout'}
        </button>
      </div>
    </div>
  )
}

export default Cart