import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { haversineMiles, partitionByVerifiedDistance } from './distance';

describe('haversineMiles', () => {
  it('is about 3.5 miles between two points that far apart', () => {
    const miles = haversineMiles(40, -80, 40, -80.066);
    assert.ok(
      Math.abs(miles - 3.5) < 0.5,
      `expected about 3.5 miles, got ${miles.toFixed(2)}`,
    );
  });
});

describe('partitionByVerifiedDistance', () => {
  it('places a row with coordsVerified false and coordinates in Distance not available', () => {
    const rows = [
      { id: 'verified-far', coordsVerified: true, lat: 41.6, lng: -81.5 },
      { id: 'unverified', coordsVerified: false, lat: 41.4997, lng: -81.6939 },
      { id: 'verified-near', coordsVerified: true, lat: 41.5, lng: -81.69 },
      { id: 'verified-no-coords', coordsVerified: true },
    ];
    const { nearest, unavailable } = partitionByVerifiedDistance(rows, {
      lat: 41.49972,
      lng: -81.69389,
    });
    assert.deepEqual(nearest.map(row => row.id), ['verified-near', 'verified-far']);
    assert.deepEqual(
      unavailable.map(row => row.id),
      ['unverified', 'verified-no-coords'],
    );
  });
});
