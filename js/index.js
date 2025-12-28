
var NASA_API_KEY = "bU7WaOFtMVnWeJGvbySkFHQt5WestD49c69xOgQa";
var NASA_APOD_API = "https://api.nasa.gov/planetary/apod";
var LAUNCHES_API = "https://lldev.thespacedevs.com/2.3.0/launches/upcoming/";

var planetsData = [];
var launchesData = [];

async function loadApod(date) {
    try {
        var url = NASA_APOD_API + "?api_key=" + NASA_API_KEY;
        if (date) url += "&date=" + date;

        var res = await fetch(url, { method: "GET" });
        var data = await res.json();

        var loader = document.getElementById("apod-loading");
        var image = document.getElementById("apod-image");
        var container = document.getElementById("apod-image-container");

        loader.style.display = "block";
        image.style.display = "none";

        document.getElementById("apod-title").innerText = data.title;
        document.getElementById("apod-explanation").innerText = data.explanation;

        if (data.media_type === "image") {
            image.src = data.url;
            image.onload = function () {
                loader.style.display = "none";
                image.style.display = "block";
            };
        } else {
            loader.style.display = "none";
            container.innerHTML =
                '<iframe src="' + data.url + '" style="width:100%;height:100%"></iframe>';
        }
    } catch (e) {
        alert("في مشكلة في تحميل صورة اليوم");
    }
}

function initApodButtons() {
    var loadBtn = document.getElementById("load-date-btn");
    var todayBtn = document.getElementById("today-apod-btn");
    var input = document.getElementById("apod-date-input");

    loadBtn.onclick = function () {
        if (input.value === "") {
            alert("اختار تاريخ");
            return;
        }
        loadApod(input.value);
    };

    todayBtn.onclick = function () {
        input.value = "";
        loadApod();
    };
}

function initSidebar() {
    var btn = document.getElementById("sidebar-toggle");
    var sidebar = document.getElementById("sidebar");
    var opened = false;

    btn.onclick = function () {
        if (opened) {
            sidebar.style.transform = "translateX(-100%)";
            opened = false;
        } else {
            sidebar.style.transform = "translateX(0)";
            opened = true;
        }
    };
}

function initNavigation() {
    var links = document.getElementsByClassName("nav-link");
    var sections = document.getElementsByClassName("app-section");

    function showSection(name) {
        for (var i = 0; i < sections.length; i++) {
            sections[i].style.display = "none";
        }

        var targets = document.querySelectorAll('[data-section="' + name + '"]');
        for (var j = 0; j < targets.length; j++) {
            targets[j].style.display = "block";
        }
    }

    for (var k = 0; k < links.length; k++) {
        links[k].onclick = function (e) {
            e.preventDefault();
            showSection(this.getAttribute("data-section"));
        };
    }

    showSection("today-in-space");
}

async function loadPlanets() {
    try {
        var res = await fetch("https://solar-system-opendata-proxy.vercel.app/api/planets", { method: "GET" });
        var data = await res.json();

        planetsData = []; 
        for (var i = 0; i < data.bodies.length; i++) {
            if (data.bodies[i].isPlanet) {
                planetsData[i] = data.bodies[i]; 
            }
        }

        renderPlanetsGrid();

        for (var j = 0; j < planetsData.length; j++) {
            if (planetsData[j].englishName === "Earth") {
                showPlanetDetails(planetsData[j]);
                break;
            }
        }
    } catch (e) {
        console.error("Planets Error:", e);
    }
}

function renderPlanetsGrid() {
    var grid = document.getElementById("planets-grid");
    grid.innerHTML = "";

    for (var i = 0; i < planetsData.length; i++) {
        var planet = planetsData[i];
        if (!planet) continue;
        var div = document.createElement("div");
        div.innerText = planet.englishName;
        div.style.cursor = "pointer";
        div.style.padding = "10px";

        div.onclick = (function (p) {
            return function () {
                showPlanetDetails(p);
            };
        })(planet);

        grid.appendChild(div);
    }
}

function showPlanetDetails(p) {
    document.getElementById("planet-detail-name").innerText = p.englishName;
    document.getElementById("planet-radius").innerText =
        p.meanRadius ? p.meanRadius + " km" : "N/A";
    document.getElementById("planet-moons").innerText =
        p.moons ? p.moons.length : 0;
    document.getElementById("planet-gravity").innerText =
        p.gravity ? p.gravity + " m/s²" : "N/A";
}

async function loadUpcomingLaunches() {
    try {
        var res = await fetch(LAUNCHES_API + "?limit=5", { method: "GET" });
        var data = await res.json();

        launchesData = []; 
        for (var i = 0; i < data.results.length; i++) {
            launchesData[i] = data.results[i]; 
        }

        var grid = document.getElementById("launches-grid");
        grid.innerHTML = "";
        for (var j = 0; j < launchesData.length; j++) {
            var div = document.createElement("div");
            div.innerText = launchesData[j].name;
            grid.appendChild(div);
        }
    } catch (e) {
        console.error("Launches Error:", e);
    }
}

window.onload = function () {
    initSidebar();
    initNavigation();
    initApodButtons();
    loadApod();
    loadPlanets();
    loadUpcomingLaunches();
};
