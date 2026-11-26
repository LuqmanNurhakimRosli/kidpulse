import { AppShell } from '@/components/app-shell'

export default function Page() {
  return (
    <AppShell role="parent">
      <h1 className="text-3xl font-extrabold tracking-tight">Parent Portal</h1>
      <p className="mt-2 text-muted-foreground">This portal arrives in Milestone 3.</p>
    </AppShell>
  )
}
