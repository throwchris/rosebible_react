
import { useRef, useLayoutEffect } from 'react';
import Verse from './Verse';
import { groupVerses } from '../utils/paragraphs';
import { saveSetting, loadSetting } from '../utils/storage';

function BibleReader({ chapter, paragraphMode, fontSize }) {

    const scriptureRef = useRef(null);

    const paragraphs = groupVerses(chapter.verses);


    // RESTORE READING POSITION

    useLayoutEffect(() => {

        const savedPosition = loadSetting(
            `Mark_scroll_${chapter.chapter}`,
            0
        );

        if (scriptureRef.current) {

            scriptureRef.current.scrollTop = savedPosition;

        }

    }, [chapter.chapter]);


    // SAVE READING POSITION

    function handleScroll(event) {

        saveSetting(
            `Mark_scroll_${chapter.chapter}`,
            event.currentTarget.scrollTop
        );

    }


    // DISPLAY SCRIPTURE

    return (

        <div
            className="scripture-container"
            ref={scriptureRef}
            onScroll={handleScroll}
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
