import { useState, useEffect } from 'react';

function OfflineDownload() {

    const [downloading, setDownloading] = useState(false);

    const [downloaded, setDownloaded] = useState(false);

    const [progress, setProgress] = useState(0);

    const [message, setMessage] = useState('');


    // CHECK FOR EXISTING OFFLINE BIBLE

    useEffect(() => {

        async function checkDownload() {

            try {

                const cache = await caches.open(
                    'rose-bible-metadata'
                );

                const base = new URL(
                    import.meta.env.BASE_URL,
                    window.location.origin
                );

                const response = await cache.match(
                    new URL('__offline-status__', base).href
                );

                if (response) {

                    const info = await response.json();

                    setDownloaded(
                        await caches.has(info.cacheName)
                    );

                }

            } catch (error) {

                console.error(error);

            }

        }

        checkDownload();

    }, []);


    // DOWNLOAD OFFLINE BIBLE

    async function handleDownload() {

        if (!('serviceWorker' in navigator)) {

            setMessage(
                'Offline reading is not supported by this browser.'
            );

            return;

        }

        if (!navigator.onLine) {

            setMessage(
                'Connect to the internet before downloading.'
            );

            return;

        }

        setDownloading(true);

        setProgress(0);

        setMessage('Preparing download...');

        try {

            const registration =
                await navigator.serviceWorker.getRegistration();

            if (!registration?.active) {

                throw new Error(
                    'Offline service is not ready. Refresh and try again.'
                );

            }

            const channel = new MessageChannel();

            channel.port1.onmessage = event => {

                const data = event.data;

                if (data.type === 'PROGRESS') {

                    setProgress(data.percent);

                    setMessage(
                        `Downloading Bible: ${data.percent}%`
                    );

                }

                if (data.type === 'COMPLETE') {

                    setDownloaded(true);

                    setDownloading(false);

                    setProgress(100);

                    setMessage(
                        'Rose Bible is ready for offline reading.'
                    );

                    channel.port1.close();

                }

                if (data.type === 'ERROR') {

                    setDownloading(false);

                    setMessage(
                        data.message || 'Download failed.'
                    );

                    channel.port1.close();

                }

            };


            registration.active.postMessage(

                {
                    type: 'DOWNLOAD_BIBLE'
                },

                [channel.port2]

            );

        } catch (error) {

            setDownloading(false);

            setMessage(error.message);

        }

    }


    // DISPLAY DOWNLOAD BUTTON

    return (

        <div className="offline-download">

            <button
                type="button"
                className="rose-continue-button"
                onClick={handleDownload}
                disabled={downloading}
            >

                {downloading
                    ? 'Downloading...'
                    : downloaded
                        ? 'Update Offline Bible'
                        : 'Download Offline Bible'}

            </button>

            {downloading && (

                <progress
                    className="offline-progress"
                    value={progress}
                    max="100"
                />

            )}

            {message && (

                <p
                    className="offline-message"
                    role="status"
                >
                    {message}
                </p>

            )}

            {downloaded && !downloading && (

                <p className="offline-ready">
                    ✓ Available offline
                </p>

            )}

        </div>

    );

}

export default OfflineDownload;