# Comparify
A web app that helps online shoppers find the best deal on a product by pulling the same product's price, rating, and specs from multiple e-commerce platforms, showing them side by side, and recommending the best option.

## Why this project
Shoppers often visit several platforms to compare the same product. Comparify
brings that comparison into one place.

## Tech Stack
- **Frontend:** Next.js (App Router), TypeScript, Tailwind CSS
- **Backend:** Node.js, Express, TypeScript
- **Database:** MongoDB (Mongoose)

## Project Structure
- `frontend/` - Next.js app
- `backend/` - Express API

## Getting Started

### Backend
cd backend
npm install
# create a .env file with PORT and MONGO_URI
npm run dev

### Frontend
cd frontend
npm install
npm run dev

## Roadmap
- [x] Project setup (backend, frontend, MongoDB)
- [ ] Product source adapters
- [ ] Product matching and comparison logic
- [ ] Search and comparison UI
- [ ] Caching and deployment
