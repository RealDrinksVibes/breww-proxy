# Real Drinks · Breww Proxy

A lightweight CORS proxy that forwards requests to the Breww API.

## Deploy to Render

1. Push this folder to a GitHub repository
2. On Render, create a new **Web Service**
3. Connect your GitHub repo
4. Set:
   - **Build Command**: (leave blank)
   - **Start Command**: `node server.js`
   - **Plan**: Free
5. Deploy — you'll get a URL like `https://breww-proxy-xxxx.onrender.com`

## Usage

All requests use the header `X-Breww-Key: YOUR_API_KEY`

- `GET /api/batches/` → Breww batches list
- `GET /api/orders/` → Breww orders list
- `POST /api/batches/{id}/readings/` → Submit a reading
- `POST /api/batches/{id}/notes/` → Submit a note
