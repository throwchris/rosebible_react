function Footer({
    previousLabel,
    nextLabel,
    onPrevious,
    onNext
}) {

    return (
        <footer className="bible-footer">

            <button
                type="button"
                className="footer-nav-button"
                onClick={onPrevious}
                disabled={!previousLabel}
                aria-label="Previous chapter"
                title={previousLabel || undefined}
            >
                ❮
            </button>

            <button
                type="button"
                className="footer-nav-button"
                onClick={onNext}
                disabled={!nextLabel}
                aria-label="Next chapter"
                title={nextLabel || undefined}
            >
                ❯
            </button>

        </footer>
    );

}

export default Footer;