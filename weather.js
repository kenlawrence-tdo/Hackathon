// Skye the weather girl: finds the user's location, fetches today's forecast
// from Open-Meteo (free, no API key) and reads it out.

const girl = document.getElementById("weather-girl");
const speech = document.getElementById("weather-text");
const stats = document.getElementById("weather-stats");
const weatherButton = document.getElementById("weather-btn");

// Fahrenheit and mph for US visitors, Celsius and km/h for everyone else.
const useImperial = navigator.language === "en-US";

// WMO weather codes -> [description, emoji, kind]
function describeWeather(code, isDay) {
  if (code === 0) return isDay ? ["clear and sunny", "☀️", "clear"] : ["clear", "🌙", "clear"];
  if (code === 1) return isDay ? ["mostly sunny", "🌤️", "clear"] : ["mostly clear", "🌙", "clear"];
  if (code === 2) return ["partly cloudy", "⛅", "cloudy"];
  if (code === 3) return ["overcast", "☁️", "cloudy"];
  if (code === 45 || code === 48) return ["foggy", "🌫️", "fog"];
  if (code >= 51 && code <= 57) return ["drizzly", "🌦️", "rain"];
  if (code >= 61 && code <= 67) return ["rainy", "🌧️", "rain"];
  if (code >= 71 && code <= 77) return ["snowy", "🌨️", "snow"];
  if (code >= 80 && code <= 82) return ["showery", "🌦️", "rain"];
  if (code === 85 || code === 86) return ["snowy", "🌨️", "snow"];
  if (code >= 95) return ["stormy", "⛈️", "storm"];
  return ["a bit of a mystery", "🌈", "cloudy"];
}

const formatTemp = (c) => (useImperial ? `${Math.round(c * 9 / 5 + 32)}°F` : `${Math.round(c)}°C`);
const formatWind = (kmh) => (useImperial ? `${Math.round(kmh / 1.609)} mph` : `${Math.round(kmh)} km/h`);

function partOfDay() {
  const hour = new Date().getHours();
  if (hour < 12) return "Good morning";
  if (hour < 18) return "Good afternoon";
  return "Good evening";
}

function adviceFor(kind, highC, lowC, rainChance) {
  if (kind === "storm") return "Stay safe indoors if you can, there may be thunder! ⚡";
  if (kind === "snow") return "Bundle up, it's a snowy one! ⛄";
  if (kind === "rain" || rainChance >= 50) return "Don't forget your umbrella! ☂️";
  if (highC >= 28) return "It's a hot one, stay cool and drink plenty of water! 🥤";
  if (lowC <= 3) return "It's chilly, so wear a warm coat! 🧥";
  if (kind === "clear") return "A perfect day to get outside! 😎";
  if (kind === "fog") return "Take it slow out there, visibility is low. 🚗";
  return "Have a lovely day! 💜";
}

// Show Skye "talking" while her words are typed out.
let speakToken = 0;
async function say(text) {
  const token = ++speakToken;
  girl.classList.add("talking");
  speech.textContent = "";
  for (const char of text) {
    if (token !== speakToken) return; // a newer message took over
    speech.textContent += char;
    await new Promise((resolve) => setTimeout(resolve, 28));
  }
  girl.classList.remove("talking");
}

function dressFor(kind, highC, isDay) {
  girl.classList.toggle("show-umbrella", kind === "rain" || kind === "storm");
  girl.classList.toggle("show-sunglasses", kind === "clear" && isDay);
  girl.classList.toggle("show-winter", kind === "snow" || highC <= 5);
}

function getPosition() {
  return new Promise((resolve, reject) => {
    if (!navigator.geolocation) {
      reject(new Error("unsupported"));
      return;
    }
    navigator.geolocation.getCurrentPosition(resolve, reject, { timeout: 15000, maximumAge: 600000 });
  });
}

async function getPlaceName(lat, lon) {
  try {
    const url = `https://api.bigdatacloud.net/data/reverse-geocode-client?latitude=${lat}&longitude=${lon}&localityLanguage=en`;
    const data = await (await fetch(url)).json();
    return data.city || data.locality || data.principalSubdivision || null;
  } catch {
    return null; // the place name is a nice-to-have
  }
}

async function getForecast(lat, lon) {
  const url =
    "https://api.open-meteo.com/v1/forecast" +
    `?latitude=${lat}&longitude=${lon}` +
    "&current=temperature_2m,weather_code,wind_speed_10m,is_day" +
    "&daily=temperature_2m_max,temperature_2m_min,precipitation_probability_max" +
    "&timezone=auto&forecast_days=1";
  const response = await fetch(url);
  if (!response.ok) throw new Error(`forecast ${response.status}`);
  return response.json();
}

async function showWeather() {
  weatherButton.disabled = true;
  say("Let me check where you are... 🔍");

  let position;
  try {
    position = await getPosition();
  } catch (error) {
    weatherButton.disabled = false;
    weatherButton.textContent = "Try again 🔄";
    const denied = error && error.code === 1;
    say(
      denied
        ? "Oops, I need permission to see your location. Allow it in your browser and try again!"
        : "Hmm, I couldn't find your location. Please try again in a moment!"
    );
    return;
  }

  const { latitude: lat, longitude: lon } = position.coords;
  say("Got it! Checking the skies... 🛰️");

  try {
    const [forecast, place] = await Promise.all([getForecast(lat, lon), getPlaceName(lat, lon)]);
    const now = forecast.current;
    const highC = forecast.daily.temperature_2m_max[0];
    const lowC = forecast.daily.temperature_2m_min[0];
    const rainChance = forecast.daily.precipitation_probability_max[0] ?? 0;
    const isDay = now.is_day === 1;
    const [description, emoji, kind] = describeWeather(now.weather_code, isDay);

    document.getElementById("w-icon").textContent = emoji;
    document.getElementById("w-temp").textContent = formatTemp(now.temperature_2m);
    document.getElementById("w-high").textContent = formatTemp(highC);
    document.getElementById("w-low").textContent = formatTemp(lowC);
    document.getElementById("w-rain").textContent = `${rainChance}%`;
    document.getElementById("w-wind").textContent = formatWind(now.wind_speed_10m);
    stats.hidden = false;

    dressFor(kind, highC, isDay);
    weatherButton.textContent = "Refresh 🔄";

    const where = place ? ` in ${place}` : "";
    say(
      `${partOfDay()}! Right now${where} it's ${formatTemp(now.temperature_2m)} and ${description}. ` +
        `Today's high is ${formatTemp(highC)} with a low of ${formatTemp(lowC)}. ` +
        adviceFor(kind, highC, lowC, rainChance)
    );
  } catch {
    weatherButton.textContent = "Try again 🔄";
    say("Uh oh, my weather satellite is having a moment. Please try again shortly! 📡");
  } finally {
    weatherButton.disabled = false;
  }
}

weatherButton.addEventListener("click", showWeather);
