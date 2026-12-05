import "./globals.css";
export const metadata={title:"MoneyKit — Free Financial Calculators",description:"Private on-device financial calculators, budgeting tools and financial planning workspace. No account required."};
export const viewport={themeColor:[{media:"(prefers-color-scheme: light)",color:"#f5f5f3"},{media:"(prefers-color-scheme: dark)",color:"#111c24"}]};
export default function RootLayout({children}){return <html lang="en"><body>{children}</body></html>}
