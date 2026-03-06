import { PortableText } from 'next-sanity';
import type { PortableTextBlock } from 'sanity';
import './editorial.css';

interface PortableTextRendererProps {
    value: PortableTextBlock[] | null | undefined;
    className?: string;
}

function isSafeHref(href: unknown): href is string {
    if (typeof href !== 'string') {
        return false;
    }

    const trimmed = href.trim();
    if (!trimmed || trimmed.startsWith('//')) {
        return false;
    }

    if (trimmed.startsWith('/') || trimmed.startsWith('#') || trimmed.startsWith('?')) {
        return true;
    }

    try {
        const url = new URL(trimmed);
        return (
            url.protocol === 'http:' ||
            url.protocol === 'https:' ||
            url.protocol === 'mailto:' ||
            url.protocol === 'tel:'
        );
    } catch {
        return false;
    }
}

const components = {
    block: {
        h2: ({ children }: { children?: React.ReactNode }) => <h2>{children}</h2>,
        h3: ({ children }: { children?: React.ReactNode }) => <h3>{children}</h3>,
        h4: ({ children }: { children?: React.ReactNode }) => <h4>{children}</h4>,
        blockquote: ({ children }: { children?: React.ReactNode }) => (
            <blockquote>{children}</blockquote>
        ),
    },
    marks: {
        link: ({
            children,
            value,
        }: {
            children?: React.ReactNode;
            value?: { href?: string };
        }) => {
            if (!isSafeHref(value?.href)) {
                return <>{children}</>;
            }

            return (
                <a href={value.href} target="_blank" rel="noopener noreferrer">
                    {children}
                </a>
            );
        },
    },
};

export function PortableTextRenderer({ value, className }: PortableTextRendererProps) {
    if (!value || value.length === 0) {
        return null;
    }

    return (
        <div className={`editorial-content ${className ?? ''}`.trim()} data-testid="editorial-content">
            <PortableText value={value} components={components} />
        </div>
    );
}
