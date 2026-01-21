// 文件路径: components/OverviewDashboard.tsx
'use client'
import { useState } from 'react'
import { Plus, CreditCard, Home, AlertCircle, CheckCircle, X, Trash2 } from 'lucide-react'
import { addFixedExpense, addCreditCardBill, payCreditCard } from '@/app/actions'

export default function OverviewDashboard({ data }: { data: any }) {
  // 控制弹窗的状态：'fixed' | 'credit' | null
  const [activeModal, setActiveModal] = useState<'fixed' | 'credit' | null>(null)

  return (
    <>
      {/* 1. 三色概览卡片 (变成了按钮) */}
      <div className="grid grid-cols-3 gap-2">
        
        {/* A. 固定支出卡片 (点击弹出) */}
        <button 
          onClick={() => setActiveModal('fixed')}
          className="bg-blue-50 p-3 rounded-xl border border-blue-100 text-center hover:bg-blue-100 transition active:scale-95"
        >
          <div className="text-xs text-blue-500 font-bold mb-1 flex justify-center items-center gap-1">
            <Home className="w-3 h-3" /> 固定支出
          </div>
          <div className="text-sm font-bold text-blue-700">¥{data.summary.fixed.toLocaleString()}</div>
        </button>

        {/* B. 信用卡卡片 (点击弹出) */}
        <button 
          onClick={() => setActiveModal('credit')}
          className="bg-purple-50 p-3 rounded-xl border border-purple-100 text-center hover:bg-purple-100 transition active:scale-95"
        >
          <div className="text-xs text-purple-500 font-bold mb-1 flex justify-center items-center gap-1">
            <CreditCard className="w-3 h-3" /> 待还信用
          </div>
          <div className="text-sm font-bold text-purple-700">¥{data.summary.credit.toLocaleString()}</div>
        </button>

        {/* C. 日常消费卡片 (仅展示，不可点) */}
        <div className="bg-orange-50 p-3 rounded-xl border border-orange-100 text-center">
          <div className="text-xs text-orange-500 font-bold mb-1">🛒 日常消费</div>
          <div className="text-sm font-bold text-orange-700">¥{data.summary.daily.toLocaleString()}</div>
        </div>
      </div>

      {/* 2. 弹窗区域 */}
      
      {/* --- 固定支出弹窗 --- */}
      {activeModal === 'fixed' && (
        <Modal title="每月固定支出管理" color="blue" close={() => setActiveModal(null)}>
          <FixedExpenseManager list={data.fixedExpenses} />
        </Modal>
      )}

      {/* --- 信用卡弹窗 --- */}
      {activeModal === 'credit' && (
        <Modal title="信用卡账单管理" color="purple" close={() => setActiveModal(null)}>
          <CreditCardManager list={data.creditCards} />
        </Modal>
      )}
    </>
  )
}

// --- 以下是子组件 ---

// 1. 通用弹窗外壳
function Modal({ title, color, close, children }: any) {
  const bgColors: any = { blue: 'bg-blue-50', purple: 'bg-purple-50' }
  const textColors: any = { blue: 'text-blue-800', purple: 'text-purple-800' }

  return (
    <div className="fixed inset-0 bg-black/60 z-50 flex items-end sm:items-center justify-center animate-in fade-in duration-200">
      {/* 点击背景关闭 */}
      <div className="absolute inset-0" onClick={close}></div>
      
      {/* 内容卡片 */}
      <div className="bg-white w-full max-w-md rounded-t-2xl sm:rounded-2xl overflow-hidden relative z-10 animate-in slide-in-from-bottom-10">
        <div className={`${bgColors[color]} p-4 flex justify-between items-center border-b border-gray-100`}>
          <h3 className={`font-bold ${textColors[color]} flex items-center gap-2`}>
            {title}
          </h3>
          <button onClick={close} className="p-1 rounded-full bg-white/50 hover:bg-white text-gray-500">
            <X className="w-5 h-5" />
          </button>
        </div>
        <div className="max-h-[70vh] overflow-y-auto p-4 space-y-4">
          {children}
        </div>
      </div>
    </div>
  )
}

// 2. 固定支出管理内容 (列表 + 表单)
function FixedExpenseManager({ list }: { list: any[] }) {
  const [showForm, setShowForm] = useState(false)

  return (
    <div className="space-y-4">
      {/* 列表区 */}
      <div className="space-y-2">
        {list.length === 0 && <p className="text-center text-gray-400 text-sm py-4">暂无固定支出</p>}
        {list.map((item) => (
          <div key={item.id} className="flex justify-between items-center p-3 bg-gray-50 rounded-lg border border-gray-100">
            <div>
              <div className="font-bold text-gray-700">{item.title}</div>
              <div className="text-xs text-gray-400">{item.bank} | 每月{item.dayOfMonth}号 | 剩{item.remainingMonths}期</div>
            </div>
            <div className="font-bold text-blue-600">¥{item.amount}</div>
          </div>
        ))}
      </div>

      {/* 按钮或表单 */}
      {!showForm ? (
        <button 
          onClick={() => setShowForm(true)}
          className="w-full py-3 rounded-xl border-2 border-dashed border-blue-200 text-blue-500 font-bold flex justify-center items-center gap-2 hover:bg-blue-50"
        >
          <Plus className="w-5 h-5" /> 新增固定支出
        </button>
      ) : (
        <div className="bg-blue-50 p-4 rounded-xl animate-in fade-in zoom-in">
           <h4 className="text-xs font-bold text-blue-400 mb-2 uppercase">新增项目</h4>
           <FixedExpenseForm close={() => setShowForm(false)} />
        </div>
      )}
    </div>
  )
}

// 3. 信用卡管理内容 (列表 + 表单)
function CreditCardManager({ list }: { list: any[] }) {
  const [showForm, setShowForm] = useState(false)
  
  const getDaysLeft = (dateStr: string) => {
    const today = new Date()
    today.setHours(0,0,0,0)
    const target = new Date(dateStr)
    target.setHours(0,0,0,0)
    const diff = target.getTime() - today.getTime()
    return Math.ceil(diff / (1000 * 3600 * 24))
  }

  return (
    <div className="space-y-4">
      {/* 列表区 */}
      <div className="space-y-2">
        {list.length === 0 && <p className="text-center text-gray-400 text-sm py-4">本月没有待还账单，太棒了！</p>}
        {list.map((cc) => {
           const daysLeft = getDaysLeft(cc.dueDate)
           return (
            <div key={cc.id} className="flex justify-between items-center p-3 bg-gray-50 rounded-lg border border-gray-100">
              <div>
                <div className="font-bold text-gray-700">{cc.bank}</div>
                <div className={`text-xs ${daysLeft <= 3 ? 'text-red-500 font-bold' : 'text-gray-400'}`}>
                  {daysLeft < 0 ? `逾期 ${Math.abs(daysLeft)} 天` : `剩余 ${daysLeft} 天`} ({new Date(cc.dueDate).getDate()}号)
                </div>
              </div>
              <div className="flex flex-col items-end gap-1">
                <span className="font-bold text-purple-600">¥{cc.amount}</span>
                <button 
                  onClick={() => payCreditCard(cc.id)}
                  className="text-xs bg-white border border-green-200 text-green-600 px-2 py-0.5 rounded shadow-sm hover:bg-green-50"
                >
                  标记已还
                </button>
              </div>
            </div>
           )
        })}
      </div>

      {/* 按钮或表单 */}
      {!showForm ? (
        <button 
          onClick={() => setShowForm(true)}
          className="w-full py-3 rounded-xl border-2 border-dashed border-purple-200 text-purple-500 font-bold flex justify-center items-center gap-2 hover:bg-purple-50"
        >
          <Plus className="w-5 h-5" /> 录入新账单
        </button>
      ) : (
        <div className="bg-purple-50 p-4 rounded-xl animate-in fade-in zoom-in">
           <h4 className="text-xs font-bold text-purple-400 mb-2 uppercase">新账单</h4>
           <CreditCardForm close={() => setShowForm(false)} />
        </div>
      )}
    </div>
  )
}

// 4. 固定支出表单组件 (复用之前的逻辑)
function FixedExpenseForm({ close }: { close: () => void }) {
  const handleSubmit = async (e: any) => {
    e.preventDefault()
    const form = e.target
    await addFixedExpense({
      title: form.title.value,
      bank: form.bank.value,
      amount: parseFloat(form.amount.value),
      dayOfMonth: parseInt(form.day.value),
      remainingMonths: parseInt(form.months.value)
    })
    close()
  }
  return (
    <form onSubmit={handleSubmit} className="text-sm space-y-3">
      <div className="flex gap-2">
        <input name="title" placeholder="类型 (如房贷)" className="flex-1 p-2 rounded border border-blue-200" required />
        <input name="bank" placeholder="还款卡" className="flex-1 p-2 rounded border border-blue-200" required />
      </div>
      <div className="flex gap-2">
        <input name="amount" type="number" step="0.01" placeholder="金额" className="flex-1 p-2 rounded border border-blue-200" required />
        <input name="day" type="number" max="31" placeholder="日" className="w-14 p-2 rounded border border-blue-200" required />
      </div>
      <input name="months" type="number" placeholder="剩余期数" className="w-full p-2 rounded border border-blue-200" required />
      <div className="flex gap-2 pt-2">
        <button type="button" onClick={close} className="flex-1 py-2 bg-gray-100 text-gray-500 rounded font-bold">取消</button>
        <button type="submit" className="flex-1 py-2 bg-blue-500 text-white rounded font-bold">保存</button>
      </div>
    </form>
  )
}

// 5. 信用卡表单组件
function CreditCardForm({ close }: { close: () => void }) {
  const handleSubmit = async (e: any) => {
    e.preventDefault()
    const form = e.target
    await addCreditCardBill({
      bank: form.bank.value,
      amount: parseFloat(form.amount.value),
      dueDate: new Date(form.date.value)
    })
    close()
  }
  return (
    <form onSubmit={handleSubmit} className="text-sm space-y-3">
      <div className="flex gap-2">
        <input name="bank" placeholder="银行 (如招行)" className="flex-1 p-2 rounded border border-purple-200" required />
        <input name="amount" type="number" step="0.01" placeholder="应还金额" className="flex-1 p-2 rounded border border-purple-200" required />
      </div>
      <input name="date" type="date" className="w-full p-2 rounded border border-purple-200" required />
      <div className="flex gap-2 pt-2">
        <button type="button" onClick={close} className="flex-1 py-2 bg-gray-100 text-gray-500 rounded font-bold">取消</button>
        <button type="submit" className="flex-1 py-2 bg-purple-500 text-white rounded font-bold">保存</button>
      </div>
    </form>
  )
}