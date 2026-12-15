import { useState } from 'react';
import { searchBible } from '../utils/searchBible';

export default function SearchModal({ onClose, onSelect }) {

    const [query, setQuery] = useState('');

    const [results, setResults] = useState([]);

    const [hasSearched, setHasSearched] = useState(false);

    function handleSearch(event) {

        event.preventDefault();

        if (!query.trim()) {
            return;
        }

        const matches = searchBible(query);

        setResults(matches);

        setHasSearched(true);

    }

    return (

        <div className="search-modal-overlay">

            <div className="search-modal">

                <div className="search-modal-header">

                    <h2>Search Scripture</h2>

                    <button onClick={onClose}>
                        ×
                    </button>

                </div>

                <form onSubmit={handleSearch}>

                    <input
                        type="text"
                        placeholder="Search words or scripture..."
                        value={query}
                        onChange={(event) => setQuery(event.target.value)}
                    />

                    <button type="submit">
                        Search
                    </button>

                </form>

                {hasSearched && (
                    <p>{results.length} matching scriptures</p>
                )}

                <div className="search-results">

                    {results.map((result) => (

                        <button
                            type="button"
                            className="search-result"
                            key={`${result.book}-${result.chapter}-${result.verse}`}
                            onClick={() => onSelect(result)}
                        >

                            <strong>
                                {result.book} {result.chapter}:{result.verse}
                            </strong>

                            <p>{result.text}</p>

                        </button>

                    ))}

                </div>

            </div>

        </div>

    );

}
