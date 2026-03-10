import { PortableTextRenderer } from '@/components/editorial/PortableTextRenderer';
import { CuratedCornerCard } from '@/components/editorial/CuratedCornerCard';
import { HotelCard } from '@/components/editorial/HotelCard';
import { PlaceCard } from '@/components/editorial/PlaceCard';
import type { CuratedCorner, DestinationDossier, PlaceSummary } from '@/lib/types';

interface DestinationDossierSectionsProps {
  overview?: DestinationDossier['overview'];
  vibeSummary: string;
  bestSeason: string;
  curatedCorners: CuratedCorner[];
  hotelPlaces: PlaceSummary[];
  nonHotelPlaces: PlaceSummary[];
}

export function DestinationDossierSections({
  overview,
  vibeSummary,
  bestSeason,
  curatedCorners,
  hotelPlaces,
  nonHotelPlaces,
}: DestinationDossierSectionsProps) {
  return (
    <>
      <section className="dossier-section">
        <h2 className="dossier-section-header">Vibe &amp; Season</h2>
        <div className="vibe-season">
          <div className="vibe-season-card" data-testid="vibe-season-card">
            <p className="vibe-text">{vibeSummary}</p>
            <p className="season-copy">{bestSeason}</p>
          </div>
        </div>
      </section>

      {overview && overview.length > 0 ? (
        <section className="dossier-section">
          <h2 className="dossier-section-header">Overview</h2>
          <PortableTextRenderer value={overview} />
        </section>
      ) : null}

      <section className="dossier-section">
        <h2 className="dossier-section-header">Curated Corners</h2>
        {curatedCorners.length === 0 ? (
          <p className="dossier-empty">No curated corners yet.</p>
        ) : (
          <ul className="corners-grid">
            {curatedCorners.map((corner) => (
              <li key={corner._key ?? corner.title}>
                <CuratedCornerCard corner={corner} />
              </li>
            ))}
          </ul>
        )}
      </section>

      <section className="dossier-section">
        <h2 className="dossier-section-header">Where to Stay</h2>
        {hotelPlaces.length === 0 ? (
          <p className="dossier-empty">No stays listed yet.</p>
        ) : (
          <ul className="hotel-grid">
            {hotelPlaces.map((place) => (
              <li key={place._id}>
                <HotelCard place={place} />
              </li>
            ))}
          </ul>
        )}
      </section>

      {nonHotelPlaces.length > 0 ? (
        <section className="dossier-section">
          <h2 className="dossier-section-header">More Places</h2>
          <ul className="places-list">
            {nonHotelPlaces.map((place) => (
              <li key={place._id}>
                <PlaceCard place={place} />
              </li>
            ))}
          </ul>
        </section>
      ) : null}

      <footer className="dossier-footer" data-testid="dossier-footer">
        <hr className="dossier-footer__rule" />
        <span className="dossier-footer__brand">Curated Coordinates</span>
      </footer>
    </>
  );
}
