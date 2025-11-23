"use client"
import React, { useState, useEffect } from "react"
import { motion } from "framer-motion"
import VirtualAccountCard from "@/components/VirtualAccountCard"
import MentorCard from "@/components/MentorCard"
import dynamic from "next/dynamic"
import TradeModal from "@/components/trade/TradeModal"
import ChatDrawer from "@/components/mentor/ChatDrawer"
import { Button } from "@/components/ui/button"
import { TimeTravelControls } from "@/components/TimeTravelControls"
import { useTimeStore } from "@/stores/timeStore"
import { Card } from "@/components/ui/card"
import { TrendingUp, TrendingDown, Wallet } from "lucide-react"
import {
  containerVariants,
  itemVariants,
} from "@/lib/animation-presets"

const CryptoChart = dynamic(() => import("@/components/chart/CryptoChart"), { ssr: false })

export default function DashboardShell({ initialAccount }: any) {
  const [isOpen, setOpen] = useState(false)
  const [tradeSide, setTradeSide] = useState<"BUY" | "SELL">("BUY")
  const [positions, setPositions] = useState<any[]>([])
  const [account, setAccount] = useState(initialAccount || {
    name: "Demo Account",
    equity: 50000,
    balance: 50000,
    roi: 0,
  })
  const [wsLatencyMs, setWsLatencyMs] = useState<number | null>(null)
  const [isMobile, setIsMobile] = useState(false)

  const { replayTimestamp } = useTimeStore()

  // Detect mobile
  useEffect(() => {
    const handleResize = () => {
      setIsMobile(window.innerWidth < 768)
    }
    handleResize()
    window.addEventListener("resize", handleResize)
    return () => window.removeEventListener("resize", handleResize)
  }, [])

  // Load account data and positions
  useEffect(() => {
    const loadData = async () => {
      try {
        const url = replayTimestamp
          ? `/api/accounts/me?timestamp=${replayTimestamp.toISOString()}`
          : "/api/accounts/me"
        const res = await fetch(url)
        const json = await res.json()
        if (json?.success && json.account) {
          setAccount(json.account)
        }

        // Load positions
        const posRes = await fetch("/api/portfolio/positions")
        const posJson = await posRes.json()
        if (posJson?.success && posJson.positions) {
          setPositions(posJson.positions)
        }
      } catch (err) {
        console.warn("Could not fetch account data")
      }
    }
    loadData()
    const interval = setInterval(loadData, 5000) // Refresh every 5 seconds
    return () => clearInterval(interval)
  }, [replayTimestamp])

  // Monitor WebSocket latency
  useEffect(() => {
    let mounted = true
    const ping = async () => {
      try {
        const start = Date.now()
        const url = replayTimestamp
          ? `/api/market/prices?timestamp=${replayTimestamp.toISOString()}`
          : "/api/market/prices"
        const res = await fetch(url)
        await res.json()
        const end = Date.now()
        if (mounted) setWsLatencyMs(end - start)
      } catch (err) {
        // no-op
      }
    }
    ping()
    const id = setInterval(ping, 3000)
    return () => {
      mounted = false
      clearInterval(id)
    }
  }, [replayTimestamp])

  return (
    <div className="w-full px-4 sm:px-6 lg:px-8 py-4 md:py-6">
      <motion.div
        className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-4 md:gap-6"
        variants={containerVariants}
        initial="hidden"
        animate="visible"
      >
        {/* Left Sidebar - Responsive */}
        <motion.div
          className="lg:col-span-3 space-y-4 md:space-y-6"
          variants={itemVariants}
        >
          <VirtualAccountCard account={account} />
          <TimeTravelControls />
        </motion.div>

        {/* Center - Chart - Full width on mobile, responsive on desktop */}
        <motion.div
          className="md:col-span-2 lg:col-span-6"
          variants={itemVariants}
        >
          <Card>
            <div className="p-3 sm:p-4 relative">
              <div className="absolute right-3 sm:right-4 top-3 sm:top-4 flex items-center gap-2 z-10">
                <div
                  className={
                    "h-2 w-2 rounded-full " +
                    (wsLatencyMs !== null && wsLatencyMs < 1000
                      ? "bg-green-400"
                      : "bg-yellow-500")
                  }
                />
                <div className="text-xs text-muted-foreground">
                  {wsLatencyMs ? `${wsLatencyMs}ms` : "—"}
                </div>
              </div>
              <CryptoChart symbol="BTC" timeframe="1m" />
            </div>
          </Card>
        </motion.div>

        {/* Right Sidebar - Responsive */}
        <motion.div
          className="md:col-span-2 lg:col-span-3 space-y-4 md:space-y-6"
          variants={itemVariants}
        >
          {/* Quick Trade Card - Prominent BUY/SELL */}
          <Card className="border-2 border-blue-200 bg-gradient-to-br from-white to-blue-50">
            <div className="p-4">
              <div className="flex items-center gap-2 mb-4">
                <Wallet className="h-5 w-5 text-blue-600" />
                <div className="text-lg font-bold text-gray-900">Quick Trade</div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <Button
                  size="lg"
                  onClick={() => {
                    setTradeSide("BUY")
                    setOpen(true)
                  }}
                  className="h-16 text-lg font-bold bg-green-600 hover:bg-green-700 text-white shadow-lg"
                >
                  <TrendingUp className="h-5 w-5 mr-2" />
                  BUY
                </Button>
                <Button
                  size="lg"
                  onClick={() => {
                    setTradeSide("SELL")
                    setOpen(true)
                  }}
                  className="h-16 text-lg font-bold bg-red-600 hover:bg-red-700 text-white shadow-lg"
                >
                  <TrendingDown className="h-5 w-5 mr-2" />
                  SELL
                </Button>
              </div>
              <p className="text-xs text-gray-600 mt-3 text-center">
                Trade BTC, ETH, SOL, DOGE, and more
              </p>
            </div>
          </Card>

          <MentorCard
            signal={{
              headline: "Long BTC — break above 30k",
              confidence: 84,
              shortExplain: "Momentum growing with MA crossover and low RSI.",
            }}
          />
        </motion.div>
      </motion.div>

      {/* Open Positions - Full width */}
      <motion.div
        className="mt-4 md:mt-6"
        variants={itemVariants}
        initial="hidden"
        animate="visible"
      >
        <Card>
          <div className="p-4">
            <div className="text-lg font-bold mb-4 text-gray-900">Open Positions</div>
            {positions.length > 0 ? (
              <div className="space-y-3">
                {positions.map((pos) => (
                  <div
                    key={pos.id}
                    className="flex items-center justify-between p-3 bg-gray-50 rounded-lg border border-gray-200"
                  >
                    <div className="flex items-center gap-3">
                      <div className={`px-2 py-1 rounded text-xs font-bold ${
                        pos.side === "LONG" ? "bg-green-100 text-green-800" : "bg-red-100 text-red-800"
                      }`}>
                        {pos.side}
                      </div>
                      <div>
                        <div className="font-bold text-gray-900">{pos.symbol}</div>
                        <div className="text-xs text-gray-600">
                          {pos.quantity} @ ${pos.entryPrice?.toFixed(2)}
                        </div>
                      </div>
                    </div>
                    <div className="text-right">
                      <div className={`font-bold ${
                        pos.unrealizedPnL >= 0 ? "text-green-600" : "text-red-600"
                      }`}>
                        ${pos.unrealizedPnL?.toFixed(2)}
                      </div>
                      <div className="text-xs text-gray-600">
                        {((pos.unrealizedPnL / (pos.entryPrice * pos.quantity)) * 100).toFixed(2)}%
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-8 text-gray-600">
                <Wallet className="h-12 w-12 mx-auto mb-3 opacity-30" />
                <p className="font-medium">No open positions</p>
                <p className="text-sm text-gray-500 mt-1">
                  Click BUY or SELL above to start trading
                </p>
              </div>
            )}
          </div>
        </Card>
      </motion.div>

      {/* Modals */}
      <TradeModal
        open={isOpen}
        onClose={() => {
          setOpen(false)
          // Reload positions after trade
          setTimeout(async () => {
            const posRes = await fetch("/api/portfolio/positions")
            const posJson = await posRes.json()
            if (posJson?.success && posJson.positions) {
              setPositions(posJson.positions)
            }
          }, 500)
        }}
        accountId={account?.id ?? "demo-account"}
        defaultSymbol="BTC"
        defaultSide={tradeSide}
      />
      <ChatDrawer accountId={account?.id} />
    </div>
  )
}
