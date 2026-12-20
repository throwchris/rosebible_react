import fs from 'node:fs';
import path from 'node:path';
import { bibleReference } from './bibleReference.js';

console.log('Rose Bible HTML / Text-to-JSON Converter');

// USAGE
// node scripts/convertBible.js Genesis
// node scripts/convertBible.js "1 Samuel" --text
// node scripts/convertBible.js Genesis --test
// --test reads genesis-test.txt (or .html) and writes genesis-test.json.
// It validates the completed initial chapters, never a production book.

const args = process.argv.slice(2);
const options = args.filter(arg => arg.startsWith('--'));
const allowed = new Set(['--text', '--html', '--test']);
if (options.some(option => !allowed.has(option)) ||
    (options.includes('--text') && options.includes('--html'))) {
    console.error('Use --text or --html (not both), and optionally --test.');
    process.exit(1);
}

const testMode = options.includes('--test');
const requestedBook = args.filter(arg => !arg.startsWith('--')).join(' ').trim();
const bookName = Object.keys(bibleReference).find(
    name => name.toLowerCase() === requestedBook.toLowerCase()
);
if (!bookName) {
    console.error('Provide a valid Bible book name from bibleReference.js.');
    console.log('Example: node scripts/convertBible.js Genesis');
    process.exit(1);
}

const fileName = bookName.toLowerCase().replace(/\s+/g, '')
    + (testMode ? '-test' : '');
const inputDirectory = path.join('scripts', 'input');
const outputDirectory = path.join('scripts', 'output');
const textFile = path.join(inputDirectory, fileName + '.txt');
const htmlFile = path.join(inputDirectory, fileName + '.html');
const outputFile = path.join(outputDirectory, fileName + '.json');

let inputFile;
if (options.includes('--text')) {
    inputFile = textFile;
} else if (options.includes('--html')) {
    inputFile = htmlFile;
} else if (fs.existsSync(textFile) && fs.existsSync(htmlFile)) {
    console.error('Both input formats exist. Specify --text or --html.');
    process.exit(1);
} else {
    inputFile = fs.existsSync(textFile) ? textFile : htmlFile;
}
if (!fs.existsSync(inputFile)) {
    console.error('Input file not found. Expected:', inputFile);
    console.error('Possible input files:', textFile, 'or', htmlFile);
    process.exit(1);
}

const isTextInput = path.extname(inputFile) === '.txt';

console.log('Book selected:', bookName);
console.log('Input file:', inputFile);
console.log('Input format:', isTextInput ? 'Plain text' : 'HTML');
if (testMode) console.log('TEST MODE: output cannot replace the main book.');

const chapters = [];
let currentChapter = null;
let removedStrongsCount = 0;

// Common Bible reference abbreviations.
// The full canonical book name is also always accepted.
const aliases = {
    Genesis: 'Gen Ge Gn',
    Exodus: 'Exo Exod Ex',
    Leviticus: 'Lev Le Lv',
    Numbers: 'Num Nu Nm Nb',
    Deuteronomy: 'Deu Deut Dt',
    Joshua: 'Jos Josh',
    Judges: 'Jdg Judg Jg',
    Ruth: 'Rth Ru',
    '1 Samuel': '1Sa 1Sam 1S',
    '2 Samuel': '2Sa 2Sam 2S',
    '1 Kings': '1Ki 1Kgs 1K',
    '2 Kings': '2Ki 2Kgs 2K',
    '1 Chronicles': '1Ch 1Chr',
    '2 Chronicles': '2Ch 2Chr',
    Ezra: 'Ezr',
    Nehemiah: 'Neh Ne',
    Esther: 'Est Esth',
    Job: 'Jb',
    Psalms: 'Psa Ps Psalm Psm',
    Proverbs: 'Pro Prov Pr',
    Ecclesiastes: 'Ecc Eccl Ec Qoh',
    'Song of Solomon': 'Son Song Sos SS Cant Sng SongofSongs',
    Isaiah: 'Isa Is',
    Jeremiah: 'Jer Je',
    Lamentations: 'Lam La',
    Ezekiel: 'Eze Ezek Ezk',
    Daniel: 'Dan Da Dn',
    Hosea: 'Hos Ho',
    Joel: 'Joe Jol Jl',
    Amos: 'Amo Am',
    Obadiah: 'Oba Obad Ob',
    Jonah: 'Jon Jnh',
    Micah: 'Mic Mi',
    Nahum: 'Nah Na',
    Habakkuk: 'Hab Hb',
    Zephaniah: 'Zep Zeph Zp',
    Haggai: 'Hag Hg',
    Zechariah: 'Zec Zech Zc',
    Malachi: 'Mal Ml',
    Matthew: 'Mat Matt Mt',
    Mark: 'Mar Mrk Mk',
    Luke: 'Luk Lk',
    John: 'Joh Jn',
    Acts: 'Act Ac',
    Romans: 'Rom Ro Rm',
    '1 Corinthians': '1Co 1Cor',
    '2 Corinthians': '2Co 2Cor',
    Galatians: 'Gal Ga',
    Ephesians: 'Eph Ep',
    Philippians: 'Php Phil Phi',
    Colossians: 'Col Co',
    '1 Thessalonians': '1Th 1Thess 1Tes',
    '2 Thessalonians': '2Th 2Thess 2Tes',
    '1 Timothy': '1Ti 1Tim',
    '2 Timothy': '2Ti 2Tim',
    Titus: 'Tit Ti',
    Philemon: 'Phm Phlm',
    Hebrews: 'Heb He',
    James: 'Jas Jam Jm',
    '1 Peter': '1Pe 1Pet 1Pt',
    '2 Peter': '2Pe 2Pet 2Pt',
    '1 John': '1Jn 1Jo 1Joh',
    '2 John': '2Jn 2Jo 2Joh',
    '3 John': '3Jn 3Jo 3Joh',
    Jude: 'Jud Jd',
    Revelation: 'Rev Re Rv'
};
function normalizeBook(value) {
    return value.toLowerCase().replace(/[\s.]+/g, '');
}
const allowedBookPrefixes = new Set(
    [bookName, ...(aliases[bookName] || '').split(' ').filter(Boolean)]
        .map(normalizeBook)
);

// Read UTF-8 (including BOM), UTF-16 with BOM, or Windows-1252.
// The uploaded Genesis sample contains Windows-1252 nonbreaking spaces.
function readTextFile(file) {
    const bytes = fs.readFileSync(file);
    if (bytes[0] === 0xff && bytes[1] === 0xfe) {
        return new TextDecoder('utf-16le', { fatal: true }).decode(bytes);
    }
    if (bytes[0] === 0xfe && bytes[1] === 0xff) {
        return new TextDecoder('utf-16be', { fatal: true }).decode(bytes);
    }
    try {
        return new TextDecoder('utf-8', { fatal: true }).decode(bytes);
    } catch {
        console.log('Input is not UTF-8; reading Windows-1252 text.');
        return new TextDecoder('windows-1252').decode(bytes);
    }
}

// VALIDATE BIBLE BOOK

function validateBibleBook(bibleBook) {

    const errors = [];

    const fullReference = bibleReference[bibleBook.book];

    // CHECK REFERENCE DATA

    if (!fullReference) {

        errors.push(
            `No reference data found for ${bibleBook.book}`
        );

        return errors;

    }

    // Test output can contain a prefix of complete chapters only.
    // Full conversion always uses the entire reference.
    if (!bibleBook.chapters.length) {
        errors.push('No scripture chapters found.');
        return errors;
    }
    if (testMode && bibleBook.chapters.length > fullReference.length) {
        errors.push('Test contains more chapters than the book reference.');
    }
    const expectedChapters = testMode
        ? fullReference.slice(0, bibleBook.chapters.length)
        : fullReference;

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
    // Remove annotation-only parentheses in their entirety, even after a word.
    // Keep the first attached code; discard detached or consecutive codes.
    const pattern = /\(\s*(?:[GH]\d+\s*)+\)|[GH]\d+/g;
    let previousEnd = -1;
    const cleaned = text.replace(pattern, (match, offset) => {
        const prefix = text.slice(0, offset);
        const attached = /[a-zA-Z][,.;:!?'"’)]*$/.test(prefix);
        const consecutive = offset === previousEnd;
        previousEnd = offset + match.length;
        const codes = match.match(/[GH]\d+/g);
        if (match.startsWith('(') || !attached || consecutive) {
            removedStrongsCount += codes.length;
            return '';
        }
        removedStrongsCount += codes.length - 1;
        return codes[0];
    });
    return cleaned.replace(/\(\s*\)/g, '').replace(/\s+/g, ' ');
}

// PLAIN TEXT PARSER
function extractTextChapters(text) {

    const versePattern =
        /^((?:[1-3]\s*)?[A-Za-z][A-Za-z. ]*?)\s*(\d+)\s*:\s*(\d+)(?:\s+|$)(.*)$/;

    const lines = text.split(/\r\n|\n|\r/);

    let pendingVerse = null;

    function saveVerse() {

        if (!pendingVerse) return;

        const scriptureText =
            cleanStrongs(pendingVerse.text).trim();

        pendingVerse.chapter.verses.push({
            verse: pendingVerse.verse,
            text: scriptureText,
            segments: [
                {
                    text: scriptureText,
                    redLetter: false
                }
            ]
        });

    }

    for (const [index, rawLine] of lines.entries()) {

        const line = rawLine
            .replace(/\u00a0/g, ' ')
            .trimStart();

        if (!line.trim()) continue;

        const match = line.match(versePattern);

        // HANDLE CONTINUATION OF PREVIOUS VERSE

        if (!match) {

            if (!pendingVerse) {
                throw new Error(
                    `Line ${index + 1}: Missing verse reference.`
                );
            }

            if (/^[A-Za-z0-9. ]+\d+\s*[:;.]/.test(line)) {
                throw new Error(
                    `Line ${index + 1}: Invalid scripture reference.`
                );
            }

            const attachedCode =
                /^[GH]\d+/.test(line) &&
                !/\s$/.test(pendingVerse.text);

            pendingVerse.text +=
                (attachedCode ? '' : ' ') + line;

            console.log(
                `Joined scripture continuation at line ${index + 1}`
            );

            continue;

        }

        saveVerse();

        const [, prefix, chapterText, verseText, rawText] = match;

        if (!allowedBookPrefixes.has(normalizeBook(prefix))) {
            throw new Error(
                `Line ${index + 1}: "${prefix}" does not match ${bookName}.`
            );
        }

        const chapterNumber = Number(chapterText);
        const verseNumber = Number(verseText);

        if (!Number.isSafeInteger(chapterNumber) ||
            chapterNumber < 1 ||
            !Number.isSafeInteger(verseNumber) ||
            verseNumber < 1) {

            throw new Error(
                `Line ${index + 1}: Invalid chapter or verse number.`
            );

        }

        if (!currentChapter ||
            chapterNumber !== currentChapter.chapter) {

            currentChapter = {
                chapter: chapterNumber,
                verses: []
            };

            chapters.push(currentChapter);

        }

        pendingVerse = {
            chapter: currentChapter,
            verse: verseNumber,
            text: rawText
        };

    }

    saveVerse();

}

// HTML PARSER
// Cheerio is loaded only if an HTML file is being converted.
async function extractHtmlChapters(html) {
    const cheerio = await import('cheerio');
    const $ = cheerio.load(html);
    console.log('HTML parsed successfully');
    console.log('Scripture paragraphs found:', $('p.w3-justify').length);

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

        });

        const verseText = segments.map((segment) => {

            return segment.text;

        }).join('');

        // ADD VERSE TO CURRENT CHAPTER
        currentChapter.verses.push({
            verse: verseNumber,
            text: verseText,
            segments: segments
        });

    });
}

// CONVERT THE SELECTED INPUT FORMAT
try {
    if (isTextInput) {
        const text = readTextFile(inputFile);
        console.log('Text file loaded successfully');
        console.log('Characters loaded:', text.length);
        extractTextChapters(text);
        console.log('Text parsed successfully');
    } else {
        const html = fs.readFileSync(inputFile, 'utf8');
        console.log('HTML file loaded successfully');
        console.log('Characters loaded:', html.length);
        await extractHtmlChapters(html);
    }
} catch (error) {
    console.error('CONVERSION FAILED:', error.message);
    process.exit(1);
}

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

console.log(testMode
    ? 'TEST SCRIPTURE VALIDATION PASSED (initial chapters only)'
    : 'SCRIPTURE VALIDATION PASSED');

console.log(testMode
    ? 'Test chapter counts are correct'
    : 'All chapter counts are correct');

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

console.log(testMode ? 'ROSE BIBLE TEST CONVERSION COMPLETE' : 'ROSE BIBLE CONVERSION COMPLETE');

console.log('================================');

console.log('Book:', bookName);

console.log('Chapters:', chapters.length);

console.log('Verses:', totalVerses);

console.log('Red-letter verses:', redLetterCount);

console.log(
    "Strong's numbers removed:",
    removedStrongsCount
);

console.log(testMode ? 'Validation: TEST PASSED (partial book)' : 'Validation: PASSED');

console.log('Output:', outputFile);
if (testMode) console.log('Do not register this partial JSON in src/data.');

console.log('================================');



