import "@fontsource-variable/inter/wght.css";
import "@fontsource/instrument-serif/latin-400-italic.css";
import "./globals.css";
export const metadata = {
  title: "Folioverse — Interactive portfolios",
  description: "Explore immersive themes and build a shareable portfolio.",
};
export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
