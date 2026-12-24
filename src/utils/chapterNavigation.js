import { availableBooks } from '../data/bookLoader';
import { bookChapterCounts } from '../data/bookChapterCounts';


// GET PREVIOUS CHAPTER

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
            chapterIndex: bookChapterCounts[previousBook] - 1
        };

    }

    return null;

}


// GET NEXT CHAPTER

export function getNextChapter(book, chapterIndex) {

    const bookIndex = availableBooks.indexOf(book);

    if (bookIndex === -1) {
        return null;
    }

    const totalChapters = bookChapterCounts[book];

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


// GENERATE CHAPTER LABEL

export function getChapterLabel(destination) {

    if (!destination) {
        return null;
    }

    return `${destination.book} ${destination.chapterIndex + 1}`;

}