# Naver Place Search API — RapidAPI Proxy

Cloudflare Worker that proxies [Naver Place Search](https://apify.com/oxygenated_quagmire/naver-place-search) (Apify) for the [RapidAPI marketplace](https://rapidapi.com/).

Search **Naver Place** (네이버 플레이스) — Korea's dominant local business directory. Extract business listings with ratings, reviews, photos, coordinates, and contact info.

## 🚀 Endpoints

### `GET /search` — Search Places

| Parameter | Type | Default | Description |
|-----------|------|---------|-------------|
| `query` | string | **required** | Search keyword (also accepts `q` or `keyword`). Comma-separate for multiple queries (max 10) |
| `limit` | int | 30 | Max results per query (1–300). Also accepts `maxResults` |
| `includePhotos` | bool | `true` | Include photo URLs (up to 5 per place) |
| `includeReviews` | bool | `true` | Include visitor review snippets |

**Examples:**
```
GET /search?query=강남 맛집&limit=20
GET /search?query=홍대 카페,이태원 레스토랑&limit=50
```

### `GET /health` — Health Check

Returns service status and available endpoints.

## 📤 Response Format

```json
{
  "success": true,
  "count": 20,
  "data": [
    {
      "placeId": "1085956231",
      "name": "스타벅스 강남대로점",
      "category": "카페,디저트",
      "roadAddress": "서울 강남구 강남대로 390",
      "x": "127.0276",
      "y": "37.4979",
      "phone": "02-1234-5678",
      "visitorReviewCount": 245,
      "visitorReviewScore": 4.52,
      "imageUrl": "https://ldb-phinf...",
      "imageCount": 89,
      "businessHours": "영업 중 22:00에 영업 종료",
      "options": "주차,무선 인터넷,예약",
      "searchQuery": "강남 맛집"
    }
  ]
}
```

### Available Fields

| Field | Type | Description |
|-------|------|-------------|
| `placeId` | string | Unique Naver Place ID |
| `name` | string | Business name |
| `category` | string | Business category (Korean) |
| `roadAddress` | string | Road-name address (도로명주소) |
| `address` | string | Lot-number address (지번주소) |
| `x`, `y` | string | GPS coordinates (longitude, latitude) |
| `phone` | string | Phone number |
| `visitorReviewCount` | int | Number of visitor reviews |
| `visitorReviewScore` | float | Average rating (1.0–5.0) |
| `imageUrl` | string | Main photo URL |
| `imageCount` | int | Total photos |
| `hasBooking` | bool | Online booking available |
| `hasNPay` | bool | Naver Pay accepted |
| `businessHours` | string | Operating hours |
| `options` | string | Amenities (comma-separated) |

## ⚙️ Setup

### 1. Install dependencies

```bash
npm install
```

### 2. Set secrets

```bash
wrangler secret put APIFY_TOKEN
wrangler secret put RAPIDAPI_PROXY_SECRET
```

### 3. Deploy

```bash
npm run deploy
```

### 4. Register on RapidAPI

1. Go to [RapidAPI Provider Dashboard](https://rapidapi.com/provider)
2. Create API → paste Worker URL
3. Define `/search` endpoint
4. Set pricing

## 💰 Pricing Guide (RapidAPI)

| Tier | Monthly | Requests | Rate Limit |
|------|---------|----------|------------|
| Basic (Free) | $0 | 50/month | 5/min |
| Pro | $9.99 | 3,000/month | 20/min |
| Ultra | $29.99 | 15,000/month | 60/min |
| Mega | $99.99 | Unlimited | 200/min |

*RapidAPI takes 25% commission. Factor in Apify compute costs.*

## 📄 License

MIT
