"use client";

import { useState } from "react";

function iconUrl(path) {
  // WeatherAPI returns icons like "//cdn.weatherapi.com/weather/64x64/day/116.png"
  return path?.startsWith("//") ? `https:${path}` : path;
}

function dayName(dateStr, index) {
  if (index === 0) return "Today";
  const d = new Date(`${dateStr}T00:00:00`);
  return d.toLocaleDateString(undefined, { weekday: "long" });
}

export default function Home() {
  const [city, setCity] = useState("");
  const [weather, setWeather] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [unit, setUnit] = useState("c"); // "c" or "f"

  const searchWeather = async (e) => {
    e.preventDefault();
    const query = city.trim();
    if (!query || loading) return;

    setLoading(true);
    setError("");

    try {
      const res = await fetch(`/api/weather?city=${encodeURIComponent(query)}`);
      const data = await res.json();

      if (!res.ok) throw new Error(data.error || "Something went wrong.");

      setWeather(data);
    } catch (err) {
      setWeather(null);
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const isC = unit === "c";
  const deg = isC ? "°C" : "°F";
  const t = (c, f) => Math.round(isC ? c : f);

  return (
    <main className="min-h-screen bg-gradient-to-b from-sky-900 via-slate-900 to-gray-950 text-white">
      <div className="max-w-3xl mx-auto px-5 py-10">
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <h1 className="text-2xl font-bold">Weather App</h1>

          <div className="flex rounded-lg overflow-hidden border border-white/20 text-sm">
            <button
              onClick={() => setUnit("c")}
              className={`px-3 py-1.5 ${isC ? "bg-white text-slate-900 font-semibold" : "hover:bg-white/10"}`}
            >
              °C
            </button>
            <button
              onClick={() => setUnit("f")}
              className={`px-3 py-1.5 ${!isC ? "bg-white text-slate-900 font-semibold" : "hover:bg-white/10"}`}
            >
              °F
            </button>
          </div>
        </div>

        {/* Search */}
        <form onSubmit={searchWeather} className="flex gap-3 mb-8">
          <input
            type="text"
            value={city}
            onChange={(e) => setCity(e.target.value)}
            placeholder="Search a city, e.g. Mysuru"
            className="flex-1 rounded-xl bg-white/10 border border-white/20 px-4 py-3 outline-none focus:border-sky-400 placeholder:text-gray-400"
          />
          <button
            type="submit"
            disabled={loading || !city.trim()}
            className="bg-sky-500 hover:bg-sky-600 disabled:opacity-50 disabled:cursor-not-allowed px-6 py-3 rounded-xl font-medium"
          >
            {loading ? "Searching..." : "Search"}
          </button>
        </form>

        {/* Error */}
        {error && (
          <div className="rounded-xl bg-red-500/15 border border-red-500/40 text-red-300 px-4 py-3 mb-6 text-sm">
            {error}
          </div>
        )}

        {/* Empty state */}
        {!weather && !error && !loading && (
          <div className="text-center text-gray-400 py-20">
            <p className="text-5xl mb-4">🌤️</p>
            <p>Search for a city to see its weather.</p>
          </div>
        )}

        {/* Weather */}
        {weather && (
          <div className="space-y-6">
            {/* Current */}
            <section className="rounded-3xl bg-white/10 border border-white/15 p-6 backdrop-blur">
              <div className="flex items-start justify-between flex-wrap gap-4">
                <div>
                  <h2 className="text-2xl font-bold">{weather.location.name}</h2>
                  <p className="text-gray-300 text-sm">
                    {[weather.location.region, weather.location.country].filter(Boolean).join(", ")}
                  </p>
                  <p className="text-gray-400 text-xs mt-1">
                    Local time: {weather.location.localtime}
                  </p>
                </div>

                <div className="flex items-center gap-2">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={iconUrl(weather.current.condition.icon)}
                    alt={weather.current.condition.text}
                    width={80}
                    height={80}
                  />
                  <div className="text-right">
                    <p className="text-5xl font-bold">
                      {t(weather.current.temp_c, weather.current.temp_f)}
                      {deg}
                    </p>
                    <p className="text-gray-300">{weather.current.condition.text}</p>
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 mt-6">
                <Stat
                  label="Feels like"
                  value={`${t(weather.current.feelslike_c, weather.current.feelslike_f)}${deg}`}
                />
                <Stat label="Humidity" value={`${weather.current.humidity}%`} />
                <Stat
                  label="Wind"
                  value={
                    isC
                      ? `${weather.current.wind_kph} km/h ${weather.current.wind_dir}`
                      : `${weather.current.wind_mph} mph ${weather.current.wind_dir}`
                  }
                />
                <Stat label="Pressure" value={`${weather.current.pressure_mb} mb`} />
                <Stat label="UV index" value={weather.current.uv} />
                <Stat
                  label="Visibility"
                  value={isC ? `${weather.current.vis_km} km` : `${weather.current.vis_miles} mi`}
                />
              </div>
            </section>

            {/* Forecast */}
            <section>
              <h3 className="text-lg font-semibold mb-3">3-day forecast</h3>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                {weather.forecast.map((day, i) => (
                  <div
                    key={day.date}
                    className="rounded-2xl bg-white/10 border border-white/15 p-4 text-center"
                  >
                    <p className="font-medium">{dayName(day.date, i)}</p>
                    <p className="text-xs text-gray-400 mb-1">{day.date}</p>
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={iconUrl(day.condition.icon)}
                      alt={day.condition.text}
                      width={56}
                      height={56}
                      className="mx-auto"
                    />
                    <p className="text-sm text-gray-300">{day.condition.text}</p>
                    <p className="mt-2 font-semibold">
                      {t(day.maxtemp_c, day.maxtemp_f)}{deg}
                      <span className="text-gray-400 font-normal">
                        {" "}/ {t(day.mintemp_c, day.mintemp_f)}{deg}
                      </span>
                    </p>
                    <p className="text-xs text-sky-300 mt-1">
                      Rain chance: {day.rain_chance}%
                    </p>
                  </div>
                ))}
              </div>
            </section>
          </div>
        )}

        <p className="text-center text-xs text-gray-500 mt-10">
          Powered by{" "}
          <a href="https://www.weatherapi.com/" className="underline" target="_blank" rel="noreferrer">
            WeatherAPI.com
          </a>
        </p>
      </div>
    </main>
  );
}

function Stat({ label, value }) {
  return (
    <div className="rounded-xl bg-black/20 px-4 py-3">
      <p className="text-xs text-gray-400">{label}</p>
      <p className="font-semibold">{value}</p>
    </div>
  );
}
