# Vonage Network Features Demo

Vonage Network FeaturesのVirtual Operator環境で、10種類のネットワーク機能を実際に操作して動作を確認できるデモアプリケーションです。

## アプリケーション概要

Vonage Network Featuresは、モバイルオペレーターが提供するキャリアレベルの機能（SIM Swap検知、位置情報取得、サイレント認証など）をAPI経由で利用するための機能群です。

本デモは、**Virtual Operator**（仮想オペレーター）を使用して、実際のオペレーターの承認なしにすべてのNetwork Featuresをテストできます。

### 対応機能（10機能）

| カテゴリ | 機能名 | エンドポイント |
|---------|--------|---------------|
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

### アーキテクチャ

```
┌─────────────┐         ┌──────────────────┐         ┌─────────────────┐
│  React SPA  │  HTTP   │  Express Server  │  REST   │ Vonage Network  │
│  (Vite)     │────────▶│  (Port 3001)     │────────▶│  API            │
│  Port 5173  │         │                  │         │                 │
└─────────────┘         └──────────────────┘         └─────────────────┘
```

- **フロントエンド**: React 18 + Vite + React Router
- **バックエンド**: Express.js（APIプロキシ兼認証）
- **デザインシステム**: Vonage Vivid Design System準拠

## プロジェクト構造

```
vonage-network-features-demo/
├── server/
│   ├── index.js          # Expressサーバー起動
│   ├── config.js         # 環境変数設定
│   ├── client.js         # Vonage APIクライアント（axios）
│   └── routes.js         # 10機能のAPIルート定義
├── src/
│   ├── main.jsx          # エントリポイント
│   ├── App.jsx           # ルーティング設定
│   ├── features.js       # 機能定義（メタデータ）
│   ├── styles.css        # Vonage Vivid準拠スタイル
│   ├── components/
│   │   └── Layout.jsx    # サイドバー + トップバーレイアウト
│   └── pages/
│       ├── Home.jsx      # 機能カード一覧ページ
│       └── FeatureDetail.jsx  # 各機能のテスト画面
├── index.html
├── vite.config.js        # Vite設定（APIプロキシ）
├── package.json
└── .env.example          # 環境変数テンプレート
```

## 動作環境

| 項目 | バージョン |
|-----|----------|
| Node.js | >= 18.0.0 |
| npm | >= 9.0.0 |

## セットアップ手順

### 1. リポジトリの準備

```bash
cd vonage-network-features-demo
npm install
```

### 2. 環境変数の設定

```bash
cp .env.example .env
```

`.env` ファイルを編集し、Vonage API認証情報を設定します。

```env
VONAGE_API_KEY=your-api-key-here
VONAGE_API_SECRET=your-api-secret-here
VONAGE_API_HOST=api-eu.vonage.com
SERVER_PORT=3001
```

| 変数 | 説明 | デフォルト |
|-----|------|----------|
| `VONAGE_API_KEY` | Vonage DashboardのAPIキー | 必須 |
| `VONAGE_API_SECRET` | Vonage DashboardのAPIシークレット | 必須 |
| `VONAGE_API_HOST` | APIエンドポイント（EU/USリージョン） | `api-eu.vonage.com` |
| `SERVER_PORT` | バックエンドサーバーのポート | `3001` |

> **APIキーの取得**: [Vonage Dashboard](https://dashboard.vonage.com) の「Settings」→「API Key and Secret」から確認できます。

### 3. PINコード設定（任意）

アプリケーションへのアクセスを制限するには、`.env` にPINコードを設定してください：

```env
VITE_PIN_CODE=[数字]
```

`VITE_PIN_CODE` が設定された場合、ユーザーはアプリケーションにアクセスする前にPIN入力画面が表示されます。PINはブラウザ上でローカルに検証され、`localStorage` に保存されます。

### 3. Playgroundの設定（任意）

Virtual Operatorを使用する場合はAPI認証情報のみで動作しますが、実際のオペレーター経由のテストを行う場合は、[Network Registry Playground](https://dashboard.vonage.com/network-registry/?sandbox=true) でテスト用電話番号のallowlistを設定してください。

## 実行方法

### 開発モード（フロントエンド + バックエンド同時起動）

```bash
npm run dev
```

| サービス | URL | ポート |
|---------|-----|-------|
| フロントエンド | http://localhost:5173 | 5173 |
| バックエンドAPI | http://localhost:3001 | 3001 |

Viteが `/api` で始まるリクエストを自動的にバックエンド（3001番ポート）にプロキシします。

### バックエンドのみ起動

```bash
npm run dev:server
```

### フロントエンドのみ起動

```bash
npm run dev:client
```

### 本番ビルド

```bash
# フロントエンドのビルド
npm run build

# 本番サーバー起動（バックエンドのみ、静的ファイルも提供）
npm start
```

## 使い方

1. ブラウザで `http://localhost:5173` にアクセス
2. 一覧画面からテストしたい機能のカードをクリック
3. Phone Number (MSISDN) と Country を入力
4. 「Send Request」をクリック
5. APIレスポンスがJSON形式で表示される

### 非同期機能のポーリング

以下の機能は結果取得に時間がかかるため、自動ポーリング（2秒ごと）を実装しています：

- **Quality on Demand (QoD)**: `request_id` を取得後、自動でステータス確認を継続
- **Silent Authentication**: 認証結果が完了するまで自動ポーリング
- **Advanced Silent Authentication**: 拡張認証の結果を自動取得

「Refresh Status」ボタンで手動でステータス確認も可能です。

## APIリファレンス

### 対応API一覧

**Identity Insights**
- SIM Swap
  - API概要: [Guide](https://developer.vonage.com/en/identity-insights/guides/sim-swap)
  - API Reference: [Reference](https://developer.vonage.com/en/api/identity-insights)
- Subscriber Match
  - API概要: [Guide](https://developer.vonage.com/en/identity-insights/guides/subscriber-match)
  - API Reference: [Reference](https://developer.vonage.com/en/api/identity-insights)
- Roaming
  - API概要: [Guide](https://developer.vonage.com/en/identity-insights/guides/roaming)
  - API Reference: [Reference](https://developer.vonage.com/en/api/identity-insights)
- Reachability
  - API概要: [Guide](https://developer.vonage.com/en/identity-insights/guides/reachability)
  - API Reference: [Reference](https://developer.vonage.com/en/api/identity-insights)
- Device Swap
  - API概要: [Guide](https://developer.vonage.com/en/identity-insights/guides/device-swap)
  - API Reference: [Reference](https://developer.vonage.com/en/api/identity-insights)
- Location Verification
  - API概要: [Guide](https://developer.vonage.com/en/identity-insights/guides/location-verification)
  - API Reference: [Reference](https://developer.vonage.com/en/api/identity-insights)

**Device & Quality**
- Device Location Retrieval
  - API概要: [Guide](https://developer.vonage.com/en/device-location/guides/overview)
- Quality on Demand (QoD)
  - API概要: [Guide](https://developer.vonage.com/en/network-quality/guides/quality-on-demand)

**Verify**
- Silent Authentication
  - API概要: [Guide](https://developer.vonage.com/en/verify/guides/silent-authentication)
  - API Reference: [Reference](https://developer.vonage.com/en/api/verify.v2)
- Advanced Silent Authentication
  - API概要: [Guide](https://developer.vonage.com/en/verify/guides/silent-authentication)
  - API Reference: [Reference](https://developer.vonage.com/en/api/verify.v2)

### 共通リクエスト形式

```json
POST /api/{endpoint}
{
  "msisdn": "34600000001",
  "country": "ES"
}
```

| パラメータ | 型 | 説明 |
|-----------|-----|------|
| `msisdn` | string | 電話番号（国番号付きの整数形式） |
| `country` | string | ISO 3166-1 alpha-2 の国コード（例: `ES`, `US`, `DE`） |

### サポートされている国コード

| コード | 国 |
|-------|-----|
| `ES` | Spain |
| `DE` | Germany |
| `FR` | France |
| `IT` | Italy |
| `NL` | Netherlands |
| `GB` | United Kingdom |
| `US` | United States |
| `CA` | Canada |
| `BR` | Brazil |

## ライセンス

MIT
