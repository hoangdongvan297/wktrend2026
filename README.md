# 🌍 TrendzWorld - YouTube Trending Analytics Platform

![TrendzWorld Banner](https://img.shields.io/badge/YouTube-Trending-red?style=for-the-badge&logo=youtube)
![Next.js](https://img.shields.io/badge/Next.js-16-black?style=for-the-badge&logo=next.js)
![TypeScript](https://img.shields.io/badge/TypeScript-007ACC?style=for-the-badge&logo=typescript&logoColor=white)
![MongoDB](https://img.shields.io/badge/MongoDB-4EA94B?style=for-the-badge&logo=mongodb&logoColor=white)

> **Discover what's trending on YouTube worldwide. Track viral videos, analyze growth velocity, and explore trending content across 30 countries.**

---

## ✨ Features

### 🔥 Real-time Trending
- Track top 50 trending videos in 30 countries
- Updates every 15 minutes via automated cron jobs
- Red is caching for instant page loads (<1s)

### 📊 Velocity Analysis
- Calculate views-per-hour growth rate
- Detect viral potential before videos explode
- Visual velocity indicators (🚀 Explosive, 🔥 High, 📈 Growing)

### ⏰ Time Machine
- Explore trending videos from any date in the past
- Compare trends across different time periods
- Historical data analysis

### 🤖 AI Content Generation
- Automatic article writing with GPT-4, Claude, and Grok
- "Top 10 Trending" weekly summaries
- Category-specific trend reports

### 🎨 Premium Design
- Dark mode with Glassmorphism effects
- Neon gradient accents
- Smooth animations and transitions
- Fully responsive (mobile, tablet, desktop)

---

## 🛠️ Tech Stack

### Frontend
- **Next.js 14** - React framework with App Router
- **TypeScript** - Type safety
- **Tailwind CSS** - Utility-first styling
- **Framer Motion** - Animations
- **Lucide React** - Icon library

### Backend
- **Node.js** - Runtime environment
- **Next.js API Routes** - Serverless functions
- **MongoDB** - NoSQL database
- **Redis** - Caching layer
- **Mongoose** - ODM for MongoDB

### APIs & Services
- **YouTube Data API v3** - Trending videos data
- **OpenAI (GPT-4)** - AI article generation
- **Anthropic (Claude)** - Alternative AI provider
- **xAI (Grok)** - Third AI option

---

## 🚀 Getting Started

### Prerequisites
- Node.js 20+ (Download: [nodejs.org](https://nodejs.org))
- MongoDB (Local or Atlas: [mongodb.com/cloud/atlas](https://www.mongodb.com/cloud/atlas))
- Redis (Local or Cloud: [redis.com](https://redis.com))

### Installation

1. **Clone the repository**
   ```bash
   git clone https://github.com/yourusername/trendzworld.git
   cd trendzworld
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Setup environment variables**
   ```bash
   cp .env.example .env.local
   ```

4. **Configure `.env.local`**
   ```env
   # YouTube API Keys (Get from: https://console.cloud.google.com)
   YOUTUBE_API_KEY_1=your_youtube_api_key_1
   YOUTUBE_API_KEY_2=your_youtube_api_key_2
   YOUTUBE_API_KEY_3=your_youtube_api_key_3

   # AI API Keys
   OPENAI_API_KEY=your_openai_api_key
   ANTHROPIC_API_KEY=your_anthropic_api_key
   XAI_API_KEY=your_xai_api_key

   # Database (Local MongoDB)
   MONGODB_URI=mongodb://localhost:27017/trendzworld
   REDIS_URL=redis://localhost:6379

   # App Configuration
   NEXT_PUBLIC_APP_URL=http://localhost:3000
   CRON_SECRET=your_random_secret_here
   ```

5. **Run the development server**
   ```bash
   npm run dev
   ```

6. **Open your browser**
   Navigate to [http://localhost:3000](http://localhost:3000)

---

## 📁 Project Structure

```
trendzworld/
├── app/                        # Next.js App Router pages
│   ├── api/                   # API routes
│   │   └── cron/              # Cron job endpoints
│   │       └── fetch-trending/ # Fetch trending videos
│   ├── layout.tsx             # Root layout
│   ├── page.tsx               # Homepage
│   └── globals.css            # Global styles
│
├── components/                # React components
│   ├── Header.tsx            # Navigation header
│   └── VideoCard.tsx         # Video card component
│
├── lib/                       # Utilities & helpers
│   ├── ai/                   # AI providers
│   │   ├── openai.ts        # GPT-4 integration
│   │   ├── anthropic.ts     # Claude integration
│   │   └── grok.ts          # Grok integration
│   ├── db/                   # Database utilities
│   │   ├── mongodb.ts       # MongoDB connection
│   │   └── redis.ts         # Redis caching
│   ├── youtube-api.ts       # YouTube API manager
│   └── velocity-calculator.ts # Velocity scoring
│
├── models/                    # Mongoose models
│   ├── Video.ts              # Video schema
│   ├── TrendingSnapshot.ts   # Snapshot schema
│   └── Article.ts            # Article schema
│
├── config/                    # Configuration files
│   └── regions.ts            # 30 countries config
│
└── public/                    # Static assets
```

---

## 🔄 Cron Jobs Setup

### Local Development
Use a tool like [cron-job.org](https://cron-job.org) or PM2 to schedule:

```bash
# Fetch trending videos every 15 minutes
*/15 * * * * curl -X POST http://localhost:3000/api/cron/fetch-trending \
  -H "Authorization: Bearer your_cron_secret"
```

### Production (VPS)
Add to crontab:
```bash
crontab -e

# Add this line:
*/15 * * * * curl -X POST https://yourdomain.com/api/cron/fetch-trending \
  -H "Authorization: Bearer your_cron_secret"
```

---

## 🌍 Supported Countries (30)

| Region | Country | Flag |
|--------|---------|------|
| North America | United States | 🇺🇸 |
| | Canada | 🇨🇦 |
| | Mexico | 🇲🇽 |
| South America | Brazil | 🇧🇷 |
| | Argentina | 🇦🇷 |
| Europe | United Kingdom | 🇬🇧 |
| | Germany | 🇩🇪 |
| | France | 🇫🇷 |
| | Spain | 🇪🇸 |
| | Italy | 🇮🇹 |
| | Netherlands | 🇳🇱 |
| | Belgium | 🇧🇪 |
| | Switzerland | 🇨🇭 |
| | Austria | 🇦🇹 |
| | Ireland | 🇮🇪 |
| | Portugal | 🇵🇹 |
| | Sweden | 🇸🇪 |
| | Norway | 🇳🇴 |
| | Denmark | 🇩🇰 |
| | Finland | 🇫🇮 |
| | Poland | 🇵🇱 |
| | Russia | 🇷🇺 |
| Asia | Japan | 🇯🇵 |
| | South Korea | 🇰🇷 |
| | China | 🇨🇳 |
| | India | 🇮🇳 |
| | Singapore | 🇸🇬 |
| | Thailand | 🇹🇭 |
| | Vietnam | 🇻🇳 |
| Oceania | Australia | 🇦🇺 |

---

## 🎯 Roadmap

### Phase 1 ✅ (Completed)
- [x] Backend infrastructure
- [x] YouTube API integration with rotation
- [x] MongoDB and Redis setup
- [x] Database models

### Phase 2 ✅ (Completed)
- [x] AI providers (GPT-4, Claude, Grok)
- [x] Cron jobs for data collection
- [x] Velocity calculator

### Phase 3 ✅ (Completed)
- [x] Homepage with video grid
- [x] Design system (Glassmorphism + Neon)
- [x] VideoCard component
- [x] Header navigation

### Phase 4 (In Progress)
- [ ] Video detail page
- [ ] Analytics charts
- [ ] Regional comparison

### Phase 5 (Planned)
- [ ] Time Machine feature
- [ ] Velocity ranking page
- [ ] Focus Mode

### Phase 6 (Planned)
- [ ] Admin dashboard
- [ ] AI content studio
- [ ] API key management

### Phase 7 (Future)
- [ ] Blog system
- [ ] SEO optimization
- [ ] Deployment to Google Cloud VPS

---

## 📄 License

MIT License - feel free to use this project for your own purposes!

---

## 🤝 Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

---

## 📧 Contact

For questions or support, reach out to: hello@trendzworld.com

---

<div align="center">
  <strong>Built with ❤️ using Next.js, TypeScript, and YouTube Data API</strong>
</div>
