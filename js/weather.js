/*
    Nordic Sky Tours – säätietojen hakeminen ulkoisesta JSON-palvelusta.
    Käytössä on Open-Meteo API, joka ei vaadi API-avainta.

    API palauttaa JSON-olion, josta luemme:
    - current.temperature_2m: lämpötila celsiusasteina
    - current.wind_speed_10m: tuulen nopeus kilometreinä tunnissa
    - current.weather_code: WMO-sääkoodi, jonka perusteella valitaan sääkuvaus
*/

document.addEventListener("DOMContentLoaded", function () {
    // Helsingin koordinaatit. Niitä käytetään API-kutsun sijaintina.
    const latitude = 60.1699;
    const longitude = 24.9384;

    // Open-Meteon osoite ja pyydettävät kentät.
    const apiUrl =
        "https://api.open-meteo.com/v1/forecast" +
        "?latitude=" + latitude +
        "&longitude=" + longitude +
        "&current=temperature_2m,wind_speed_10m,weather_code" +
        "&timezone=Europe%2FHelsinki";

    // Haetaan HTML-elementit, joihin API:n tulokset tulostetaan.
    const temperatureElement = document.querySelector("#temperature");
    const descriptionElement = document.querySelector("#weatherDescription");
    const windElement = document.querySelector("#windSpeed");
    const updatedElement = document.querySelector("#weatherUpdated");
    const statusElement = document.querySelector("#weatherStatus");
    const iconElement = document.querySelector("#weatherIcon");
    const refreshButton = document.querySelector("#refreshWeather");

    // Muutetaan Open-Meteon WMO-sääkoodi ihmiselle ymmärrettäväksi kuvaukseksi.
    function getWeatherDescription(code) {
        if (code === 0) return { text: "Selkeää", icon: "☀" };
        if ([1, 2].includes(code)) return { text: "Enimmäkseen selkeää", icon: "🌤" };
        if (code === 3) return { text: "Pilvistä", icon: "☁" };
        if ([45, 48].includes(code)) return { text: "Sumua", icon: "🌫" };
        if ([51, 53, 55, 56, 57].includes(code)) return { text: " tihkusadetta", icon: "🌦" };
        if ([61, 63, 65, 66, 67, 80, 81, 82].includes(code)) return { text: "Sadetta", icon: "🌧" };
        if ([71, 73, 75, 77, 85, 86].includes(code)) return { text: "Lumisadetta", icon: "❄" };
        if ([95, 96, 99].includes(code)) return { text: "Ukkosta", icon: "⛈" };
        return { text: "Säätila ei tiedossa", icon: "☁" };
    }

    // Haetaan säätiedot API:sta ja päivitetään näkymä.
    async function fetchWeather() {
        statusElement.textContent = "Haetaan ajantasaisia säätietoja...";
        refreshButton.disabled = true;

        try {
            // fetch lähettää HTTP-pyynnön ulkoiselle palvelimelle.
            const response = await fetch(apiUrl);

            // Jos palvelin palauttaa virhekoodin, siirrytään catch-osioon.
            if (!response.ok) {
                throw new Error("Säätietopalvelu palautti virheen: " + response.status);
            }

            // Muunnetaan palvelimen JSON-vastaus JavaScript-olioksi.
            const data = await response.json();

            // Tarkistetaan, että pyydetyt nykyhetken säätiedot löytyvät vastauksesta.
            if (!data.current) {
                throw new Error("Säätietoja ei löytynyt palvelimen vastauksesta.");
            }

            const current = data.current;
            const weather = getWeatherDescription(current.weather_code);

            // Tulostetaan arvot sivun oikeisiin HTML-elementteihin.
            temperatureElement.textContent = Math.round(current.temperature_2m) + "°";
            descriptionElement.textContent = weather.text;
            windElement.textContent = Math.round(current.wind_speed_10m) + " km/h";
            iconElement.textContent = weather.icon;

            // API:n aikaleima sisältää päivämäärän ja kellonajan.
            // Näytetään kellonaika suomalaisessa muodossa.
            const updateTime = new Date(current.time);
            updatedElement.textContent = updateTime.toLocaleTimeString("fi-FI", {
                hour: "2-digit",
                minute: "2-digit"
            });

            statusElement.textContent = "Säätiedot haettu onnistuneesti.";
        } catch (error) {
            // Virhetilanteessa käyttäjälle näytetään ymmärrettävä ilmoitus.
            console.error("Säätietojen hakeminen epäonnistui:", error);
            statusElement.textContent = "Säätietojen lataaminen epäonnistui. Yritä hetken kuluttua uudelleen.";
            descriptionElement.textContent = "Tietoja ei saatavilla";
        } finally {
            // Painike otetaan aina uudelleen käyttöön, myös virhetilanteessa.
            refreshButton.disabled = false;
        }
    }

    // Säätiedot haetaan automaattisesti sivun latautuessa.
    fetchWeather();

    // Käyttäjä voi hakea uusimmat tiedot myös painikkeesta.
    refreshButton.addEventListener("click", fetchWeather);
});
