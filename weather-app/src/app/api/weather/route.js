// Server-side route: keeps your API key hidden from the browser.
export async function GET(req) {
  const key = process.env.WEATHER_API_KEY;

  if (!key || key.includes("your_weatherapi_key")) {
    return Response.json(
      { error: "WEATHER_API_KEY is missing. Add it to .env.local and restart the server." },
      { status: 500 }
    );
  }

  const { searchParams } = new URL(req.url);
  const city = (searchParams.get("city") || "").trim();

  if (!city) {
    return Response.json({ error: "Please enter a city name." }, { status: 400 });
  }

  try {
    const url =
      "https://api.weatherapi.com/v1/forecast.json" +
      `?key=${encodeURIComponent(key)}` +
      `&q=${encodeURIComponent(city)}` +
      "&days=3&aqi=no&alerts=no";

    const res = await fetch(url, { cache: "no-store" });
    const data = await res.json();

    if (!res.ok) {
      const code = data?.error?.code;
      let message = data?.error?.message || "Could not fetch weather.";
      let status = res.status;

      if (code === 1006) message = `City "${city}" not found. Check the spelling.`;
      if (code === 2006 || code === 2008 || code === 2007) {
        message = "Weather API key problem. Check WEATHER_API_KEY in .env.local.";
        status = 500;
      }

      return Response.json({ error: message }, { status });
    }

    return Response.json({
      location: {
        name: data.location.name,
        region: data.location.region,
        country: data.location.country,
        localtime: data.location.localtime,
      },
      current: {
        temp_c: data.current.temp_c,
        temp_f: data.current.temp_f,
        feelslike_c: data.current.feelslike_c,
        feelslike_f: data.current.feelslike_f,
        condition: data.current.condition,
        humidity: data.current.humidity,
        wind_kph: data.current.wind_kph,
        wind_mph: data.current.wind_mph,
        wind_dir: data.current.wind_dir,
        pressure_mb: data.current.pressure_mb,
        uv: data.current.uv,
        vis_km: data.current.vis_km,
        vis_miles: data.current.vis_miles,
        is_day: data.current.is_day,
      },
      forecast: data.forecast.forecastday.map((d) => ({
        date: d.date,
        maxtemp_c: d.day.maxtemp_c,
        mintemp_c: d.day.mintemp_c,
        maxtemp_f: d.day.maxtemp_f,
        mintemp_f: d.day.mintemp_f,
        rain_chance: d.day.daily_chance_of_rain,
        condition: d.day.condition,
      })),
    });
  } catch (err) {
    console.error("Weather API error:", err);
    return Response.json(
      { error: "Could not reach the weather service. Check your internet and try again." },
      { status: 503 }
    );
  }
}
