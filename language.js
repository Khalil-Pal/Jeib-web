// English is in the HTML so the download works even without JavaScript.
const labels = document.querySelectorAll("[data-text]");
const english = { title: document.title };
for (const label of labels) {
  english[label.dataset.text] = label.textContent;
}

const translations = {
  en: english,
  ar: {
    title: "تحميل جيب لنظام ويندوز",
    brand: "جيب",
    language: "العربية",
    heading: "أموالك",
    secondLine: "في لمحة.",
    description: "مع جيب، تابع مصاريفك وحدّد ميزانيتك واعرف كم يمكنك أن تنفق كل يوم.",
    download: "تحميل لنظام ويندوز",
    size: "10.5 ميغابايت",
    privacy: "بياناتك تبقى على جهازك.",
    credit: "من تطوير"
  },
  ru: {
    title: "Скачать Jeib для Windows",
    brand: "Jeib",
    language: "Русский",
    heading: "Ваши финансы",
    secondLine: "как на ладони.",
    description: "С Jeib вы можете следить за расходами, планировать бюджет и видеть, сколько можно потратить за день.",
    download: "Скачать для Windows",
    size: "10,5 МБ",
    privacy: "Данные остаются на вашем устройстве.",
    credit: "Разработчик"
  }
};

const picker = document.querySelector(".language");
const summary = picker.querySelector("summary");
const options = picker.querySelectorAll("button");

function initialLanguage() {
  const requested = new URLSearchParams(location.search).get("lang");
  if (Object.hasOwn(translations, requested)) return requested;

  try {
    const saved = localStorage.getItem("jeib-language");
    if (Object.hasOwn(translations, saved)) return saved;
  } catch {
    // Storage can be disabled or unavailable for a local file.
  }
  const browser = navigator.language.split("-")[0];
  return Object.hasOwn(translations, browser) ? browser : "en";
}

function setLanguage(language) {
  const copy = translations[language];
  document.documentElement.lang = language;
  document.documentElement.dir = language === "ar" ? "rtl" : "ltr";
  document.title = copy.title;
  document.querySelector('meta[name="description"]').content = copy.description;
  for (const label of labels) {
    label.textContent = copy[label.dataset.text];
  }
  for (const option of options) {
    option.setAttribute("aria-pressed", String(option.lang === language));
  }
}

function closePicker() {
  picker.open = false;
  summary.focus({ preventScroll: true });
}

for (const option of options) {
  option.addEventListener("click", () => {
    setLanguage(option.lang);
    closePicker();
    try {
      localStorage.setItem("jeib-language", option.lang);
    } catch {
      // The current selection still works without storage.
    }
    if (location.protocol !== "file:") {
      const url = new URL(location.href);
      url.searchParams.set("lang", option.lang);
      history.replaceState(null, "", url);
    }
  });
}

document.addEventListener("click", event => {
  if (!picker.contains(event.target)) picker.open = false;
});
document.addEventListener("focusin", event => {
  if (!picker.contains(event.target)) picker.open = false;
});
document.addEventListener("keydown", event => {
  if (event.key === "Escape" && picker.open) closePicker();
});

setLanguage(initialLanguage());
picker.hidden = false;
