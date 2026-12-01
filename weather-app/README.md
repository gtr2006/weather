# Weather App (Next.js + WeatherAPI.com)

Search any city and see current weather plus a 3-day forecast.

## Setup (VS Code)

1. Install Node.js 18+ from https://nodejs.org
2. Unzip, then open the folder that contains `package.json` in VS Code (File > Open Folder).
3. Get a free key at https://www.weatherapi.com/my/
4. Open `.env.local` and replace the placeholder:

       WEATHER_API_KEY=your_real_key

5. In the VS Code terminal:

       npm install
       npm run dev

6. Open http://localhost:3000 and search a city.

Never share or commit `.env.local` (it is git-ignored).
