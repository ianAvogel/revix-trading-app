import { NextRequest, NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"

export async function GET(
  request: NextRequest,
  { params }: { params: { alias: string } }
) {
  try {
    const { alias } = params

    if (!alias) {
      return NextResponse.json(
        { success: false, message: "Alias is required" },
        { status: 400 }
      )
    }

    // Find user by alias
    const user = await prisma.user.findUnique({
      where: { alias },
      select: {
        id: true,
        alias: true,
        email: true,
        createdAt: true,
        isPublic: true,
      },
    })

    if (!user) {
      return NextResponse.json(
        { success: false, message: "User not found" },
        { status: 404 }
      )
    }

    // Check if profile is public
    if (!user.isPublic) {
      return NextResponse.json(
        { success: false, message: "This profile is private" },
        { status: 403 }
      )
    }

    // Get user's virtual account
    const account = await prisma.virtualAccount.findFirst({
      where: { userId: user.id },
      orderBy: { createdAt: "desc" },
    })

    if (!account) {
      return NextResponse.json(
        {
          success: true,
          profile: {
            user: {
              alias: user.alias,
              email: user.isPublic ? user.email : undefined,
              createdAt: user.createdAt.toISOString(),
            },
            stats: {
              rank: 0,
              roi: 0,
              totalTrades: 0,
              winRate: 0,
              maxDrawdown: 0,
              totalPnL: 0,
              averageReturnPerTrade: 0,
            },
            recentTrades: [],
            isPublic: user.isPublic,
          },
        },
        { status: 200 }
      )
    }

    // Get all trades for this account
    const trades = await prisma.trade.findMany({
      where: { accountId: account.id },
      orderBy: { timestamp: "desc" },
      take: 100,
    })

    // Calculate stats
    const totalTrades = trades.length
    const winningTrades = trades.filter((t) => t.realizedPnL > 0).length
    const winRate = totalTrades > 0 ? (winningTrades / totalTrades) * 100 : 0
    const totalPnL = trades.reduce((sum, t) => sum + (t.realizedPnL || 0), 0)
    const averageReturnPerTrade = totalTrades > 0 ? totalPnL / totalTrades : 0

    const initialBalance = 50000
    const roi = ((account.equity - initialBalance) / initialBalance) * 100

    // Calculate max drawdown
    let maxDrawdown = 0
    let peak = initialBalance
    let runningEquity = initialBalance

    for (const trade of trades.slice().reverse()) {
      runningEquity += trade.realizedPnL || 0
      if (runningEquity > peak) {
        peak = runningEquity
      }
      const drawdown = ((peak - runningEquity) / peak) * 100
      if (drawdown > maxDrawdown) {
        maxDrawdown = drawdown
      }
    }

    // Get leaderboard rank
    const leaderboardEntry = await prisma.leaderboardEntry.findFirst({
      where: {
        userId: user.id,
        period: "GLOBAL",
      },
    })

    // Get recent trades (last 10)
    const recentTrades = trades.slice(0, 10).map((t) => ({
      id: t.id,
      symbol: t.symbol,
      side: t.side,
      quantity: t.quantity,
      price: t.price,
      pnl: t.realizedPnL || 0,
      timestamp: t.timestamp.toISOString(),
    }))

    return NextResponse.json(
      {
        success: true,
        profile: {
          user: {
            alias: user.alias,
            email: user.isPublic ? user.email : undefined,
            createdAt: user.createdAt.toISOString(),
          },
          stats: {
            rank: leaderboardEntry?.rank || 0,
            roi: Number(roi.toFixed(2)),
            totalTrades,
            winRate: Number(winRate.toFixed(2)),
            maxDrawdown: Number(maxDrawdown.toFixed(2)),
            totalPnL: Number(totalPnL.toFixed(2)),
            averageReturnPerTrade: Number(averageReturnPerTrade.toFixed(2)),
          },
          recentTrades,
          isPublic: user.isPublic,
        },
      },
      { status: 200 }
    )
  } catch (error) {
    console.error("Error fetching user profile:", error)
    return NextResponse.json(
      { success: false, message: "Internal server error" },
      { status: 500 }
    )
  }
}
