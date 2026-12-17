
import { useState } from 'react'

function MyReviews({ reviews, setReviews, openReview }) {
    const [activeTab, setActiveTab] = useState("All")
    const [showSearch, setShowSearch] = useState(false)
    const [search, setSearch] = useState("")
    const [mediaResults, setMediaResults] = useState([])
    const [loading, setLoading] = useState(false)

    // Search for media based on the selected tab
    async function searchMedia() {
        if (search.trim() === "") {
            return
        }

        setLoading(true)
        setMediaResults([])

        try {
            let results = []

            // Google Books API
            if (activeTab === "Books") {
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

            // TMDB API
            else {
                let type = "movie"

                if (activeTab === "TV Shows") {
                    type = "tv"
                }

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

    // Delete review
    function deleteReview(id, type) {
        setReviews((previousReviews) =>
            previousReviews.filter(
                (review) => review.id !== id || review.type !== type
            )
        )
    }

    // Filter reviews based on selected tab
    const filteredReviews = reviews.filter((review) => {
        if (activeTab === "All") {
            return true
        }

        if (activeTab === "Movies") {
            return review.type === "Movie"
        }

        if (activeTab === "TV Shows") {
            return review.type === "TV Show"
        }

        if (activeTab === "Books") {
            return review.type === "Book"
        }

        return false
    })

    // Change tabs
    function changeTab(tab) {
        setActiveTab(tab)
        setShowSearch(false)
        setSearch("")
        setMediaResults([])
    }

    return (
        <div>
            <h2>My Reviews</h2>

            {/* Media tabs */}
            <div className="list-tabs">
                <button
                    className={activeTab === "All" ? "active" : ""}
                    onClick={() => changeTab("All")}
                >
                    All
                </button>
                <button
                    className={activeTab === "Movies" ? "active" : ""}
                    onClick={() => changeTab("Movies")}
                >
                    Movies
                </button>

                <button
                    className={activeTab === "TV Shows" ? "active" : ""}
                    onClick={() => changeTab("TV Shows")}
                >
                    TV Shows
                </button>

                <button
                    className={activeTab === "Books" ? "active" : ""}
                    onClick={() => changeTab("Books")}
                >
                    Books
                </button>
            </div>

            {/* Add Review button */}
            <button onClick={() => {
                setShowSearch(!showSearch)
                setSearch("")
                setMediaResults([])
            }}>
                + Add Review
            </button>

            {/* Search section */}
            {showSearch && (
                <div className="review-search">
                    <h3>Find {activeTab} to Review</h3>

                    <input
                        type="text"
                        placeholder={`Search for ${activeTab.toLowerCase()}...`}
                        value={search}
                        onChange={(event) => setSearch(event.target.value)}
                    />

                    <button onClick={searchMedia}>
                        Search
                    </button>

                    <button onClick={() => {
                        setShowSearch(false)
                        setMediaResults([])
                    }}>
                        Cancel
                    </button>

                    {loading && <p>Searching...</p>}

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

                                {media.author && (
                                    <p>Author: {media.author}</p>
                                )}

                                <p>{media.year}</p>

                                <button onClick={() => {
                                    setShowSearch(false)
                                    setMediaResults([])
                                    openReview(media)
                                }}>
                                    Write a Review
                                </button>
                            </div>
                        ))}
                    </div>
                </div>
            )}

            {/* Reviews */}
            <h3>{activeTab} Reviews</h3>

            {filteredReviews.length > 0 ? (
                <div className="media-grid">
                    {filteredReviews.map((review) => (
                        <div
                            className="media-card"
                            key={`${review.type}-${review.id}`}
                        >
                            {review.image && (
                                <img src={review.image} alt={review.title} />
                            )}

                            <h3>{review.title}</h3>

                            {review.author && (
                                <p>Author: {review.author}</p>
                            )}

                            <p>{review.type}</p>
                            <p>Rating: {review.rating}/5</p>
                            <p>{review.reviewText}</p>

                            <button onClick={() => openReview(review)}>
                                Edit Review
                            </button>

                            <button onClick={() => deleteReview(review.id, review.type)}>
                                Delete Review
                            </button>
                        </div>
                    ))}
                </div>
            ) : (
                <p>
                {activeTab === "All"
                    ? "You haven't written any reviews yet."
                    : `You haven't written any ${activeTab.toLowerCase()} reviews yet.`}
            </p>
            )}
        </div>
    )
}

export default MyReviews
