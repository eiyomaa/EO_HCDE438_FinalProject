
import { useState } from 'react'

function Explore({ setMyList }) {
    const [category, setCategory] = useState("Movies")
    const [search, setSearch] = useState("")
    const [mediaResults, setMediaResults] = useState([])
    const [loading, setLoading] = useState(false)

    async function searchMedia(event) {
        event.preventDefault()

        if (search.trim() === "") {
            return
        }

        setLoading(true)
        setMediaResults([])

        try {
            let results = []

            if (category === "Books") {
                const response = await fetch(
                    `https://www.googleapis.com/books/v1/volumes?q=${encodeURIComponent(search)}&maxResults=20&key=${import.meta.env.VITE_GOOGLE_BOOKS_API_KEY}`
                )

                const data = await response.json()

                if (!response.ok) {
                    throw new Error(
                        data.error?.message || "Google Books search failed"
                    )
                }

                results = (data.items || []).map((item) => {
                    const book = item.volumeInfo

                    return {
                        id: item.id,
                        title: book.title || "Untitled",
                        author: book.authors
                            ? book.authors.join(", ")
                            : "Unknown author",
                        description: book.description || "No description available.",
                        image: book.imageLinks?.thumbnail
                            ? book.imageLinks.thumbnail.replace("http:", "https:")
                            : "",
                        year: book.publishedDate
                            ? book.publishedDate.slice(0, 4)
                            : "",
                        type: "Book"
                    }
                })
            }

            else {
                const type = category === "Movies" ? "movie" : "tv"

                const response = await fetch(
                    `https://api.themoviedb.org/3/search/${type}?query=${encodeURIComponent(search)}`,
                    {
                        headers: {
                            Authorization: `Bearer ${import.meta.env.VITE_TMDB_API_TOKEN}`,
                            accept: "application/json"
                        }
                    }
                )

                const data = await response.json()

                if (!response.ok) {
                    throw new Error(
                        data.status_message || "TMDB search failed"
                    )
                }

                results = data.results.map((item) => ({
                    id: item.id,
                    title: item.title || item.name,
                    description: item.overview,
                    image: item.poster_path
                        ? `https://image.tmdb.org/t/p/w500${item.poster_path}`
                        : "",
                    year: (
                        item.release_date ||
                        item.first_air_date ||
                        ""
                    ).slice(0, 4),
                    type: type === "movie" ? "Movie" : "TV Show"
                }))
            }

            setMediaResults(results)

            if (results.length === 0) {
                alert("No results found. Try another search.")
            }

        } catch (error) {
            console.error("Search error:", error)
            alert(error.message || "Unable to search. Please try again.")
        } finally {
            setLoading(false)
        }
    }

    function addToList(media, status) {
        setMyList((previousList) => {
            const alreadySaved = previousList.some(
                (item) => item.id === media.id && item.type === media.type
            )

            if (alreadySaved) {
                return previousList.map((item) => {
                    if (item.id === media.id && item.type === media.type) {
                        return { ...item, status: status }
                    } else {
                        return item
                    }
                })
            } else {
                return [
                    ...previousList,
                    { ...media, status: status }
                ]
            }
        })
    }

    return (
        <div>
            <h2>Explore Media</h2>

            {/* Search */}
            <form className="explore-search-form" onSubmit={searchMedia}>
                <select
                    value={category}
                    onChange={(event) => {
                        setCategory(event.target.value)
                        setMediaResults([])
                    }}
                >
                    <option>Movies</option>
                    <option>TV Shows</option>
                    <option>Books</option>
                </select>

                <input
                    type="text"
                    placeholder="Search for movies, shows, or books..."
                    value={search}
                    onChange={(event) => setSearch(event.target.value)}
                />

                <button type="submit" disabled={loading}>
                    {loading ? "Searching..." : "Search"}
                </button>
            </form>

            {loading && <p>Searching...</p>}

            {/* Search Results */}
            <div className="media-grid">
                {mediaResults.map((media) => (
                    <div
                        className="media-card"
                        key={`${media.type}-${media.id}`}
                    >
                        {media.image && (
                            <img src={media.image} alt={media.title} />
                        )}

                        <h3>{media.title}</h3>

                        <p className="media-type">{media.type}</p>

                        {media.author && (
                            <p>By {media.author}</p>
                        )}

                        <p>{media.year}</p>

                        <p>{media.description}</p>

                        {/* Add to My List */}
                        <div className="media-buttons">
                            {media.type === "Book" ? (
                                <>
                                    <button
                                        onClick={() => addToList(media, "Want to Read")}
                                    >
                                        + Want to Read
                                    </button>

                                    <button
                                        onClick={() => addToList(media, "Currently Reading")}
                                    >
                                        + Currently Reading
                                    </button>

                                    <button
                                        onClick={() => addToList(media, "Read")}
                                    >
                                        + Read
                                    </button>
                                </>
                            ) : (
                                <>
                                    <button
                                        onClick={() => addToList(media, "Want to Watch")}
                                    >
                                        + Add to Watchlist
                                    </button>

                                    <button
                                        onClick={() => addToList(media, "Currently Watching")}
                                    >
                                        + Currently Watching
                                    </button>

                                    <button
                                        onClick={() => addToList(media, "Watched")}
                                    >
                                        + Add to Watched
                                    </button>
                                </>
                            )}
                        </div>
                    </div>
                ))}
            </div>
        </div>
    )
}

export default Explore
