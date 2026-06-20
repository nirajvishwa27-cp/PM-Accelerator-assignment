import { ExternalLink, Star } from 'lucide-react';

export default function ExtrasPanel({ extras }) {
  if (!extras) return null;
  const { youtube, maps, location } = extras;
  const hasYoutube = youtube?.available && youtube.videos.length > 0;
  const hasMaps = maps?.available;

  if (!hasYoutube && !hasMaps) {
    return (
      <section className="mt-10 rounded-md2 border border-dashed border-cloud/10 bg-ink-soft p-5 text-sm text-mist">
        Travel videos and map data aren't configured. Add{' '}
        <code className="font-mono text-gold">YOUTUBE_API_KEY</code> and{' '}
        <code className="font-mono text-gold">GOOGLE_MAPS_API_KEY</code> to the server's <code className="font-mono text-gold">.env</code>.
      </section>
    );
  }

  return (
    <section className="mt-10">
      <h2 className="mb-4 text-xl font-display">Explore {location?.name}</h2>

      {hasMaps && (
        <div className="mb-7">
          <iframe
            title={`Map of ${location?.name}`}
            src={maps.embedUrl}
            width="100%"
            height="280"
            className="rounded-md2 border-0"
            loading="lazy"
            referrerPolicy="no-referrer-when-downgrade"
          />
          <a href={maps.viewUrl} target="_blank" rel="noopener noreferrer" className="mt-2 inline-flex items-center gap-1 text-sm text-sky hover:underline">
            Open in Google Maps <ExternalLink size={12} />
          </a>

          {maps.pointsOfInterest?.length > 0 && (
            <div className="mt-5">
              <h3 className="mb-3 text-sm font-semibold text-mist">Nearby points of interest</h3>
              <ul className="grid gap-2">
                {maps.pointsOfInterest.map((poi, i) => (
                  <li key={i} className="flex flex-wrap items-baseline gap-2 rounded-lg border border-cloud/10 bg-ink-soft px-3.5 py-2.5 text-sm">
                    <span className="font-semibold">{poi.name}</span>
                    {poi.rating && (
                      <span className="flex items-center gap-0.5 text-xs text-gold">
                        <Star size={11} fill="currentColor" /> {poi.rating}
                      </span>
                    )}
                    {poi.address && <span className="text-xs text-mist">{poi.address}</span>}
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      )}

      {hasYoutube && (
        <div>
          <h3 className="mb-3 text-sm font-semibold text-mist">Travel videos</h3>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {youtube.videos.map((v) => (
              <a
                key={v.videoId}
                href={v.url}
                target="_blank"
                rel="noopener noreferrer"
                className="flex flex-col overflow-hidden rounded-md2 border border-cloud/10 bg-ink-soft transition hover:-translate-y-0.5 hover:border-sky"
              >
                <img src={v.thumbnail} alt="" loading="lazy" className="aspect-video w-full object-cover" />
                <div className="flex flex-col gap-1 p-3">
                  <span className="line-clamp-2 text-sm font-semibold">{v.title}</span>
                  <span className="text-xs text-mist">{v.channelTitle}</span>
                </div>
              </a>
            ))}
          </div>
        </div>
      )}
    </section>
  );
}
