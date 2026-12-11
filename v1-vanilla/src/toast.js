import { renderIcons } from "./icons";
import { escapeHTML } from "./utils/escapeHTML";

const toast = document.querySelector(".js-toast");

const toastStyles = {
  success: { alertClass: "alert-success", iconName: "circle-check" },
  info: { alertClass: "alert-info", iconName: "info" },
  warning: { alertClass: "alert-warning", iconName: "circle-alert" },
  error: { alertClass: "alert-error", iconName: "circle-x" },
};

let hideToastTimeoutId;

export function renderToast(message, type = "success") {
  const { alertClass, iconName } = toastStyles[type];

  toast.innerHTML = `<div role="alert" class="alert ${alertClass} alert-soft">
                       <i data-lucide="${iconName}" class="size-5"></i>
                       <span>${escapeHTML(message)}</span>
                     </div>`;
  renderIcons();

  toast.classList.remove("hidden");

  // stop the old timer, or it would hide this new toast early
  clearTimeout(hideToastTimeoutId);

  hideToastTimeoutId = setTimeout(() => {
    toast.classList.add("hidden");
  }, 3000);
}
