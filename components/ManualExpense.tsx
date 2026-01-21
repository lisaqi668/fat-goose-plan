// 文件路径: components/ManualExpense.tsx
'use client'
import { useState } from 'react'
import { addTransaction } from '@/app/actions'
import { MinusCircle, Loader2, Receipt, Camera, X } from 'lucide-react'
import OCRUploader from './OCRUploader' // <--- 引入截图组件

export default function ManualExpense() {
  const [amount, setAmount] = useState('')
  const [category, setCategory] = useState('餐饮')
  const [note, setNote] = useState('')
  const [loading, setLoading] = useState(false)
  
  // 控制截图弹窗的显示
  const [showOCR, setShowOCR] = useState(false)

  const categories = ["餐饮", "交通", "购物", "娱乐", "居家", "其他"]

  const handleExpense = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!amount) return
    setLoading(true)
    try {
      await addTransaction({
        amount: parseFloat(amount),
        category: category,
        type: 'EXPENSE',
        isFixed: false,
        description: note || '日常消费'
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
    <>
      {/* 主卡片 */}
      <form onSubmit={handleExpense} className="bg-white border-2 border-red-100 rounded-xl p-3 flex flex-col gap-2 h-full shadow-sm relative">
        
        {/* 标题栏 + 右上角截图按钮 */}
        <div className="flex items-center justify-between mb-1">
          <div className="flex items-center gap-1 text-red-600 font-bold text-sm">
            <Receipt className="w-4 h-4" />
            <span>记支出</span>
          </div>
          
          {/* ★★★ 右上角的拍照按钮 ★★★ */}
          <button 
            type="button" 
            onClick={() => setShowOCR(true)}
            className="text-gray-400 hover:text-red-500 hover:bg-red-50 p-1 rounded transition"
            title="截图识别"
          >
            <Camera className="w-4 h-4" />
          </button>
        </div>
        
        {/* 金额输入 */}
        <div className="relative">
          <span className="absolute left-2 top-1/2 -translate-y-1/2 text-gray-400 text-xs">¥</span>
          <input
            type="number"
            step="0.01"
            placeholder="金额"
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            className="w-full pl-5 pr-2 py-1.5 rounded-lg border border-red-100 focus:outline-none focus:ring-1 focus:ring-red-200 text-sm"
            required
          />
        </div>
        
        {/* 分类和备注 */}
        <div className="flex gap-1">
          <select 
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            className="w-16 px-1 py-1.5 rounded-lg border border-red-100 focus:outline-none focus:ring-1 focus:ring-red-200 text-xs bg-white"
          >
            {categories.map(c => <option key={c} value={c}>{c}</option>)}
          </select>
          <input
            type="text"
            placeholder="备注"
            value={note}
            onChange={(e) => setNote(e.target.value)}
            className="flex-1 px-2 py-1.5 rounded-lg border border-red-100 focus:outline-none focus:ring-1 focus:ring-red-200 text-xs"
          />
        </div>

        {/* 提交按钮 */}
        <button
          type="submit"
          disabled={loading}
          className="mt-auto w-full bg-red-50 hover:bg-red-100 text-red-600 border border-red-200 font-bold py-1.5 rounded-lg transition flex items-center justify-center gap-1 active:scale-95 text-sm"
        >
          {loading ? <Loader2 className="animate-spin w-4 h-4" /> : <MinusCircle className="w-4 h-4" />}
          {loading ? '...' : '支出'}
        </button>
      </form>

      {/* ★★★ 底部弹窗 (抽屉模式) ★★★ */}
      {showOCR && (
        <div className="fixed inset-0 bg-black/60 z-50 flex items-end justify-center animate-in fade-in duration-200">
          {/* 点击背景关闭 */}
          <div className="absolute inset-0" onClick={() => setShowOCR(false)}></div>
          
          {/* 弹窗内容 */}
          <div className="bg-white w-full max-w-md rounded-t-2xl p-4 relative animate-in slide-in-from-bottom-10 shadow-2xl">
            {/* 弹窗标题 */}
            <div className="flex justify-between items-center mb-4 border-b border-gray-100 pb-2">
              <h3 className="font-bold text-gray-700 flex items-center gap-2">
                <Camera className="w-5 h-5 text-red-500" /> 
                截图智能识别
              </h3>
              <button 
                onClick={() => setShowOCR(false)}
                className="p-1 rounded-full bg-gray-100 hover:bg-gray-200 text-gray-500"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* 直接复用之前的 OCR 组件 */}
            <OCRUploader />

            <p className="text-center text-xs text-gray-400 mt-4">
              识别完成后，请手动关闭此窗口刷新数据
            </p>
          </div>
        </div>
      )}
    </>
  )
}