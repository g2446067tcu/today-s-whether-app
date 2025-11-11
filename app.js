const API_KEY = "733e2de99fe6c0c95e4e11e1560c698b";

// ---- 都市の天気 ----
async function getWeatherByCity(city) {
  const geoUrl = `https://api.openweathermap.org/geo/1.0/direct?q=${city},JP&limit=1&appid=${API_KEY}`;
  const geoRes = await fetch(geoUrl);
  const geoData = await geoRes.json();

  if (!geoData || geoData.length === 0) {
    document.getElementById("weather-content").innerHTML = "<p>位置情報を取得できませんでした。</p>";
    return;
  }

  const { lat, lon } = geoData[0];
  getWeatherByLocation(lat, lon, city);
}

// ---- 現在地の天気 ----
function getCurrentLocationWeather() {
  if (!navigator.geolocation) {
    document.getElementById("weather-content").innerHTML = "<p>このブラウザでは位置情報を利用できません。</p>";
    return;
  }

  navigator.geolocation.getCurrentPosition(success, error);
}

function success(position) {
  const lat = position.coords.latitude;
  const lon = position.coords.longitude;
  getWeatherByLocation(lat, lon, "現在地");
}

function error(err) {
  document.getElementById("weather-content").innerHTML = "<p>位置情報を取得できませんでした。</p>";
  console.error(err);
  
}

// ---- 緯度経度から天気＋降水確率 ----
async function getWeatherByLocation(lat, lon, cityName = "現在地") {
  const url = `https://api.openweathermap.org/data/2.5/forecast?lat=${lat}&lon=${lon}&appid=${API_KEY}&units=metric&lang=ja`;
  const res = await fetch(url);
  const data = await res.json();

  showWeatherData(data, cityName);
}

// ---- データを表示 ----
function showWeatherData(data, cityName) {
  if (!data || !data.list || data.list.length === 0) {
    document.getElementById("weather-content").innerHTML = "<p>天気情報を取得できませんでした。</p>";
    return;
  }

  const current = data.list[0]; // 直近の予報を使用
  const iconCode = current.weather[0].icon;
  const iconUrl = `https://openweathermap.org/img/wn/${iconCode}@2x.png`;
  const description = current.weather[0].description;

  // 降水確率 (popは0〜1の値)
  const pop = Math.round(current.pop * 100);

  // 当日中の最高・最低気温を簡易的に推定
  const temps = data.list.slice(0, 8).map(t => t.main.temp); // 約24時間分
  const tempMax = Math.round(Math.max(...temps));
  const tempMin = Math.round(Math.min(...temps));

  document.getElementById("weather-content").innerHTML = `
    <h2>${translateCityName(cityName)}</h2>
    <img src="${iconUrl}" class="weather-icon" alt="天気アイコン">
    <p style="font-size:22px; margin:10px 0;">${tempMax}℃ / ${tempMin}℃</p>
    <p>${description}</p>
    <p>降水確率：${pop}%</p>
  `;
}

// ---- 都市名を日本語に変換 ----
function translateCityName(city) {
  switch (city) {
    case "Tokyo": return "東京";
    case "Osaka": return "大阪";
    case "Sapporo": return "北海道";
    case "Naha": return "沖縄";
    case "現在地": return "現在地";
    default: return city;
  }
}
