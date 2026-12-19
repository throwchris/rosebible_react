import { oldTestament, newTestament } from '../data/books';
import { bibleData } from '../data/bibleData';

// Combine both Testaments in biblical order
const allBooks = [
    ...oldTestament,
    ...newTestament
];

// Only include books currently available
const availableBooks = allBooks.filter(
    book => bibleData[book]?.chapters?.length > 0
);

// Get the previous chapter
export function getPreviousChapter(book, chapterIndex) {

    const bookIndex = availableBooks.indexOf(book);

    if (bookIndex === -1) {
        return null;
    }

    // Previous chapter in the same book
    if (chapterIndex > 0) {

        return {
            book: book,
            chapterIndex: chapterIndex - 1
        };

    }

    // Last chapter of the previous book
    if (bookIndex > 0) {

        const previousBook = availableBooks[bookIndex - 1];

        return {
            book: previousBook,
            chapterIndex:
                bibleData[previousBook].chapters.length - 1
        };

    }

    return null;

}

// Get the next chapter
export function getNextChapter(book, chapterIndex) {

    const bookIndex = availableBooks.indexOf(book);

    if (bookIndex === -1) {
        return null;
    }

    const totalChapters = bibleData[book].chapters.length;

    // Next chapter in the same book
    if (chapterIndex < totalChapters - 1) {

        return {
            book: book,
            chapterIndex: chapterIndex + 1
        };

    }

    // First chapter of the next book
    if (bookIndex < availableBooks.length - 1) {

        return {
            book: availableBooks[bookIndex + 1],
            chapterIndex: 0
        };

    }

    return null;

}

// Generate a readable navigation label
export function getChapterLabel(destination) {

    if (!destination) {
        return null;
    }

    return `${destination.book} ${destination.chapterIndex + 1}`;

}