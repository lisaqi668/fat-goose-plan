// 文件路径: components/ManualDeposit.tsx
'use client'
import { useState } from 'react'
import { addTransaction } from '@/app/actions'
import { PlusCircle, Loader2, Coins } from 'lucide-react'

export default function ManualDeposit() {
  const [amount, setAmount] = useState('')
  const [note, setNote] = useState('')
  const [loading, setLoading] = useState(false)

  const handleDeposit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!amount) return
    setLoading(true)
    try {
      await addTransaction({
        amount: parseFloat(amount),
        category: '手动存入',
        type: 'INCOME', 
        isFixed: false,
        description: note || '喂养小鹅'
      })
      setAmount('')
      setNote('')
    } catch (error) {
      console.error(error)
    } finally {
      setLoading(false)
    }
  }

  return (
    <form onSubmit={handleDeposit} className="bg-yellow-50 border-2 border-yellow-200 rounded-xl p-3 flex flex-col gap-2 h-full shadow-sm">
      <div className="flex items-center gap-1 text-yellow-800 font-bold text-sm mb-1">
        <Coins className="w-4 h-4" />
        <span>投喂小鹅</span>
      </div>
      
      {/* 改造点：改为垂直排列，适应窄宽度 */}
      <div className="relative">
        <span className="absolute left-2 top-1/2 -translate-y-1/2 text-gray-400 text-xs">¥</span>
        <input
          type="number"
          step="0.01"
          placeholder="金额"
          value={amount}
          onChange={(e) => setAmount(e.target.value)}
          className="w-full pl-5 pr-2 py-1.5 rounded-lg border border-yellow-300 focus:outline-none focus:ring-1 focus:ring-yellow-400 text-sm"
          required
        />
      </div>

      <input
        type="text"
        placeholder="备注"
        value={note}
        onChange={(e) => setNote(e.target.value)}
        className="w-full px-2 py-1.5 rounded-lg border border-yellow-300 focus:outline-none focus:ring-1 focus:ring-yellow-400 text-xs bg-white"
      />

      <button
        type="submit"
        disabled={loading}
        className="mt-auto w-full bg-yellow-400 hover:bg-yellow-500 text-white font-bold py-1.5 rounded-lg transition flex items-center justify-center gap-1 active:scale-95 text-sm"
      >
        {loading ? <Loader2 className="animate-spin w-4 h-4" /> : <PlusCircle className="w-4 h-4" />}
        {loading ? '...' : '存入'}
      </button>
    </form>
  )
}