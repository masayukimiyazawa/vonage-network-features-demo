# Vonage Network Features Demo

A demo application for testing all 10 Vonage Network Features using the Virtual Operator environment without requiring operator approval.

## Application Overview

Vonage Network Features expose carrier-level capabilities (SIM Swap detection, location retrieval, silent authentication, etc.) via API.

This demo uses the **Virtual Operator** to test all Network Features without actual operator approval.

### Supported Features (10)

| Category | Feature | Endpoint |
|---------|---------|----------|
| **Identity Insights** | SIM Swap | `/api/sim-swap` |
| | Subscriber Match | `/api/subscriber-match` |
| | Roaming | `/api/roaming` |
| | Reachability | `/api/reachability` |
| | Device Swap | `/api/device-swap` |
| | Location Verification | `/api/location-verification` |
| **Device & Quality** | Device Location Retrieval | `/api/device-location` |
| | Quality on Demand (QoD) | `/api/qod` |
| **Verify** | Silent Authentication | `/api/silent-auth` |
| | Advanced Silent Authentication | `/api/advanced-silent-auth` |

### Architecture

```
┌─────────────┐         ┌──────────────────┐         ┌─────────────────┐
│  React SPA  │  HTTP   │  Express Server  │  REST   │ Vonage Network  │
│  (Vite)     │────────▶│  (Port 3001)     │────────▶│  API            │
│  Port 5173  │         │                  │         │                 │
└─────────────┘         └──────────────────┘         └─────────────────┘
```

- **Frontend**: React 18 + Vite + React Router
- **Backend**: Express.js (API proxy + authentication)
- **Design System**: Vonage Vivid Design System compliant

## Project Structure

```
vonage-network-features-demo/
├── server/
│   ├── index.js          # Express server entry point
│   ├── config.js         # Environment configuration
│   ├── client.js         # Vonage API client (axios)
│   └── routes.js         # 10 feature API route definitions
├── src/
│   ├── main.jsx          # Application entry point
│   ├── App.jsx           # Routing configuration
│   ├── features.js       # Feature metadata definitions
│   ├── styles.css        # Vonage Vivid compliant styles
│   ├── components/
│   │   └── Layout.jsx    # Sidebar + topbar layout component
│   └── pages/
│       ├── Home.jsx      # Feature cards listing page
│       └── FeatureDetail.jsx  # Individual feature test page
├── index.html
├── vite.config.js        # Vite configuration (API proxy)
├── package.json
└── .env.example          # Environment variable template
```

## Requirements

| Item | Version |
|-----|---------|
| Node.js | >= 18.0.0 |
| npm | >= 9.0.0 |

## Setup Instructions

### 1. Install Dependencies

```bash
cd vonage-network-features-demo
npm install
```

### 2. Configure Environment Variables

```bash
cp .env.example .env
```

Edit `.env` and set your Vonage API credentials.

```env
VONAGE_API_KEY=your-api-key-here
VONAGE_API_SECRET=your-api-secret-here
VONAGE_API_HOST=api-eu.vonage.com
SERVER_PORT=3001
```

| Variable | Description | Default |
|---------|-------------|---------|
| `VONAGE_API_KEY` | Vonage Dashboard API key | Required |
| `VONAGE_API_SECRET` | Vonage Dashboard API secret | Required |
| `VONAGE_API_HOST` | API endpoint (EU/US region) | `api-eu.vonage.com` |
| `SERVER_PORT` | Backend server port | `3001` |

> **Get API Keys**: Check [Vonage Dashboard](https://dashboard.vonage.com) → Settings → API Key and Secret.

### 3. PIN Code Setup (Optional)

To restrict access to the application, set a PIN code in `.env`:

```env
VITE_PIN_CODE=[Numeric]
```

When `VITE_PIN_CODE` is set, users will see a PIN entry screen before accessing the application. The PIN is verified locally in the browser and stored in `localStorage`.

### 3. Playground Setup (Optional)

The demo works with just API credentials using the Virtual Operator. For testing via actual operators, set up allowlisted phone numbers in the [Network Registry Playground](https://dashboard.vonage.com/network-registry/?sandbox=true).

## Running the Application

### Development Mode (Frontend + Backend)

```bash
npm run dev
```

| Service | URL | Port |
|---------|-----|------|
| Frontend | http://localhost:5173 | 5173 |
| Backend API | http://localhost:3001 | 3001 |

Vite automatically proxies `/api` requests to the backend (port 3001).

### Backend Only

```bash
npm run dev:server
```

### Frontend Only

```bash
npm run dev:client
```

### Production Build

```bash
# Build frontend
npm run build

# Start production server (backend + static files)
npm start
```

## Usage

1. Open `http://localhost:5173` in your browser
2. Click a feature card on the listing page
3. Enter Phone Number (MSISDN) and Country
4. Click "Send Request"
5. API response is displayed in JSON format

### Async Feature Polling

The following features support automatic polling (every 2 seconds):

- **Quality on Demand (QoD)**: Auto-polls status after receiving `request_id`
- **Silent Authentication**: Polls until authentication completes
- **Advanced Silent Authentication**: Auto-fetches extended auth results

Use the "Refresh Status" button for manual status checks.

## API Reference

### Supported APIs

**Identity Insights**
- SIM Swap
  - API Overview: [Guide](https://developer.vonage.com/en/identity-insights/guides/sim-swap)
  - API Reference: [Reference](https://developer.vonage.com/en/api/identity-insights)
- Subscriber Match
  - API Overview: [Guide](https://developer.vonage.com/en/identity-insights/guides/subscriber-match)
  - API Reference: [Reference](https://developer.vonage.com/en/api/identity-insights)
- Roaming
  - API Overview: [Guide](https://developer.vonage.com/en/identity-insights/guides/roaming)
  - API Reference: [Reference](https://developer.vonage.com/en/api/identity-insights)
- Reachability
  - API Overview: [Guide](https://developer.vonage.com/en/identity-insights/guides/reachability)
  - API Reference: [Reference](https://developer.vonage.com/en/api/identity-insights)
- Device Swap
  - API Overview: [Guide](https://developer.vonage.com/en/identity-insights/guides/device-swap)
  - API Reference: [Reference](https://developer.vonage.com/en/api/identity-insights)
- Location Verification
  - API Overview: [Guide](https://developer.vonage.com/en/identity-insights/guides/location-verification)
  - API Reference: [Reference](https://developer.vonage.com/en/api/identity-insights)

**Device & Quality**
- Device Location Retrieval
  - API Overview: [Guide](https://developer.vonage.com/en/device-location/guides/overview)
- Quality on Demand (QoD)
  - API Overview: [Guide](https://developer.vonage.com/en/network-quality/guides/quality-on-demand)

**Verify**
- Silent Authentication
  - API Overview: [Guide](https://developer.vonage.com/en/verify/guides/silent-authentication)
  - API Reference: [Reference](https://developer.vonage.com/en/api/verify.v2)
- Advanced Silent Authentication
  - API Overview: [Guide](https://developer.vonage.com/en/verify/guides/silent-authentication)
  - API Reference: [Reference](https://developer.vonage.com/en/api/verify.v2)

### Common Request Format

```json
POST /api/{endpoint}
{
  "msisdn": "34600000001",
  "country": "ES"
}
```

| Parameter | Type | Description |
|-----------|------|-------------|
| `msisdn` | string | Phone number (country code + number, integer format) |
| `country` | string | ISO 3166-1 alpha-2 country code (e.g., `ES`, `US`, `DE`) |

### Supported Country Codes

| Code | Country |
|------|---------|
| `ES` | Spain |
| `DE` | Germany |
| `FR` | France |
| `IT` | Italy |
| `NL` | Netherlands |
| `GB` | United Kingdom |
| `US` | United States |
| `CA` | Canada |
| `BR` | Brazil |

## License

MIT
