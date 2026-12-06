
import { createPortal } from 'react-dom';
function StrongsModal({ word, definition, onClose }) {

    return createPortal (
        <div className="modal-overlay" onClick={onClose}>

            <div
                className="strongs-modal"
                role="dialog"
                aria-modal="true"
                aria-label="Strong's Concordance"
                onClick={(e) => e.stopPropagation()}
            >

                <button
                    className="modal-close"
                    onClick={onClose}
                    aria-label="Close"
                >
                    ×
                </button>

                <h2>Strong's Concordance</h2>

                <h3>{word.text} — {word.strongs}</h3>

                <h2 className="greek-word">
                    {definition.lemma}
                </h2>

                <h3>{definition.translit}</h3>

                <hr />

                <h4>Definition</h4>
                <p>{definition.strongs_def}</p>

                <h4>Derivation</h4>
                <p>{definition.derivation}</p>

                <h4>KJV Definition</h4>
                <p>{definition.kjv_def}</p>

            </div>

            </div>,
        document.body
    );
}

export default StrongsModal;
