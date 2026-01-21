// 文件路径: components/TransactionList.tsx
'use client'

import { useState, useEffect } from 'react'
import { getFilteredTransactions } from '@/app/actions'
import { Loader2, ChevronDown } from 'lucide-react'

// 定义一下交易的数据格式，防止 TypeScript 报错
type Transaction = {
  id: number
  category: string
  description: string | null
  amount: number
  type: string
  date: Date
}

export default function TransactionList() {
  const [period, setPeriod] = useState<'day' | 'week' | 'month'>('month') // 默认展示月
  const [transactions, setTransactions] = useState<Transaction[]>([])
  const [loading, setLoading] = useState(false)
  const [hasMore, setHasMore] = useState(true) // 是否还有更多数据
  const [offset, setOffset] = useState(0) // 当前读到第几条了

  // 切换 Tab 时，重置所有状态
  useEffect(() => {
    loadData(true)
  }, [period])

  // 加载数据的核心函数
  const loadData = async (isReset = false) => {
    setLoading(true)
    try {
      // 如果是重置(切换tab)，从0开始；否则从当前offset开始
      const currentOffset = isReset ? 0 : offset
      const newItems = await getFilteredTransactions(period, currentOffset)

      if (isReset) {
        setTransactions(newItems as any)
        setOffset(newItems.length)
      } else {
        setTransactions(prev => [...prev, ...newItems as any])
        setOffset(prev => prev + newItems.length)
      }

      // 如果这次拿到的不足5条，说明后面没数据了
      if (newItems.length < 5) {
        setHasMore(false)
      } else {
        setHasMore(true)
      }

    } catch (error) {
      console.error("加载失败", error)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="bg-white p-4 rounded-xl shadow-sm min-h-[300px] flex flex-col">
      <div className="flex justify-between items-center mb-4">
        <h2 className="font-bold text-gray-700">📅 近期流水</h2>
        
        {/* 顶部切换 Tab */}
        <div className="flex bg-gray-100 p-1 rounded-lg text-xs">
          {(['day', 'week', 'month'] as const).map((p) => (
            <button
              key={p}
              onClick={() => {
                if(p !== period) setPeriod(p)
              }}
              className={`px-3 py-1 rounded-md transition-all ${
                period === p 
                  ? 'bg-white text-yellow-600 shadow-sm font-bold' 
                  : 'text-gray-400 hover:text-gray-600'
              }`}
            >
              {p === 'day' ? '今日' : p === 'week' ? '本周' : '本月'}
            </button>
          ))}
        </div>
      </div>

      {/* 列表区域 */}
      <div className="space-y-3 flex-1">
        {transactions.map((t) => (
          <div key={t.id} className="flex justify-between items-center p-2 hover:bg-gray-50 rounded border-b border-gray-100 last:border-0 animate-in fade-in slide-in-from-bottom-2">
            <div>
              <div className="font-medium text-gray-800 flex items-center gap-2">
                {t.category}
                <span className="text-[10px] text-gray-300 bg-gray-50 px-1 rounded">
                  {new Date(t.date).toLocaleDateString()}
                </span>
              </div>
              <div className="text-xs text-gray-400">{t.description || "无备注"}</div>
            </div>
            <div className={`font-bold ${t.type === 'EXPENSE' ? 'text-red-500' : 'text-green-600'}`}>
              {t.type === 'EXPENSE' ? '-' : '+'} ¥{t.amount.toFixed(2)}
            </div>
          </div>
        ))}

        {/* 空状态 */}
        {!loading && transactions.length === 0 && (
          <div className="text-center py-10 text-gray-300 text-sm">
            <p>本{period === 'day' ? '日' : period === 'week' ? '周' : '月'}暂无数据</p>
          </div>
        )}
      </div>

      {/* 底部加载更多按钮 */}
      {transactions.length > 0 && (
        <div className="mt-4 text-center">
          {hasMore ? (
            <button 
              onClick={() => loadData(false)}
              disabled={loading}
              className="text-xs text-gray-400 flex items-center justify-center gap-1 mx-auto hover:text-yellow-500 transition py-2 w-full"
            >
              {loading ? <Loader2 className="animate-spin w-3 h-3" /> : <ChevronDown className="w-3 h-3" />}
              {loading ? '加载中...' : '点击加载更多'}
            </button>
          ) : (
            <p className="text-[10px] text-gray-300 py-2">没有更多数据了 ~</p>
          )}
        </div>
      )}
    </div>
  )
}