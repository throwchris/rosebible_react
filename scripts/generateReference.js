import fs from 'node:fs';
import path from 'node:path';

import {
    oldTestament,
    newTestament
} from '../src/data/books.js';

console.log('Rose Bible Reference Generator');

// DEFINE REFERENCE DIRECTORY

const referenceDirectory = path.join(
    'scripts',
    'reference'
);

// DEFINE OUTPUT FILE

const outputFile = path.join(
    'scripts',
    'bibleReference.js'
);

// COMBINE OLD AND NEW TESTAMENT BOOKS

const allBooks = [
    ...oldTestament,
    ...newTestament
];

// CREATE REFERENCE OBJECT

const bibleReference = {};

let totalChapters = 0;
let totalVerses = 0;

// PROCESS EACH BOOK

for (const bookName of allBooks) {

    const fileName = bookName.replace(/\s+/g, '');

    const inputFile = path.join(
        referenceDirectory,
        `${fileName}.json`
    );

    // CHECK THAT FILE EXISTS

    if (!fs.existsSync(inputFile)) {

        console.error('Missing reference file:', inputFile);

        process.exit(1);

    }

    // READ AND PARSE JSON

    const rawData = fs.readFileSync(inputFile, 'utf8');

    const book = JSON.parse(rawData);

    // EXTRACT VERSE COUNTS

    const verseCounts = book.chapters.map((chapter) => {

        return chapter.verses.length;

    });

    // ADD BOOK TO REFERENCE OBJECT

    bibleReference[bookName] = verseCounts;

    // CALCULATE TOTALS

    const chapterCount = verseCounts.length;

    const verseCount = verseCounts.reduce(
        (total, count) => total + count,
        0
    );

    totalChapters += chapterCount;

    totalVerses += verseCount;

    console.log(
        `${bookName}: ${chapterCount} chapters, ` +
        `${verseCount} verses`
    );

}

// VALIDATE COMPLETE BIBLE TOTALS

const totalBooks = Object.keys(bibleReference).length;

if (
    totalBooks !== 66 ||
    totalChapters !== 1189 ||
    totalVerses !== 31102
) {

    console.error('BIBLE REFERENCE VALIDATION FAILED');

    console.error('Books:', totalBooks);
    console.error('Chapters:', totalChapters);
    console.error('Verses:', totalVerses);

    process.exit(1);

}

// GENERATE JAVASCRIPT OUTPUT

const output = 
    '// KJV chapter and verse reference counts\n' +
    '// Generated from aruljohn/Bible-kjv\n\n' +
    'export const bibleReference = ' +
    JSON.stringify(bibleReference, null, 4) +
    ';\n';

// SAVE REFERENCE FILE

fs.writeFileSync(outputFile, output, 'utf8');

// DISPLAY FINAL RESULTS

console.log('\n================================');

console.log('BIBLE REFERENCE GENERATION COMPLETE');

console.log('================================');

console.log('Books:', totalBooks);

console.log('Chapters:', totalChapters);

console.log('Verses:', totalVerses);

console.log('Validation: PASSED');

console.log('Output:', outputFile);

console.log('================================');