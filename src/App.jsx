import LandingPage from './components/LandingPage';
import AmbientEffects from './components/AmbientEffects';
import { getBookTitle } from './utils/bookTitles';
import { bibleData } from './data/bibleData';
import SearchModal from './components/SearchModal';
import { useState, useEffect } from 'react';
import Header from './components/Header';
import BibleReader from './components/BibleReader';
import BookModal from './components/BookModal';
import ChapterModal from './components/ChapterModal';
import { saveSetting, loadSetting } from './utils/storage';
import Toolbar from './components/Toolbar';
import { getSeason } from './utils/seasons';
import Footer from './components/Footer';
import {
    getPreviousChapter,
    getNextChapter,
    getChapterLabel
} from './utils/chapterNavigation';


const fontSizes = [16, 20, 24, 28];

function App() {

    // STATE VARIABLES
    const season = getSeason();
    const [showLandingPage, setShowLandingPage] = useState(true);

const [selectedTestament, setSelectedTestament] = useState(null);
const [pendingBook, setPendingBook] = useState(null);
    const [selectedBook, setSelectedBook] = useState(() => {

        const saved = loadSetting('selectedBook', 'Mark');

        return bibleData[saved] ? saved : 'Mark';

    });
    const [chapterIndex, setChapterIndex] = useState(() => {

        const saved = loadSetting('chapterIndex', 0);

        return Number.isInteger(saved) &&
            saved >= 0 &&
            saved < bibleData[selectedBook].chapters.length
            ? saved
            : 0;

    });

    const [paragraphMode, setParagraphMode] = useState(
        () => loadSetting('paragraphMode', false)
    );

    const [fontSizeIndex, setFontSizeIndex] = useState(() => {

        const saved = loadSetting('fontSizeIndex', 0);

        return Number.isInteger(saved) &&
            saved >= 0 &&
            saved < fontSizes.length
            ? saved
            : 0;

    });

    const [darkMode, setDarkMode] = useState(
        () => loadSetting('darkMode', true)
    );



    const [bookModalOpen, setBookModalOpen] = useState(false);

    const [chapterModalOpen, setChapterModalOpen] = useState(false);

    const [showSearchModal, setShowSearchModal] = useState(false);

    const [targetVerse, setTargetVerse] = useState(null);

    // CURRENT CHAPTER

    const currentBook = bibleData[selectedBook];

    const chapter = currentBook.chapters[chapterIndex];

    const previousChapter = getPreviousChapter(
        selectedBook,
        chapterIndex
    );
    
    const nextChapter = getNextChapter(
        selectedBook,
        chapterIndex
    );

    // SAVE READER PREFERENCES

    useEffect(() => {

        saveSetting('selectedBook', selectedBook);

        saveSetting('chapterIndex', chapterIndex);

        saveSetting('paragraphMode', paragraphMode);

        saveSetting('fontSizeIndex', fontSizeIndex);

        saveSetting('darkMode', darkMode);

    }, [
        selectedBook,
        chapterIndex,
        paragraphMode,
        fontSizeIndex,
        darkMode
    ]);

    // SCROLL TO SELECTED VERSE

    useEffect(() => {

        if (targetVerse === null) {
            return;
        }

        const timer = setTimeout(() => {

            const verseElement = document.getElementById(
                `verse-${targetVerse}`
            );

            if (verseElement) {

                verseElement.scrollIntoView({
                    behavior: 'smooth',
                    block: 'center'
                });

                // Highlight selected verse
                verseElement.classList.add('verse-highlight');

                // Remove highlight after 3 seconds
                setTimeout(() => {
                    verseElement.classList.remove('verse-highlight');
                }, 10000);

                setTargetVerse(null);

            }

        }, 200);

        return () => clearTimeout(timer);

    }, [targetVerse, chapterIndex, selectedBook]);
    // SEASONAL BACKGROUND



    // EVENT HANDLER FUNCTIONS

    function handleTestamentSelect(testament) {

        setSelectedTestament(testament);
    
        setBookModalOpen(true);
    
    }

    function handleLandingBookSelect(book) {

        if (!bibleData[book]) {
            return;
        }
    
        setPendingBook(book);
    
        setBookModalOpen(false);
    
        setChapterModalOpen(true);
    
    }

    function handleLandingChapterSelect(index) {

        if (!pendingBook || !bibleData[pendingBook]) {
            return;
        }
    
        if (
            !Number.isInteger(index) ||
            index < 0 ||
            index >= bibleData[pendingBook].chapters.length
        ) {
            return;
        }
    
        setSelectedBook(pendingBook);
    
        setChapterIndex(index);
    
        setTargetVerse(null);
    
        setPendingBook(null);
    
        setChapterModalOpen(false);
    
        setSelectedTestament(null);
    
        setShowLandingPage(false);
    
    }

    function handleLandingChapterClose() {

        setChapterModalOpen(false);
    
        setPendingBook(null);
    
    }
    
    function handleContinueReading() {

        setBookModalOpen(false);
    
        setChapterModalOpen(false);
    
        setPendingBook(null);
    
        setSelectedTestament(null);
    
        setShowLandingPage(false);
    
    }
    
    function handleGoHome() {

        setBookModalOpen(false);
    
        setChapterModalOpen(false);
    
        setShowSearchModal(false);
    
        setTargetVerse(null);
    
        setSelectedTestament(null);
    
        setPendingBook(null);
    
        setShowLandingPage(true);
    
    }


    function changeFontSize() {

        setFontSizeIndex(
            (fontSizeIndex + 1) % fontSizes.length
        );

    }

    function handleBookSelect(book) {

        if (!bibleData[book]) {
            return;
        }

        setSelectedBook(book);

        setChapterIndex(0);

        setTargetVerse(null);

        setBookModalOpen(false);

    }

    function handleChapterSelect(index) {

        setChapterIndex(index);
    
        setTargetVerse(null);
    
        setChapterModalOpen(false);
    
    }

    function handleChapterNavigation(destination) {

        if (!destination) {
            return;
        }
    
        setSelectedBook(destination.book);
    
        setChapterIndex(destination.chapterIndex);
    
        setTargetVerse(null);
    
    }

    function handleSearchSelect(result) {

        const book = bibleData[result.book];

        if (!book) {
            return;
        }

        const newChapterIndex = book.chapters.findIndex(
            (chapter) => chapter.chapter === result.chapter
        );

        if (newChapterIndex === -1) {
            return;
        }

        setSelectedBook(result.book);

        setChapterIndex(newChapterIndex);

        setTargetVerse(result.verse);

        setShowSearchModal(false);

    }

// LANDING PAGE

// LANDING PAGE

if (showLandingPage) {

    return (

        <>

            <LandingPage
                darkMode={darkMode}
                season={season}
                onSelectTestament={handleTestamentSelect}
                onContinueReading={handleContinueReading}
                onToggleDarkMode={() => setDarkMode(!darkMode)}
            />

            {/* LANDING PAGE BOOK MODAL */}

            {bookModalOpen && (

                <BookModal
                    initialTestament={selectedTestament || 'new'}
                    onClose={() => setBookModalOpen(false)}
                    onSelectBook={handleLandingBookSelect}
                />

            )}

            {/* LANDING PAGE CHAPTER MODAL */}

            {chapterModalOpen && pendingBook && (

                <ChapterModal
                    book={pendingBook}
                    chapters={bibleData[pendingBook].chapters}
                    chapterIndex={-1}
                    onSelectChapter={handleLandingChapterSelect}
                    onClose={handleLandingChapterClose}
                />

            )}

        </>

    );

}


    // USER INTERFACE

    return (

        <div
            className={`bible-container ${darkMode ? 'dark-mode' : 'light-mode'}`}
            style={{
                '--seasonal-background':
                    `url("${import.meta.env.BASE_URL}images/${season}.jpg")`
            }}
            
        >
            <AmbientEffects />

            <div className="bible-header">

                <Header />

                <Toolbar
                    paragraphMode={paragraphMode}
                    darkMode={darkMode}
                    fontSize={fontSizes[fontSizeIndex]}
                    onGoHome={handleGoHome}

                    onOpenBooks={() => setBookModalOpen(true)}

                    onOpenChapters={() => setChapterModalOpen(true)}

                    onToggleParagraph={() => setParagraphMode(!paragraphMode)}

                    onChangeFontSize={changeFontSize}

                    onToggleDarkMode={() => setDarkMode(!darkMode)}

                    onOpenSearch={() => setShowSearchModal(true)}
                />


                <h2>{getBookTitle(selectedBook)}</h2>

                <h3>Chapter {chapter.chapter}</h3>

            </div>



            {/* SCRIPTURE READER */}

            <BibleReader
                key={`${selectedBook}-${chapterIndex}`}
                chapter={chapter}
                paragraphMode={paragraphMode}
                fontSize={fontSizes[fontSizeIndex]}
            />

<Footer
    previousLabel={getChapterLabel(previousChapter)}
    nextLabel={getChapterLabel(nextChapter)}
    onPrevious={() =>
        handleChapterNavigation(previousChapter)
    }
    onNext={() =>
        handleChapterNavigation(nextChapter)
    }
/>


            {/* BOOK SELECTION MODAL */}

            {bookModalOpen && (

                <BookModal
                    onClose={() => setBookModalOpen(false)}
                    onSelectBook={handleBookSelect}
                />

            )}


            {/* CHAPTER SELECTION MODAL */}

            {chapterModalOpen && (

                <ChapterModal
                    book={selectedBook}
                    chapters={currentBook.chapters}
                    chapterIndex={chapterIndex}
                    onSelectChapter={handleChapterSelect}
                    onClose={() => setChapterModalOpen(false)}
                />

            )}


            {/* SEARCH MODAL */}

            {showSearchModal && (

                <SearchModal
                    onClose={() => setShowSearchModal(false)}
                    onSelect={handleSearchSelect}
                />

            )}

        </div>

    );

}

export default App;