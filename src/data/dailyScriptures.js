
import { loadBook } from '../data/bookLoader';
import { hideStrongs } from '../utils/strongs';


const dailyScriptures = [

    { book: 'Psalms', chapter: 119, verse: 105 },
    { book: 'Philippians', chapter: 4, verse: 13 },
    { book: 'Psalms', chapter: 23, verse: 1 },
    { book: 'Psalms', chapter: 46, verse: 1 },
    { book: 'Proverbs', chapter: 3, verse: 5 },
    { book: 'Matthew', chapter: 11, verse: 28 },
    { book: 'Psalms', chapter: 118, verse: 24 },
    { book: 'Psalms', chapter: 56, verse: 3 },
    { book: 'Psalms', chapter: 121, verse: 2 },
    { book: '1 John', chapter: 4, verse: 19 },
    { book: 'Hebrews', chapter: 13, verse: 8 },
    { book: 'John', chapter: 8, verse: 36 },
    { book: 'Psalms', chapter: 34, verse: 8 },
    { book: 'Romans', chapter: 12, verse: 12 },
    { book: 'Matthew', chapter: 5, verse: 8 },
    { book: '1 Thessalonians', chapter: 5, verse: 16 },
    { book: 'Psalms', chapter: 37, verse: 5 },
    { book: 'Isaiah', chapter: 41, verse: 13 },
    { book: 'Luke', chapter: 1, verse: 37 },
    { book: 'John', chapter: 11, verse: 35 }

];


export function getDailyScripture(date = new Date()) {

    const dayNumber = Math.floor(
        Date.UTC(
            date.getFullYear(),
            date.getMonth(),
            date.getDate()
        ) / 86400000
    );

    const index = dayNumber % dailyScriptures.length;

    return dailyScriptures[index];

}