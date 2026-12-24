import { Suspense } from 'react';
import { Geist, Geist_Mono } from 'next/font/google';
import './globals.css';
import { AuthProvider } from '@/context/AuthContext';
import { CartProvider } from '@/context/CartContext';
import { ToastProvider } from '@/context/ToastContext';
import Navbar from '@/components/Navbar';
import MobileBottomNav from '@/components/MobileBottomNav';
import Footer from '@/components/Footer';

const geistSans = Geist({
  variable: '--font-geist-sans',
  subsets: ['latin'],
});

const geistMono = Geist_Mono({
  variable: '--font-geist-mono',
  subsets: ['latin'],
});

export const metadata = {
  title: 'Amr Shop',
  description: 'Simple monochrome e-commerce storefront',
};

export default function RootLayout({ children }) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="flex min-h-full flex-col bg-[#FFFFFF] text-[#111111]">
        <ToastProvider>
          <AuthProvider>
            <CartProvider>
              <Suspense fallback={<div className="h-14 border-b border-[#E5E5E5] bg-white md:h-16" />}>
                <Navbar />
              </Suspense>
              <main className="mx-auto w-full max-w-[1280px] flex-1 px-4 py-6 sm:px-6 md:py-8">
                {children}
              </main>
              <Footer />
              <Suspense fallback={null}>
                <MobileBottomNav />
              </Suspense>
            </CartProvider>
          </AuthProvider>
        </ToastProvider>
      </body>
    </html>
  );
}
