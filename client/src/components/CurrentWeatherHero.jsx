import { symbolFor, skyGradient, isDaytime, formatTemp, cToF, formatTime } from '../lib/weatherDisplay';
import { Droplets, Wind, Gauge, Sunrise, Sunset } from 'lucide-react';

const Stat = ({ icon: Icon, label, value }) => (
  <div className="flex flex-col gap-1">
    <span className="flex items-center gap-1 text-[11px] uppercase tracking-wide text-cloud/75">
      <Icon size={12} /> {label}
    </span>
    <span className="font-mono text-sm font-semibold">{value}</span>
  </div>
);

export default function CurrentWeatherHero({ location, current, unit, onToggleUnit }) {
  if (!location || !current) return null;
  const daytime = isDaytime(current.observedAt, current.sunrise, current.sunset);
  const temp = unit === 'F' ? formatTemp(cToF(current.tempC), 'F') : formatTemp(current.tempC, 'C');
  const feels = unit === 'F' ? formatTemp(cToF(current.feelsLikeC), 'F') : formatTemp(current.feelsLikeC, 'C');
  const place = [location.name, location.state, location.country].filter(Boolean).join(', ');

  return (
    <section
      className="relative isolate overflow-hidden rounded-lg2 p-8 sm:p-10 text-cloud shadow-soft"
      style={{ background: skyGradient(current.condition, daytime) }}
    >
      {!daytime && (
        <div className="pointer-events-none absolute inset-0">
          {Array.from({ length: 36 }).map((_, i) => (
            <span
              key={i}
              className="absolute h-0.5 w-0.5 rounded-full bg-cloud animate-pulse"
              style={{ top: `${(i * 37) % 90}%`, left: `${(i * 53) % 95}%`, animationDelay: `${(i % 7) * 0.4}s` }}
            />
          ))}
        </div>
      )}

      <div className="relative z-10 [text-shadow:0_2px_12px_rgba(11,18,33,0.35)]">
        <h1 className="font-display text-3xl sm:text-4xl font-bold">{place}</h1>
        <p className="mt-1 font-mono text-xs opacity-85">
          {location.lat.toFixed(2)}°, {location.lon.toFixed(2)}°
        </p>

        <div className="mt-6 flex items-center gap-5">
          <span className="text-6xl sm:text-7xl drop-shadow-lg">{symbolFor(current.condition)}</span>
          <div className="flex flex-col items-start gap-2">
            <span className="font-display text-6xl sm:text-8xl font-bold leading-none">{temp}</span>
            <button
              onClick={onToggleUnit}
              className="rounded-full border border-cloud/40 bg-ink/25 px-3 py-1 font-mono text-xs hover:bg-ink/40"
            >
              °C / °F
            </button>
          </div>
        </div>

        <p className="mt-2 text-xl font-medium capitalize">{current.description || current.condition}</p>
        <p className="text-sm opacity-85">Feels like {feels}</p>

        <div className="mt-8 grid grid-cols-2 gap-4 border-t border-cloud/25 pt-6 sm:grid-cols-5">
          <Stat icon={Droplets} label="Humidity" value={`${current.humidity}%`} />
          <Stat icon={Wind} label="Wind" value={`${current.windSpeed} m/s`} />
          <Stat icon={Gauge} label="Pressure" value={`${current.pressure} hPa`} />
          <Stat icon={Sunrise} label="Sunrise" value={formatTime(current.sunrise, current.timezone)} />
          <Stat icon={Sunset} label="Sunset" value={formatTime(current.sunset, current.timezone)} />
        </div>
      </div>
    </section>
  );
}
