import Link from 'next/link';
import './NavBar.css';

export function NavBar() {
    return (
        <nav className="atlas-nav" aria-label="Main navigation">
            <Link href="/" className="atlas-nav-logo">
                Curated Coordinates
            </Link>
            <div className="atlas-nav-links">
                <Link href="/" className="atlas-nav-link">
                    Atlas
                </Link>
                <Link href="/collections" className="atlas-nav-link">
                    Collections
                </Link>
            </div>
        </nav>
    );
}
