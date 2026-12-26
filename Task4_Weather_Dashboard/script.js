// Open-Meteo is a free weather API and does not need a key
const GEO_URL = "https://geocoding-api.open-meteo.com/v1/search";
const WEATHER_URL = "https://api.open-meteo.com/v1/forecast";

const searchForm = document.getElementById("searchForm");
const cityInput = document.getElementById("cityInput");
const searchButton = searchForm.querySelector("button");
const message = document.getElementById("message");
const result = document.getElementById("result");

function showMessage(text, isError) {
  message.textContent = text;
  message.className = isError ? "error" : "";
}

// the API sends a number code for the weather type
function getCondition(code) {
  if (code === 0) return "Clear sky";
  if (code <= 3) return "Partly cloudy";
  if (code <= 48) return "Foggy";
  if (code <= 57) return "Drizzle";
  if (code <= 67) return "Rain";
  if (code <= 77) return "Snow";
  if (code <= 82) return "Rain showers";
  if (code <= 86) return "Snow showers";
  return "Thunderstorm";
}

async function getData(url) {
  const response = await fetch(url);
  if (!response.ok) {
    throw new Error("Request failed with status " + response.status);
  }
  return response.json();
}

async function searchWeather(city) {
  searchButton.disabled = true;
  result.hidden = true;
  showMessage("Loading...", false);

  try {
    // step 1: find latitude and longitude of the city
    const places = await getData(GEO_URL + "?count=1&name=" + encodeURIComponent(city));

    if (!places.results) {
      showMessage("City not found. Please check the spelling.", true);
      return;
    }

    const place = places.results[0];

    // step 2: get the weather for that location
    const weather = await getData(
      WEATHER_URL +
      "?latitude=" + place.latitude +
      "&longitude=" + place.longitude +
      "&current=temperature_2m,apparent_temperature,relative_humidity_2m,wind_speed_10m,weather_code" +
      "&daily=weather_code,temperature_2m_max,temperature_2m_min" +
      "&timezone=auto&forecast_days=6"
    );

    showWeather(place, weather);
    showMessage("", false);
    saveCity(city);
  } catch (error) {
    showMessage("Could not get the weather. Check your internet and try again.", true);
  } finally {
    searchButton.disabled = false;
  }
}

function showWeather(place, weather) {
  const now = weather.current;

  document.getElementById("cityName").textContent =
    place.country ? place.name + ", " + place.country : place.name;
  document.getElementById("temperature").textContent = Math.round(now.temperature_2m) + "°C";
  document.getElementById("condition").textContent = getCondition(now.weather_code);
  document.getElementById("feelsLike").textContent = Math.round(now.apparent_temperature) + "°C";
  document.getElementById("humidity").textContent = now.relative_humidity_2m + "%";
  document.getElementById("wind").textContent = now.wind_speed_10m + " km/h";

  showForecast(weather.daily);
  result.hidden = false;
}

function showForecast(daily) {
  const forecast = document.getElementById("forecast");
  forecast.innerHTML = "";

  // index 0 is today, so start from 1
  for (let i = 1; i < daily.time.length; i++) {
    const date = new Date(daily.time[i] + "T00:00:00");

    const card = document.createElement("div");
    card.className = "day";

    const name = document.createElement("strong");
    name.textContent = date.toLocaleDateString("en-IN", { weekday: "short" });

    const temp = document.createElement("p");
    temp.textContent =
      Math.round(daily.temperature_2m_max[i]) + "° / " +
      Math.round(daily.temperature_2m_min[i]) + "°";

    const type = document.createElement("p");
    type.textContent = getCondition(daily.weather_code[i]);

    card.append(name, temp, type);
    forecast.appendChild(card);
  }
}

// remember the last city so it loads next time
function saveCity(city) {
  try {
    localStorage.setItem("lastCity", city);
  } catch (error) {
    // the app still works if storage is blocked
  }
}

searchForm.addEventListener("submit", function (event) {
  event.preventDefault();
  const city = cityInput.value.trim();

  if (city.length < 2) {
    result.hidden = true;
    showMessage("Please enter a city name.", true);
    return;
  }

  searchWeather(city);
});

let firstCity = "Ahmedabad";
try {
  firstCity = localStorage.getItem("lastCity") || firstCity;
} catch (error) {
  // keep the default city
}
searchWeather(firstCity);
