import fs from 'node:fs';
import path from 'node:path';

import {
    oldTestament,
    newTestament
} from '../src/data/books.js';

import {
    bookChapterCounts
} from '../src/data/bookChapterCounts.js';

console.log('Rose Bible Search Index Generator');


// FILE PATHS

const dataDirectory = path.join('src', 'data');

const outputDirectory = path.join('public', 'data');

const outputFile = path.join(
    outputDirectory,
    'bible-search-index.json'
);


// REMOVE STRONG'S NUMBERS

function removeStrongs(text) {

    return text.replace(/\([GH]\d+\)|[GH]\d+/g, '');

}


// PREPARE SEARCH INDEX

const allBooks = [...oldTestament, ...newTestament];

const searchIndex = [];

let totalChapters = 0;


// PROCESS ALL BIBLE BOOKS

for (const bookName of allBooks) {

    const filename =
        bookName.toLowerCase().replace(/\s+/g, '') + '.json';

    const inputFile = path.join(dataDirectory, filename);

    if (!fs.existsSync(inputFile)) {

        console.error('Missing Bible file:', inputFile);

        process.exit(1);

    }

    const book = JSON.parse(
        fs.readFileSync(inputFile, 'utf8')
    );

    if (book.chapters?.length !== bookChapterCounts[bookName]) {

        console.error('Invalid chapter count:', bookName);

        process.exit(1);

    }

    let bookVerseCount = 0;

    for (const chapter of book.chapters) {

        totalChapters++;

        for (const verse of chapter.verses) {

            const cleanText = removeStrongs(verse.text);

            searchIndex.push({

                book: bookName,

                chapter: chapter.chapter,

                verse: verse.verse,

                text: cleanText

            });

            bookVerseCount++;

        }

    }

    console.log(
        `${bookName}: ${bookVerseCount} verses indexed`
    );

}


// VALIDATE SEARCH INDEX

if (
    allBooks.length !== 66 ||
    totalChapters !== 1189 ||
    searchIndex.length !== 31102
) {

    console.error('SEARCH INDEX VALIDATION FAILED');

    console.error('Books:', allBooks.length);
    console.error('Chapters:', totalChapters);
    console.error('Verses:', searchIndex.length);

    process.exit(1);

}


// CREATE OUTPUT DIRECTORY

fs.mkdirSync(outputDirectory, {
    recursive: true
});


// EXPORT SEARCH INDEX

fs.writeFileSync(
    outputFile,
    JSON.stringify(searchIndex),
    'utf8'
);


// GET GENERATED FILE SIZE

const fileSize =
    fs.statSync(outputFile).size / 1024 / 1024;


// DISPLAY RESULTS

console.log('');
console.log('================================');
console.log('SEARCH INDEX GENERATION COMPLETE');
console.log('================================');

console.log('Books:', allBooks.length);
console.log('Chapters:', totalChapters);
console.log('Verses:', searchIndex.length);
console.log('File size:', fileSize.toFixed(2), 'MB');
console.log('Validation: PASSED');
console.log('Output:', outputFile);

console.log('================================');