import type { Metadata } from "next";

import { fontVariables } from "@/design-system/fonts";
import { modeInitScript } from "@/design-system/mode-script";
import { platformTheme } from "@/design-system/themes";
import { ThemeScope } from "@/design-system/themes/theme-scope";

import "./globals.css";

export const metadata: Metadata = {
  title: { default: "Flowershop", template: "%s · Flowershop" },
  description: "Plataforma completa para floriculturas: loja online, pedidos e gestão.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="pt-BR" className={fontVariables} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: modeInitScript }} />
      </head>
      <ThemeScope as="body" theme={platformTheme} className="min-h-dvh antialiased">
        {children}
      </ThemeScope>
    </html>
  );
}
