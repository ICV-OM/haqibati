// غيّر رقم الإصدار مع كل تعديل على ملفات التطبيق، وإلا بقيت النسخة القديمة عند الناس
const VERSION = "haqibati-1";
const FILES = ["./", "index.html", "manifest.webmanifest", "icons/icon-180.png", "icons/icon-192.png", "icons/icon-512.png", "icons/icon-maskable-512.png"];

// عند التثبيت: احفظ ملفات التطبيق كلها على الجهاز.
// reload تطلبها من الخادم مباشرة، وإلا حُفظت تحت الرقم الجديد نسخة قديمة من ذاكرة المتصفح المؤقتة
self.addEventListener("install", (e) => {
  e.waitUntil(caches.open(VERSION).then((c) => c.addAll(FILES.map((f) => new Request(f, { cache: "reload" })))).then(() => self.skipWaiting()));
});

// عند التفعيل: احذف نسخ هذا التطبيق القديمة وحدها
self.addEventListener("activate", (e) => {
  e.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k.startsWith("haqibati-") && k !== VERSION).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

// عند كل طلب: خذ الملف من الجهاز أولاً، ومن الشبكة إن لم يوجد
self.addEventListener("fetch", (e) => {
  if (e.request.method !== "GET" || new URL(e.request.url).origin !== location.origin) return;
  e.respondWith(caches.match(e.request, { ignoreSearch: true }).then((hit) => hit || fetch(e.request)));
});
