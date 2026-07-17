import "./globals.css";

export const metadata = {
  title: "OKF vs RAG Decision Agent",
  description: "Choose between operational knowledge flows and retrieval augmented generation with clarity.",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
