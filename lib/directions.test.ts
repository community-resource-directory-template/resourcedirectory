import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { googleMapsDirectionsUrl } from './directions';

describe('googleMapsDirectionsUrl', () => {
  it('gives a null address no directions link, so the card renders no button', () => {
    assert.equal(googleMapsDirectionsUrl(null), undefined);
    assert.equal(googleMapsDirectionsUrl(undefined), undefined);
    assert.equal(googleMapsDirectionsUrl('   '), undefined);
  });

  it('builds the link from the address text only', () => {
    const address = '100 Main Street, Example City, ST 00000';
    assert.equal(
      googleMapsDirectionsUrl(address),
      `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(address)}`,
    );
  });

  it('hides directions for more than one street, a vague place, or a url', () => {
    assert.equal(googleMapsDirectionsUrl('10 First St / 20 Second St, Example City'), undefined);
    assert.equal(googleMapsDirectionsUrl('1530 St. Clair Ave and 2916 Central Ave'), undefined);
    assert.equal(googleMapsDirectionsUrl('Multiple locations – call for nearest'), undefined);
    assert.equal(googleMapsDirectionsUrl('Various locations'), undefined);
    assert.equal(googleMapsDirectionsUrl('https://example.org/help'), undefined);
    assert.equal(googleMapsDirectionsUrl('www.example.com/help'), undefined);
    assert.equal(googleMapsDirectionsUrl('ssa.gov/emergency'), undefined);
    assert.equal(googleMapsDirectionsUrl('example.com/path'), undefined);
  });
});
