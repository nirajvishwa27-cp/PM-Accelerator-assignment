import { useState } from 'react';
import LocationSearch from '../components/LocationSearch';
import CurrentWeatherHero from '../components/CurrentWeatherHero';
import ForecastStrip from '../components/ForecastStrip';
import ExtrasPanel from '../components/ExtrasPanel';
import LoadingSkeleton from '../components/LoadingSkeleton';
import { useCurrentWeather, useForecast, useExtras } from '../api/weather';
import { CloudSun } from 'lucide-react';
import toast from 'react-hot-toast';

export default function ForecastPage() {
  const [query, setQuery] = useState(null); // string location OR { lat, lon }
  const [unit, setUnit] = useState('C');
  const byCoords = !!query?.lat;

  const currentQ = useCurrentWeather(query, { byCoords });
  const forecastQ = useForecast(query, { byCoords });
  const locationName = currentQ.data?.location?.name;
  const extrasQ = useExtras(locationName);

  const error = currentQ.error || forecastQ.error;
  const loading = currentQ.isLoading || forecastQ.isLoading;

  if (error) toast.error(error.message, { id: 'fetch-error' });

  return (
    <div className="mx-auto max-w-5xl px-6 pb-20 pt-12">
      <h1 className="bg-gradient-to-br from-cloud to-mist bg-clip-text font-display text-3xl font-bold text-transparent sm:text-4xl">
        Where's the sky taking you?
      </h1>
      <p className="mb-6 mt-3 max-w-lg text-sm text-mist">
        Search any city, zip code, landmark, or set of coordinates for real-time conditions and a 5-day outlook.
      </p>

      <LocationSearch onSearch={setQuery} onUseLocation={(lat, lon) => setQuery({ lat, lon })} loading={loading} />

      {loading && <div className="mt-8"><LoadingSkeleton /></div>}

      {!loading && currentQ.data && (
        <div className="mt-8">
          <CurrentWeatherHero
            location={currentQ.data.location}
            current={currentQ.data.current}
            unit={unit}
            onToggleUnit={() => setUnit((u) => (u === 'C' ? 'F' : 'C'))}
          />
          <ForecastStrip forecast={forecastQ.data?.forecast} unit={unit} />
          <ExtrasPanel extras={extrasQ.data} />
        </div>
      )}

      {!loading && !currentQ.data && !error && (
        <div className="flex flex-col items-center gap-4 py-20 text-center text-mist">
          <CloudSun size={48} />
          <p>Search for a place above, or use your current location, to see live conditions.</p>
        </div>
      )}
    </div>
  );
}
