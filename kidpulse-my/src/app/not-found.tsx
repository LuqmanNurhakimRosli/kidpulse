import Link from 'next/link'

export default function NotFound() {
  return (
    <main className="mx-auto flex min-h-dvh max-w-md flex-col items-start justify-center gap-3 p-6">
      <h1 className="text-3xl font-extrabold tracking-tight">Page not found</h1>
      <p className="text-muted-foreground">This address is not part of the demo.</p>
      <Link href="/" className="inline-flex min-h-11 items-center rounded-lg bg-primary px-4 font-semibold text-primary-foreground">Back to the start</Link>
    </main>
  )
}
