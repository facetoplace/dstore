/**
 * dStore Service Worker — PWA
 * Session and "My list" live on the server (Socket / Mongo); SW does not cache personal data.
 * HTML: network-first so a stale shell is not served after deploy.
 * Static assets and ?add= API — network only (fresh JS/CSS).
 */

var SW_VERSION = 'dstore-sw-2026-04';

self.addEventListener('install', function (event) {
    self.skipWaiting();
});

self.addEventListener('activate', function (event) {
    event.waitUntil(
        caches.keys().then(function (keys) {
            return Promise.all(
                keys.filter(function (k) { return k.indexOf('dstore-') === 0 && k !== SW_VERSION; })
                    .map(function (k) { return caches.delete(k); })
            );
        }).then(function () { return self.clients.claim(); })
    );
});

self.addEventListener('fetch', function (event) {
    var req = event.request;

    if (req.method === 'POST' && new URL(req.url).pathname === '/share') {
        event.respondWith(
            (async function () {
                try {
                    var formData = await req.formData();
                    var url = formData.get('url');
                    var title = formData.get('title');
                    var text = formData.get('text');
                    var redirectUrl = url
                        ? '/share?url=' + encodeURIComponent(url) +
                          (title ? '&title=' + encodeURIComponent(title) : '') +
                          (text ? '&text=' + encodeURIComponent(text) : '')
                        : '/share';
                    return Response.redirect(redirectUrl, 303);
                } catch (e) {
                    return Response.redirect('/share', 303);
                }
            })()
        );
        return;
    }

    if (req.method !== 'GET') {
        return;
    }

    var urlObj;
    try {
        urlObj = new URL(req.url);
    } catch (e) {
        return;
    }

    // ?add= param — add link: always fetch fresh response from server
    if (urlObj.searchParams.has('add')) {
        event.respondWith(fetch(req));
        return;
    }

    var accept = req.headers.get('accept') || '';

    // Navigation and HTML: network first, offline — last cached root (if any)
    if (req.mode === 'navigate' || accept.indexOf('text/html') !== -1) {
        event.respondWith(
            fetch(req).catch(function () {
                return caches.match(req).then(function (r) {
                    return r || caches.match('/');
                });
            })
        );
        return;
    }

    // Other GET (JS/CSS/images): network only, no aggressive cache — less drift after releases
    event.respondWith(fetch(req));
});
