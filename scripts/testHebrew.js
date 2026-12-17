import fs from 'node:fs';

const rawData = fs.readFileSync(
    'src/data/strongs-hebrew.json',
    'utf8'
);

const hebrewData = JSON.parse(rawData);

// ACCESS HEBREW DICTIONARY ENTRIES

const hebrewEntries =
    hebrewData.osis.osisText.div.div;

console.log(
    'Hebrew entries:',
    hebrewEntries.length
);

// FIND STRONG'S NUMBER H430

const entry = hebrewEntries.find((item) => {

    return item.w?.['@_ID'] === 'H430';

});

// DISPLAY WORD INFORMATION

if (entry) {

    console.log('Strong Number:', entry.w['@_ID']);

    console.log('Hebrew:', entry.w['@_lemma']);

    console.log('Transliteration:', entry.w['@_xlit']);

    console.log('Pronunciation:', entry.w['@_POS']);

    console.log('Definitions:', entry.list?.item);

}