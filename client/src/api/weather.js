import { useQuery } from '@tanstack/react-query';
import http from './http';

export const useCurrentWeather = (query, { byCoords } = {}) =>
  useQuery({
    queryKey: ['current', query],
    queryFn: () =>
      http
        .get('/weather/current', { params: byCoords ? { lat: query.lat, lon: query.lon } : { location: query } })
        .then((r) => r.data),
    enabled: !!query,
  });

export const useForecast = (query, { byCoords } = {}) =>
  useQuery({
    queryKey: ['forecast', query],
    queryFn: () =>
      http
        .get('/weather/forecast', { params: byCoords ? { lat: query.lat, lon: query.lon } : { location: query } })
        .then((r) => r.data),
    enabled: !!query,
  });

export const useExtras = (location) =>
  useQuery({
    queryKey: ['extras', location],
    queryFn: () => http.get('/weather/extras', { params: { location } }).then((r) => r.data),
    enabled: !!location,
    retry: 0,
  });
