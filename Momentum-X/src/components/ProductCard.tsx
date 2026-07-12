import type { Product } from "../types/product";
import { Link } from "react-router-dom";
import {useCart} from "../context/CartContext";
import { useCheckout } from '../context/CheckoutContext'

interface ProductCardProps {
  product: Product;
}

const ProductCard = ({ product }: ProductCardProps) => {
  const {sendMessage} = useCart();

  const [, sendCheckoutEvent] = useCheckout()
  const handleBuyNow = async (e: React.MouseEvent) => {
  e.preventDefault()

  const cartItem = {
    productId: product.id,
    name: product.name,
    price: product.price,
    size: product.sizes[0],
    color: product.colors[0],
    quantity: 1,
  }
sendMessage({ type: 'ADD_ITEM', payload: cartItem })
sendCheckoutEvent({ type: 'ITEM_ADDED' })
try {
    const response = await fetch('/api/cart/add', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(cartItem),
    })
    if (response.ok) {
      const result = await response.json()
      console.log('Add to cart response:', result)
      if (result.queued) {
        sendCheckoutEvent({ type: 'WENT_OFFLINE_QUEUED' })
      }
    }
  } catch (error) {
    console.error('Add to cart request failed entirely:', error)
  }
  }  
return (
    <Link to={`/product/${product.id}`}>
      <div className="w-full max-w-sm mx-auto rounded-3xl bg-white p-4 sm:p-5 flex flex-col justify-between shadow-lg">
        {/* Top */}
        <div className="flex justify-end mb-4">
          <button className="border border-gray-300 rounded-md px-2 py-1 text-[10px] text-gray-500 hover:bg-gray-100 transition">
            In Stock
          </button>
        </div>

        {/* Center */}
        <div className="flex-1">
          <img
            src={product.image}
            alt={product.name}
            className="w-full h-40 sm:h-48 md:h-56 object-contain mb-5"
          />

          <h3 className="text-lg font-medium">
            {product.name}
          </h3>

          <p className="text-sm text-gray-500 mt-1">
            {product.stock} pieces available
          </p>

          <div className="flex flex-wrap gap-2 mt-4">
            {product.sizes.map((size) => (
              <span
                key={size}
                className="bg-gray-200 text-xs px-3 py-1 rounded-md"
              >
                {size}
              </span>
            ))}

            {product.colors.map((color) => (
              <span
                key={color}
                className="bg-gray-100 text-xs px-3 py-1 rounded-md"
              >
                {color}
              </span>
            ))}
          </div>
        </div>

        {/* Bottom */}
        <div className="border-t border-gray-200 pt-4 mt-6 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h3 className="text-xl font-semibold">
              ${product.price}
            </h3>
            <p className="text-xs text-gray-500">
              Free Shipping
            </p>
          </div>

          <button 
            onClick={handleBuyNow}
            className="w-full sm:w-auto bg-lime-400 text-white px-4 py-2 rounded-md text-sm hover:bg-gray-900 active:scale-95 transition">
            Buy Now
          </button>
        </div>
      </div>
      
    </Link>
  );
};

export default ProductCard;