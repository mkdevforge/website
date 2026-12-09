const $ = (s) => document.querySelector(s);
const name = $(".work-name");
const command = $("#command");
const more = $("#more");
const copy = $(".copy");
const buttons = [...document.querySelectorAll("[data-tool]")];
const still = matchMedia("(prefers-reduced-motion: reduce)");
const IMPACT = 260;
let pending;

function show(button) {
  const label = button.textContent;
  name.textContent = label;
  name.style.fontStretch = `${button.dataset.width}%`;
  $("#about").textContent = button.dataset.about;
  // Keep flags and package names in one piece when the line wraps.
  command.replaceChildren(
    ...button.dataset.command.split(" ").flatMap((word, i) => {
      const token = document.createElement("span");
      token.className = "token";
      token.textContent = word;
      return i ? [" ", token] : [token];
    }),
  );
  more.textContent = `About ${label}`;
  more.href = `#${button.dataset.tool}`;
  copy.textContent = "Copy command";
}

function strike(button) {
  clearTimeout(pending);
  for (const b of buttons) b.setAttribute("aria-pressed", String(b === button));
  if (still.matches) return show(button);

  const hammer = $(".hammer");
  hammer.getAnimations().forEach((a) => a.cancel());
  hammer.animate(
    [
      { transform: "rotate(16deg)", easing: "ease-out" },
      { transform: "rotate(38deg)", offset: 0.22, easing: "cubic-bezier(.7,0,1,.6)" },
      { transform: "rotate(0deg)", offset: 0.37 },
      { transform: "rotate(0deg)", offset: 0.45, easing: "ease-in-out" },
      { transform: "rotate(16deg)" },
    ],
    { duration: 700 },
  );

  pending = setTimeout(() => {
    show(button);
    name.getAnimations().forEach((a) => a.cancel());
    name.animate(
      [
        { transform: "scale(1.12, .3)", easing: "cubic-bezier(.2,.9,.3,1)" },
        { transform: "scale(.98, 1.07)", offset: 0.6 },
        { transform: "none" },
      ],
      { duration: 380 },
    );
    name.animate(
      [{ color: "#fff1cf" }, { color: "#fff1cf", offset: 0.2 }, { color: "#c92a4b", offset: 0.65 }, { color: "#560f22" }],
      { duration: 1700 },
    );
    $(".sparks").animate(
      [{ opacity: 1, transform: "scale(.8)" }, { opacity: 1, offset: 0.5 }, { opacity: 0, transform: "scale(1.12)" }],
      { duration: 380, easing: "ease-out" },
    );
  }, IMPACT);
}

for (const button of buttons) button.addEventListener("click", () => strike(button));

async function copyFrom(code, button) {
  const label = button.dataset.label ?? (button.dataset.label = button.textContent);
  try {
    await navigator.clipboard.writeText(code.textContent);
    button.textContent = "Copied";
  } catch {
    getSelection().selectAllChildren(code);
    button.textContent = "Selected";
  }
  setTimeout(() => (button.textContent = label), 1800);
}

copy.addEventListener("click", () => copyFrom(command, copy));
for (const button of document.querySelectorAll(".copy-line")) {
  button.addEventListener("click", () => copyFrom(button.previousElementSibling, button));
}

document.fonts.ready.then(() => strike(buttons[0]));
