// ROSE BIBLE OFFLINE SERVICE WORKER

const manifest = self.__WB_MANIFEST;

const base = self.registration.scope;

const files = [...new Set(
    manifest.map(entry => new URL(entry.url, base).href)
)];

const indexUrl = new URL('index.html', base).href;

const metadataCacheName = 'rose-bible-metadata';

const metadataUrl = new URL(
    '__offline-status__',
    base
).href;

let downloading = false;


// ACTIVATE SERVICE WORKER

self.addEventListener('install', event => {

    event.waitUntil(self.skipWaiting());

});


self.addEventListener('activate', event => {

    event.waitUntil(self.clients.claim());

});


// GET SAVED OFFLINE INFORMATION

async function getOfflineInfo() {

    const cache = await caches.open(metadataCacheName);

    const response = await cache.match(metadataUrl);

    return response ? response.json() : null;

}


// DOWNLOAD COMPLETE BIBLE

async function downloadBible(port) {

    if (downloading) {

        port.postMessage({
            type: 'ERROR',
            message: 'A download is already in progress.'
        });

        return;

    }

    downloading = true;

    const cacheName =
        `rose-bible-offline-${crypto.randomUUID()}`;

    let completed = false;

    try {

        const previousDownload = await getOfflineInfo();

        const cache = await caches.open(cacheName);

        let downloaded = 0;

        for (const url of files) {

            const response = await fetch(url, {

                credentials: 'include',
                cache: 'no-store',
                redirect: 'error'

            });

            if (!response.ok) {

                throw new Error(
                    `Unable to download ${url}`
                );

            }

            // PREVENT CACHING HTML IN PLACE OF DATA FILES

            const contentType =
                response.headers.get('content-type') || '';

            if (
                !new URL(url).pathname.endsWith('.html') &&
                contentType.includes('text/html')
            ) {

                throw new Error(
                    `Unexpected file format: ${url}`
                );

            }

            await cache.put(url, response);

            downloaded++;

            port.postMessage({

                type: 'PROGRESS',

                percent: Math.round(
                    downloaded / files.length * 100
                )

            });

        }


        // SAVE COMPLETED DOWNLOAD INFORMATION

        const metadataCache =
            await caches.open(metadataCacheName);

        await metadataCache.put(

            metadataUrl,

            new Response(JSON.stringify({

                cacheName: cacheName,
                downloadedAt: new Date().toISOString()

            }))

        );

        completed = true;


        // REMOVE PREVIOUS OFFLINE DOWNLOAD

        if (previousDownload?.cacheName) {

            await caches.delete(
                previousDownload.cacheName
            ).catch(console.error);

        }

        port.postMessage({
            type: 'COMPLETE'
        });

    } catch (error) {

        // REMOVE INCOMPLETE DOWNLOAD

        if (!completed) {

            await caches.delete(cacheName);

        }

        port.postMessage({

            type: 'ERROR',

            message: error.message

        });

    } finally {

        downloading = false;

    }

}


// RECEIVE DOWNLOAD REQUEST

self.addEventListener('message', event => {

    if (
        event.data?.type === 'DOWNLOAD_BIBLE' &&
        event.ports[0]
    ) {

        event.waitUntil(
            downloadBible(event.ports[0])
        );

    }

});


// NETWORK FIRST, OFFLINE FALLBACK

self.addEventListener('fetch', event => {

    const request = event.request;

    if (
        request.method !== 'GET' ||
        !request.url.startsWith(base)
    ) {

        return;

    }

    event.respondWith(

        (async () => {

            try {

                // ALWAYS TRY THE ONLINE WEBSITE FIRST

                return await fetch(request, {
                    cache: 'no-store'
                });

            } catch {

                // USE THE DOWNLOADED BIBLE IF OFFLINE

                const offlineInfo =
                    await getOfflineInfo();

                if (offlineInfo?.cacheName) {

                    const cache = await caches.open(
                        offlineInfo.cacheName
                    );

                    const cached = await cache.match(
                        request,
                        { ignoreVary: true }
                    );

                    if (cached) {

                        return cached;

                    }

                    if (request.mode === 'navigate') {

                        const page = await cache.match(
                            indexUrl
                        );

                        if (page) {

                            return page;

                        }

                    }

                }

                return new Response(

                    'Rose Bible is offline. Connect to the internet and download the Bible first.',

                    { status: 503 }

                );

            }

        })()

    );

});