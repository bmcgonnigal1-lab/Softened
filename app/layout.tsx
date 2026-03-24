import type { Metadata } from 'next'
import './globals.css'

export const metadata: Metadata = {
  title: "Softened — Say what you mean without starting a fight",
  description: 'Translate what you want to say to your partner into something that might actually land. Built on Gottman Method + NVC. Free.',
  openGraph: { title: 'Softened', description: "Say what you mean without starting a fight.", type: 'website' },
  twitter: { card: 'summary_large_image', title: 'Softened', description: "What you want to say → what you should actually say." },
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className="antialiased">{children}</body>
    </html>
  )
}
