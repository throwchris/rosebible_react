import { createPortal } from 'react-dom';
import { useState, useEffect } from 'react';

import {
    getHebrewStrongs,
    getStrongsLanguage
} from '../utils/strongs';


function StrongsModal({ word, definition, onClose }) {

    // IDENTIFY LANGUAGE

    const language = getStrongsLanguage(word.strongs);

    const isHebrew = language === 'Hebrew';


    // STATE VARIABLES

    const [hebrewEntry, setHebrewEntry] = useState(null);

    const [loading, setLoading] = useState(isHebrew);

    const [error, setError] = useState(null);


    // LOAD HEBREW DEFINITION

    useEffect(() => {

        if (!isHebrew) {
            return;
        }

        let active = true;

        async function loadDefinition() {

            setLoading(true);
            setError(null);
            setHebrewEntry(null);

            try {

                const entry = await getHebrewStrongs(
                    word.strongs
                );

                if (!active) {
                    return;
                }

                if (!entry) {

                    setError('Hebrew definition not found.');

                } else {

                    setHebrewEntry(entry);

                }

            } catch (err) {

                if (active) {

                    setError('Unable to load Hebrew dictionary.');

                    console.error(err);

                }

            } finally {

                if (active) {
                    setLoading(false);
                }

            }

        }

        loadDefinition();

        return () => {
            active = false;
        };

    }, [word.strongs, isHebrew]);


    // PREPARE HEBREW DEFINITIONS

    const hebrewItems = hebrewEntry?.list?.item;

    const hebrewDefinitions = Array.isArray(hebrewItems)
        ? hebrewItems
        : hebrewItems
            ? [hebrewItems]
            : [];


    // PREPARE HEBREW TRANSLATION NOTES

    const hebrewNotes = Array.isArray(hebrewEntry?.note)
        ? hebrewEntry.note
        : hebrewEntry?.note
            ? [hebrewEntry.note]
            : [];

    const hebrewTranslation = hebrewNotes.find(
        (note) => note?.['@_type'] === 'translation'
    );


    // DISPLAY MODAL

    return createPortal(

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

                <p>{language}</p>


                {/* HEBREW DEFINITION */}

                {isHebrew ? (

                    loading ? (

                        <p>Loading Hebrew dictionary...</p>

                    ) : error ? (

                        <p>{error}</p>

                    ) : hebrewEntry ? (

                        <>

                            <h2
                                className="greek-word"
                                lang="he"
                                dir="rtl"
                            >
                                {hebrewEntry.w?.['@_lemma']}
                            </h2>

                            <h3>
                                {hebrewEntry.w?.['@_xlit']}
                            </h3>

                            <p>
                                {hebrewEntry.w?.['@_POS']}
                            </p>

                            <hr />

                            <h4>Definition</h4>

                            {hebrewDefinitions.map(
                                (item, index) => (

                                    <p key={index}>
                                        {typeof item === 'string'
                                            ? item
                                            : item?.['#text'] || ''}
                                    </p>

                                )
                            )}

                            <h4>KJV Definition</h4>

                            <p>
                                {typeof hebrewTranslation?.['#text'] === 'string'
                                    ? hebrewTranslation['#text']
                                    : 'Not available'}
                            </p>

                        </>

                    ) : null

                ) : (

                    /* GREEK DEFINITION */

                    definition ? (

                        <>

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

                        </>

                    ) : (

                        <p>Greek definition not found.</p>

                    )

                )}

            </div>

        </div>,

        document.body

    );

}

export default StrongsModal;