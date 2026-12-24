let hebrewLookup = null;
let hebrewLoadingPromise = null;


// LOAD HEBREW DICTIONARY

async function loadHebrewDictionary() {

    if (hebrewLookup) {

        return hebrewLookup;

    }

    if (!hebrewLoadingPromise) {

        hebrewLoadingPromise = (async () => {

            const response = await fetch(
                `${import.meta.env.BASE_URL}data/strongs-hebrew.json`
            );

            if (!response.ok) {

                throw new Error(
                    'Unable to load Hebrew dictionary'
                );

            }

            const hebrewData = await response.json();

            const hebrewEntries =
                hebrewData.osis.osisText.div.div;

            const lookup = new Map();

            hebrewEntries.forEach((entry) => {

                const strongNumber = entry.w?.['@_ID'];

                if (strongNumber) {

                    lookup.set(strongNumber, entry);

                }

            });

            hebrewLookup = lookup;

            console.log(
                'Hebrew dictionary loaded:',
                hebrewLookup.size
            );

            return hebrewLookup;

        })();

    }

    try {

        return await hebrewLoadingPromise;

    } catch (error) {

        hebrewLoadingPromise = null;

        throw error;

    }

}


// HIDE STRONG'S NUMBERS

export function hideStrongs(text) {

    return text
        .replace(/\([GH]\d+\)|[GH]\d+/g, '')
        .replace(/\(\s*\)/g, '');

}


// PARSE STRONG'S NUMBERS

export function parseStrongs(text) {

    const normalizedText = text.replace(
        /\(\s*([GH]\d+)\s*\)/g,
        '$1'
    );

    return normalizedText.split(/(\s+)/).map((part) => {

        const match = part.match(/([GH]\d+)/);

        return {

            text: hideStrongs(part),

            strongs: match ? match[1] : null

        };

    });

}


// GET HEBREW STRONG'S ENTRY

export async function getHebrewStrongs(strongNumber) {

    const lookup = await loadHebrewDictionary();

    return lookup.get(strongNumber) || null;

}


// IDENTIFY STRONG'S LANGUAGE

export function getStrongsLanguage(strongNumber) {

    if (!strongNumber) {

        return null;

    }

    if (/^G\d+$/.test(strongNumber)) {

        return 'Greek';

    }

    if (/^H\d+$/.test(strongNumber)) {

        return 'Hebrew';

    }

    return null;

}

// GREEK DICTIONARY CACHE

let greekLoadingPromise = null;


// LOAD GREEK DICTIONARY

async function loadGreekDictionary() {

    if (!greekLoadingPromise) {

        greekLoadingPromise = import(
            '../data/strongs-greek.json'
        ).then((module) => {

            const dictionary = module.default;

            console.log(
                'Greek dictionary loaded:',
                Object.keys(dictionary).length
            );

            return dictionary;

        }).catch((error) => {

            greekLoadingPromise = null;

            throw error;

        });

    }

    return greekLoadingPromise;

}


// GET GREEK STRONG'S ENTRY

export async function getGreekStrongs(strongNumber) {

    const dictionary = await loadGreekDictionary();

    return dictionary[strongNumber] || null;

}