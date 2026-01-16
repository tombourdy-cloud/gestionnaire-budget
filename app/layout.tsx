import type { Metadata } from 'next'
import './globals.css'

export const metadata: Metadata = {
  title: 'Gestionnaire de Budget Personnel',
  description: 'Application de gestion de budget et suivi des dépenses',
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="fr">
      <body>{children}</body>
    </html>
  )
}
