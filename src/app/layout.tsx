import type { Metadata, Viewport } from "next";
import "./globals.css";


export const metadata: Metadata = {
  title: "OsaParty · Écoutez ensemble",
  description: "Écoute synchronisée Apple Music entre amis : paroles, chat, réactions et blind test. Par OsaLabs.",
  manifest: "/manifest.json",
  appleWebApp: { capable: true, statusBarStyle: "black-translucent", title: "OsaParty" },
};
export const viewport: Viewport = { themeColor: "#0a0a0f" };

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="fr">
      <body>
        {children}
      </body>
    </html>
  );
}
