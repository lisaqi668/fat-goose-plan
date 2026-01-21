// 文件路径: app/welcome/page.tsx
'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { setGoal } from '@/app/actions' // 复用之前的保存动作
import { Loader2, ArrowRight } from 'lucide-react'

// 定义支持的动物及其表情包 (蛋 -> 幼崽 -> 成年 -> 富豪)
const ANIMALS = [
  { id: 'goose', name: '大肥鹅', emoji: '🦢', stages: ['🥚', '🐥', '🦢', '🚀'] },
  { id: 'cat',   name: '招财猫', emoji: '🐱', stages: ['🥚', '🐱', '🐈', '😻'] },
  { id: 'dog',   name: '旺财狗', emoji: '🐶', stages: ['🥚', '🐶', '🐕', '😎'] },
  { id: 'panda', name: '圆滚滚', emoji: '🐼', stages: ['🥚', '🐼', '🎋', '🧘'] },
  { id: 'dragon',name: '存钱龙', emoji: '🐲', stages: ['🥚', '🐲', '🐉', '👑'] },
]

export default function Welcome() {
  const router = useRouter()
  const [step, setStep] = useState(1) // 1:选动物, 2:定目标
  const [selectedAnimal, setSelectedAnimal] = useState(ANIMALS[0])
  const [target, setTarget] = useState('')
  const [planName, setPlanName] = useState('')
  const [loading, setLoading] = useState(false)

  const handleStart = async () => {
    if (!target || !planName) return
    setLoading(true)
    try {
      // 保存目标，把 animalId 存入 gooseType 字段
      // id 传 undefined 表示创建新目标
      await setGoal(undefined, planName, parseFloat(target), selectedAnimal.id)
      router.push('/') // 跳转回首页
    } catch (err) {
      console.error(err)
    } finally {
      setLoading(false)
    }
  }

  return (
    <main className="min-h-screen bg-yellow-400 flex flex-col items-center justify-center p-6 text-center font-sans">
      
      <div className="bg-white w-full max-w-md rounded-3xl p-8 shadow-2xl space-y-6 animate-in zoom-in duration-300">
        
        {/* --- 步骤 1: 选动物 --- */}
        {step === 1 && (
          <>
            <h1 className="text-2xl font-bold text-gray-800">👋 欢迎！<br/>请选择你的存钱伴侣</h1>
            <p className="text-gray-400 text-sm">它会随着你的存款积蓄慢慢长大哦</p>
            
            <div className="grid grid-cols-3 gap-3 mt-4">
              {ANIMALS.map(animal => (
                <button
                  key={animal.id}
                  onClick={() => setSelectedAnimal(animal)}
                  className={`p-3 rounded-xl border-2 transition relative ${
                    selectedAnimal.id === animal.id 
                      ? 'border-yellow-500 bg-yellow-50' 
                      : 'border-gray-100 hover:border-yellow-200'
                  }`}
                >
                  <div className="text-4xl mb-1">{animal.emoji}</div>
                  <div className="text-xs font-bold text-gray-600">{animal.name}</div>
                  {selectedAnimal.id === animal.id && (
                    <div className="absolute -top-2 -right-2 bg-yellow-500 text-white rounded-full w-5 h-5 flex items-center justify-center text-xs">✓</div>
                  )}
                </button>
              ))}
            </div>

            <button
              onClick={() => setStep(2)}
              className="w-full bg-gray-800 text-white font-bold py-3 rounded-xl mt-4 flex items-center justify-center gap-2 hover:bg-black transition"
            >
              下一步 <ArrowRight className="w-4 h-4" />
            </button>
          </>
        )}

        {/* --- 步骤 2: 定目标 --- */}
        {step === 2 && (
          <>
             <div className="text-6xl mb-4 animate-bounce">{selectedAnimal.emoji}</div>
             <h2 className="text-xl font-bold text-gray-800">为“{selectedAnimal.name}”制定计划</h2>
             
             <div className="space-y-4 text-left">
               <div>
                 <label className="text-xs font-bold text-gray-500 ml-1">计划名称</label>
                 <input 
                   type="text" 
                   placeholder={`例如: 养${selectedAnimal.name}买车计划`}
                   value={planName}
                   onChange={e => setPlanName(e.target.value)}
                   className="w-full bg-gray-50 border border-gray-200 rounded-xl p-3 focus:outline-yellow-500 font-bold text-gray-700"
                 />
               </div>
               
               <div>
                 <label className="text-xs font-bold text-gray-500 ml-1">目标金额</label>
                 <div className="relative">
                    <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400">¥</span>
                    <input 
                      type="number" 
                      placeholder="50000"
                      value={target}
                      onChange={e => setTarget(e.target.value)}
                      className="w-full bg-gray-50 border border-gray-200 rounded-xl p-3 pl-8 focus:outline-yellow-500 font-bold text-gray-700 text-lg"
                    />
                 </div>
               </div>
             </div>

             <div className="flex gap-3 mt-6">
                <button onClick={() => setStep(1)} className="flex-1 py-3 text-gray-400 font-bold">返回</button>
                <button
                  onClick={handleStart}
                  disabled={!target || !planName || loading}
                  className="flex-[2] bg-yellow-400 text-white font-bold py-3 rounded-xl hover:bg-yellow-500 transition shadow-lg shadow-yellow-200 disabled:opacity-50 flex justify-center items-center"
                >
                  {loading ? <Loader2 className="animate-spin" /> : '开始养成！'}
                </button>
             </div>
          </>
        )}

      </div>
    </main>
  )
}