export const testExamples = {
  'sim-swap': {
    examples: [
      { msisdn: '990123400', country: 'XX', resultKey: 'se.no_swap' },
      { msisdn: '990123422', country: 'XX', resultKey: 'se.no_swap' },
      { msisdn: '990123488', country: 'XX', resultKey: 'se.swapped' },
    ],
  },
  'subscriber-match': {
    examples: [
      { msisdn: '990123411', country: 'XX', resultKey: 'se.exact_match' },
      { msisdn: '990123422', country: 'XX', resultKey: 'se.high_match' },
      { msisdn: '990123455', country: 'XX', resultKey: 'se.no_match' },
    ],
  },
  'roaming': {
    examples: [
      { msisdn: '990123400', country: 'XX', resultKey: 'se.roaming_gb' },
      { msisdn: '990123444', country: 'XX', resultKey: 'se.roaming_br' },
      { msisdn: '990123488', country: 'XX', resultKey: 'se.not_roaming' },
    ],
  },
  'reachability': {
    examples: [
      { msisdn: '990123400', country: 'XX', resultKey: 'se.reachable_data_sms' },
      { msisdn: '990123411', country: 'XX', resultKey: 'se.reachable_data' },
      { msisdn: '990123433', country: 'XX', resultKey: 'se.unreachable' },
    ],
  },
  'device-swap': {
    examples: [
      { msisdn: '990123400', country: 'XX', resultKey: 'se.swapped' },
      { msisdn: '990123444', country: 'XX', resultKey: 'se.no_swap_device' },
      { msisdn: '990123488', country: 'XX', resultKey: 'se.no_swap_device' },
    ],
  },
  'location-verification': {
    examples: [
      { msisdn: '990123400', country: 'XX', resultKey: 'se.verified_true' },
      { msisdn: '990123411', country: 'XX', resultKey: 'se.verified_partial' },
      { msisdn: '990123433', country: 'XX', resultKey: 'se.not_verified' },
    ],
  },
  'device-location': {
    examples: [
      { msisdn: '990123400', country: 'XX', resultKey: 'se.found' },
      { msisdn: '990123444', country: 'XX', resultKey: 'se.found' },
      { msisdn: '990123488', country: 'XX', resultKey: 'se.found' },
    ],
  },
  'qod': {
    examples: [
      { msisdn: '990123400', country: 'XX', resultKey: 'se.good' },
      { msisdn: '990123444', country: 'XX', resultKey: 'se.poor' },
      { msisdn: '990123488', country: 'XX', resultKey: 'se.poor' },
    ],
  },
  'silent-auth': {
    examples: [
      { msisdn: '990123400', country: 'XX', resultKey: 'se.authenticated' },
      { msisdn: '990123444', country: 'XX', resultKey: 'se.failed' },
      { msisdn: '990123488', country: 'XX', resultKey: 'se.failed' },
    ],
  },
}
