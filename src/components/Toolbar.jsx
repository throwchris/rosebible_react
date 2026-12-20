
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faMagnifyingGlass } from '@fortawesome/free-solid-svg-icons';

import {
    faHouse,
    faBookOpen,
    faListOl,
    faParagraph,
    faTextHeight,
    faSun,
    faMoon
} from '@fortawesome/free-solid-svg-icons';

function Toolbar({
    paragraphMode,
    darkMode,
    fontSize,
    onGoHome,
    onOpenBooks,    onOpenChapters,
    onToggleParagraph,
    onChangeFontSize,
    onToggleDarkMode,
    onOpenSearch
}) {

    return (

        <div className="reader-toolbar">

    {/* HOME BUTTON */}

    <button
        type="button"
        className="toolbar-button"
        onClick={onGoHome}
        title="Home"
        aria-label="Return to Home Page"
    >
        <FontAwesomeIcon icon={faHouse} />
    </button>


    {/* BOOK SELECTION */}

            <button
                className="toolbar-button"
                onClick={onOpenBooks}
                title="Select Book"
                aria-label="Select Book"
            >
                <FontAwesomeIcon icon={faBookOpen} />
            </button>


            {/* CHAPTER SELECTION */}

            <button
                className="toolbar-button"
                onClick={onOpenChapters}
                title="Select Chapter"
                aria-label="Select Chapter"
            >
                <FontAwesomeIcon icon={faListOl} />
            </button>


            {/* PARAGRAPH MODE */}

            <button
                className="toolbar-button"
                onClick={onToggleParagraph}
                aria-pressed={paragraphMode}
                title="Paragraph Mode"
                aria-label="Paragraph Mode"
            >
                <FontAwesomeIcon icon={faParagraph} />
            </button>


            {/* FONT SIZE */}

            <button
                className="toolbar-button"
                onClick={onChangeFontSize}
                title={`Font Size: ${fontSize}px`}
                aria-label={`Change font size. Current size ${fontSize} pixels`}
            >
                <FontAwesomeIcon icon={faTextHeight} />
            </button>


            {/* DARK / LIGHT MODE */}

            <button
                className="toolbar-button"
                onClick={onToggleDarkMode}
                title={darkMode ? 'Light Mode' : 'Dark Mode'}
                aria-label={darkMode ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
            >
                <FontAwesomeIcon
                    icon={darkMode ? faSun : faMoon}
                />
            </button>

            <button
    className="toolbar-button"
    onClick={onOpenSearch}
    title="Search Bible"
    aria-label="Search Bible"
>
    <FontAwesomeIcon icon={faMagnifyingGlass} />
</button>

        </div>

    );

}

export default Toolbar;
