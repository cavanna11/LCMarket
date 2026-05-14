import type { Metadata } from "next";
import { Inter, Fraunces } from "next/font/google";
import { Toaster } from "@/components/ui/sonner";
import { AuthProvider } from "@/lib/mock/auth";
import "./globals.css";

const inter = Inter({
  variable: "--font-sans",
  subsets: ["latin"],
  display: "swap",
});

const fraunces = Fraunces({
  variable: "--font-heading",
  subsets: ["latin"],
  display: "swap",
});

export const metadata: Metadata = {
  title: {
    default: "LC Market — La Costa Market",
    template: "%s · LC Market",
  },
  description:
    "El catálogo digital de los emprendimientos del Partido de la Costa. Descubrí ropa, accesorios, gastronomía y más. Pedí directo por WhatsApp.",
  keywords: [
    "LC Market",
    "La Costa Market",
    "Partido de la Costa",
    "emprendimientos locales",
    "catálogo digital",
    "ropa",
    "accesorios",
    "comprar local",
    "Costa Argentina",
  ],
  openGraph: {
    type: "website",
    locale: "es_AR",
    siteName: "LC Market",
    title: "LC Market — La Costa Market",
    description:
      "Descubrí productos de los emprendimientos locales del Partido de la Costa.",
  },
  robots: {
    index: true,
    follow: true,
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="es" className={`${inter.variable} ${fraunces.variable} h-full antialiased`}>
      <body className="min-h-full flex flex-col bg-background text-foreground">
        <AuthProvider>
          {children}
          <Toaster position="top-right" richColors closeButton />
        </AuthProvider>
      </body>
    </html>
  );
}
