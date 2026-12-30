/*  Settings  */
const TIME_ZONE = "Europe/Istanbul";
const WEATHER_URL =
	"https://api.open-meteo.com/v1/forecast?latitude=41.01&longitude=28.98&current=temperature_2m,weather_code,is_day";

const SECOND = 1000;
const MINUTE = 60 * SECOND;
const WEATHER_REFRESH = 15 * MINUTE;
const COPIED_DURATION = 2 * SECOND;
const SWIPE_DISTANCE = 50; // px

/*  Enums  */
// Sky, Weather and PageState match the class names in style.css
const Sky = Object.freeze({ DAY: "day", DUSK: "dusk", NIGHT: "night" });

const Weather = Object.freeze({
	CLEAR: "clear",
	CLOUDY: "cloudy",
	RAIN: "rain",
	SNOW: "snow",
});

const PageState = Object.freeze({
	OPEN: "open",
	CURRENT: "current",
	TURNED: "turned",
});

const Direction = Object.freeze({ BACK: -1, NEXT: 1 });

const Hour = Object.freeze({
	SUNRISE: 7,
	MORNING_END: 9,
	EVENING_START: 17,
	SUNSET: 19,
});

// https://open-meteo.com/en/docs
const WeatherCode = Object.freeze({
	CLEAR: 0,
	MAINLY_CLEAR: 1,
	FOG: 48,
	SNOW: [71, 73, 75, 77, 85, 86],
});

startClock();
startWindow();
startCopyButtons();
startCaseFile();

/*  Clock  */
function startClock() {
	const [hourHand, minuteHand, secondHand] = document.querySelectorAll(".hand");

	function turnHands() {
		const now = getRoomTime();
		hourHand.style.rotate = `${now.getHours() * 30 + now.getMinutes() / 2}deg`;
		minuteHand.style.rotate = `${now.getMinutes() * 6}deg`;
		secondHand.style.rotate = `${now.getSeconds() * 6}deg`;
	}

	turnHands();
	setInterval(turnHands, SECOND);
}

function getRoomTime() {
	return new Date(new Date().toLocaleString("en-US", { timeZone: TIME_ZONE }));
}

/*  Window  */
function startWindow() {
	const view = document.querySelector(".window");
	const label = document.getElementById("weather");

	async function updateView() {
		const hour = getRoomTime().getHours();
		const realWeather = await fetchWeather();
		const { code, isDay } = realWeather ?? guessWeather(hour);
		const weather = getWeather(code);

		view.className = `window ${getSky(hour, isDay)} ${weather}`;
		label.textContent = realWeather
			? `${realWeather.temperature}°C ${weather}`
			: "";
	}

	updateView();
	setInterval(updateView, WEATHER_REFRESH);
}

async function fetchWeather() {
	try {
		const response = await fetch(WEATHER_URL);
		const { current } = await response.json();
		return {
			code: current.weather_code,
			isDay: current.is_day === 1,
			temperature: Math.round(current.temperature_2m),
		};
	} catch {
		return null;
	}
}

function guessWeather(hour) {
	const isDay = hour >= Hour.SUNRISE && hour < Hour.SUNSET;
	return { code: WeatherCode.CLEAR, isDay };
}

function getSky(hour, isDay) {
	if (!isDay) return Sky.NIGHT;
	if (hour < Hour.MORNING_END || hour >= Hour.EVENING_START) return Sky.DUSK;
	return Sky.DAY;
}

function getWeather(code) {
	if (WeatherCode.SNOW.includes(code)) return Weather.SNOW;
	if (code <= WeatherCode.MAINLY_CLEAR) return Weather.CLEAR;
	if (code <= WeatherCode.FOG) return Weather.CLOUDY;
	return Weather.RAIN;
}

/*  Copy buttons  */
function startCopyButtons() {
	const email = document.getElementById("email");

	document.querySelectorAll(".copy").forEach((button) => {
		const icon = button.querySelector("i");
		const normalIcon = icon.textContent;

		function showCopied(isCopied) {
			icon.textContent = isCopied ? "check" : normalIcon;
			button.ariaLabel = isCopied ? "Copied" : "Copy email";
		}

		button.onclick = async () => {
			try {
				await navigator.clipboard.writeText(email.textContent);
				showCopied(true);
				setTimeout(() => showCopied(false), COPIED_DURATION);
			} catch {
				// Copying was blocked: select the email instead
				location.hash = "file-contact";
				getSelection().selectAllChildren(email);
			}
		};
	});
}

/*  Case file (phones)  */
function startCaseFile() {
	const caseFile = document.querySelector(".case");
	const pages = [...document.querySelectorAll(".page")];
	const pageLinks = document.querySelectorAll(".timeline a");
	const backButton = document.querySelector(".back");
	const nextButton = document.querySelector(".next");
	let currentIndex = 0;

	const isOpen = () => caseFile.classList.contains(PageState.OPEN);

	function openCase() {
		caseFile.classList.add(PageState.OPEN);
		showPage();
	}

	function closeCase() {
		caseFile.classList.remove(PageState.OPEN);
	}

	function showPage() {
		if (!isOpen()) return;

		const target = document.querySelector(":target");
		const targetIndex = pages.findIndex((page) => page.contains(target));
		currentIndex = Math.max(0, targetIndex);

		pages.forEach((page, index) => {
			page.classList.toggle(PageState.CURRENT, index === currentIndex);
			page.classList.toggle(PageState.TURNED, index < currentIndex);
			pageLinks[index].setAttribute("aria-current", index === currentIndex);
		});
		backButton.disabled = currentIndex === 0;
		nextButton.disabled = currentIndex === pages.length - 1;
	}

	function turnPage(direction) {
		if (isOpen()) pageLinks[currentIndex + direction]?.click();
	}

	pages.forEach((page, index) => {
		page.style.zIndex = pages.length - index;
	});

	document.querySelector(".cover").onclick = openCase;
	document.querySelectorAll(".close").forEach((closeButton) => {
		closeButton.onclick = closeCase;
	});
	backButton.onclick = () => turnPage(Direction.BACK);
	nextButton.onclick = () => turnPage(Direction.NEXT);
	onSwipe(caseFile, turnPage);
	addEventListener("hashchange", showPage);
}

function onSwipe(element, callback) {
	let startX = 0;

	element.ontouchstart = (event) => {
		startX = event.touches[0].clientX;
	};
	element.ontouchend = (event) => {
		const distance = event.changedTouches[0].clientX - startX;
		if (Math.abs(distance) < SWIPE_DISTANCE) return;
		callback(distance < 0 ? Direction.NEXT : Direction.BACK);
	};
}
