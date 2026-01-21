// 文件路径: components/AnimalDisplay.tsx
'use client'
import { useState } from 'react'
import { motion } from 'framer-motion'
import { Pencil, Save, X, Target, History, Clock } from 'lucide-react'
import { setGoal } from '@/app/actions'

// 动物成长字典
const ANIMAL_TYPES: any = {
  goose:  ['🥚', '🐥', '🦢', '🚀'],
  cat:    ['🥚', '🐱', '🐈', '😻'],
  dog:    ['🥚', '🐶', '🐕', '😎'],
  panda:  ['🥚', '🐼', '🎋', '🧘'],
  dragon: ['🥚', '🐲', '🐉', '👑'],
}

export default function AnimalDisplay({ 
  current, 
  target, 
  name,
  goalId,
  feedings,
  animalType = 'goose' // 接收动物类型
}: any) {
  const [isEditing, setIsEditing] = useState(false)
  const [showHistory, setShowHistory] = useState(false)
  const [tempName, setTempName] = useState(name)
  const [tempTarget, setTempTarget] = useState(target)

  const progress = target > 0 ? Math.min((current / target) * 100, 100) : 0
  
  // 根据类型和进度获取 Emoji
  const getAnimalEmoji = () => {
    const stages = ANIMAL_TYPES[animalType] || ANIMAL_TYPES['goose']
    if (progress < 10) return stages[0]
    if (progress < 40) return stages[1]
    if (progress < 80) return stages[2]
    return stages[3]
  }

  const handleSave = async () => {
    if (tempName && tempTarget > 0) {
      await setGoal(goalId, tempName, Number(tempTarget), animalType)
      setIsEditing(false)
    }
  }

  const handleCancel = () => {
    setTempName(name)
    setTempTarget(target)
    setIsEditing(false)
  }

  return (
    <div className="bg-white p-6 rounded-2xl shadow-lg text-center border-2 border-yellow-100 relative group overflow-hidden">
      {/* 按钮组 */}
      {!isEditing && !showHistory && (
        <>
          <button onClick={() => { setTempName(name); setTempTarget(target); setIsEditing(true); }} className="absolute top-4 right-4 text-gray-300 hover:text-yellow-600 p-2 rounded-full hover:bg-yellow-50 transition z-20">
            <Pencil className="w-4 h-4" />
          </button>
          <button onClick={() => setShowHistory(true)} className="absolute top-4 left-4 text-gray-300 hover:text-yellow-600 p-2 rounded-full hover:bg-yellow-50 transition z-20">
            <History className="w-4 h-4" />
          </button>
        </>
      )}

      {/* 历史记录遮罩 (省略部分代码，逻辑不变，只展示核心) */}
      {showHistory && (
        <div className="absolute inset-0 bg-white/95 z-30 flex flex-col p-4 animate-in slide-in-from-bottom-5">
           <div className="flex justify-between items-center mb-4 border-b border-yellow-100 pb-2">
             <h3 className="font-bold text-yellow-800 flex items-center gap-2"><Clock className="w-4 h-4"/> 投喂日记</h3>
             <button onClick={() => setShowHistory(false)}><X className="w-5 h-5 text-gray-400"/></button>
           </div>
           <div className="flex-1 overflow-y-auto space-y-3 pr-1 custom-scrollbar">
             {feedings?.map((item:any) => (
                <div key={item.id} className="flex justify-between text-sm border-b border-dashed border-gray-100 pb-2">
                  <div className="text-left"><div className="text-gray-800">{item.description}</div><div className="text-xs text-gray-400">{new Date(item.date).toLocaleDateString()}</div></div>
                  <div className="font-bold text-green-600">+¥{item.amount}</div>
                </div>
             ))}
           </div>
        </div>
      )}

      {/* 编辑模式 */}
      {isEditing ? (
        <div className="mb-4 space-y-2 relative z-10 animate-in fade-in zoom-in">
          <input value={tempName} onChange={e=>setTempName(e.target.value)} className="w-full text-center font-bold text-gray-700 border-b-2 border-yellow-300 focus:outline-none bg-yellow-50"/>
          <div className="flex justify-center gap-2 text-sm"><Target className="w-4 h-4"/><input type="number" value={tempTarget} onChange={e=>setTempTarget(Number(e.target.value))} className="w-24 text-center border-b-2 border-yellow-300 bg-yellow-50"/></div>
          <div className="flex justify-center gap-2 mt-2"><button onClick={handleCancel} className="p-1 bg-gray-100 rounded"><X className="w-4 h-4"/></button><button onClick={handleSave} className="p-1 bg-yellow-400 text-white rounded"><Save className="w-4 h-4"/></button></div>
        </div>
      ) : (
        <h3 className="text-xl font-bold text-gray-700 mb-4 relative z-10">{name}</h3>
      )}

      {/* 动物展示区 (核心修改) */}
      <div className="h-32 flex items-center justify-center relative my-2 z-0">
        <motion.div
          initial={{ scale: 0.8 }}
          animate={{ scale: 1 + (progress / 200), rotate: progress === 100 ? [0, 10, -10, 0] : 0 }}
          className="text-9xl cursor-pointer select-none"
        >
          {getAnimalEmoji()}
        </motion.div>
      </div>

      {/* 进度条 */}
      <div className="mt-4 relative z-10">
        <div className="flex justify-between text-sm text-gray-500 mb-1"><span>¥{current.toLocaleString()}</span><span className="text-gray-400">¥{target.toLocaleString()}</span></div>
        <div className="w-full bg-gray-200 rounded-full h-4 overflow-hidden"><motion.div className="bg-yellow-400 h-4 rounded-full" initial={{width:0}} animate={{width:`${progress}%`}} /></div>
        <p className="text-xs text-center mt-2 text-yellow-600 font-medium">进度: {progress.toFixed(1)}%</p>
      </div>
    </div>
  )
}