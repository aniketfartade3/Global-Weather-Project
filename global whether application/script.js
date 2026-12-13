const API_KEY = "ee208b0858f40e56ee77298f7dda10ec";

const searchForm = document.getElementById("searchForm");
const cityInput = document.getElementById("cityInput");
const message = document.getElementById("message");
const weatherCard = document.getElementById("weatherCard");
const searchBtn = document.getElementById("searchBtn");

searchForm.addEventListener("submit", function(event) {

    event.preventDefault();

    const city = cityInput.value.trim();

    if (!city) {
        message.textContent = "Please enter city name!";
        return;
    }

    getWeather(city);
});

async function getWeather(city) {

    message.textContent = "Loading weather...";
    weatherCard.hidden = true;
    searchBtn.disabled = true;

    try {

        const url =
        `https://api.openweathermap.org/data/2.5/weather?q=${encodeURIComponent(city)}&appid=${API_KEY}&units=metric`;

        const response = await fetch(url);
        const data = await response.json();

        if (!response.ok) {
            throw new Error(
                data.message || "Unable to find city"
            );
        }

        displayWeather(data);
        setWeatherBackground(data.weather[0].main);
        const sunrise = new Date(data.sys.sunrise * 1000);
const sunset = new Date(data.sys.sunset * 1000);

document.getElementById("sunrise").textContent =
    sunrise.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });

document.getElementById("sunset").textContent =
    sunset.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
        await getForecast(city);

        message.textContent = "";

    } catch (error) {

        message.textContent = error.message;

    } finally {

        searchBtn.disabled = false;

    }
}

function displayWeather(data) {

    document.getElementById("cityName").textContent =
    data.name;

    document.getElementById("country").textContent =
    data.sys.country;

    document.getElementById("temperature").textContent =
    Math.round(data.main.temp);

    document.getElementById("description").textContent =
    data.weather[0].description;

    document.getElementById("feelsLike").textContent =
    "Feels like: " + Math.round(data.main.feels_like) + "°C";

    document.getElementById("humidity").textContent =
    data.main.humidity + "%";

    document.getElementById("wind").textContent =
    (data.wind.speed * 3.6).toFixed(1) + " km/h";

    document.getElementById("pressure").textContent =
    data.main.pressure + " hPa";

    document.getElementById("minTemp").textContent =
    Math.round(data.main.temp_min) + "°C";

    document.getElementById("maxTemp").textContent =
    Math.round(data.main.temp_max) + "°C";

    const iconCode = data.weather[0].icon;

    document.getElementById("weatherIcon").src =
    `https://openweathermap.org/img/wn/${iconCode}@2x.png`;

    document.getElementById("date").textContent =
    new Date(Date.now() + data.timezone * 1000)
    .toUTCString();

    weatherCard.hidden = false;
}async function getForecast(city) {
    const container = document.getElementById("forecastContainer");

    container.innerHTML = "Loading forecast...";

    try {
        const url = `https://api.openweathermap.org/data/2.5/forecast?q=${encodeURIComponent(city)}&appid=${API_KEY}&units=metric`;

        const response = await fetch(url);

        if (!response.ok) {
            throw new Error("Forecast not available");
        }

        const data = await response.json();

        const daily = {};

        data.list.forEach(item => {
            const date = item.dt_txt.split(" ")[0];
            const hour = Number(item.dt_txt.slice(11, 13));
            const difference = Math.abs(hour - 12);

            if (!daily[date] || difference < daily[date].difference) {
                daily[date] = {
                    item: item,
                    difference: difference
                };
            }
        });

        container.innerHTML = "";

        Object.values(daily).slice(0, 5).forEach(day => {
            const weather = day.item;

            const date = new Date(
                weather.dt_txt.replace(" ", "T")
            );

            container.innerHTML += `
                <div class="forecast-card">
                    <h3>${date.toLocaleDateString("en-US", {
                        weekday: "short"
                    })}</h3>

                    <img src="https://openweathermap.org/img/wn/${weather.weather[0].icon}@2x.png">

                    <h3>${Math.round(weather.main.temp)}°C</h3>

                    <p>${weather.weather[0].description}</p>
                   <p>🌧️ Rain Chance: ${Math.round((weather.pop || 0) * 100)}%</p> 
                </div>
            `;
        });

    } catch (error) {
        container.innerHTML = "Forecast unavailable. Please try again.";
        console.error(error);
    }
}
function setWeatherBackground(weather) {
    document.body.className = "";

    const condition = weather.toLowerCase();

    if (condition.includes("clear")) {
        document.body.classList.add("sunny");
    } else if (condition.includes("rain") || condition.includes("drizzle")) {
        document.body.classList.add("rainy");
    } else if (condition.includes("cloud")) {
        document.body.classList.add("cloudy");
    } else if (condition.includes("snow")) {
        document.body.classList.add("snowy");
    } else if (condition.includes("thunderstorm")) {
        document.body.classList.add("stormy");
    } else {
        document.body.classList.add("default-bg");
    }
}