
import { createPortal } from 'react-dom';

function ChapterModal({
    book,
    chapters,
    chapterIndex,
    onSelectChapter,
    onClose
}) {

    return createPortal(

        <div className="modal-overlay" onClick={onClose}>

            <div
                className="chapter-modal"
                role="dialog"
                aria-modal="true"
                aria-label="Select chapter"
                onClick={(e) => e.stopPropagation()}
            >

                <button
                    className="modal-close"
                    onClick={onClose}
                    aria-label="Close"
                >
                    ×
                </button>

                <h2>Select Chapter</h2>

                <h3>{book}</h3>

                <div className="chapter-grid">

                    {chapters.map((chapter, index) => (

                        <button
                            key={chapter.chapter}
                            className="chapter-button"
                            aria-pressed={index === chapterIndex}
                            onClick={() => onSelectChapter(index)}
                        >
                            {chapter.chapter}
                        </button>

                    ))}

                </div>

            </div>

        </div>,

        document.body

    );
}

export default ChapterModal;
