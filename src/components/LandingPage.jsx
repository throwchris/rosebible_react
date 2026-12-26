import OfflineDownload from './OfflineDownload';
import { useState, useEffect } from 'react';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faSun, faMoon } from '@fortawesome/free-solid-svg-icons';
import { getDailyScripture } from '../data/dailyScriptures';
import { loadBook } from '../data/bookLoader';
import { hideStrongs } from '../utils/strongs';
import './LandingPage.css';

function LandingPage({
    onSelectTestament,
    onContinueReading,
    onToggleDarkMode,
    onSelectScripture,
    darkMode = true,
    season
}) {

    // LOCAL DATE

    const [today, setToday] = useState(() => new Date());


    // UPDATE DATE AT LOCAL MIDNIGHT

    useEffect(() => {

        let timer;

        function updateDate() {

            clearTimeout(timer);

            const now = new Date();

            setToday(now);

            // UPDATE AT THE START OF EACH MINUTE

            const nextMinute = new Date(now);

            nextMinute.setSeconds(60, 0);

            timer = setTimeout(
                updateDate,
                nextMinute.getTime() - now.getTime()
            );

        }

        updateDate();

        window.addEventListener('focus', updateDate);

        document.addEventListener(
            'visibilitychange',
            updateDate
        );

        return () => {

            clearTimeout(timer);

            window.removeEventListener('focus', updateDate);

            document.removeEventListener(
                'visibilitychange',
                updateDate
            );

        };

    }, []);

// FORMAT LOCAL DATE

const formattedDate = today.toLocaleDateString('en-US', {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
    year: 'numeric'
});


// FORMAT LOCAL TIME

const formattedTime = today.toLocaleTimeString('en-US', {
    hour: 'numeric',
    minute: '2-digit',
    hour12: true
});

    // DAILY SCRIPTURE

    const scripture = getDailyScripture(today);

    const [dailyVerseResult, setDailyVerseResult] = useState(null);

    const scriptureKey =
        `${scripture.book}-${scripture.chapter}-${scripture.verse}`;


    // LOAD DAILY SCRIPTURE

    useEffect(() => {

        let active = true;

        async function loadDailyVerse() {

            try {

                console.log('Daily scripture reference:', scripture);

                const book = await loadBook(scripture.book);

                console.log('Loaded Bible book:', book);

                const chapter = book.chapters.find(
                    chapter => chapter.chapter === scripture.chapter
                );

                const verse = chapter?.verses.find(
                    verse => verse.verse === scripture.verse
                );
                console.log('Daily chapter:', chapter);
                console.log('Daily verse:', verse);

                if (!verse) {
                    throw new Error('Daily scripture not found');
                }

                if (active) {

                    setDailyVerseResult({
                        key: scriptureKey,
                        verse: verse,
                        error: null
                    });

                }

            } catch (error) {

                console.error(
                    'Unable to load daily scripture:',
                    error
                );

                if (active) {

                    setDailyVerseResult({
                        key: scriptureKey,
                        verse: null,
                        error: 'Unable to load daily scripture.'
                    });

                }

            }

        }

        loadDailyVerse();

        return () => {
            active = false;
        };

    }, [scripture, scriptureKey]);


    const currentResult =
        dailyVerseResult?.key === scriptureKey
            ? dailyVerseResult
            : null;

    const dailyVerse = currentResult?.verse;

    const referenceBook = scripture.book === 'Psalms'
        ? 'Psalm'
        : scripture.book;


    // LANDING PAGE

    return (

        <main
            className={`rose-landing ${darkMode ? 'dark-mode' : 'light-mode'}`}
            style={{
                '--seasonal-background':
                    `url("${import.meta.env.BASE_URL}images/${season}.jpg")`
            }}
        >

            <div className="rose-landing-card">

                <button
                    type="button"
                    className="rose-landing-theme-toggle"
                    onClick={onToggleDarkMode}
                    aria-label={darkMode
                        ? 'Switch to light mode'
                        : 'Switch to dark mode'}
                    title={darkMode
                        ? 'Light mode'
                        : 'Dark mode'}
                >

                    <FontAwesomeIcon
                        icon={darkMode ? faSun : faMoon}
                    />

                </button>


                <img
                    src={`${import.meta.env.BASE_URL}images/rose.png`}
                    alt=""
                    className="rose-landing-image"
                />


                <h1 className="rose-landing-title">
                    Rose Bible
                </h1>


                <h2 className="rose-landing-subtitle">
                    King James Version
                </h2>


                <div className="rose-landing-divider"></div>


                {/* DAILY SCRIPTURE */}

                <div className="rose-landing-scripture">

                    <div className="rose-landing-date">

                        {formattedDate}

                        <div className="rose-landing-time">

                            {formattedTime}

                        </div>

                    </div>
                    <button
                        type="button"
                        className="rose-scripture-link"
                        onClick={() =>
                            onSelectScripture?.(scripture)
                        }
                        title="Read scripture in Rose Bible"
                    >

                        <span className="rose-daily-text">

                            {dailyVerse ? (

                                dailyVerse.segments.map((segment, index) => (

                                    <span
                                        key={index}
                                        className={
                                            segment.redLetter
                                                ? 'daily-segment daily-red-letter'
                                                : 'daily-segment'
                                        }
                                    >

                                        {hideStrongs(segment.text)}

                                    </span>

                                ))

                            ) : (

                                currentResult?.error || 'Loading scripture...'

                            )}

                        </span>

                        <span className="rose-daily-reference">

                            {referenceBook} {scripture.chapter}:{scripture.verse}

                        </span>

                    </button>

                </div>


                {/* TESTAMENT BUTTONS */}

                <div className="rose-landing-buttons">

                    <button
                        type="button"
                        className="rose-landing-button"
                        onClick={() => onSelectTestament('old')}
                    >

                        <span>Old Testament</span>
                        <small>39 Books</small>

                    </button>


                    <button
                        type="button"
                        className="rose-landing-button"
                        onClick={() => onSelectTestament('new')}
                    >

                        <span>New Testament</span>
                        <small>27 Books</small>

                    </button>


                    <button
                        type="button"
                        className="rose-continue-button"
                        onClick={onContinueReading}
                    >

                        Continue Reading

                    </button>
                    <OfflineDownload />

                </div>

            </div>

        </main>

    );

}

export default LandingPage;