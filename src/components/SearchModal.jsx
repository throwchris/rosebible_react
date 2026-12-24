import { useState } from 'react';
import { searchBible } from '../utils/searchBible';

export default function SearchModal({ onClose, onSelect }) {

    const [query, setQuery] = useState('');
    const [results, setResults] = useState([]);
    const [hasSearched, setHasSearched] = useState(false);
    const [isSearching, setIsSearching] = useState(false);
    const [error, setError] = useState(null);


    // HANDLE SCRIPTURE SEARCH

    async function handleSearch(event) {

        event.preventDefault();

        if (!query.trim() || isSearching) {
            return;
        }

        setIsSearching(true);
        setHasSearched(false);
        setError(null);
        setResults([]);

        try {

            const matches = await searchBible(query);

            setResults(matches);
            setHasSearched(true);

        } catch (error) {

            console.error(error);

            setError(
                'Unable to search scripture. Please try again.'
            );

        } finally {

            setIsSearching(false);

        }

    }


    // SEARCH MODAL INTERFACE

    return (

        <div className="search-modal-overlay">

            <div className="search-modal">

                <div className="search-modal-header">

                    <h2>Search Scripture</h2>

                    <button
                        type="button"
                        onClick={onClose}
                        aria-label="Close search"
                    >
                        ×
                    </button>

                </div>

                <form onSubmit={handleSearch}>

                    <input
                        type="text"
                        placeholder="Search words or scripture..."
                        value={query}
                        disabled={isSearching}
                        onChange={(event) => setQuery(event.target.value)}
                    />

                    <button
                        type="submit"
                        disabled={isSearching}
                    >
                        {isSearching ? 'Searching...' : 'Search'}
                    </button>

                </form>

                {isSearching && (

                    <p role="status">
                        Searching scripture...
                    </p>

                )}

                {error && (

                    <p role="alert">
                        {error}
                    </p>

                )}

                {hasSearched && (

                    <p>
                        {results.length} matching scriptures
                    </p>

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