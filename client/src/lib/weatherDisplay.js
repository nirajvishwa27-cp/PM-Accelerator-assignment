import { format, parseISO } from 'date-fns';

const SYMBOLS = {
  Clear: '☀️', Clouds: '☁️', Rain: '🌧️', Drizzle: '🌦️', Thunderstorm: '⛈️',
  Snow: '❄️', Mist: '🌫️', Smoke: '🌫️', Haze: '🌫️', Dust: '🌫️', Fog: '🌫️', Sand: '🌫️', Ash: '🌫️',
  Squall: '💨', Tornado: '🌪️',
};
export const symbolFor = (c) => SYMBOLS[c] || '🌡️';

export function skyGradient(condition, isDay) {
  if (!isDay) return condition === 'Clear'
    ? 'linear-gradient(160deg,#0b1221,#1a2436 55%,#2a3550)'
    : 'linear-gradient(160deg,#05080f,#131a2b 60%,#1f2a40)';
  const map = {
    Clear: 'linear-gradient(160deg,#ff8552,#ffb088 35%,#5b8def)',
    Clouds: 'linear-gradient(160deg,#5b8def,#7fa3e8 45%,#94a3b8)',
    Rain: 'linear-gradient(160deg,#3a4a63,#4a5a78 50%,#6b7a93)',
    Drizzle: 'linear-gradient(160deg,#3a4a63,#4a5a78 50%,#6b7a93)',
    Thunderstorm: 'linear-gradient(160deg,#1a2436,#2c3550 50%,#45506b)',
    Snow: 'linear-gradient(160deg,#b8c4d9,#d8e0ee 50%,#f4efe6)',
    Mist: 'linear-gradient(160deg,#94a3b8,#b0bccb 50%,#d4dae3)',
  };
  return map[condition] || 'linear-gradient(160deg,#5b8def,#94a3b8)';
}

export const isDaytime = (now, sunrise, sunset) =>
  !now || !sunrise || !sunset ? true : now >= sunrise && now <= sunset;

export const cToF = (c) => (c * 9) / 5 + 32;

export const formatTemp = (v, unit = 'C') =>
  v === null || v === undefined || Number.isNaN(v) ? '—' : `${Math.round(v)}°${unit}`;

export const formatDay = (dateStr) => format(parseISO(`${dateStr}T12:00:00`), 'EEE, MMM d');

export const formatTime = (unixSeconds, tzOffset = 0) =>
  unixSeconds ? format(new Date((unixSeconds + tzOffset) * 1000), 'h:mm a') : '—';
