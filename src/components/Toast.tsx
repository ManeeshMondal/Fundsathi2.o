import { createContext, useCallback, useContext, useMemo, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { CheckCircle2, Info, X } from 'lucide-react'
import type { ReactNode } from 'react'

interface ToastMessage { id: number; text: string; tone: 'success' | 'info' }
const ToastContext = createContext<{ notify: (text: string, tone?: ToastMessage['tone']) => void }>({ notify: () => undefined })

export function ToastProvider({ children }: { children: ReactNode }) {
  const [messages, setMessages] = useState<ToastMessage[]>([])
  const notify = useCallback((text: string, tone: ToastMessage['tone'] = 'success') => {
    const id = Date.now() + Math.random()
    setMessages((items) => [...items, { id, text, tone }])
    window.setTimeout(() => setMessages((items) => items.filter((item) => item.id !== id)), 3600)
  }, [])
  const value = useMemo(() => ({ notify }), [notify])
  return <ToastContext.Provider value={value}>{children}
    <div className="toast-stack" aria-live="polite">
      <AnimatePresence>{messages.map((message) => <motion.div key={message.id} className="toast-message" initial={{ opacity: 0, x: 16 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: 16 }}>
        {message.tone === 'success' ? <CheckCircle2 size={17} /> : <Info size={17} />}{message.text}
        <button onClick={() => setMessages((items) => items.filter((item) => item.id !== message.id))} aria-label="Dismiss"><X size={14} /></button>
      </motion.div>)}</AnimatePresence>
    </div>
  </ToastContext.Provider>
}

export const useToast = () => useContext(ToastContext)
