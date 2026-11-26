import type { Metadata } from 'next'
import { Plus_Jakarta_Sans } from 'next/font/google'
import './admin.css'

const jakartaSans = Plus_Jakarta_Sans({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700', '800'],
  variable: '--font-jakarta',
})

export const metadata: Metadata = {
  title: 'Admin Panel — Youvitation',
}

export default function RootAdminLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className={`${jakartaSans.className} ${jakartaSans.variable} admin-font-root`}>
      {children}
    </div>
  )
}
