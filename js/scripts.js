/*
    Nordic Sky Tours – sivuston yleinen JavaScript.
    Tässä tiedostossa ovat pienet käyttöliittymän toiminnallisuudet.
    Säätietojen hakeminen on erotettu omaan weather.js-tiedostoonsa.
*/

document.addEventListener("DOMContentLoaded", function () {
    // Haetaan navigaatioelementti, jotta sen ulkoasua voidaan muuttaa vierityksen aikana.
    const navbar = document.querySelector(".site-navbar");

    // Päivitetään navigaation luokka aina, kun käyttäjä vierittää sivua.
    function updateNavbar() {
        if (!navbar) return;

        // Kun sivua on vieritetty yli 30 pikseliä, lisätään tiiviimpi navigaatiotyyli.
        navbar.classList.toggle("navbar-scrolled", window.scrollY > 30);
    }

    // Kuunnellaan vieritystä ja asetetaan oikea tila heti sivun latautuessa.
    window.addEventListener("scroll", updateNavbar);
    updateNavbar();

    // Suljetaan mobiilinavigaatio linkin klikkaamisen jälkeen.
    // Tämä helpottaa sivun käyttöä puhelimella, kun käyttäjä siirtyy osioon.
    const navigationLinks = document.querySelectorAll("#mainNavigation .nav-link, #mainNavigation .btn");

    navigationLinks.forEach(function (link) {
        link.addEventListener("click", function () {
            const navigationMenu = document.querySelector("#mainNavigation");

            // Bootstrapin Collapse-olio sulkee valikon vain, jos se on auki.
            if (navigationMenu && navigationMenu.classList.contains("show")) {
                const collapseInstance = bootstrap.Collapse.getOrCreateInstance(navigationMenu);
                collapseInstance.hide();
            }
        });
    });

    // Asetetaan varauslomakkeen päivämäärän minimiarvoksi tämä päivä.
    // Näin käyttäjä ei voi vahingossa valita mennyttä päivää.
    const dateInput = document.querySelector("#preferredDate");

    if (dateInput) {
        const today = new Date();
        const localDate = new Date(today.getTime() - today.getTimezoneOffset() * 60000)
            .toISOString()
            .split("T")[0];

        dateInput.min = localDate;
    }

    // Lomakkeen demokäsittely: estetään sivun uudelleenlataus ja näytetään kuittaus.
    // Huom! Tietoja ei lähetetä palvelimelle, koska projektiin ei kuulu taustajärjestelmää.
    const bookingForm = document.querySelector("#bookingForm");
    const formFeedback = document.querySelector("#formFeedback");

    if (bookingForm && formFeedback) {
        bookingForm.addEventListener("submit", function (event) {
            event.preventDefault();

            // Selaimen oma lomakevalidointi tarkistaa pakolliset kentät ennen tätä kohtaa.
            const customerName = document.querySelector("#customerName").value.trim();
            const selectedFlight = document.querySelector("#flightType").value;

            // Näytetään käyttäjälle selkeä vahvistusviesti.
            formFeedback.textContent =
                "Kiitos " + customerName + "! Yhteydenottopyyntösi (" +
                selectedFlight + ") on tässä demossa vastaanotettu.";

            // Tyhjennetään kentät onnistuneen demolähetyksen jälkeen.
            bookingForm.reset();
        });
    }
});
