const gospels = [
    'Matthew',
    'Mark',
    'Luke',
    'John'
];

export function getBookTitle(book) {

    if (gospels.includes(book)) {

        return `The Gospel According to ${book}`;

    }

    return book;

}