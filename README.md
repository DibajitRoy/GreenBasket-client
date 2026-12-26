# GreenBasket – Smart Grocery Marketplace & Delivery System

GreenBasket is an online grocery ordering and delivery platform that connects customers with local grocery stores. Customers browse and order groceries, store managers run their own store, and administrators oversee the whole platform.

**Live site:** https://green-basket-client-pi.vercel.app  
**Live API:** https://green-basket-server-theta.vercel.app  

## Key features

- Email/password registration and login (custom JWT) and Google sign-in, with Customer and Store Manager roles
- Shop page with search, category, price range, stock filter, sorting and pagination
- Product details, cart with quantity controls, wishlist and checkout
- Stripe payment or Cash on Delivery
- Customer dashboard: order statistics, order history, cancellation and profile
- Store Manager dashboard: product management, stock, order status and sales
- Admin dashboard: managers, stores, orders, transactions and charts
- AI grocery assistant powered by Google Gemini
- Responsive design with animations, loading states, empty states and error pages

## npm packages used

| Package | Use |
|---|---|
| next, react, react-dom | App framework and UI |
| typescript | Type safety |
| tailwindcss, daisyui | Styling |
| framer-motion | Animations |
| lucide-react | Icons |
| recharts | Dashboard charts |

## Run locally

```bash
npm install
npm run dev
```

Open http://localhost:3000. The API server must also be running.

Create a `.env` file:

| Variable | Purpose |
|---|---|
| `NEXT_PUBLIC_API_URL` | API base URL, for example `http://localhost:5000` |
| `NEXT_PUBLIC_GOOGLE_CLIENT_ID` | Google sign-in client ID |

## Repositories

- Client: https://github.com/DibajitRoy/GreenBasket-client
- Server: https://github.com/DibajitRoy/GreenBasket-server
