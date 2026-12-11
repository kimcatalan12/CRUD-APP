import { renderIcons } from "./icons";
import { escapeHTML } from "./utils/escapeHTML";

const toast = document.querySelector(".js-toast");

// each type = a daisyUI alert color + a lucide icon
// success = green (saved, stock changed), info = blue (deleted, exported), error = red (something failed)
const toastStyles = {
  success: { alertClass: "alert-success", iconName: "circle-check" },
  info: { alertClass: "alert-info", iconName: "info" },
  warning: { alertClass: "alert-warning", iconName: "circle-alert" },
  error: { alertClass: "alert-error", iconName: "circle-x" },
};

// the id setTimeout gives back, so a new toast can cancel the old timer
let hideToastTimeoutId;

// shows a small message at the top for 3 seconds
// ex: renderToast(`"Keyboard" added.`)  or  renderToast("3 products deleted.", "info")
// type = "success" when you leave it out (a default parameter)
export function renderToast(message, type = "success") {
  const { alertClass, iconName } = toastStyles[type];

  // escapeHTML: the message can have a product name someone typed
  toast.innerHTML = `<div role="alert" class="alert ${alertClass} alert-soft">
                       <i data-lucide="${iconName}" class="size-5"></i>
                       <span>${escapeHTML(message)}</span>
                     </div>`;
  renderIcons();

  toast.classList.remove("hidden");

  // clicking fast (ex: 2 deletes in 2 seconds): stop the OLD timer,
  // or it would hide the NEW toast after only 1 second
  clearTimeout(hideToastTimeoutId);

  hideToastTimeoutId = setTimeout(() => {
    toast.classList.add("hidden");
  }, 3000);
}
