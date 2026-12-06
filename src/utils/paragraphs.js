
export function groupVerses(verses, size = 4) {

    const groups = [];

    for (let i = 0; i < verses.length; i += size) {

        groups.push(verses.slice(i, i + size));

    }

    return groups;
}
