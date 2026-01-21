// 文件路径: app/page.tsx
import { redirect } from 'next/navigation'
import { getDashboardData } from './actions'
import MainView from './MainView' // 引入刚写的双 Tab 视图

export default async function Home() {
  const data: any = await getDashboardData() 
  const { goals } = data
  
  // 新用户跳转引导页
  if (!goals || goals.length === 0) {
    redirect('/welcome')
  }

  return (
    <main className="min-h-screen bg-gray-50 max-w-md mx-auto shadow-2xl overflow-hidden font-sans relative">
       {/* 把数据传给客户端组件 */}
       <MainView data={data} />
    </main>
  )
}