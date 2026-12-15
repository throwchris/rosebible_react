
import { useState } from 'react';
import { parseStrongs } from '../utils/strongs';
import greekDictionary from '../data/strongs-greek.json';
import StrongsModal from './StrongsModal';

function Verse({ verse, paragraphMode }) {
    const VerseTag = paragraphMode ? 'span' : 'p';

    const [selectedWord, setSelectedWord] = useState(null);

    function handleWordClick(word) {

        const definition = greekDictionary[word.strongs];

        if (definition) {
            setSelectedWord({
                word: word,
                definition: definition
            });
        }

    }

    return (
        <>
            <VerseTag
                id={`verse-${verse.verse}`}
                className="verse"
            >

                <span className="verse-number">
                    {verse.verse}
                </span>



                {verse.segments.map((segment, index) => (

                    <span
                        key={index}
                        className={segment.redLetter ? 'red-letter' : ''}
                    >

                        {parseStrongs(segment.text).map((word, wordIndex) => (

                            word.strongs ? (

                                <button
                                    type="button"
                                    key={wordIndex}
                                    className="strongs-word"
                                    onClick={() => handleWordClick(word)}
                                >
                                    {word.text}
                                </button>

                            ) : (

                                <span key={wordIndex}>
                                    {word.text}
                                </span>

                            )

                        ))}

                    </span>

                ))}

                {' '}
            </VerseTag>

            {selectedWord && (
                <StrongsModal
                    word={selectedWord.word}
                    definition={selectedWord.definition}
                    onClose={() => setSelectedWord(null)}
                />
            )}

        </>
    );
}

export default Verse;
