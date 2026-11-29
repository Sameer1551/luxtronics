import type { Metadata } from "next";
import {
  Cormorant_Garamond,
  JetBrains_Mono,
  PT_Serif,
} from "next/font/google";
import { MotionProvider } from "@/components/providers/MotionProvider";
import { ThemeProvider } from "@/components/providers/ThemeProvider";
import { LanguageProvider } from "@/components/providers/LanguageProvider";
import { CurrencyProvider } from "@/components/providers/CurrencyProvider";
import { StoreProvider } from "@/components/providers/StoreProvider";
import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import "./globals.css";

const cormorantGaramond = Cormorant_Garamond({
  variable: "--font-cormorant",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  display: "swap",
});

const ptSerif = PT_Serif({
  variable: "--font-pt-serif",
  subsets: ["latin"],
  weight: ["400", "700"],
  display: "swap",
});

const jetBrainsMono = JetBrains_Mono({
  variable: "--font-jetbrains",
  subsets: ["latin"],
  weight: ["400", "500"],
  display: "swap",
});

export const metadata: Metadata = {
  title: {
    default: "Luxtronics — The Electronics Edit",
    template: "%s | LUXTRONICS",
  },
  description:
    "Shop considered technology and rugged electronics from Luxtronics. Curated hardware, Pan-India fulfillment, and direct advisory.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={`${cormorantGaramond.variable} ${ptSerif.variable} ${jetBrainsMono.variable} h-full`}
    >
      <body className="min-h-full flex flex-col bg-bg-primary text-ink-primary font-sans">
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[100] focus:rounded-md focus:bg-accent-gold focus:px-4 focus:py-2 focus:text-xs focus:font-semibold focus:text-bg-primary"
        >
          Skip to content
        </a>
        <MotionProvider>
          <ThemeProvider>
            <LanguageProvider>
              <CurrencyProvider>
                <StoreProvider>
                  <Header />
                  <div className="flex-1 flex flex-col">{children}</div>
                  <Footer />
                </StoreProvider>
              </CurrencyProvider>
            </LanguageProvider>
          </ThemeProvider>
        </MotionProvider>
      </body>
    </html>
  );
}
