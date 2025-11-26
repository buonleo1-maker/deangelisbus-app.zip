self.addEventListener("install", e => {
    self.skipWaiting();
});

self.addEventListener("fetch", e => {
    // modalità online sempre (non cache)
});
