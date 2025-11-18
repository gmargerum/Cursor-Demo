import type { Metadata } from 'next'
import './globals.css'

export const metadata: Metadata = {
  title: 'Chess vs OpenAI',
  description: 'Play chess against OpenAI',
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  )
}

