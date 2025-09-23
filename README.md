# Mangalmay Proxy API

Serverless Express.js proxy that mirrors the Mangalmay Digital mobile API and exposes it through Vercel serverless functions. All requests are forwarded to the upstream service while preserving query strings, headers, and payloads.

## Features

- ✅ **Express.js on Vercel** using `serverless-http` for compatibility with the Node 18 runtime.
- ✅ **15 proxied endpoints** covering authentication, content feeds, search, and metadata.
- ✅ **Transparent passthrough** of headers, status codes, and payloads (including streaming for large downloads).
- ✅ **Pagination/search validation** for `index` and `search` query parameters.
- ✅ **Form & JSON support** with correct `Content-Type` propagation and raw-body handling for multipart uploads.
- ✅ **Structured logging** with request IDs for easy tracing inside Vercel logs.
- ✅ **CORS support** with configurable origins.
- ✅ **Optional retries** and configurable upstream timeouts for GET requests.

## Project Structure

```
├── api
│   ├── index.js              # Express entry point exported for Vercel
│   └── routes
│       ├── masteradmin.js    # /masteradmin specific endpoints
│       └── webservices.js    # /webservices endpoint proxies
├── lib
│   ├── httpClient.js         # Axios wrapper with retries and streaming
│   ├── logger.js             # Minimal JSON logger + middleware
│   └── validate.js           # Query/body validation helpers
├── package.json
├── vercel.json
└── README.md
```

## Environment Variables

| Variable | Default | Description |
| --- | --- | --- |
| `BASE_URL` | `https://mangalmaydigital.com/mangalmay/` | Origin API base URL. Must include trailing slash. |
| `CORS_ORIGIN` | `*` | Comma-separated list of allowed origins for CORS. |
| `HTTP_TIMEOUT_MS` | `10000` | Upstream request timeout (milliseconds). |
| `HTTP_MAX_RETRIES` | `1` | Additional retry attempts for idempotent GET requests. |

Configure these in the Vercel dashboard (Project Settings → Environment Variables). For local development you can use a `.env.local` file supported by Vercel CLI.

## Available Endpoints

All routes are exposed under `/api` when deployed to Vercel. They map 1:1 to upstream endpoints:

| Method | Proxy Path | Upstream Path | Notes |
| --- | --- | --- | --- |
| POST | `/api/webservices/signup.php` | `/webservices/signup.php` | Signup via query/body parameters. Requires `name` plus either `email` or a mobile number. |
| POST | `/api/webservices/app_register_notify.php` | `/webservices/app_register_notify.php` | Registers a device for push notifications. Requires `device_id` and a token (`fcm_token`, `firebase_token`, or `token`). |
| POST | `/api/webservices/insert_feedback.php` | `/webservices/insert_feedback.php` | Submits user feedback. Requires `message` and contact info (`mobile`, `mobile_no`, or `email`). |
| GET | `/api/webservices/view_videos.php` | `/webservices/view_videos.php` | Paginated YouTube video feed (`index`). |
| GET | `/api/webservices/audio_book.php` | `/webservices/audio_book.php` | Audio book list (`index`, optional `search`). |
| GET | `/api/webservices/mangalmay_webservice_select_test1.php` | `/webservices/mangalmay_webservice_select_test1.php` | Sandhya/Yog data (`index`, optional `search`). |
| GET | `/api/webservices/get_bhajans1.php` | `/webservices/get_bhajans1.php` | Bhajan listing (`index`). |
| GET | `/api/webservices/get_tatvik_gunjan1.php` | `/webservices/get_tatvik_gunjan1.php` | Tatvik Gunjan listing (`index`). |
| GET | `/api/webservices/like_audio_video.php` | `/webservices/like_audio_video.php` | Like/unlike toggles. Requires `id`, `type`, `status`. |
| GET | `/api/webservices/audio_search_on_date.php` | `/webservices/audio_search_on_date.php` | Filter audio by `from_date` and `to_date`. |
| GET | `/api/webservices/push_view.php` | `/webservices/push_view.php` | Notification feed. |
| GET | `/api/webservices/version.php` | `/webservices/version.php` | App version metadata. |
| GET | `/api/webservices/view_videos_pdo.php` | `/webservices/view_videos_pdo.php` | Satsang videos (`index`). |
| GET | `/api/webservices/banner_ads.php` | `/webservices/banner_ads.php` | Banner advertisement assets. |
| GET | `/api/masteradmin/events/json.php` | `/masteradmin/events/json.php` | Event feed from CMS. |

### Pagination & Search

- `index` is validated as an integer ≥ 0 and forwarded unchanged to the origin.
- `search` strings are trimmed and limited to 100 characters to protect the upstream service.

### Error Handling

- Upstream status codes and headers (e.g., `Content-Type`, `Content-Length`, cache headers) are preserved.
- Known validation failures return HTTP 400 with a JSON payload describing the issue.
- Network or timeout errors respond with HTTP 502 and include the generated `requestId` for tracing.

## Local Development

1. Install dependencies (requires Node 18+):

   ```bash
   npm install
   ```

2. Create a `.env.local` if you wish to override defaults while using `vercel dev`.

3. Run locally via Vercel CLI or Node:

   ```bash
   # Recommended (matches Vercel runtime)
   vercel dev

   # Direct Express execution (without serverless wrapper)
   node api/index.js
   ```

4. Issue requests against `http://localhost:3000/api/...`.

## Deployment

1. Log in to Vercel and link the project: `vercel link`.
2. Set the environment variables in the Vercel dashboard (Production + Preview).
3. Deploy:

   ```bash
   vercel --prod
   ```

The included `vercel.json` ensures the serverless function uses the Node.js 18 runtime and routes all `/api/*` traffic to the Express handler.

## Testing

A lightweight test harness (using `supertest`) can be added to verify route registration and validation. Execute `npm test` to run the placeholder script. You can expand this by mocking the upstream API with [`nock`](https://github.com/nock/nock) for integration coverage.

## Logging

Each request receives a UUID (`x-request-id`) and logs two events:

- `request.received` – method, path, and request ID.
- `request.completed` – upstream status and latency in milliseconds.

These structured JSON logs appear in Vercel’s function logs, making it easy to trace failures or slow endpoints.

## Notes

- The proxy only forwards known, whitelisted endpoints and will respond with `404` for any other path to prevent open proxy abuse.
- Multipart requests are streamed directly to the upstream without parsing to minimize memory usage and maintain compatibility.
- The `BASE_URL` should include the trailing slash so that upstream paths resolve correctly.
