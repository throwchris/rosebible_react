import { useState } from 'react';
import { createPortal } from 'react-dom';
import { oldTestament, newTestament } from '../data/books';
import { isBookAvailable } from '../data/bookLoader';

function BookModal({
    onClose,
    onSelectBook,
    initialTestament = 'new'
}) {

    const [testament, setTestament] = useState(initialTestament);

    const books = testament === 'old'
        ? oldTestament
        : newTestament;

    return createPortal(

        <div className="modal-overlay" onClick={onClose}>

            <div
                className="book-modal"
                role="dialog"
                aria-modal="true"
                aria-label="Select a Bible book"
                onClick={(e) => e.stopPropagation()}
            >

                <button
                    className="modal-close"
                    onClick={onClose}
                    aria-label="Close"
                >
                    ×
                </button>

                <h2>Select a Book</h2>

                <div className="testament-selector">

                    <button
                        className="toggle-button"
                        aria-pressed={testament === 'old'}
                        onClick={() => setTestament('old')}
                    >
                        Old Testament
                    </button>

                    <button
                        className="toggle-button"
                        aria-pressed={testament === 'new'}
                        onClick={() => setTestament('new')}
                    >
                        New Testament
                    </button>

                </div>

                <div className="book-grid">

                    {books.map((book) => (

                        <button
                            key={book}
                            className="book-button"
                            disabled={!isBookAvailable(book)}
                            onClick={() => onSelectBook(book)}
                        >
                            {book}
                        </button>

                    ))}

                </div>

            </div>

        </div>,

        document.body

    );
}

export default BookModal;
