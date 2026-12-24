import {
    availableBooks,
    loadBook
} from '../data/bookLoader';


// SEARCH INDEX CACHE

let searchIndexPromise = null;


// REMOVE STRONG'S NUMBERS

function removeStrongs(text) {

    return text.replace(/\([GH]\d+\)|[GH]\d+/g, '');

}


// NORMALIZE TEXT FOR SEARCHING

function normalizeText(text) {

    return text
        .toLowerCase()
        .replace(/['’]/g, '')
        .replace(/[^a-z0-9\s]/g, ' ')
        .replace(/\s+/g, ' ')
        .trim();

}


// LOAD SEARCH INDEX ON DEMAND

async function loadSearchIndex() {

    if (!searchIndexPromise) {

        searchIndexPromise = (async () => {

            const response = await fetch(
                `${import.meta.env.BASE_URL}data/bible-search-index.json`
            );

            if (!response.ok) {

                throw new Error('Unable to load Bible search index.');

            }

            const index = await response.json();

            if (!Array.isArray(index)) {

                throw new Error('Invalid Bible search index.');

            }

            console.log(
                'Bible search index loaded:',
                index.length
            );

            return index.map((result) => ({

                result: result,

                normalizedText: normalizeText(result.text)

            }));

        })().catch((error) => {

            searchIndexPromise = null;

            throw error;

        });

    }

    return searchIndexPromise;

}


// PARSE SCRIPTURE REFERENCES

function parseReference(query) {

    const match = query.trim().match(
        /^((?:[1-3]\s+)?[a-zA-Z ]+?)\s+(\d+)(?::(\d+))?$/i
    );

    if (!match) {
        return null;
    }

    return {

        book: match[1].trim(),

        chapter: Number(match[2]),

        verse: match[3] ? Number(match[3]) : null

    };

}


// SEARCH SCRIPTURE REFERENCE

async function searchReference(reference) {

    const bookName = availableBooks.find(
        book => book.toLowerCase() === reference.book.toLowerCase()
    );

    if (!bookName) {
        return [];
    }

    const book = await loadBook(bookName);

    const chapter = book.chapters.find(
        chapter => chapter.chapter === reference.chapter
    );

    if (!chapter) {
        return [];
    }

    return chapter.verses
        .filter(verse =>

            reference.verse === null ||
            verse.verse === reference.verse

        )
        .map(verse => ({

            book: bookName,

            chapter: chapter.chapter,

            verse: verse.verse,

            text: removeStrongs(verse.text)

        }));

}


// MAIN BIBLE SEARCH FUNCTION

export async function searchBible(query) {

    const normalizedQuery = normalizeText(query);

    if (!normalizedQuery) {
        return [];
    }

    const reference = parseReference(query);

    // Search a specific scripture reference

    if (reference) {

        return searchReference(reference);

    }

    // Search words and phrases across the entire Bible

    const index = await loadSearchIndex();

    return index
        .filter(entry =>

            entry.normalizedText.includes(normalizedQuery)

        )
        .map(entry => entry.result);

}