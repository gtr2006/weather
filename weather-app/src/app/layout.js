import "./globals.css";

export const metadata = {
  title: "Weather App",
  description: "Search any city and see the weather instantly",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en" className="h-full antialiased">
      <body className="min-h-full flex flex-col">{children}</body>
    </html>
  );
}
