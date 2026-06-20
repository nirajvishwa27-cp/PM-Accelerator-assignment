import { useState } from 'react';
import { Search, MapPin } from 'lucide-react';
import toast from 'react-hot-toast';

export default function LocationSearch({ onSearch, onUseLocation, loading }) {
  const [value, setValue] = useState('');

  function submit(e) {
    e.preventDefault();
    if (!value.trim()) return;
    onSearch(value.trim());
  }

  function useLocation() {
    if (!navigator.geolocation) return toast.error('Geolocation is not supported by your browser.');
    navigator.geolocation.getCurrentPosition(
      (pos) => onUseLocation(pos.coords.latitude, pos.coords.longitude),
      (err) =>
        toast.error(
          err.code === err.PERMISSION_DENIED ? 'Location access denied — try searching instead.' : 'Could not determine your location.'
        ),
      { enableHighAccuracy: true, timeout: 10000 }
    );
  }

  return (
    <div className="flex flex-col gap-3 w-full max-w-xl">
      <form onSubmit={submit} className="flex items-center gap-2 rounded-md2 border border-cloud/20 bg-cloud/10 backdrop-blur-md px-4 py-1 focus-within:border-gold">
        <Search size={18} className="opacity-70 shrink-0" />
        <input
          value={value}
          onChange={(e) => setValue(e.target.value)}
          placeholder="City, zip code, coordinates, or landmark…"
          aria-label="Search for a location"
          className="flex-1 min-w-0 bg-transparent py-3 text-sm outline-none placeholder:text-cloud/50"
        />
        <button
          type="submit"
          disabled={loading}
          className="shrink-0 rounded-lg bg-coral px-5 py-2.5 text-sm font-semibold text-ink transition hover:bg-coral-soft disabled:opacity-60"
        >
          {loading ? 'Searching…' : 'Search'}
        </button>
      </form>
      <button type="button" onClick={useLocation} className="self-start flex items-center gap-1.5 text-sm text-mist transition hover:text-gold">
        <MapPin size={14} /> Use my current location
      </button>
    </div>
  );
}
