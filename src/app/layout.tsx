import type { Metadata } from 'next';
import localFont from 'next/font/local';
import 'mapbox-gl/dist/mapbox-gl.css';
import './globals.css';
import { NavBar } from '@/components/NavBar';

const inter = localFont({
    src: [
        {
            path: './fonts/InterVariable.woff2',
            style: 'normal',
            weight: '100 900',
        },
        {
            path: './fonts/InterVariable-Italic.woff2',
            style: 'italic',
            weight: '100 900',
        },
    ],
    variable: '--font-inter',
    display: 'swap',
});

export const metadata: Metadata = {
    title: 'Curated Coordinates — The Aesthetic Atlas',
    description:
        'An interactive, editorial travel journal. Explore destinations through a curated map experience.',
};

export default function RootLayout({
    children,
}: {
    children: React.ReactNode;
}) {
    return (
        <html lang="en">
            <body className={inter.variable}>
                <NavBar />
                {children}
            </body>
        </html>
    );
}

