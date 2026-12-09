const tools = [...document.querySelectorAll(".tool")];
const blow = document.querySelector(".blow");
const hammer = blow.querySelector(".hammer");
const sparks = blow.querySelector(".sparks");
const wide = matchMedia("(min-width: 900px)");
const still = matchMedia("(prefers-reduced-motion: reduce)");
const IMPACT = 250;
let open = null;
let pending;

// The colours of hot metal in the current theme.
function heat() {
  const style = getComputedStyle(document.documentElement);
  return { flash: style.getPropertyValue("--flash"), hot: style.getPropertyValue("--hot") };
}

function show(tool, link = true) {
  for (const t of tools) {
    const on = t === tool;
    t.classList.toggle("cooling", !on && !still.matches && t.classList.contains("is-open"));
    t.classList.toggle("is-open", on);
    t.querySelector(".slab").setAttribute("aria-expanded", String(on));
  }
  open = tool;
  if (link) history.replaceState(null, "", tool ? `#${tool.id}` : location.pathname + location.search);
}

// The hammer comes down on the name, and the name is flattened and white-hot for a moment.
function strike(tool, then) {
  clearTimeout(pending);
  if (still.matches) return then();
  tool.querySelector("h2").append(blow);
  for (const el of [hammer, sparks]) el.getAnimations().forEach((a) => a.cancel());
  hammer.animate(
    [
      { opacity: 0, transform: "rotate(30deg)", easing: "ease-out" },
      { opacity: 1, transform: "rotate(40deg)", offset: 0.2, easing: "cubic-bezier(.7,0,1,.6)" },
      { opacity: 1, transform: "rotate(0deg)", offset: 0.36 },
      { opacity: 1, transform: "rotate(0deg)", offset: 0.46, easing: "ease-in-out" },
      { opacity: 1, transform: "rotate(18deg)", offset: 0.8 },
      { opacity: 0, transform: "rotate(24deg)" },
    ],
    { duration: 700 },
  );
  pending = setTimeout(() => {
    then();
    const name = tool.querySelector(".name");
    const { flash, hot } = heat();
    name.animate(
      [
        { transform: "scale(1.03, .45)", easing: "cubic-bezier(.2,.9,.3,1)" },
        { transform: "scale(.995, 1.05)", offset: 0.6 },
        { transform: "none" },
      ],
      { duration: 380 },
    );
    name.parentElement.animate(
      [
        { color: flash, webkitTextStrokeColor: flash },
        { color: flash, webkitTextStrokeColor: flash, offset: 0.2 },
        { color: hot, webkitTextStrokeColor: hot },
      ],
      { duration: 1500 },
    );
    sparks.animate(
      [{ opacity: 1, transform: "scale(.8)" }, { opacity: 1, offset: 0.5 }, { opacity: 0, transform: "scale(1.12)" }],
      { duration: 380, easing: "ease-out" },
    );
  }, IMPACT);
}

for (const tool of tools) {
  const slab = tool.querySelector(".slab");
  slab.addEventListener("click", () => {
    if (tool !== open) {
      strike(tool, () => {
        show(tool);
        if (!wide.matches) tool.scrollIntoView({ block: "nearest" });
      });
    } else if (wide.matches) {
      strike(tool, () => {});
    } else {
      clearTimeout(pending);
      show(null);
    }
  });
  slab.addEventListener("animationend", () => tool.classList.remove("cooling"));
}

async function copyFrom(code, button) {
  try {
    await navigator.clipboard.writeText(code.textContent);
    button.textContent = "Copied";
  } catch {
    getSelection().selectAllChildren(code);
    button.textContent = "Selected";
  }
  setTimeout(() => (button.textContent = "Copy"), 1800);
}
for (const button of document.querySelectorAll(".copy-line")) {
  button.addEventListener("click", () => copyFrom(button.previousElementSibling, button));
}

const theme = document.querySelector(".theme");
const light = matchMedia("(prefers-color-scheme: light)");
function label() {
  const now = document.documentElement.dataset.theme ?? (light.matches ? "light" : "dark");
  theme.textContent = now === "light" ? "Dark" : "Light";
  theme.setAttribute("aria-label", `Switch to the ${now === "light" ? "dark" : "light"} theme`);
  return now;
}
theme.hidden = false;
label();
light.addEventListener("change", label);
theme.addEventListener("click", () => {
  const next = label() === "light" ? "dark" : "light";
  document.documentElement.dataset.theme = next;
  try {
    localStorage.setItem("theme", next);
  } catch {}
  label();
});

const linked = () => tools.find((t) => `#${t.id}` === location.hash);
addEventListener("hashchange", () => linked() && linked() !== open && show(linked()));
// A wide screen always shows one tool.
wide.addEventListener("change", () => wide.matches && !open && show(tools[0]));

const first = linked() ?? tools[0];
show(first, false);
document.fonts.ready.then(() => strike(first, () => {}));
