import type { Metadata } from 'next';
import localFont from 'next/font/local';
import 'mapbox-gl/dist/mapbox-gl.css';
import './globals.css';
import { NavBar } from '@/components/NavBar';
import { getSiteUrl, SITE_DESCRIPTION, SITE_NAME, SITE_TITLE } from '@/lib/metadata';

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
    metadataBase: getSiteUrl(),
    applicationName: SITE_NAME,
    title: {
        default: SITE_TITLE,
        template: '%s | Curated Coordinates',
    },
    description: SITE_DESCRIPTION,
    alternates: {
        canonical: '/',
    },
    openGraph: {
        type: 'website',
        title: SITE_TITLE,
        description: SITE_DESCRIPTION,
        siteName: SITE_NAME,
        url: '/',
    },
    twitter: {
        card: 'summary',
        title: SITE_TITLE,
        description: SITE_DESCRIPTION,
    },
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
