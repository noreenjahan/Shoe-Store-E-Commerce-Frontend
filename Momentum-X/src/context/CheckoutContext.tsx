import { createContext, useContext, useEffect, type ReactNode } from 'react'
import { useMachine } from '@xstate/react'
import { checkoutMachine } from '../machines/checkoutMachine'

type CheckoutContextType = ReturnType<typeof useMachine<typeof checkoutMachine>>

const CheckoutContext = createContext<CheckoutContextType | null>(null)

export function CheckoutProvider({ children }: { children: ReactNode }) {
  const machine = useMachine(checkoutMachine)
  const [, send] = machine

  useEffect(() => {
    if (!('serviceWorker' in navigator)) return

    const handleMessage = (event: MessageEvent) => {
      if (event.data?.type === 'QUEUE_FLUSHED') {
        send({ type: 'SYNC_COMPLETE' })
      }
    }

    navigator.serviceWorker.addEventListener('message', handleMessage)
    return () => navigator.serviceWorker.removeEventListener('message', handleMessage)
  }, [send])

  return <CheckoutContext.Provider value={machine}>{children}</CheckoutContext.Provider>
}

export function useCheckout() {
  const context = useContext(CheckoutContext)
  if (!context) {
    throw new Error('useCheckout must be used within a CheckoutProvider')
  }
  return context
}