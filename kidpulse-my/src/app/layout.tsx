import type { Metadata } from 'next'
import { Plus_Jakarta_Sans } from 'next/font/google'
import './globals.css'

const jakarta = Plus_Jakarta_Sans({ variable: '--font-sans', subsets: ['latin'] })

export const metadata: Metadata = {
  title: 'KidPulse MY',
  description: 'Childcare management prototype for TASKA and TADIKA centres. All data is fictional.',
}

export default function RootLayout({ children }: LayoutProps<'/'>) {
  return (
    <html lang="en-MY" className={`${jakarta.variable} h-full antialiased`}>
      <body className="flex min-h-full flex-col">{children}</body>
    </html>
  )
}
