export const testExamples = {
  'sim-swap': {
    examples: [
      { msisdn: '34600000001', country: 'ES', resultKey: 'se.no_swap' },
      { msisdn: '34600000002', country: 'ES', resultKey: 'se.swapped' },
      { msisdn: '4915112345678', country: 'DE', resultKey: 'se.no_swap' },
    ],
  },
  'subscriber-match': {
    examples: [
      { msisdn: '34600000001', country: 'ES', resultKey: 'se.match' },
      { msisdn: '34600000002', country: 'ES', resultKey: 'se.no_match' },
      { msisdn: '33612345678', country: 'FR', resultKey: 'se.no_match' },
    ],
  },
  'roaming': {
    examples: [
      { msisdn: '34600000001', country: 'ES', resultKey: 'se.roaming' },
      { msisdn: '34600000003', country: 'ES', resultKey: 'se.not_roaming' },
      { msisdn: '12025551234', country: 'US', resultKey: 'se.roaming' },
    ],
  },
  'reachability': {
    examples: [
      { msisdn: '34600000001', country: 'ES', resultKey: 'se.reachable' },
      { msisdn: '34600000002', country: 'ES', resultKey: 'se.unreachable' },
      { msisdn: '12025551234', country: 'US', resultKey: 'se.reachable' },
    ],
  },
  'device-swap': {
    examples: [
      { msisdn: '34600000001', country: 'ES', resultKey: 'se.no_swap' },
      { msisdn: '34600000003', country: 'ES', resultKey: 'se.swapped' },
      { msisdn: '447911123456', country: 'GB', resultKey: 'se.no_swap' },
    ],
  },
  'location-verification': {
    examples: [
      { msisdn: '34600000001', country: 'ES', resultKey: 'se.verified' },
      { msisdn: '447911123456', country: 'GB', resultKey: 'se.not_verified' },
      { msisdn: '34600000003', country: 'ES', resultKey: 'se.verified' },
    ],
  },
  'device-location': {
    examples: [
      { msisdn: '34600000001', country: 'ES', resultKey: 'se.found' },
      { msisdn: '34600000003', country: 'ES', resultKey: 'se.found' },
      { msisdn: '4915112345678', country: 'DE', resultKey: 'se.found' },
    ],
  },
  'qod': {
    examples: [
      { msisdn: '34600000001', country: 'ES', resultKey: 'se.good' },
      { msisdn: '34600000003', country: 'ES', resultKey: 'se.poor' },
      { msisdn: '12025551234', country: 'US', resultKey: 'se.poor' },
    ],
  },
  'silent-auth': {
    examples: [
      { msisdn: '34600000001', country: 'ES', resultKey: 'se.authenticated' },
      { msisdn: '34600000003', country: 'ES', resultKey: 'se.failed' },
      { msisdn: '4915112345678', country: 'DE', resultKey: 'se.failed' },
    ],
  },
  'advanced-silent-auth': {
    examples: [
      { msisdn: '34600000001', country: 'ES', resultKey: 'se.auth_high' },
      { msisdn: '447911123456', country: 'GB', resultKey: 'se.failed_medium' },
      { msisdn: '34600000003', country: 'ES', resultKey: 'se.auth_high' },
    ],
  },
}
