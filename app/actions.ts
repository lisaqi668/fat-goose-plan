// 文件路径: app/actions.ts
'use server'

import { PrismaClient } from '@prisma/client'
import { revalidatePath } from 'next/cache'

const prisma = new PrismaClient()

// 1. 获取首页所有数据 (包含图表数据)
export async function getDashboardData() {
  const goals = await prisma.goal.findMany()
  const currentGoal = goals[0]

  const now = new Date()
  const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1)
  const endOfMonth = new Date(now.getFullYear(), now.getMonth() + 1, 0)

  // --- A. 基础数据 ---
  const transactions = await prisma.transaction.findMany({
    orderBy: { date: 'desc' },
    take: 20
  })

  // 投喂记录 (只看 INCOME)
  const feedings = await prisma.transaction.findMany({
    where: { type: 'INCOME' },
    orderBy: { date: 'desc' },
    take: 10
  })
  
  const fixedExpenses = await prisma.fixedExpense.findMany({ orderBy: { dayOfMonth: 'asc' } })
  const creditCards = await prisma.creditCardBill.findMany({ where: { isPaid: false }, orderBy: { dueDate: 'asc' } })

  // --- B. 财务概览计算 ---
  // 本月总收入 (存入/投喂)
  const incomeAgg = await prisma.transaction.aggregate({
    _sum: { amount: true },
    where: { type: 'INCOME', date: { gte: startOfMonth, lte: endOfMonth } }
  })

  // 本月日常支出
  const dailyExpenseAgg = await prisma.transaction.aggregate({
    _sum: { amount: true },
    where: { type: 'EXPENSE', date: { gte: startOfMonth, lte: endOfMonth } }
  })
  
  const monthlyIncome = incomeAgg._sum.amount || 0
  const dailyTotal = dailyExpenseAgg._sum.amount || 0
  const fixedTotal = fixedExpenses.reduce((sum, item) => sum + item.amount, 0)
  const creditTotal = creditCards.reduce((sum, item) => sum + item.amount, 0)
  
  // 预计可存 = 总收入 - (固定 + 信用卡 + 日常)
  const projectedSavings = monthlyIncome - (fixedTotal + creditTotal + dailyTotal)

  // --- C. 图表 1: 动物成长趋势 (近6个月的累计存款) ---
  // 这里简化模拟：按月分组取 INCOME 总和
  // 实际生产环境建议用 raw query，这里用 JS 处理
  const allIncomes = await prisma.transaction.findMany({
    where: { type: 'INCOME' },
    orderBy: { date: 'asc' }
  })
  
  const growthChartData = []
  let cumulative = 0
  // 简单按月聚合逻辑
  const monthMap = new Map<string, number>()
  allIncomes.forEach(t => {
    const monthKey = `${t.date.getMonth() + 1}月`
    const prev = monthMap.get(monthKey) || 0
    monthMap.set(monthKey, prev + t.amount)
  })
  // 转为数组
  for (const [key, val] of Array.from(monthMap.entries()).slice(-6)) { // 取最近6个月
    cumulative += val // 累计成长
    growthChartData.push({ name: key, amount: cumulative })
  }
  // 如果没数据，给个初始点
  if(growthChartData.length === 0) growthChartData.push({ name: '起始', amount: 0 })


  // --- D. 图表 2: 本月每日消费趋势 ---
  const allMonthExpenses = await prisma.transaction.findMany({
    where: { type: 'EXPENSE', date: { gte: startOfMonth, lte: endOfMonth } },
    orderBy: { date: 'asc' }
  })
  const expenseChartData = []
  // 初始化每一天 (1号到今天)
  const daysInMonth = now.getDate()
  for (let i = 1; i <= daysInMonth; i++) {
    const dayStr = `${i}日`
    // 找当天的总和
    const dayTotal = allMonthExpenses
      .filter(t => t.date.getDate() === i)
      .reduce((sum, t) => sum + t.amount, 0)
    expenseChartData.push({ name: dayStr, amount: dayTotal })
  }

  return { 
    goals, 
    feedings, 
    fixedExpenses, 
    creditCards,
    summary: {
      income: monthlyIncome,
      fixed: fixedTotal,
      credit: creditTotal,
      daily: dailyTotal,
      saved: projectedSavings
    },
    charts: {
      growth: growthChartData,
      expense: expenseChartData
    }
  }
}

// --- 下面是之前的写入函数 (保持不变) ---
export async function addTransaction(data: any) {
  await prisma.transaction.create({
    data: { ...data, date: new Date() }
  })
  if (data.type === 'INCOME') {
     let firstGoal = await prisma.goal.findFirst()
     if (firstGoal) {
       await prisma.goal.update({
         where: { id: firstGoal.id },
         data: { currentAmount: { increment: data.amount } }
       })
     }
  }
  revalidatePath('/')
}

export async function addFixedExpense(data: any) {
  await prisma.fixedExpense.create({ data })
  revalidatePath('/')
}

export async function addCreditCardBill(data: any) {
  await prisma.creditCardBill.create({ data })
  revalidatePath('/')
}

export async function payCreditCard(id: number) {
  await prisma.creditCardBill.update({ where: { id }, data: { isPaid: true } })
  revalidatePath('/')
}

export async function setGoal(id: number | undefined, name: string, target: number, gooseType: string = 'goose') {
  if (id) {
    await prisma.goal.update({ where: { id }, data: { name, targetAmount: target, gooseType } })
  } else {
    await prisma.goal.create({
      data: { name, targetAmount: target, currentAmount: 0, gooseType, deadline: new Date() }
    })
  }
  revalidatePath('/')
}

export async function getFilteredTransactions(period: 'day' | 'week' | 'month', offset: number = 0) {
  const now = new Date()
  let startDate = new Date()
  if (period === 'day') startDate.setHours(0, 0, 0, 0)
  else if (period === 'week') {
    const day = startDate.getDay() || 7
    if (day !== 1) startDate.setHours(-24 * (day - 1)) 
    startDate.setHours(0, 0, 0, 0)
  } else if (period === 'month') startDate = new Date(now.getFullYear(), now.getMonth(), 1)

  const transactions = await prisma.transaction.findMany({
    where: { date: { gte: startDate } },
    orderBy: { date: 'desc' },
    take: 5,
    skip: offset
  })
  return transactions
}