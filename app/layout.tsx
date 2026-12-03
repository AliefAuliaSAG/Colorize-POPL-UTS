import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'Colorize - Color Harmony Generator',
  description: 'Interactive color wheel, nine color harmonies and hue-shifted tonal ramps.',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="antialiased">{children}</body>
    </html>
  );
}