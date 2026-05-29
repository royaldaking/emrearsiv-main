import type { Metadata } from 'next'
import './globals.css'

export const metadata: Metadata = {
  title: 'Emre Archive',
  description: 'Emre Archive',
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="tr">
      <body>
        {children}
      </body>
    </html>
  )
}
