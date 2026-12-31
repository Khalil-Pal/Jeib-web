// English is in the HTML so the download works even without JavaScript.
const labels = document.querySelectorAll("[data-text]");
const english = { title: document.title, megabytes: "MB" };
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
    download: "تحميل لنظام ويندوز x64",
    automatic: "تحديثات تلقائية",
    offline: "تحميل نسخة التثبيت دون إنترنت",
    manual: "تحديثات يدوية",
    megabytes: "ميغابايت",
    privacy: "بياناتك تبقى على جهازك.",
    credit: "من تطوير"
  },
  tr: {
    title: "Windows için Jeib’i indirin",
    brand: "Jeib",
    language: "Türkçe",
    heading: "Tek bakışta",
    secondLine: "bütçeniz.",
    description: "Jeib ile harcamalarınızı takip edin, bütçenizi belirleyin ve her gün ne kadar harcayabileceğinizi görün.",
    download: "Windows x64 için indir",
    automatic: "Otomatik güncellemeler",
    offline: "Çevrimdışı yükleyiciyi indir",
    manual: "Manuel güncellemeler",
    megabytes: "MB",
    privacy: "Verileriniz cihazınızda kalır.",
    credit: "Geliştirici"
  },
  es: {
    title: "Descargar Jeib para Windows",
    brand: "Jeib",
    language: "Español",
    heading: "Tu dinero,",
    secondLine: "de un vistazo.",
    description: "Con Jeib puedes registrar tus gastos, fijar un presupuesto y ver cuánto puedes gastar cada día.",
    download: "Descargar para Windows x64",
    automatic: "Actualizaciones automáticas",
    offline: "Instalador sin conexión",
    manual: "Actualizaciones manuales",
    megabytes: "MB",
    privacy: "Tus datos se quedan en tu dispositivo.",
    credit: "Desarrollado por"
  },
  fr: {
    title: "Télécharger Jeib pour Windows",
    brand: "Jeib",
    language: "Français",
    heading: "Votre budget",
    secondLine: "en un clin d’œil.",
    description: "Avec Jeib, suivez vos dépenses, fixez votre budget et voyez combien vous pouvez dépenser chaque jour.",
    download: "Télécharger pour Windows x64",
    automatic: "Mises à jour automatiques",
    offline: "Télécharger la version hors ligne",
    manual: "Mises à jour manuelles",
    megabytes: "Mo",
    privacy: "Vos données restent sur votre appareil.",
    credit: "Développé par"
  },
  ru: {
    title: "Скачать Jeib для Windows",
    brand: "Jeib",
    language: "Русский",
    heading: "Ваши финансы",
    secondLine: "как на ладони.",
    description: "С Jeib вы можете следить за расходами, планировать бюджет и видеть, сколько можно потратить за день.",
    download: "Скачать для Windows x64",
    automatic: "Автообновления",
    offline: "Скачать офлайн-установщик",
    manual: "Обновление вручную",
    megabytes: "МБ",
    privacy: "Данные остаются на вашем устройстве.",
    credit: "Разработчик"
  }
};

const picker = document.querySelector(".language");
const summary = picker.querySelector("summary");
const options = picker.querySelectorAll("button");
const sizes = document.querySelectorAll("[data-bytes]");

function renderSizes() {
  const language = document.documentElement.lang;
  const format = new Intl.NumberFormat(language === "ar" ? "en" : language, {
    minimumFractionDigits: 1, maximumFractionDigits: 1
  });
  for (const size of sizes) {
    size.textContent = format.format(Number(size.dataset.bytes) / 1_000_000) + " " + translations[language].megabytes;
  }
}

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
  renderSizes();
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

// Keep the HTML download usable during the check and in a local file preview.
if (location.protocol !== "file:") {
  import("./releases.js?v=3").then(({ watchInstallers, olderThan }) => {
    watchInstallers((kind, { tag, url, bytes }) => {
      const link = document.querySelector(kind === "offline" ? ".offline" : ".download");
      const version = link.querySelector(".file-info bdi");
      // A stale local cache or a partial response must not demote a newer download.
      if (olderThan(tag, version.textContent)) return;
      link.href = url;
      version.textContent = tag;
      link.querySelector("[data-bytes]").dataset.bytes = bytes;
      renderSizes();
    });
  }).catch(() => {
    // Both static links still work if the module could not load.
  });
}
