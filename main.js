// Contact: the copy button next to the email
const copy = document.getElementById("copy");
const copyIcon = copy.querySelector("i");
const email = document.getElementById("email");

copy.onclick = async () => {
  try {
    await navigator.clipboard.writeText(email.textContent);
    copyIcon.textContent = "check";
    copy.ariaLabel = "Copied";
  } catch {
    // The browser blocked copying: select the email so it can be copied by hand
    getSelection().selectAllChildren(email);
  }
  setTimeout(() => {
    copyIcon.textContent = "content_copy";
    copy.ariaLabel = "Copy email";
  }, 2000);
};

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
