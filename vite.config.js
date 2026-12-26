import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';
import { VitePWA } from 'vite-plugin-pwa';

export default defineConfig({

    devtools: {
        apply: 'serve'
    },

    plugins: [

        react(),

        VitePWA({

            // PRESERVE OUR EXISTING MANIFEST

            manifest: false,

            // USE CUSTOM SERVICE WORKER

            strategies: 'injectManifest',

            srcDir: 'src',

            filename: 'sw.js',

            // REGISTER SERVICE WORKER AUTOMATICALLY

            injectRegister: 'inline',

            // OFFLINE FILES

            injectManifest: {

                globPatterns: [
                    'index.html',
                    'assets/**/*',
                    'data/**/*.json',
                    'images/**/*.{png,jpg,jpeg,webp,svg,gif,avif}',
                    'icons/*.png',
                    'manifest.webmanifest'
                ],

                maximumFileSizeToCacheInBytes:
                    50 * 1024 * 1024

            }

        })

    ]

});