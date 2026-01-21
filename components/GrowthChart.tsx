// 文件路径: components/GrowthChart.tsx
'use client'
import { LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer, ReferenceLine } from 'recharts'
import { motion } from 'framer-motion'

const CustomDot = (props: any) => {
  const { cx, cy, payload, dataLength, index, animalEmoji } = props;
  // 只在最后一个点显示动物
  if (index === dataLength - 1) {
    return (
      <foreignObject x={cx - 20} y={cy - 20} width={40} height={40}>
        <div className="text-2xl animate-bounce">{animalEmoji}</div>
      </foreignObject>
    );
  }
  return <circle cx={cx} cy={cy} r={3} fill="#EAB308" stroke="white" strokeWidth={2} />;
};

export default function GrowthChart({ data, target, animalEmoji }: any) {
  return (
    <div className="bg-white p-4 rounded-xl shadow-sm border border-yellow-100 mt-4">
      <div className="flex justify-between items-start mb-4">
        <div>
          <h3 className="font-bold text-gray-700 flex items-center gap-2">📈 动物成长趋势</h3>
          <p className="text-xs text-gray-400">看着它一天天长大...</p>
        </div>
        
        {/* 气泡提示 */}
        <motion.div 
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-yellow-400 text-white text-xs px-3 py-1.5 rounded-tr-xl rounded-bl-xl rounded-tl-xl shadow-md font-bold"
        >
          😋 好饿呀，快投喂我~
        </motion.div>
      </div>

      <div className="h-[200px] w-full text-xs">
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={data} margin={{ top: 20, right: 20, left: 0, bottom: 0 }}>
            <XAxis dataKey="name" tick={{fill: '#9CA3AF'}} axisLine={false} tickLine={false} />
            <YAxis hide domain={[0, 'dataMax + 1000']} />
            <Tooltip 
              contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 12px rgba(0,0,0,0.1)' }}
              cursor={{ stroke: '#FCD34D', strokeWidth: 2, strokeDasharray: '5 5' }}
            />
            {/* 目标线 */}
            <ReferenceLine y={target} label={{ value: '🎯 目标', fill: '#EF4444', fontSize: 10 }} stroke="#FCA5A5" strokeDasharray="3 3" />
            
            <Line 
              type="monotone" 
              dataKey="amount" 
              stroke="#EAB308" 
              strokeWidth={3} 
              dot={<CustomDot dataLength={data.length} animalEmoji={animalEmoji} />} 
              activeDot={{ r: 6, fill: '#EAB308' }}
            />
          </LineChart>
        </ResponsiveContainer>
      </div>
    </div>
  )
}