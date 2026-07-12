import { createContext, useContext, type ReactNode } from "react";
import { useCartWorker } from "../hooks/useCartWorker";

type CartContextType = ReturnType<typeof useCartWorker>

const CartContext = createContext<CartContextType | null>(null)

export function CartProvider({ children }: { children: ReactNode }) {
    const cart = useCartWorker()
    return <CartContext.Provider value={cart}>{children}</CartContext.Provider>
}

export function useCart() {
    const context = useContext(CartContext)
    if (!context) {
        throw new Error('useCart must be used within a CartProvider')
    }
    return context
}
