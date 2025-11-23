"use client"

import { useState } from "react"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Share2, Copy, Check, Users, Trophy } from "lucide-react"
import { Card } from "@/components/ui/card"

interface ShareModalProps {
  open: boolean
  onClose: () => void
  userAlias?: string
}

export function ShareModal({ open, onClose, userAlias }: ShareModalProps) {
  const [copied, setCopied] = useState(false)

  const shareUrl = typeof window !== "undefined"
    ? userAlias
      ? `${window.location.origin}/u/${userAlias}`
      : window.location.origin
    : ""

  const copyToClipboard = async (text: string) => {
    try {
      await navigator.clipboard.writeText(text)
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    } catch (err) {
      console.error("Failed to copy:", err)
    }
  }

  const shareOnTwitter = () => {
    const text = userAlias
      ? `Check out my trading stats on Revix! 📈 Compete with me and see who's the better trader.`
      : `Join me on Revix - a paper trading platform to master crypto trading risk-free! 🚀`
    const url = `https://twitter.com/intent/tweet?text=${encodeURIComponent(text)}&url=${encodeURIComponent(shareUrl)}`
    window.open(url, "_blank", "width=550,height=420")
  }

  const shareOnFacebook = () => {
    const url = `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(shareUrl)}`
    window.open(url, "_blank", "width=550,height=420")
  }

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2 text-gray-900">
            <Share2 className="h-5 w-5 text-blue-600" />
            Invite Friends to Compete
          </DialogTitle>
          <DialogDescription className="text-gray-600">
            Share your profile and compete with friends on the leaderboard!
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4">
          {/* Share Link */}
          <div>
            <label className="text-sm font-medium text-gray-900 mb-2 block">
              Share Link
            </label>
            <div className="flex gap-2">
              <Input
                readOnly
                value={shareUrl}
                className="flex-1 bg-gray-50 border-gray-300 text-gray-900"
              />
              <Button
                onClick={() => copyToClipboard(shareUrl)}
                variant="outline"
                className="border-gray-300"
              >
                {copied ? (
                  <Check className="h-4 w-4 text-green-600" />
                ) : (
                  <Copy className="h-4 w-4" />
                )}
              </Button>
            </div>
          </div>

          {/* Quick Share Buttons */}
          <div>
            <label className="text-sm font-medium text-gray-900 mb-2 block">
              Quick Share
            </label>
            <div className="grid grid-cols-2 gap-2">
              <Button
                onClick={shareOnTwitter}
                variant="outline"
                className="justify-start border-gray-300 hover:bg-blue-50 hover:border-blue-300"
              >
                <svg className="h-4 w-4 mr-2" viewBox="0 0 24 24" fill="currentColor">
                  <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z"/>
                </svg>
                Twitter
              </Button>
              <Button
                onClick={shareOnFacebook}
                variant="outline"
                className="justify-start border-gray-300 hover:bg-blue-50 hover:border-blue-300"
              >
                <svg className="h-4 w-4 mr-2" fill="currentColor" viewBox="0 0 24 24">
                  <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z"/>
                </svg>
                Facebook
              </Button>
            </div>
          </div>

          {/* Benefits Card */}
          <Card className="bg-gradient-to-br from-blue-50 to-cyan-50 border-blue-200 p-4">
            <div className="space-y-3">
              <div className="flex items-center gap-3 text-gray-900">
                <Users className="h-5 w-5 text-blue-600" />
                <div>
                  <div className="font-semibold">Compare Stats</div>
                  <div className="text-xs text-gray-600">
                    See how you rank against your friends
                  </div>
                </div>
              </div>
              <div className="flex items-center gap-3 text-gray-900">
                <Trophy className="h-5 w-5 text-blue-600" />
                <div>
                  <div className="font-semibold">Join Tournaments</div>
                  <div className="text-xs text-gray-600">
                    Compete for prizes with friends
                  </div>
                </div>
              </div>
            </div>
          </Card>

          <Button
            onClick={onClose}
            className="w-full bg-blue-600 hover:bg-blue-700 text-white font-semibold"
          >
            Done
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  )
}
