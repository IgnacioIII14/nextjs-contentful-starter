import { describe, expect, it } from 'vitest';
import { coordsFromMapsUrl, directionsUrl, pointCoords } from '../src/lib/geo';

describe('coordsFromMapsUrl', () => {
  it('reads the viewport center (@lat,lng)', () => {
    expect(coordsFromMapsUrl('https://www.google.com/maps/@6.3788,-75.4467,17z')).toEqual({ lat: 6.3788, lng: -75.4467 });
  });
  it('prefers the exact place pin (!3d!4d) over @', () => {
    const url = 'https://www.google.com/maps/place/Bar/@6.37,-75.44,17z/data=!3m1!4b1!4m6!3m5!1s0x0:0x0!8m2!3d6.3791!4d-75.4473';
    expect(coordsFromMapsUrl(url)).toEqual({ lat: 6.3791, lng: -75.4473 });
  });
  it('reads ?q=lat,lng', () => {
    expect(coordsFromMapsUrl('https://maps.google.com/?q=6.38,-75.45')).toEqual({ lat: 6.38, lng: -75.45 });
  });
  it('returns null for short links and text queries', () => {
    expect(coordsFromMapsUrl('https://maps.app.goo.gl/abc123')).toBeNull();
    expect(coordsFromMapsUrl('https://maps.google.com/?q=Parque+Girardota')).toBeNull();
    expect(coordsFromMapsUrl(undefined)).toBeNull();
  });
});

describe('pointCoords', () => {
  it('explicit coordinates win over the link', () => {
    expect(pointCoords({ lat: 6.1, lng: -75.1, mapUrl: 'https://maps.google.com/?q=6.38,-75.45' })).toEqual({ lat: 6.1, lng: -75.1 });
  });
  it('rejects out-of-range values', () => {
    expect(pointCoords({ lat: 120, lng: -75 })).toBeNull();
  });
});

it('builds a Google Maps directions link', () => {
  expect(directionsUrl({ lat: 6.3788, lng: -75.4467 })).toBe('https://www.google.com/maps/dir/?api=1&destination=6.3788,-75.4467');
});
