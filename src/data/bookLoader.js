import { oldTestament, newTestament } from './books';

// DISCOVER BIBLE JSON FILES

const bookFiles = import.meta.glob(
    [
        './*.json',
        '!./strongs-*.json',
        '!./*_backup.json'
    ],
    { import: 'default' }
);

// CACHE REQUESTED BOOKS

const bookCache = new Map();

// GENERATE BOOK FILE PATH

function getBookPath(bookName) {

    return `./${bookName.toLowerCase().replace(/\s+/g, '')}.json`;

}

// AVAILABLE BIBLE BOOKS

export const availableBooks = [
    ...oldTestament,
    ...newTestament
].filter((bookName) => {

    return Boolean(bookFiles[getBookPath(bookName)]);

});

// CHECK BOOK AVAILABILITY

export function isBookAvailable(bookName) {

    return availableBooks.includes(bookName);

}

// LOAD BIBLE BOOK

export async function loadBook(bookName) {

    if (!isBookAvailable(bookName)) {

        throw new Error(`Bible book not found: ${bookName}`);

    }

    if (!bookCache.has(bookName)) {

        const loader = bookFiles[getBookPath(bookName)];

        const request = loader().catch((error) => {

            bookCache.delete(bookName);

            throw error;

        });

        bookCache.set(bookName, request);

    }

    return bookCache.get(bookName);

}