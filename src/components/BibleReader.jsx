import { useRef, useLayoutEffect } from 'react';
import Verse from './Verse';
import { groupVerses } from '../utils/paragraphs';

function BibleReader({ chapter, paragraphMode, fontSize }) {

    const scriptureRef = useRef(null);

    const paragraphs = groupVerses(chapter.verses);


    // RESET SCROLL POSITION

    useLayoutEffect(() => {

        if (scriptureRef.current) {

            scriptureRef.current.scrollTop = 0;

        }

    }, [chapter]);

    function handleCopy(event) {
        const selection = window.getSelection();

        if (!selection || selection.isCollapsed) {
            return;
        }

        const plainText = selection.toString();

        event.clipboardData.setData(
            'text/plain',
            plainText
        );

        event.preventDefault();
    }


    // DISPLAY SCRIPTURE

    return (

        <div
            className="scripture-container"
            ref={scriptureRef}
            onCopy={handleCopy}
            style={{ fontSize: `${fontSize}px` }}
        >

            {paragraphMode ? (

                paragraphs.map((group, index) => (

                    <p
                        className="scripture-paragraph"
                        key={index}
                    >

                        {group.map((verse) => (

                            <Verse
                                key={verse.verse}
                                verse={verse}
                                paragraphMode={true}
                            />

                        ))}

                    </p>

                ))

            ) : (

                chapter.verses.map((verse) => (

                    <Verse
                        key={verse.verse}
                        verse={verse}
                        paragraphMode={false}
                    />

                ))

            )}

        </div>

    );

}

export default BibleReader;