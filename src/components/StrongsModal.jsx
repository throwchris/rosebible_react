import { createPortal } from 'react-dom';
import { useState, useEffect } from 'react';

import {
    getGreekStrongs,
    getHebrewStrongs,
    getStrongsLanguage
} from '../utils/strongs';

function StrongsModal({ word, onClose }) {

    const language = getStrongsLanguage(word.strongs);

    const isHebrew = language === 'Hebrew';

    const [loadResult, setLoadResult] = useState(null);

    const loading = loadResult?.code !== word.strongs;

    const entry = loading ? null : loadResult.entry;

    const error = loading ? null : loadResult.error;


    // LOAD STRONG'S DEFINITION

    useEffect(() => {

        let active = true;

        async function loadDefinition() {

            try {

                const definition = isHebrew
                    ? await getHebrewStrongs(word.strongs)
                    : await getGreekStrongs(word.strongs);

                if (active) {

                    setLoadResult({

                        code: word.strongs,

                        entry: definition,

                        error: definition
                            ? null
                            : `${language} definition not found.`

                    });

                }

            } catch (err) {

                if (active) {

                    console.error(err);

                    setLoadResult({

                        code: word.strongs,

                        entry: null,

                        error: `Unable to load ${language} dictionary.`

                    });

                }

            }

        }

        loadDefinition();

        return () => {
            active = false;
        };

    }, [word.strongs, isHebrew, language]);


    // HEBREW DEFINITIONS

    const hebrewItems = entry?.list?.item;

    const hebrewDefinitions = Array.isArray(hebrewItems)
        ? hebrewItems
        : hebrewItems
            ? [hebrewItems]
            : [];


    const hebrewNotes = Array.isArray(entry?.note)
        ? entry.note
        : entry?.note
            ? [entry.note]
            : [];

    const hebrewTranslation = hebrewNotes.find(
        note => note?.['@_type'] === 'translation'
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
                    type="button"
                    className="modal-close"
                    onClick={onClose}
                    aria-label="Close"
                >
                    ×
                </button>

                <h2>Strong's Concordance</h2>

                <h3>{word.text} — {word.strongs}</h3>

                <p>{language}</p>

                {loading ? (

                    <p role="status">
                        Loading {language} dictionary...
                    </p>

                ) : error ? (

                    <p role="alert">{error}</p>

                ) : entry && isHebrew ? (

                    <>

                        <h2
                            className="greek-word"
                            lang="he"
                            dir="rtl"
                        >
                            {entry.w?.['@_lemma']}
                        </h2>

                        <h3>
                            {entry.w?.['@_xlit']}
                        </h3>

                        <p>
                            {entry.w?.['@_POS']}
                        </p>

                        <hr />

                        <h4>Definition</h4>

                        {hebrewDefinitions.map((item, index) => (

                            <p key={index}>
                                {typeof item === 'string'
                                    ? item
                                    : item?.['#text'] || ''}
                            </p>

                        ))}

                        <h4>KJV Definition</h4>

                        <p>
                            {typeof hebrewTranslation?.['#text'] === 'string'
                                ? hebrewTranslation['#text']
                                : 'Not available'}
                        </p>

                    </>

                ) : entry ? (

                    <>

                        <h2 className="greek-word">
                            {entry.lemma}
                        </h2>

                        <h3>{entry.translit}</h3>

                        <hr />

                        <h4>Definition</h4>

                        <p>{entry.strongs_def}</p>

                        <h4>Derivation</h4>

                        <p>{entry.derivation}</p>

                        <h4>KJV Definition</h4>

                        <p>{entry.kjv_def}</p>

                    </>

                ) : null}

            </div>

        </div>,

        document.body

    );

}

export default StrongsModal;