const searchForm = document.getElementById("searchForm");
const cityInput = document.getElementById("cityInput");
const geoBtn = document.getElementById("geoBtn");
const statusMsg = document.getElementById("statusMsg");
const weatherCard = document.getElementById("weatherCard");
const particlesEl = document.getElementById("particles");
const unitBtns = document.querySelectorAll(".unit-btn");
const cityPills = document.querySelectorAll(".city-pill");

// Display elements
const cityNameEl = document.getElementById("cityName");
const countryNameEl = document.getElementById("countryName");
const localTimeEl = document.getElementById("localTime");
const weatherIconEl = document.getElementById("weatherIcon");
const temperatureEl = document.getElementById("temperature");
const conditionTextEl = document.getElementById("conditionText");
const hiLoEl = document.getElementById("hiLo");
const feelsLikeEl = document.getElementById("feelsLike");
const humidityEl = document.getElementById("humidity");
const humidityBarEl = document.getElementById("humidityBar");
const windSpeedEl = document.getElementById("windSpeed");
const windDirEl = document.getElementById("windDir");
const uvIndexEl = document.getElementById("uvIndex");
const uvLabelEl = document.getElementById("uvLabel");
const pressureEl = document.getElementById("pressure");
const precipChanceEl = document.getElementById("precipChance");
const sunTimesEl = document.getElementById("sunTimes");
const hourlyStripEl = document.getElementById("hourlyStrip");
const dailyListEl = document.getElementById("dailyList");

let currentUnit = "C";
let lastWeatherPayload = null;

function toDisplayTemp(tempC) {
  return currentUnit === "F"
    ? Math.round((tempC * 9) / 5 + 32)
    : Math.round(tempC);
}

function mapWeatherCode(code) {
  if (code === 0) return { label: "Clear Sky", icon: "☀️", theme: "theme-clear", fx: "none" };
  if ([1, 2].includes(code)) return { label: "Partly Cloudy", icon: "⛅", theme: "theme-clear", fx: "none" };
  if (code === 3) return { label: "Overcast", icon: "☁️", theme: "theme-cloudy", fx: "none" };
  if ([45, 48].includes(code)) return { label: "Foggy", icon: "🌫️", theme: "theme-cloudy", fx: "none" };
  if ([51, 53, 55, 61, 63, 65, 80, 81, 82].includes(code)) {
    return { label: "Rainy", icon: "🌧️", theme: "theme-rain", fx: "rain" };
  }
  if ([71, 73, 75, 85, 86].includes(code)) {
    return { label: "Snow", icon: "❄️", theme: "theme-snow", fx: "snow" };
  }
  if ([95, 96, 99].includes(code)) {
    return { label: "Thunderstorm", icon: "⛈️", theme: "theme-storm", fx: "rain" };
  }
  return { label: "Cloudy", icon: "🌤️", theme: "theme-cloudy", fx: "none" };
}

function getWindDirection(deg) {
  const dirs = ["N", "NE", "E", "SE", "S", "SW", "W", "NW"];
  return dirs[Math.round(deg / 45) % 8];
}

function getUvLabel(uv) {
  if (uv < 3) return "Low";
  if (uv < 6) return "Moderate";
  if (uv < 8) return "High";
  if (uv < 11) return "Very High";
  return "Extreme";
}

function formatTime(isoString) {
  const date = new Date(isoString);
  return date.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
}

function formatHour(isoString) {
  const date = new Date(isoString);
  return date.toLocaleTimeString([], { hour: "numeric" });
}

function formatDay(isoString, idx) {
  if (idx === 0) return "Today";
  const date = new Date(isoString + "T00:00:00");
  return date.toLocaleDateString([], { weekday: "short", month: "short", day: "numeric" });
}

function renderParticles(fx) {
  particlesEl.innerHTML = "";
  if (fx === "none") return;

  const count = fx === "rain" ? 45 : 32;
  for (let i = 0; i < count; i++) {
    const el = document.createElement("div");
    el.className = fx === "rain" ? "raindrop" : "snowflake";
    el.style.left = `${Math.random() * 100}%`;
    el.style.animationDuration = fx === "rain"
      ? `${0.6 + Math.random() * 0.5}s`
      : `${4 + Math.random() * 4}s`;
    el.style.animationDelay = `${Math.random() * 2}s`;
    el.style.opacity = `${0.3 + Math.random() * 0.6}`;
    particlesEl.appendChild(el);
  }
}

function renderWeather(payload) {
  lastWeatherPayload = payload;
  const { name, country, data } = payload;
  const current = data.current;
  const hourly = data.hourly;
  const daily = data.daily;
  const info = mapWeatherCode(current.weather_code);

  // Dynamic theme + ambient particles
  document.body.className = info.theme;
  renderParticles(info.fx);

  // Hero
  cityNameEl.textContent = name;
  countryNameEl.textContent = country || "Local";
  localTimeEl.textContent = `Updated ${formatTime(current.time)} • ${data.timezone.replace("_", " ")}`;
  weatherIconEl.textContent = info.icon;
  temperatureEl.textContent = `${toDisplayTemp(current.temperature_2m)}°${currentUnit}`;
  conditionTextEl.textContent = info.label;
  hiLoEl.textContent = `H: ${toDisplayTemp(daily.temperature_2m_max[0])}°  L: ${toDisplayTemp(daily.temperature_2m_min[0])}°`;
  feelsLikeEl.textContent = `${toDisplayTemp(current.apparent_temperature)}°${currentUnit}`;

  // Metrics
  humidityEl.textContent = `${current.relative_humidity_2m}%`;
  humidityBarEl.style.width = `${current.relative_humidity_2m}%`;
  windSpeedEl.textContent = `${Math.round(current.wind_speed_10m)} km/h`;
  windDirEl.textContent = `Direction: ${getWindDirection(current.wind_direction_10m)}`;

  const uvVal = daily.uv_index_max[0] ?? 0;
  uvIndexEl.textContent = uvVal.toFixed(1);
  uvLabelEl.textContent = getUvLabel(uvVal);

  pressureEl.textContent = `${Math.round(current.pressure_msl)} hPa`;
  precipChanceEl.textContent = `Rain: ${daily.precipitation_probability_max[0] ?? 0}%`;

  // Sunrise / Sunset
  sunTimesEl.textContent = `🌅 ${formatTime(daily.sunrise[0])}   🌇 ${formatTime(daily.sunset[0])}`;

  // Next 12 Hours
  hourlyStripEl.innerHTML = "";
  const nowHourIndex = Math.max(
    0,
    hourly.time.findIndex((t) => t >= current.time.slice(0, 13))
  );
  for (let i = nowHourIndex; i < Math.min(nowHourIndex + 12, hourly.time.length); i++) {
    const hInfo = mapWeatherCode(hourly.weather_code[i]);
    const item = document.createElement("div");
    item.className = "hourly-item";
    item.innerHTML = `
      <span class="hourly-time">${i === nowHourIndex ? "Now" : formatHour(hourly.time[i])}</span>
      <span class="hourly-icon">${hInfo.icon}</span>
      <span class="hourly-temp">${toDisplayTemp(hourly.temperature_2m[i])}°</span>
    `;
    hourlyStripEl.appendChild(item);
  }

  // 5-Day Forecast
  dailyListEl.innerHTML = "";
  for (let i = 0; i < Math.min(5, daily.time.length); i++) {
    const dInfo = mapWeatherCode(daily.weather_code[i]);
    const row = document.createElement("div");
    row.className = "daily-row";
    row.innerHTML = `
      <span class="daily-day">${formatDay(daily.time[i], i)}</span>
      <span class="daily-icon">${dInfo.icon}</span>
      <span class="daily-desc">${dInfo.label}</span>
      <span class="daily-temps">${toDisplayTemp(daily.temperature_2m_max[i])}°<span>${toDisplayTemp(daily.temperature_2m_min[i])}°</span></span>
    `;
    dailyListEl.appendChild(row);
  }

  statusMsg.textContent = "";
  weatherCard.classList.remove("hidden");
}

async function fetchWeatherByCoords(latitude, longitude, name, country) {
  statusMsg.textContent = "Fetching live weather...";
  weatherCard.classList.add("hidden");

  try {
    const url =
      `https://api.open-meteo.com/v1/forecast?latitude=${latitude}&longitude=${longitude}` +
      `&current=temperature_2m,relative_humidity_2m,apparent_temperature,weather_code,wind_speed_10m,wind_direction_10m,pressure_msl` +
      `&hourly=temperature_2m,weather_code` +
      `&daily=weather_code,temperature_2m_max,temperature_2m_min,sunrise,sunset,uv_index_max,precipitation_probability_max` +
      `&timezone=auto&forecast_days=5`;

    const res = await fetch(url);
    if (!res.ok) throw new Error("Weather request failed");
    const data = await res.json();
    renderWeather({ name, country, data });
  } catch (err) {
    statusMsg.textContent = "Unable to load weather data. Please try again.";
  }
}

async function fetchWeather(city) {
  statusMsg.textContent = `Searching for ${city}...`;
  weatherCard.classList.add("hidden");

  try {
    const geoRes = await fetch(
      `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(city)}&count=1`
    );
    const geoData = await geoRes.json();

    if (!geoData.results || geoData.results.length === 0) {
      statusMsg.textContent = "City not found. Try another name.";
      return;
    }

    const { name, country, latitude, longitude } = geoData.results[0];
    await fetchWeatherByCoords(latitude, longitude, name, country);
  } catch (err) {
    statusMsg.textContent = "Unable to search city. Please try again.";
  }
}

// Search form
searchForm.addEventListener("submit", (e) => {
  e.preventDefault();
  const city = cityInput.value.trim();
  if (city) fetchWeather(city);
});

// Quick city pills
cityPills.forEach((pill) => {
  pill.addEventListener("click", () => {
    const city = pill.dataset.city;
    cityInput.value = city;
    fetchWeather(city);
  });
});

// Unit toggle (°C / °F)
unitBtns.forEach((btn) => {
  btn.addEventListener("click", () => {
    if (currentUnit === btn.dataset.unit) return;
    currentUnit = btn.dataset.unit;
    unitBtns.forEach((b) => b.classList.toggle("active", b === btn));
    if (lastWeatherPayload) renderWeather(lastWeatherPayload);
  });
});

// Geolocation
geoBtn.addEventListener("click", () => {
  if (!navigator.geolocation) {
    statusMsg.textContent = "Geolocation is not supported by your browser.";
    return;
  }
  statusMsg.textContent = "Detecting your location...";
  navigator.geolocation.getCurrentPosition(
    (pos) => {
      fetchWeatherByCoords(
        pos.coords.latitude,
        pos.coords.longitude,
        "Your Location",
        "GPS"
      );
    },
    () => {
      statusMsg.textContent = "Location access denied. Search a city manually.";
    }
  );
});

// Initial load
fetchWeather("Mumbai");
