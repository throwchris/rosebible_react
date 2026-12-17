import { useState } from 'react';

import {
    parseStrongs,
    getStrongsLanguage
} from '../utils/strongs';

import greekDictionary from '../data/strongs-greek.json';
import StrongsModal from './StrongsModal';


function Verse({ verse, paragraphMode }) {

    const VerseTag = paragraphMode ? 'span' : 'p';

    const [selectedWord, setSelectedWord] = useState(null);


    // HANDLE GREEK AND HEBREW WORD CLICKS

    function handleWordClick(word) {

        const language = getStrongsLanguage(word.strongs);

        console.log('Clicked word:', word);
        console.log('Strong language:', language);

        if (language === 'Hebrew') {

            setSelectedWord({
                word: word,
                definition: null
            });

        } else if (language === 'Greek') {

            const definition = greekDictionary[word.strongs];

            setSelectedWord({
                word: word,
                definition: definition || null
            });

        }

    }


    // DISPLAY SCRIPTURE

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


            {/* STRONG'S CONCORDANCE MODAL */}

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