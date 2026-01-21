// 文件路径: components/MonthlyOverview.tsx
'use client'
import { Wallet, CreditCard, TrendingDown, PiggyBank } from 'lucide-react'

export default function MonthlyOverview({ summary }: any) {
  return (
    <div className="bg-white rounded-2xl p-4 shadow-sm border border-gray-100 space-y-4">
      <h2 className="font-bold text-gray-800 text-lg">📅 本月账本</h2>
      
      {/* 核心指标卡片 */}
      <div className="grid grid-cols-2 gap-3">
        {/* 收入 (投喂) */}
        <div className="bg-green-50 p-3 rounded-xl border border-green-100">
          <div className="flex items-center gap-1 text-green-600 text-xs font-bold mb-1">
            <Wallet className="w-3 h-3" /> 总收入/投喂
          </div>
          <div className="text-xl font-bold text-green-700">¥{summary.income.toLocaleString()}</div>
        </div>

        {/* 预计可存 */}
        <div className="bg-yellow-50 p-3 rounded-xl border border-yellow-100">
          <div className="flex items-center gap-1 text-yellow-600 text-xs font-bold mb-1">
            <PiggyBank className="w-3 h-3" /> 预计可存
          </div>
          <div className="text-xl font-bold text-yellow-700">¥{summary.saved.toLocaleString()}</div>
        </div>
      </div>

      {/* 支出三剑客 */}
      <div className="grid grid-cols-3 gap-2 text-center pt-2 border-t border-gray-50">
        <div>
          <div className="text-xs text-blue-400 mb-1">固定支出</div>
          <div className="font-bold text-gray-700">¥{summary.fixed}</div>
        </div>
        <div>
          <div className="text-xs text-purple-400 mb-1">信用卡</div>
          <div className="font-bold text-gray-700">¥{summary.credit}</div>
        </div>
        <div>
          <div className="text-xs text-red-400 mb-1">日常消费</div>
          <div className="font-bold text-gray-700">¥{summary.daily}</div>
        </div>
      </div>
    </div>
  )
}