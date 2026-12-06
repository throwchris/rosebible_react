
export function hideStrongs(text) {
    return text.replace(/[GH]\d+/g, '');
}

export function parseStrongs(text) {

    return text.split(/(\s+)/).map((part) => {

        const match = part.match(/([GH]\d+)$/);

        return {
            text: hideStrongs(part),
            strongs: match ? match[1] : null
        };

    });

}
