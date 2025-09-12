// layout.tsx
import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import { OrbThemeProvider, VoiceProvider } from "@tixae-labs/react-voice-orb";

const geistSans = Geist({
    variable: "--font-geist-sans",
    subsets: ["latin"],
});

const geistMono = Geist_Mono({
    variable: "--font-geist-mono",
    subsets: ["latin"],
});

export const metadata: Metadata = {
    title: "ElevenLabs Voice Orb",
    description: "Audio reactive orb with ElevenLabs integration",
};

export default function RootLayout({
                                       children,
                                   }: Readonly<{
    children: React.ReactNode;
}>) {
    return (
        <html lang="en">
        <body
            className={`${geistSans.variable} ${geistMono.variable} antialiased`}
            style={{
                margin: 0,
                padding: 0,
                height: "100vh",
                overflow: "hidden",
                backgroundColor: "#c084fc",
            }}
        >
                {children}
        </body>
        </html>
    );
}