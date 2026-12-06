
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';

import {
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
    onOpenBooks,
    onOpenChapters,
    onToggleParagraph,
    onChangeFontSize,
    onToggleDarkMode
}) {

    return (

        <div className="reader-toolbar">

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

        </div>

    );

}

export default Toolbar;
