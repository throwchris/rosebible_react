import fs from 'node:fs';
import path from 'node:path';
import * as cheerio from 'cheerio';
import { bibleReference } from './bibleReference.js';

console.log('Rose Bible HTML-to-JSON Converter');

// GET BOOK NAME FROM TERMINAL

const bookName = process.argv.slice(2).join(' ').trim();

if (!bookName) {

    console.error('Please provide a book name.');

    console.log('Example: node scripts/convertBible.js Matthew');

    process.exit(1);

}

// GENERATE FILE NAME

const fileName = bookName.toLowerCase().replace(/\s+/g, '');

// GENERATE INPUT FILE PATH

const inputFile = path.join(
    'scripts',
    'input',
    `${fileName}.html`
);

// DEFINE OUTPUT DIRECTORY

const outputDirectory = path.join(
    'scripts',
    'output'
);

// DEFINE OUTPUT FILE

const outputFile = path.join(
    outputDirectory,
    `${fileName}.json`
);

console.log('Book selected:', bookName);
if (!fs.existsSync(inputFile)) {

    console.error('HTML file not found:', inputFile);

    process.exit(1);

}
const html = fs.readFileSync(inputFile, 'utf8');

console.log('HTML file loaded successfully');

console.log('Characters loaded:', html.length);

const $ = cheerio.load(html);

console.log('HTML parsed successfully');

const paragraphs = $('p.w3-justify');

console.log('Scripture paragraphs found:', paragraphs.length);


// EXTRACT CHAPTER NUMBERS

const chapters = [];

let currentChapter = null;

let removedStrongsCount = 0;

// VALIDATE BIBLE BOOK

function validateBibleBook(bibleBook) {

    const errors = [];

    const expectedChapters = bibleReference[bibleBook.book];

    // CHECK REFERENCE DATA

    if (!expectedChapters) {

        errors.push(
            `No reference data found for ${bibleBook.book}`
        );

        return errors;

    }

    // VALIDATE CHAPTER COUNT

    if (bibleBook.chapters.length !== expectedChapters.length) {

        errors.push(
            `Expected ${expectedChapters.length} chapters, ` +
            `found ${bibleBook.chapters.length}`
        );

    }

    // VALIDATE EACH CHAPTER

    bibleBook.chapters.forEach((chapter, chapterIndex) => {

        const expectedChapterNumber = chapterIndex + 1;

        // CHECK CHAPTER SEQUENCE

        if (chapter.chapter !== expectedChapterNumber) {

            errors.push(
                `Expected chapter ${expectedChapterNumber}, ` +
                `found chapter ${chapter.chapter}`
            );

        }

        // CHECK VERSE COUNT

        const expectedVerses = expectedChapters[chapterIndex];

        if (chapter.verses.length !== expectedVerses) {

            errors.push(
                `Chapter ${chapter.chapter}: ` +
                `Expected ${expectedVerses} verses, ` +
                `found ${chapter.verses.length}`
            );

        }

        // VALIDATE EACH VERSE

        chapter.verses.forEach((verse, verseIndex) => {

            const reference =
                `${bibleBook.book} ${chapter.chapter}:${verse.verse}`;

            // CHECK VERSE SEQUENCE

            if (verse.verse !== verseIndex + 1) {

                errors.push(
                    `${reference}: Incorrect verse sequence. ` +
                    `Expected verse ${verseIndex + 1}`
                );

            }

            // CHECK EMPTY SCRIPTURE

            if (!verse.text || !verse.text.trim()) {

                errors.push(`${reference}: Empty scripture`);

            }

            // CHECK SEGMENTS

            if (!Array.isArray(verse.segments) ||
                verse.segments.length === 0) {

                errors.push(`${reference}: Missing segments`);

                return;

            }

            // CHECK SEGMENT PROPERTIES

            verse.segments.forEach((segment) => {

                if (typeof segment.text !== 'string') {

                    errors.push(`${reference}: Invalid segment text`);

                }

                if (typeof segment.redLetter !== 'boolean') {

                    errors.push(
                        `${reference}: Invalid red-letter property`
                    );

                }

            });

            // CHECK SEGMENT TEXT MATCHES VERSE TEXT

            const combinedText = verse.segments
                .map((segment) => segment.text)
                .join('');

            if (combinedText !== verse.text) {

                errors.push(
                    `${reference}: Segment text does not match verse text`
                );

            }

        });

    });

    return errors;

}

// CLEAN UNNECESSARY STRONG'S NUMBERS

function cleanStrongs(text) {

    const pattern = /\([GH]\d+(?:\s+[GH]\d+)*\)|[GH]\d+/g;

    let previousEnd = -1;

    const cleaned = text.replace(pattern, (match, offset) => {

        const prefix = text.slice(0, offset);

        const attached =
            /[a-zA-Z][,.;:!?'"’)]*$/.test(prefix);

        const consecutive = offset === previousEnd;

        previousEnd = offset + match.length;

        const codes = match.match(/[GH]\d+/g);

        if (!attached || consecutive) {

            removedStrongsCount += codes.length;

            return '';

        }

        removedStrongsCount += codes.length - 1;

        if (match.startsWith('(')) {

            return `(${codes[0]})`;

        }

        return codes[0];

    });

    return cleaned.replace(/\s+/g, ' ');

}
// EXTRACT RED-LETTER SEGMENTS

function extractSegments(paragraph) {

    const segments = [];

    function walk(node, redLetter = false) {

        if (node.type === 'text') {

            const text = node.data.replace(/\s+/g, ' ');

            if (!text) {
                return;
            }

            const lastSegment = segments[segments.length - 1];

            if (lastSegment && lastSegment.redLetter === redLetter) {

                lastSegment.text += text;

            } else {

                segments.push({
                    text: text,
                    redLetter: redLetter
                });

            }

            return;

        }

        if (node.type === 'tag') {

            const isRedLetter =
                redLetter || $(node).hasClass('w3-text-red');

            $(node).contents().each((index, child) => {

                walk(child, isRedLetter);

            });

        }

    }

    paragraph.contents().each((index, node) => {

        walk(node);

    });

    // REMOVE LEADING AND TRAILING WHITESPACE

    while (segments.length && !segments[0].text.trim()) {
        segments.shift();
    }

    while (
        segments.length &&
        !segments[segments.length - 1].text.trim()
    ) {
        segments.pop();
    }

    if (segments.length) {

        segments[0].text = segments[0].text.trimStart();

        segments[segments.length - 1].text =
            segments[segments.length - 1].text.trimEnd();

    }

    return segments;

}

$('p').each((index, element) => {

    const paragraph = $(element);

    const text = paragraph.text().trim();

    const chapterMatch = text.match(/^Chapter\s+(\d+)$/i);

    // IDENTIFY CHAPTER

    if (chapterMatch) {

        const chapterNumber = Number(chapterMatch[1]);

        currentChapter = {
            chapter: chapterNumber,
            verses: []
        };

        chapters.push(currentChapter);

        return;

    }

    // IDENTIFY SCRIPTURE PARAGRAPH

    if (!currentChapter || !paragraph.hasClass('w3-justify')) {
        return;
    }

    // EXTRACT VERSE NUMBER

    const verseElement = paragraph.find('span.w3-small').first();

    const verseNumberText = verseElement.text().trim();

    if (!/^\d+$/.test(verseNumberText)) {
        return;
    }

    const verseNumber = Number(verseNumberText);

    // EXTRACT SCRIPTURE TEXT

    const verseParagraph = paragraph.clone();

    verseParagraph.find('span.w3-small').first().remove();

    // EXTRACT SCRIPTURE SEGMENTS

    const segments = extractSegments(verseParagraph).map((segment) => {

        return {
            text: cleanStrongs(segment.text),
            redLetter: segment.redLetter
        };
    
    });const verseText = segments.map((segment) => {

    return segment.text;

}).join('');

// ADD VERSE TO CURRENT CHAPTER

currentChapter.verses.push({
    verse: verseNumber,
    text: verseText,
    segments: segments
});

});
// DISPLAY CONVERSION RESULTS

console.log('Chapters found:', chapters.length);

const totalVerses = chapters.reduce((total, chapter) => {

    return total + chapter.verses.length;

}, 0);

console.log('Total verses found:', totalVerses);

// DISPLAY VERSE COUNT FOR EACH CHAPTER

chapters.forEach((chapter) => {

    console.log(
        `Chapter ${chapter.chapter}: ${chapter.verses.length} verses`
    );

});

// DISPLAY FIRST EXTRACTED VERSE

console.log('First verse:');

console.log(chapters[0]?.verses[0]);

// COUNT RED-LETTER VERSES

let redLetterCount = 0;

chapters.forEach((chapter) => {

    chapter.verses.forEach((verse) => {

        if (verse.segments.some((segment) => segment.redLetter)) {

            redLetterCount++;

        }

    });

});

console.log('Red-letter verses found:', redLetterCount);

// DISPLAY FIRST VERSE WITH RED LETTERS

const firstRedLetterVerse = chapters
    .flatMap((chapter) => chapter.verses)
    .find((verse) => {

        return verse.segments.some(
            (segment) => segment.redLetter
        );

    });

if (firstRedLetterVerse) {

    console.log('First red-letter verse:');

    console.log(
        JSON.stringify(firstRedLetterVerse, null, 4)
    );

}

// DISPLAY STRONG'S CLEANING RESULTS

console.log(
    "Unnecessary Strong's numbers removed:",
    removedStrongsCount
);

// CREATE COMPLETE BIBLE BOOK OBJECT

const bibleBook = {

    book: bookName,

    chapters: chapters

};

console.log('Bible book object created successfully');

console.log('Book:', bibleBook.book);

console.log('Chapters:', bibleBook.chapters.length);

// RUN SCRIPTURE VALIDATION

console.log('\nRunning scripture validation...');

const validationErrors = validateBibleBook(bibleBook);

if (validationErrors.length > 0) {

    console.error('SCRIPTURE VALIDATION FAILED');

    console.error(
        'Total errors:',
        validationErrors.length
    );

    validationErrors.forEach((error) => {

        console.error(error);

    });

    process.exit(1);

}

console.log('SCRIPTURE VALIDATION PASSED');

console.log('All chapter counts are correct');

console.log('All verse counts are correct');

console.log('All chapter and verse sequences are correct');

console.log('All scripture segments passed validation');


// CONVERT OBJECT TO JSON

const jsonOutput = JSON.stringify(bibleBook, null, 4);

console.log('JSON generated successfully');

console.log('JSON characters:', jsonOutput.length);

// CREATE OUTPUT DIRECTORY IF NEEDED

if (!fs.existsSync(outputDirectory)) {

    fs.mkdirSync(outputDirectory, {
        recursive: true
    });

    console.log('Output directory created');

}

// EXPORT JSON FILE

fs.writeFileSync(
    outputFile,
    jsonOutput,
    'utf8'
);

console.log('\nJSON file exported successfully');

console.log('Output file:', outputFile);

// DISPLAY FINAL CONVERSION SUMMARY

console.log('\n================================');

console.log('ROSE BIBLE CONVERSION COMPLETE');

console.log('================================');

console.log('Book:', bookName);

console.log('Chapters:', chapters.length);

console.log('Verses:', totalVerses);

console.log('Red-letter verses:', redLetterCount);

console.log(
    "Strong's numbers removed:",
    removedStrongsCount
);

console.log('Validation: PASSED');

console.log('Output:', outputFile);

console.log('================================');



