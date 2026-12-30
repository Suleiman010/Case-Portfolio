// Contact: the copy buttons, on the business card and in the contact file
const email = document.getElementById("email");

document.querySelectorAll(".copy").forEach((button) => {
  const icon = button.querySelector("i");
  const iconName = icon.textContent;

  button.onclick = async () => {
    try {
      await navigator.clipboard.writeText(email.textContent);
      icon.textContent = "check";
      button.ariaLabel = "Copied";
    } catch {
      // The browser blocked copying: show the email selected, so it can be copied by hand
      location.hash = "file-contact";
      getSelection().selectAllChildren(email);
    }
    setTimeout(() => {
      icon.textContent = iconName;
      button.ariaLabel = "Copy email";
    }, 2000);
  };
});

// Wall clock: turn the hands to the real time, every second
const [hourHand, minuteHand, secondHand] = document.querySelectorAll(".hand");

function tick() {
  const now = new Date();
  hourHand.style.rotate = now.getHours() * 30 + now.getMinutes() / 2 + "deg";
  minuteHand.style.rotate = now.getMinutes() * 6 + "deg";
  secondHand.style.rotate = now.getSeconds() * 6 + "deg";
}
tick();
setInterval(tick, 1000);

// Phones: the case file. The page that holds the #id in the URL is on top of the stack.
const caseFile = document.querySelector(".case");
const pages = [...document.querySelectorAll(".page")];
const pins = document.querySelectorAll(".timeline a");
const back = document.querySelector(".back");
const next = document.querySelector(".next");
let page = 0;

function showPage() {
  if (!caseFile.classList.contains("open")) return; // no page turning under a closed cover
  const target = document.querySelector(":target");
  page = Math.max(0, pages.findIndex((el) => el.contains(target)));
  pages.forEach((el, i) => {
    el.classList.toggle("current", i === page);
    el.classList.toggle("turned", i < page);
    pins[i].setAttribute("aria-current", i === page);
  });
  back.disabled = page === 0;
  next.disabled = page === pages.length - 1;
}
function turn(step) {
  pins[page + step]?.click();
}
pages.forEach((el, i) => (el.style.zIndex = 20 - i)); // first page on top
addEventListener("hashchange", showPage);
back.onclick = () => turn(-1);
next.onclick = () => turn(1);

// Break the seal, or close the file again with the X
document.querySelector(".cover").onclick = () => {
  caseFile.classList.add("open");
  showPage();
};
document.querySelectorAll(".close").forEach((x) => {
  x.onclick = () => caseFile.classList.remove("open");
});

// Swipe to turn the page
let startX = 0;
caseFile.ontouchstart = (e) => (startX = e.touches[0].clientX);
caseFile.ontouchend = (e) => {
  const moved = e.changedTouches[0].clientX - startX;
  if (caseFile.classList.contains("open") && Math.abs(moved) > 50) turn(moved < 0 ? 1 : -1);
};
