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
    MNO-->>Vonage: Coordinates + radius
    Note right of Vonage: Format location data
    Vonage-->>Backend: { last_location_time, location: { type, center, radius_meters } }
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
        title: '2. Location Format',
        description: 'Returns location as a CIRCLE (center coordinates + radius) or POLYGON (array of coordinates). Includes `last_location_time` showing when the location was last determined.',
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

    User->>App: Request optimized network performance
    App->>Backend: POST /api/qod { msisdn, country }
    Backend->>Vonage: POST /qod/v0.1/sessions (Create Session)
    Vonage->>MNO: Apply QoS Profile to Traffic
    Note right of MNO: Optimize throughput, latency, jitter
    MNO-->>Vonage: QoD session activated
    Vonage-->>Backend: { id, qos_profile, status: REQUESTED }
    Backend-->>App: 200 OK + session details
    Note over App: Poll for session status
    App->>Backend: GET /api/qod/{id}
    Backend->>Vonage: GET /qod/v0.1/sessions/{id}
    Vonage-->>Backend: { id, status: AVAILABLE, duration }
    Backend-->>App: Final QoD Result
    alt status = AVAILABLE
      App->>User: Network optimized - Proceed with enhanced performance
    else status = UNAVAILABLE
      App->>User: Fallback to best-effort network
    end`,
    keyPoints: [
      {
        title: '1. Network Performance Optimization',
        description: 'Tells the mobile network your desired application performance characteristics using a QoS profile. The network applies optimized throughput, latency, and jitter settings to your traffic.',
      },
      {
        title: '2. QoS Profiles',
        description: 'Choose a QoS profile that matches your application needs (e.g., LOW_LATENCY for real-time, HIGH_SPEED_BUNDLED for streaming). Profiles adjust network characteristics to provide consistent service quality.',
      },
      {
        title: '3. Session-Based Model',
        description: 'QoD creates a session (POST, returns `id`) representing your network flow with the applied QoS profile. The network honors the request for the duration of the session.',
      },
      {
        title: '4. Use Cases',
        description: 'High-quality video streaming, cloud gaming, remote machine control, industrial AR/VR, point-of-sale payments, and any application requiring consistent network performance.',
      },
    ],
  },

  'silent-auth': {
    diagrams: {
      sync: {
        title: 'Synchronous Implementation',
        diagram: `sequenceDiagram
    autonumber
    participant Device as Mobile App
    participant Backend as App Backend
    participant Vonage as Vonage API

    Note over Device,Vonage: Request Verification Code
    Device->>Backend: Verify phone number
    Backend->>Vonage: POST /v2/verify
    Vonage-->>Backend: HTTP 200 (request_id, check_url)
    Backend-->>Device: Response (check_url)

    Note over Device,Vonage: Open check_url over cellular using Vonage SDK
    Device->>Vonage: GET check_url
    Vonage-->>Device: Several 302 Redirects
    Vonage-->>Device: HTTP 200 (request_id, code)

    Note over Device,Vonage: Check Verification Code
    Device->>Backend: Request (request_id, code)
    Backend->>Vonage: POST /v2/verify/:request_id (code)
    Vonage-->>Backend: HTTP 200 (status: completed)
    Backend-->>Device: Response (Completed)`,
      },
      async: {
        title: 'Asynchronous Implementation',
        diagram: `sequenceDiagram
    autonumber
    participant Device as Mobile App
    participant Backend as App Backend
    participant Vonage as Vonage API

    Note over Device,Vonage: Request Verification Code
    Device->>Backend: Verify phone number
    Backend->>Vonage: POST /v2/verify
    Vonage-->>Backend: Webhook 202 OK (check_url, request_id) / Error
    Backend-->>Device: Response (check_url)

    Note over Device,Vonage: Open check_url over cellular using Vonage SDK
    Device->>Vonage: GET check_url
    Vonage-->>Device: Several 302 Redirects
    Vonage-->>Device: HTTP 200 (request_id, code)

    Note over Device,Vonage: Check Verification Code
    Device->>Backend: Request (request_id, code)
    Backend->>Vonage: POST /v2/verify/:request_id (code)
    Vonage-->>Backend: HTTP 200 (status: completed)
    Backend-->>Device: Response (Completed)`,
      },
    },
    keyPoints: [
      {
        title: '1. Verify v2 API',
        description: 'Silent Authentication uses the Vonage Verify v2 API. The backend sends a verification request with `channel: "silent_auth"` in the workflow.',
      },
      {
        title: '2. check_url Redirect',
        description: 'The API returns a `check_url` for the device to access via mobile data. The device must NOT use Wi-Fi for this request.',
      },
      {
        title: '3. Code Verification',
        description: 'After the device accesses the check_url, it receives a `code`. This code is submitted to `/v2/verify/:request_id` to complete authentication.',
      },
      {
        title: '4. Sync vs Async',
        description: 'Sync: Backend waits for direct response. Async: Results delivered via webhook callbacks. Virtual Operator returns deterministic results based on number.',
      },
    ],
  },

}
