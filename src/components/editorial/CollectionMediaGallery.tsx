'use client';

import Image from 'next/image';
import type { CollectionGalleryItem } from '@/lib/collection-media';

interface CollectionMediaGalleryProps {
    items: CollectionGalleryItem[];
}

export function CollectionMediaGallery({ items }: CollectionMediaGalleryProps) {
    if (items.length === 0) {
        return null;
    }

    return (
        <section className="collection-media" aria-labelledby="collection-gallery-heading">
            <div className="collection-media-header">
                <h2 id="collection-gallery-heading">Gallery</h2>
                <p>Editorial moments across the collection, spanning stills from Sanity and motion from Mux.</p>
            </div>

            <ul className="collection-media-grid">
                {items.map((item) => (
                    <li key={item.key} className="collection-media-card">
                        <figure>
                            {item.kind === 'image' ? (
                                <div className="collection-media-frame">
                                    <Image
                                        className="collection-media-asset"
                                        src={item.imageUrl}
                                        alt={item.alt}
                                        fill
                                        unoptimized
                                        sizes="(max-width: 767px) 100vw, 50vw"
                                    />
                                </div>
                            ) : (
                                <iframe
                                    className="collection-media-asset collection-media-video"
                                    src={`https://player.mux.com/${item.muxPlaybackId}`}
                                    title={item.alt}
                                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; fullscreen"
                                    allowFullScreen
                                    loading="lazy"
                                    data-testid={`collection-video-${item.muxPlaybackId}`}
                                />
                            )}
                            {item.caption ? (
                                <figcaption className="collection-media-caption">{item.caption}</figcaption>
                            ) : null}
                        </figure>
                    </li>
                ))}
            </ul>
        </section>
    );
}
