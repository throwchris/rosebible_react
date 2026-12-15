import { bibleData } from '../data/bibleData';
import { oldTestament, newTestament } from '../data/books';

// Remove Greek and Hebrew Strong's numbers
function removeStrongs(text) {
    return text.replace(/\([GH]\d+\)|[GH]\d+/g, '');
}

// Normalize text for searching
function normalizeText(text) {
    return text
        .toLowerCase()
        .replace(/['’]/g, '')
        .replace(/[^a-z0-9\s]/g, ' ')
        .replace(/\s+/g, ' ')
        .trim();
}

// Parse scripture references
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

// Main search function
export function searchBible(query) {

    const normalizedQuery = normalizeText(query);

    const reference = parseReference(query);

    const results = [];

    if (!normalizedQuery) {
        return results;
    }

    const allBooks = [...oldTestament, ...newTestament];

    for (const bookName of allBooks) {

        const book = bibleData[bookName];

        if (!book) {
            continue;
        }

        for (const chapter of book.chapters) {

            for (const verse of chapter.verses) {

                const cleanText = removeStrongs(verse.text);

                const normalizedVerse = normalizeText(cleanText);

                // Check for scripture reference
                const matchesReference = reference &&
                    bookName.toLowerCase() === reference.book.toLowerCase() &&
                    chapter.chapter === reference.chapter &&
                    (reference.verse === null ||
                        verse.verse === reference.verse);

                // Check for matching words or phrases
                const matchesText = !reference &&
                    normalizedVerse.includes(normalizedQuery);

                // Add matching scripture to results
                if (matchesReference || matchesText) {

                    results.push({
                        book: bookName,
                        chapter: chapter.chapter,
                        verse: verse.verse,
                        text: cleanText
                    });

                } // End if statement

            } // End verse loop

        } // End chapter loop

    } // End book loop

    return results;

} // End searchBible function