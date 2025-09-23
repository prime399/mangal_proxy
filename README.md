# Express.js Proxy API for Mangalmay Digital

This project is an Express.js proxy API designed to run on Vercel's serverless infrastructure. It replicates the endpoints from the Mangalmay Digital API, forwarding requests and responses while adding features like CORS, logging, and robust error handling.

## Features

- **Express.js on Vercel:** Built with Express.js and optimized for serverless deployment using `serverless-http`.
- **Full Proxy:** Forwards all headers, query parameters, and request bodies to the upstream API.
- **Response Streaming:** Efficiently streams responses from the upstream API to the client, minimizing memory usage.
- **CORS Enabled:** Includes CORS middleware to allow cross-origin requests, configurable via environment variables.
- **Request Logging:** Provides lightweight logging for monitoring and debugging in a serverless environment.
- **Error Handling:** Gracefully handles upstream errors and network issues, forwarding appropriate status codes.
- **Input Validation:** Includes validation for common parameters like `index` and `search`.
- **API Documentation:** Interactive API documentation available at `/api-docs`.

## API Documentation

This project includes interactive API documentation (Swagger UI) which is available at the `/api-docs` endpoint. When running locally, you can access it at `http://localhost:3000/api-docs`.

This documentation page allows you to explore and test all the available API endpoints directly from your browser.

## Getting Started

### Prerequisites

- Node.js (v18 or higher)
- npm or yarn

### Local Development

1.  **Clone the repository:**
    ```bash
    git clone <repository-url>
    cd <repository-directory>
    ```

2.  **Install dependencies:**
    ```bash
    npm install
    ```

3.  **Create a `.env` file** in the root of the project and add the following environment variables:
    ```
    BASE_URL=https://mangalmaydigital.com/mangalmay
    CORS_ORIGIN=*
    ```

4.  **Start the development server:**
    You can use a tool like `vercel dev` to run the serverless function locally.
    ```bash
    npm install -g vercel
    vercel dev
    ```
    The API will be available at `http://localhost:3000`.

## API Endpoints

All endpoints are proxied to the `BASE_URL`.

### POST Endpoints

- `POST /api/webservices/signup.php`
- `POST /api/webservices/app_register_notify.php`
- `POST /api/webservices/insert_feedback.php`

### GET Endpoints with Pagination/Search

- `GET /api/webservices/view_videos.php?index=<number>`
- `GET /api/webservices/audio_book.php?index=<number>&search=<query>`
- `GET /api/webservices/mangalmay_webservice_select_test1.php?index=<number>&search=<query>`
- `GET /api/webservices/get_bhajans1.php?index=<number>`
- `GET /api/webservices/get_tatvik_gunjan1.php?index=<number>`

### Other GET Endpoints

- `GET /api/webservices/like_audio_video.php`
- `GET /api/webservices/audio_search_on_date.php`
- `GET /api/masteradmin/events/json.php`
- `GET /api/webservices/push_view.php`
- `GET /api/webservices/version.php`
- `GET /api/webservices/view_videos_pdo.php`
- `GET /api/webservices/banner_ads.php`

## Environment Variables

- `BASE_URL`: The base URL of the API to proxy requests to.
- `CORS_ORIGIN`: The allowed origin for CORS requests. Defaults to `*`.

## Deployment to Vercel

This project is configured for seamless deployment to Vercel.

1.  **Push the code** to a Git repository (GitHub, GitLab, Bitbucket).
2.  **Import the project** into your Vercel dashboard.
3.  **Configure Environment Variables:**
    In the project settings on Vercel, add the following environment variables:
    - `BASE_URL`: `https://mangalmaydigital.com/mangalmay`
    - `CORS_ORIGIN`: Your frontend domain or `*` for public access.
4.  **Deploy:** Vercel will automatically build and deploy the application upon every push to the main branch.
