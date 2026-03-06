export default function CollectionsLoading() {
    return (
        <main
            style={{
                minHeight: '100vh',
                background: '#0f0f0f',
                color: '#f5f0e8',
                display: 'grid',
                placeItems: 'center',
                padding: '24px',
            }}
        >
            <p style={{ opacity: 0.88, letterSpacing: '0.08em', textTransform: 'uppercase' }}>
                Loading collections...
            </p>
        </main>
    );
}
