
import SearchModal from './components/SearchModal';
import { useState, useEffect } from 'react';
import Header from './components/Header';
import BibleReader from './components/BibleReader';
import mark from './data/mark.json';
import BookModal from './components/BookModal';
import ChapterModal from './components/ChapterModal';
import { saveSetting, loadSetting } from './utils/storage';
import Toolbar from './components/Toolbar';
import { getSeason } from './utils/seasons';

const fontSizes = [16, 20, 24, 28];

function App() {

    // STATE VARIABLES
    const season = getSeason();
    const [chapterIndex, setChapterIndex] = useState(() => {

        const saved = loadSetting('chapterIndex', 0);

        return Number.isInteger(saved) &&
            saved >= 0 &&
            saved < mark.chapters.length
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

    const [selectedBook, setSelectedBook] = useState('Mark');

    const [bookModalOpen, setBookModalOpen] = useState(false);

    const [chapterModalOpen, setChapterModalOpen] = useState(false);
    
    const [showSearchModal, setShowSearchModal] = useState(false);

    // CURRENT CHAPTER

    const chapter = mark.chapters[chapterIndex];


    // SAVE READER PREFERENCES

    useEffect(() => {

        saveSetting('chapterIndex', chapterIndex);

        saveSetting('paragraphMode', paragraphMode);

        saveSetting('fontSizeIndex', fontSizeIndex);

        saveSetting('darkMode', darkMode);

    }, [
        chapterIndex,
        paragraphMode,
        fontSizeIndex,
        darkMode
    ]);
// SEASONAL BACKGROUND



    // EVENT HANDLER FUNCTIONS

    function changeFontSize() {

        setFontSizeIndex(
            (fontSizeIndex + 1) % fontSizes.length
        );

    }

    function handleBookSelect(book) {

        setSelectedBook(book);

        setChapterIndex(0);

        setBookModalOpen(false);

    }

    function handleChapterSelect(index) {

        setChapterIndex(index);

        setChapterModalOpen(false);

    }

    function handleSearchSelect(result) {

        console.log("Selected scripture:", result);
    
        setShowSearchModal(false);
    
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

            
<div className="bible-header">

<Header />

<Toolbar
    paragraphMode={paragraphMode}
    darkMode={darkMode}
    fontSize={fontSizes[fontSizeIndex]}

    onOpenBooks={() => setBookModalOpen(true)}

    onOpenChapters={() => setChapterModalOpen(true)}

    onToggleParagraph={() => setParagraphMode(!paragraphMode)}

    onChangeFontSize={changeFontSize}

    onToggleDarkMode={() => setDarkMode(!darkMode)}

    onOpenSearch={() => setShowSearchModal(true)}
/>


<h2>The Gospel According to {selectedBook}</h2>

<h3>Chapter {chapter.chapter}</h3>

</div>



            {/* SCRIPTURE READER */}

            <BibleReader
                key={chapterIndex}
                chapter={chapter}
                paragraphMode={paragraphMode}
                fontSize={fontSizes[fontSizeIndex]}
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
    chapters={mark.chapters}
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