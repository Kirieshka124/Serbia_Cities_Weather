const cityList = document.querySelector("#city-list");
const cityStatus = document.querySelector("#city-status");
const cityCount = document.querySelector("#city-count");
const weatherStatus = document.querySelector("#weather-status");
const weatherTitle = document.querySelector("#weather-title");
const weatherResult = document.querySelector("#weather-result");

function describeWeather(code) {
  if (code === 0) return "Ясно";
  if ([1, 2, 3].includes(code)) return "Переменная облачность";
  if ([45, 48].includes(code)) return "Туман";
  if ([51, 53, 55, 56, 57].includes(code)) return "Морось";
  if ([61, 63, 65, 66, 67, 80, 81, 82].includes(code)) return "Дождь";
  if ([71, 73, 75, 77, 85, 86].includes(code)) return "Снег";
  if ([95, 96, 99].includes(code)) return "Гроза";
  return "Нет описания";
}

async function loadCities() {
  cityStatus.textContent = "Загрузка...";
  try {
    const res = await fetch("./data.json");
    if (!res.ok) {
      throw new Error(`Не удалось загрузить data.json: HTTP ${res.status}`);
    }
    const cities = await res.json();
    if (!Array.isArray(cities) || cities.length < 6) {
      throw new Error("В data.json должно быть не менее 6 объектов.");
    }
    cityCount.textContent = `${cities.length} городов`;
    cityStatus.textContent = "Выберите город:";
    renderCities(cities);
  } catch (error) {
    cityStatus.textContent = `Ошибка загрузки списка: ${error.message}`;
    cityStatus.classList.add("error");
  }
}


function renderCities(cities) {
  cityList.replaceChildren();
  cities.forEach((city) => {
    const button = document.createElement("button");
    button.className = "city-card";
    button.type = "button";
    button.innerHTML = `<strong>${city.name}</strong><span>${city.country}</span>`;
    button.addEventListener("click", () => loadWeather(city));
    cityList.append(button);
  });
}


async function loadWeather(city) {
  weatherTitle.textContent = `Погода: ${city.name}`;
  weatherStatus.textContent = "Загрузка...";
  weatherStatus.classList.remove("error");
  weatherResult.replaceChildren();

  const url = `https://api.open-meteo.com/v1/forecast?latitude=${city.latitude}&longitude=${city.longitude}&current=temperature_2m,relative_humidity_2m,apparent_temperature,wind_speed_10m,weather_code&timezone=auto`;

  try {
    const res = await fetch(url);
    if (!res.ok) {
      throw new Error(`Сервер API вернул HTTP ${res.status}`);
    }
    const data = await res.json();
    if (!data.current) {
      throw new Error("В ответе API отсутствуют текущие погодные данные.");
    }
    const current = data.current;
    weatherStatus.textContent = `Обновлено: ${current.time.replace("T", " ")} (местное время)`;
    showMetric("Температура", `${current.temperature_2m} °C`);
    showMetric("Ощущается как", `${current.apparent_temperature} °C`);
    showMetric("Влажность", `${current.relative_humidity_2m} %`);
    showMetric("Ветер", `${current.wind_speed_10m} км/ч`);
    showMetric("Состояние", describeWeather(current.weather_code));
  } catch (error) {
    weatherStatus.textContent = `Ошибка получения погоды: ${error.message}`;
    weatherStatus.classList.add("error");
  }
}

function showMetric(label, value) {
  const card = document.createElement("div");
  card.className = "metric";
  const caption = document.createElement("span");
  caption.textContent = label;
  const result = document.createElement("strong");
  result.textContent = value;
  card.append(caption, result);
  weatherResult.append(card);
}

loadCities();
