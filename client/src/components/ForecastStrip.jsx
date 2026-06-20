import { symbolFor, formatTemp, cToF, formatDay } from '../lib/weatherDisplay';

export default function ForecastStrip({ forecast, unit }) {
  if (!forecast?.length) return null;
  return (
    <section className="mt-8" aria-label="5-day forecast">
      <h2 className="mb-4 text-xl font-display">5-Day Forecast</h2>
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-5">
        {forecast.map((d) => {
          const max = unit === 'F' ? cToF(d.tempMax) : d.tempMax;
          const min = unit === 'F' ? cToF(d.tempMin) : d.tempMin;
          return (
            <div
              key={d.date}
              className="flex flex-col items-center gap-2 rounded-md2 border border-cloud/10 bg-ink-soft p-4 text-center transition hover:-translate-y-0.5 hover:border-sky"
            >
              <span className="text-xs font-semibold text-mist">{formatDay(d.date)}</span>
              <span className="text-3xl">{symbolFor(d.condition)}</span>
              <span className="min-h-4 text-xs text-mist">{d.condition}</span>
              <div className="mt-1 flex gap-2 font-mono text-sm">
                <span className="font-semibold">{formatTemp(max, unit)}</span>
                <span className="text-mist">{formatTemp(min, unit)}</span>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
