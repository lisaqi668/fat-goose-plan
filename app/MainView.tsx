// 文件路径: app/MainView.tsx
'use client'
import { useState } from 'react'
import { Home, PieChart } from 'lucide-react'

// 引入所有组件
import AnimalDisplay from '@/components/AnimalDisplay'
import ManualDeposit from '@/components/ManualDeposit'
import GrowthChart from '@/components/GrowthChart'
import MonthlyOverview from '@/components/MonthlyOverview'
import OverviewDashboard from '@/components/OverviewDashboard'
import ExpenseChart from '@/components/ExpenseChart'
import ManualExpense from '@/components/ManualExpense'
import TransactionList from '@/components/TransactionList'

export default function MainView({ data }: { data: any }) {
  const [activeTab, setActiveTab] = useState<'save' | 'manage'>('save')
  const { goals, feedings, summary, charts } = data
  const currentGoal = goals[0]
  
  // 获取动物 Emoji 用于图表
  const getEmoji = () => {
    const type = currentGoal?.gooseType || 'goose'
    const dict: any = { goose: '🦢', cat: '🐱', dog: '🐶', panda: '🐼', dragon: '🐲' }
    return dict[type] || '🦢'
  }

  return (
    <div className="pb-24"> {/* 底部留白给 TabBar */}
      
      {/* ================= Tab 1: 养动物 (存钱) ================= */}
      {activeTab === 'save' && (
        <div className="p-4 space-y-6 animate-in fade-in slide-in-from-right-4 duration-300">
          <header className="pt-8 mb-2">
            <h1 className="text-2xl font-bold text-gray-800">Hi, 你的{currentGoal.name}</h1>
            <p className="text-sm text-gray-400">今天也要努力把肚子填饱哦！</p>
          </header>

          {/* 1. 动物展示 */}
          <AnimalDisplay 
            current={currentGoal.currentAmount} 
            target={currentGoal.targetAmount}
            name={currentGoal.name}
            goalId={currentGoal.id}
            feedings={feedings}
            animalType={currentGoal.gooseType}
          />

          {/* 2. 投喂按钮 (全宽) */}
          <div className="bg-yellow-50 p-1 rounded-2xl border-2 border-yellow-200 shadow-sm">
             <ManualDeposit />
          </div>

          {/* 3. 成长趋势图 (新) */}
          <GrowthChart 
            data={charts.growth} 
            target={currentGoal.targetAmount} 
            animalEmoji={getEmoji()} 
          />
        </div>
      )}

      {/* ================= Tab 2: 管账 (收支) ================= */}
      {activeTab === 'manage' && (
        <div className="p-4 space-y-6 animate-in fade-in slide-in-from-right-4 duration-300">
          <header className="pt-8 mb-2">
             <h1 className="text-2xl font-bold text-gray-800">财务管家</h1>
             <p className="text-sm text-gray-400">清晰掌握每一笔收支</p>
          </header>

          {/* 1. 本月概览 (新) */}
          <MonthlyOverview summary={summary} />
          
          {/* 2. 弹窗管理 (固定支出/信用卡) */}
          {/* 这里复用 OverviewDashboard 里的弹窗逻辑，但只展示按钮区，因为上面已经有概览了 */}
          <OverviewDashboard data={data} />

          {/* 3. 每日消费趋势图 (新) */}
          <ExpenseChart data={charts.expense} />

          {/* 4. 记支出 + 截图 */}
          <div className="h-32">
            <ManualExpense />
          </div>

          {/* 5. 近期流水 */}
          <TransactionList />
        </div>
      )}

      {/* ================= 底部导航栏 ================= */}
      <div className="fixed bottom-6 left-4 right-4 bg-white/90 backdrop-blur-md rounded-2xl shadow-2xl border border-gray-100 p-2 flex justify-around z-50">
        <button 
          onClick={() => setActiveTab('save')}
          className={`flex-1 py-3 rounded-xl flex items-center justify-center gap-2 transition-all ${
            activeTab === 'save' ? 'bg-yellow-400 text-white shadow-lg shadow-yellow-200' : 'text-gray-400 hover:bg-gray-50'
          }`}
        >
          <Home className="w-5 h-5" />
          <span className="text-sm font-bold">养动物</span>
        </button>

        <button 
          onClick={() => setActiveTab('manage')}
          className={`flex-1 py-3 rounded-xl flex items-center justify-center gap-2 transition-all ${
            activeTab === 'manage' ? 'bg-gray-800 text-white shadow-lg' : 'text-gray-400 hover:bg-gray-50'
          }`}
        >
          <PieChart className="w-5 h-5" />
          <span className="text-sm font-bold">管账本</span>
        </button>
      </div>
    </div>
  )
}