import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faSun, faMoon } from '@fortawesome/free-solid-svg-icons';
import './LandingPage.css';

function LandingPage({
    onSelectTestament,
    onContinueReading,
    onToggleDarkMode,
    darkMode = true,
    season
}) {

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

                <div className="rose-landing-scripture">

                    <p>
                        Thy word is a lamp unto my feet,
                        and a light unto my path.
                    </p>

                    <span>Psalm 119:105</span>

                </div>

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

                </div>

                <footer className="rose-landing-footer">
                    Rose Bible • King James Version
                </footer>

            </div>

        </main>

    );

}

export default LandingPage;