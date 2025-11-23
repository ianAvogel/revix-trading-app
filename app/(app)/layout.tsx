import { AppHeader } from "@/components/navigation/AppHeader"

export default function AppLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <>
      <AppHeader />
      <main>{children}</main>
    </>
  )
}
