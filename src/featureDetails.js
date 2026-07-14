export const featureDetails = {
  'sim-swap': {
    diagram: `sequenceDiagram
    autonumber
    participant User as User (App)
    participant App as Frontend
    participant Backend as Server
    participant Vonage as Vonage API
    participant MNO as Mobile Network

    User->>App: Login / Password Reset
    App->>Backend: POST /api/sim-swap { msisdn, country }
    Backend->>Vonage: POST /v1/insights/sim-swap
    Vonage->>MNO: HLR Query (SS7)
    Note right of MNO: Check last SIM change timestamp
    MNO-->>Vonage: SIM change history
    Note right of Vonage: Compare swap_date vs threshold
    Vonage-->>Backend: { has_swapped, swap_date }
    Backend-->>App: 200 OK + SIM Swap Result
    alt has_swapped = true & within 72h
      App->>User: Block / Step-up Auth (High Risk)
    else has_swapped = true & older than 72h
      App->>User: Proceed with Caution (Medium Risk)
    else has_swapped = false
      App->>User: Allow Access (Low Risk)
    end`,
    keyPoints: [
      {
        title: '1. Detect SIM Swap Fraud',
        description: 'Identifies if a SIM card has been recently replaced. A recent swap on an account that suddenly requests a password reset is a strong indicator of account takeover fraud.',
      },
      {
        title: '2. HLR/Diameter Query',
        description: 'Vonage queries the Home Location Register (HLR) via SS7/Diameter protocol to retrieve the last SIM change timestamp directly from the MNO.',
      },
      {
        title: '3. Threshold-Based Decision',
        description: 'The API returns both `has_swapped` (boolean) and `swap_date` (timestamp). Your application defines the risk threshold (e.g., swap within last 72 hours = high risk).',
      },
      {
        title: '4. Use Cases',
        description: 'Account takeover prevention, step-up authentication triggering, password reset risk scoring, and new device login verification.',
      },
    ],
  },

  'subscriber-match': {
    diagram: `sequenceDiagram
    autonumber
    participant User as User (App)
    participant App as Frontend
    participant Backend as Server
    participant Vonage as Vonage API
    participant MNO as Mobile Network

    User->>App: Provide phone number for verification
    App->>Backend: POST /api/subscriber-match { msisdn, country }
    Backend->>Vonage: POST /v1/insights/subscriber-match
    Vonage->>MNO: Subscriber Identity Query
    Note right of MNO: Retrieve registered subscriber name
    MNO-->>Vonage: Subscriber name / details
    Note right of Vonage: Match vs provided identity
    Vonage-->>Backend: { match_status }
    Backend-->>App: 200 OK + Match Result
    alt match_status = MATCH
      App->>User: Identity Verified - Allow Access
    else match_status = NO_MATCH
      App->>User: Identity Mismatch - Reject / Step-up Auth
    end`,
    keyPoints: [
      {
        title: '1. Subscriber Identity Verification',
        description: 'Verifies whether the person using a device is the registered subscriber. Compares the device SIM information against the carrier account holder name.',
      },
      {
        title: '2. Name Matching',
        description: 'The MNO provides the registered subscriber name. Vonage compares it against your provided identity to determine `MATCH` or `NO_MATCH` status.',
      },
      {
        title: '3. No User Interaction Required',
        description: 'The verification happens entirely in the background via network queries. The end user does not need to perform any action on their device.',
      },
      {
        title: '4. Use Cases',
        description: 'KYC (Know Your Customer) verification, onboarding identity checks, high-value transaction validation, and call center identity confirmation.',
      },
    ],
  },

  'roaming': {
    diagram: `sequenceDiagram
    autonumber
    participant User as User (App)
    participant App as Frontend
    participant Backend as Server
    participant Vonage as Vonage API
    participant MNO as Mobile Network

    User->>App: Initiate location-based action
    App->>Backend: POST /api/roaming { msisdn, country }
    Backend->>Vonage: POST /v1/insights/roaming
    Vonage->>MNO: Network Registration Query
    Note right of MNO: Check current network registration
    MNO-->>Vonage: Roaming info (home vs visited network)
    Note right of Vonage: Determine roaming status
    Vonage-->>Backend: { is_roaming, roaming_country, roaming_network }
    Backend-->>App: 200 OK + Roaming Status
    alt is_roaming = true
      Note over App: Unexpected roaming = Fraud Risk
      App->>User: Flag as potential SIM clone
    else is_roaming = false
      App->>User: Home Network - Standard processing
    end`,
    keyPoints: [
      {
        title: '1. Real-Time Roaming Detection',
        description: 'Determines whether a device is currently roaming outside its home network by checking the network registration information with the MNO.',
      },
      {
        title: '2. Visited Network Details',
        description: 'Returns not just the roaming boolean, but also the `roaming_country` and `roaming_network` (MCC-MNC code), enabling fine-grained location-based decisions.',
      },
      {
        title: '3. Fraud Prevention',
        description: 'Unexpected roaming (e.g., a user registered in Spain suddenly appearing on a French network) can indicate SIM cloning or unauthorized device usage.',
      },
      {
        title: '4. Use Cases',
        description: 'Travel-based access policies, international fraud detection, roaming-specific pricing, and geo-fenced service activation.',
      },
    ],
  },

  'reachability': {
    diagram: `sequenceDiagram
    autonumber
    participant User as User (App)
    participant App as Frontend
    participant Backend as Server
    participant Vonage as Vonage API
    participant MNO as Mobile Network

    User->>App: Initiate communication attempt
    App->>Backend: POST /api/reachability { msisdn, country }
    Backend->>Vonage: POST /v1/insights/reachability
    Vonage->>MNO: Device Status Query
    Note right of MNO: Check if device is attached to network
    MNO-->>Vonage: Reachability status
    Note right of Vonage: Determine REACHABLE or UNREACHABLE
    Vonage-->>Backend: { status }
    Backend-->>App: 200 OK + Reachability Status
    alt status = REACHABLE
      App->>User: Select primary channel (SMS / Push / Voice)
    else status = UNREACHABLE
      App->>User: Select fallback channel (Voice Call / Email)
    end`,
    keyPoints: [
      {
        title: '1. Network Reachability Status',
        description: 'Checks whether a mobile number is currently attached to the cellular network and can receive communications (calls, SMS, data).',
      },
      {
        title: '2. Optimize Communication Channels',
        description: 'If a device is unreachable via SMS, your app can fall back to voice call, push notification, or email. This improves delivery rates and user experience.',
      },
      {
        title: '3. Device Status Types',
        description: 'Returns `REACHABLE` (device is on-network and active) or `UNREACHABLE` (device is off, in airplane mode, or out of coverage area).',
      },
      {
        title: '4. Use Cases',
        description: 'Communication channel selection, OTP delivery optimization, offline user detection, and emergency notification routing.',
      },
    ],
  },

  'device-swap': {
    diagram: `sequenceDiagram
    autonumber
    participant User as User (App)
    participant App as Frontend
    participant Backend as Server
    participant Vonage as Vonage API
    participant MNO as Mobile Network

    User->>App: Login from a device
    App->>Backend: POST /api/device-swap { msisdn, country }
    Backend->>Vonage: POST /v1/insights/device-swap
    Vonage->>MNO: IMEI / Device History Query
    Note right of MNO: Check last known device (IMEI)
    MNO-->>Vonage: Device change history
    Note right of Vonage: Compare current vs previous device
    Vonage-->>Backend: { has_swapped, swap_date }
    Backend-->>App: 200 OK + Device Swap Result
    alt has_swapped = true & recent
      App->>User: High Risk - Possible account takeover
    else has_swapped = true & long ago
      App->>User: Medium Risk - Proceed with caution
    else has_swapped = false
      App->>User: Low Risk - Allow access
    end`,
    keyPoints: [
      {
        title: '1. Device Change Detection',
        description: 'Detects if a user has changed their physical device (identified by IMEI). A device change combined with other suspicious activity can indicate account compromise.',
      },
      {
        title: '2. IMEI-Based Tracking',
        description: 'The MNO tracks IMEI (International Mobile Equipment Identity) changes. Vonage queries this history to determine when the last device swap occurred.',
      },
      {
        title: '3. Complementary to SIM Swap',
        description: 'Device Swap detection is complementary to SIM Swap detection. Together they provide comprehensive identity theft protection - catching both SIM and device changes.',
      },
      {
        title: '4. Use Cases',
        description: 'New device login detection, fraud risk scoring, step-up authentication triggering, and device-bound feature activation.',
      },
    ],
  },

  'location-verification': {
    diagram: `sequenceDiagram
    autonumber
    participant User as User (App)
    participant App as Frontend
    participant Backend as Server
    participant Vonage as Vonage API
    participant MNO as Mobile Network

    User->>App: Claim geographic location
    App->>Backend: POST /api/location-verification { msisdn, country }
    Backend->>Vonage: POST /v1/insights/location-verification
    Vonage->>MNO: Cell Tower Triangulation
    Note right of MNO: Calculate device position via cell towers
    MNO-->>Vonage: Actual device location
    Note right of Vonage: Compare actual vs claimed location
    Vonage-->>Backend: { verification_status, location }
    Backend-->>App: 200 OK + Verification Result
    alt verification_status = VERIFIED
      App->>User: Location confirmed - Allow action
    else verification_status = NOT_VERIFIED
      App->>User: Location mismatch - Block / Step-up auth
    end`,
    keyPoints: [
      {
        title: '1. Location Claim Verification',
        description: 'Verifies whether a user\'s claimed geographic location matches their actual device location, determined via cellular network triangulation.',
      },
      {
        title: '2. Cell Tower Triangulation',
        description: 'Uses signal timing and strength from nearby cell towers to calculate the device\'s approximate position. Accuracy depends on cell tower density (50-500m in urban areas).',
      },
      {
        title: '3. No GPS Required',
        description: 'Unlike GPS-based location services, this works entirely through the cellular network. No app permissions or device sensors are needed - the MNO provides the location.',
      },
      {
        title: '4. Use Cases',
        description: 'Geo-fencing validation, location-based access control, insurance claim verification, and fraud detection for out-of-area transactions.',
      },
    ],
  },

  'device-location': {
    diagram: `sequenceDiagram
    autonumber
    participant User as User (App)
    participant App as Frontend
    participant Backend as Server
    participant Vonage as Vonage API
    participant MNO as Mobile Network

    User->>App: Request device location
    App->>Backend: POST /api/device-location { msisdn, country }
    Backend->>Vonage: POST /v1/device-location
    Vonage->>MNO: Cell Tower Triangulation
    Note right of MNO: Retrieve device position via network
    MNO-->>Vonage: Coordinates + accuracy
    Note right of Vonage: Format location data
    Vonage-->>Backend: { latitude, longitude, accuracy }
    Backend-->>App: 200 OK + Location Data
    alt location retrieved
      App->>User: Display location on map
    else no data
      App->>User: Location unavailable - Handle error
    end`,
    keyPoints: [
      {
        title: '1. Cellular Network Positioning',
        description: 'Retrieves the last known location of a SIM-enabled device using cellular network triangulation (cell tower signals). No GPS or app permissions required.',
      },
      {
        title: '2. Accuracy Information',
        description: 'Returns an `accuracy` value (in meters) indicating the precision of the location. Urban areas with more cell towers provide better accuracy (50-200m) vs rural (500m+).',
      },
      {
        title: '3. Network-Based vs GPS',
        description: 'Works in areas with poor GPS signal (indoors, urban canyons) and does not drain device battery. However, accuracy is lower than GPS (50-500m vs 5-10m).',
      },
      {
        title: '4. Use Cases',
        description: 'Fleet tracking, asset monitoring, emergency services (E911), logistics delivery tracking, and field workforce management.',
      },
    ],
  },

  'qod': {
    diagram: `sequenceDiagram
    autonumber
    participant User as User (App)
    participant App as Frontend
    participant Backend as Server
    participant Vonage as Vonage API
    participant MNO as Mobile Network

    User->>App: Request SMS / Communication
    App->>Backend: POST /api/qod { msisdn, country }
    Backend->>Vonage: POST /v1/qod (Create Session)
    Vonage->>MNO: Network Quality Query
    Note right of MNO: Measure signal, latency, packet loss
    MNO-->>Vonage: Network quality metrics
    Vonage-->>Backend: { request_id, status: pending }
    Backend-->>App: 200 OK + request_id
    Note over App: Poll for results
    App->>Backend: GET /api/qod/{request_id}
    Backend->>Vonage: GET /v1/qod/{request_id}
    Vonage-->>Backend: { status: completed, result }
    Backend-->>App: Final QoD Result
    alt network_quality = GOOD
      App->>User: Route via SMS / Push
    else network_quality = POOR
      App->>User: Route via Voice / Fallback
    end`,
    keyPoints: [
      {
        title: '1. Network Quality Assessment',
        description: 'Measures real-time network quality metrics (signal strength, latency, packet loss) to predict SMS delivery probability and overall communication reliability.',
      },
      {
        title: '2. Async + Polling Model',
        description: 'QoD uses a two-step process: first create a session (POST, returns `request_id`), then poll for results (GET). This is because network quality analysis takes time.',
      },
      {
        title: '3. Smart Routing Decisions',
        description: 'Use the `network_quality` (GOOD/POOR) and `sms_delivery_probability` scores to route messages through the channel most likely to succeed (SMS, WhatsApp, voice).',
      },
      {
        title: '4. Use Cases',
        description: 'SMS delivery optimization, multi-channel routing decisions, network-aware communication strategies, and reducing failed message delivery costs.',
      },
    ],
  },

  'silent-auth': {
    diagram: `sequenceDiagram
    autonumber
    participant User as User (App)
    participant App as Frontend
    participant Backend as Server
    participant Vonage as Vonage API
    participant MNO as Mobile Network

    User->>App: Enter phone number & tap Login
    App->>Backend: POST /api/silent-auth { msisdn, country }
    Backend->>Vonage: POST /v1/silent-auth
    Note right of Vonage: insights: ["silent-authentication"]
    Vonage->>MNO: SS7/Diameter Query
    Note right of MNO: SIM Presence Check & Active Status
    MNO-->>Vonage: SIM status response
    Note right of Vonage: Determine authentication result
    Vonage-->>Backend: { authenticated }
    Backend-->>App: 200 OK + Auth Result
    alt authenticated = true
      App->>User: Login complete - Redirect to Dashboard
    else authenticated = false
      App->>User: Reject login
    else coverage_not_available
      App->>User: MNO does not support this check
    end`,
    keyPoints: [
      {
        title: '1. No Message Sent (Silent)',
        description: 'Unlike OTP authentication (SMS/WhatsApp), no notification or message is delivered to the user\'s device. Communication occurs directly between Vonage API and MNO.',
      },
      {
        title: '2. MNO Involvement',
        description: 'Vonage acts as a relay; the actual SIM status determination is performed by the user\'s carrier (MNO). `coverage_not_available` may be returned if not supported in the country/region.',
      },
      {
        title: '3. Speed',
        description: 'No SMS delivery wait (seconds to tens of seconds). Authentication results are obtained very quickly (typically within 1-3 seconds) via SS7 protocol.',
      },
      {
        title: '4. Security',
        description: 'Proves the SIM is inserted in the device, effective for detecting phishing attacks and number takeover (after SIM Swap).',
      },
    ],
  },

  'advanced-silent-auth': {
    diagram: `sequenceDiagram
    autonumber
    participant User as User (App)
    participant App as Frontend
    participant Backend as Server
    participant Vonage as Vonage API
    participant MNO as Mobile Network

    User->>App: Enter phone & high-security action
    App->>Backend: POST /api/advanced-silent-auth { msisdn, country }
    Backend->>Vonage: POST /v1/advanced-silent-auth
    Note right of Vonage: Multiple insight checks
    Vonage->>MNO: Multi-Factor Query
    Note right of MNO: SIM + Device + Network + Subscriber
    MNO-->>Vonage: Comprehensive network data
    Note right of Vonage: Correlate data points
    Vonage-->>Backend: { request_id, status: pending }
    Backend-->>App: 200 OK + request_id
    Note over App: Poll for results
    App->>Backend: GET /api/advanced-silent-auth/{request_id}
    Backend->>Vonage: GET /v1/advanced-silent-auth/{request_id}
    Vonage-->>Backend: { status: completed, result, security_level }
    Backend-->>App: Final Auth Result + Security Level
    alt security_level = HIGH
      App->>User: All checks passed - Grant access
    else security_level = MEDIUM
      alt low risk transaction
        App->>User: Partial match - Grant access
      else high risk transaction
        App->>User: Partial match - Step-up authentication
      end
    else coverage_not_available
      App->>User: Fallback to standard auth
    end`,
    keyPoints: [
      {
        title: '1. Enhanced vs Standard Silent Auth',
        description: 'Performs multiple network-level checks simultaneously (SIM presence, device status, network registration, subscriber info) for a higher confidence authentication result.',
      },
      {
        title: '2. Security Level Classification',
        description: 'Returns a `security_level` (HIGH/MEDIUM) based on how many signals correlate positively. HIGH = all checks passed; MEDIUM = partial match with some risk signals.',
      },
      {
        title: '3. Async + Polling Model',
        description: 'Like QoD, advanced silent auth uses a two-step async flow: create session (POST) then poll for results (GET). The additional checks take more time to complete.',
      },
      {
        title: '4. High-Value Transaction Protection',
        description: 'Ideal for high-security scenarios: large financial transfers, account recovery, sensitive data access, and regulatory compliance (Strong Customer Authentication / SCA).',
      },
    ],
  },
}
