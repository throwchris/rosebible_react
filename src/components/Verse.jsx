import { useState } from 'react';

import {
    parseStrongs,
    getStrongsLanguage
} from '../utils/strongs';


import StrongsModal from './StrongsModal';


function Verse({ verse, paragraphMode }) {

    const VerseTag = paragraphMode ? 'span' : 'p';

    const [selectedWord, setSelectedWord] = useState(null);


    // HANDLE GREEK AND HEBREW WORD CLICKS

    function handleWordClick(word) {

        const language = getStrongsLanguage(word.strongs);

        if (language === 'Greek' || language === 'Hebrew') {

            setSelectedWord({
                word: word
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
                    onClose={() => setSelectedWord(null)}
                />

            )}

        </>
    );
}

export default Verse;