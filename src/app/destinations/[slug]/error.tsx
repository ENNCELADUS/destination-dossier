'use client';

interface DestinationErrorProps {
    error: Error;
    reset: () => void;
}

export default function DestinationError({ error, reset }: DestinationErrorProps) {
    return (
        <main
            style={{
                minHeight: '100vh',
                background: '#0f0f0f',
                color: '#f5f0e8',
                display: 'grid',
                placeItems: 'center',
                padding: '24px',
                textAlign: 'center',
            }}
        >
            <div>
                <h1 style={{ fontSize: '1.6rem' }}>Couldn&apos;t load this dossier</h1>
                <p style={{ marginTop: '12px', opacity: 0.85 }}>{error.message || 'Unexpected error.'}</p>
                <button
                    type="button"
                    onClick={reset}
                    style={{
                        marginTop: '16px',
                        border: '1px solid rgba(245,240,232,0.4)',
                        background: 'transparent',
                        color: '#f5f0e8',
                        padding: '10px 14px',
                        borderRadius: 999,
                        cursor: 'pointer',
                    }}
                >
                    Retry
                </button>
            </div>
        </main>
    );
}
