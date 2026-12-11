import { renderIcons } from "./icons";

const themeButton = document.querySelector(".js-theme-button");
const themeTooltip = document.querySelector(".js-theme-tooltip");

// ? matchMedia checks a CSS media query from JS: true when the computer / phone is set to dark mode
const systemPrefersDark = window.matchMedia("(prefers-color-scheme: dark)").matches;

// the saved choice wins, otherwise follow the computer's setting
let theme = localStorage.getItem("theme") || (systemPrefersDark ? "dark" : "light");

renderTheme();

themeButton.addEventListener("click", () => {
  theme = theme === "dark" ? "light" : "dark";
  localStorage.setItem("theme", theme);
  renderTheme();
});

function renderTheme() {
  // ? <html data-theme="dark"> is how daisyUI knows which colors to use
  // * documentElement = the <html> tag
  document.documentElement.dataset.theme = theme;

  // the button shows the mode you'd switch TO: a sun in dark mode, a moon in light mode
  const iconName = theme === "dark" ? "sun" : "moon";
  const label = theme === "dark" ? "Switch to light mode" : "Switch to dark mode";

  themeButton.innerHTML = `<i data-lucide="${iconName}" class="size-5"></i>`;
  themeButton.setAttribute("aria-label", label);
  // the same words as a hover tooltip (data-tip on the wrapping div)
  themeTooltip.dataset.tip = label;
  renderIcons();
}
