import fs from 'node:fs';
import path from 'node:path';

console.log('Rose Bible Parentheses Cleanup');

const applyChanges = process.argv.includes('--apply');

const directories = [
    'scripts/output',
    'src/data'
];

let totalFiles = 0;
let totalChangedFiles = 0;
let totalRemoved = 0;

const pendingChanges = [];

// CLEAN EMPTY PARENTHESES

function cleanText(text) {

    return text.replace(/[ \t]*\(\s*\)[ \t]*/g, (match, offset) => {

        const before = text[offset - 1];
        const after = text[offset + match.length];

        if (before && after && /[ \t]/.test(match)) {
            return ' ';
        }

        return '';

    });

}

// PROCESS SCRIPTURE FILES

for (const directory of directories) {

    if (!fs.existsSync(directory)) {
        continue;
    }

    const files = fs.readdirSync(directory)
        .filter(file => file.endsWith('.json'))
        .filter(file => !file.startsWith('strongs-'));

    for (const file of files) {

        const filePath = path.join(directory, file);

        const original = fs.readFileSync(filePath, 'utf8');

        const bibleBook = JSON.parse(original);

        if (!Array.isArray(bibleBook.chapters)) {
            continue;
        }

        totalFiles++;

        let removed = 0;

        for (const chapter of bibleBook.chapters) {

            for (const verse of chapter.verses) {

                const originalText = verse.segments
                    .map(segment => segment.text)
                    .join('');

                if (originalText !== verse.text) {
                    throw new Error(
                        `Existing segment mismatch: ${bibleBook.book} ` +
                        `${chapter.chapter}:${verse.verse}`
                    );
                }

                let verseRemoved = 0;

                for (const segment of verse.segments) {

                    const matches = segment.text.match(/\(\s*\)/g);

                    if (matches) {

                        verseRemoved += matches.length;

                        segment.text = cleanText(segment.text);

                    }

                }

                if (verseRemoved > 0) {

                    verse.text = verse.segments
                        .map(segment => segment.text)
                        .join('');

                    if (!verse.text.trim()) {
                        throw new Error('Cleanup produced an empty verse');
                    }

                    removed += verseRemoved;

                    console.log(
                        `${directory}: ${bibleBook.book} ` +
                        `${chapter.chapter}:${verse.verse} ` +
                        `- ${verseRemoved} removed`
                    );

                }

            }

        }

        if (removed > 0) {

            pendingChanges.push({
                filePath,
                content: JSON.stringify(bibleBook, null, 4)
            });

            totalChangedFiles++;
            totalRemoved += removed;

        }

    }

}

// APPLY CHANGES ONLY WHEN REQUESTED

if (applyChanges) {

    for (const change of pendingChanges) {

        fs.writeFileSync(
            change.filePath,
            change.content,
            'utf8'
        );

    }

}

// DISPLAY SUMMARY

console.log('\n================================');
console.log('ROSE BIBLE CLEANUP SUMMARY');
console.log('================================');

console.log('Scripture files scanned:', totalFiles);
console.log('Affected files:', totalChangedFiles);
console.log('Empty parentheses found:', totalRemoved);

console.log(
    applyChanges
        ? 'Cleanup complete. Files updated.'
        : 'Preview only. No files modified.'
);

console.log('================================');