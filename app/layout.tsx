import type { Metadata } from "next"
import { Inter, IBM_Plex_Mono } from "next/font/google"
import { ClerkProvider } from "@clerk/nextjs"
import "./globals.css"

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
})

const ibmPlexMono = IBM_Plex_Mono({
  subsets: ["latin"],
  weight: ["400", "600"],
  variable: "--font-ibm-plex-mono",
})

export const metadata: Metadata = {
  title: "AI-Group ERP",
  description: "Intern ERP-systeem voor AI-Group.nl",
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <ClerkProvider appearance={{ variables: { colorPrimary: "#3b6fd8" } }}>
      <html lang="nl" className={`${inter.variable} ${ibmPlexMono.variable} h-full`}>
        <body className="min-h-full">{children}</body>
      </html>
    </ClerkProvider>
  )
}
