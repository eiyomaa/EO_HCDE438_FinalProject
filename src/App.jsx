
import './App.css'
import { useState } from 'react'

function App() {
    const [page, setPage] = useState("Home")
    const [category, setCategory] = useState("Movies")
    const [search, setSearch] = useState("")
    const [mediaResults, setMediaResults] = useState([])
    const [myList, setMyList] = useState([])
    const [reviews, setReviews] = useState([])
    const [loading, setLoading] = useState(false)

    const [selectedMedia, setSelectedMedia] = useState(null)
    const [rating, setRating] = useState(5)
    const [reviewText, setReviewText] = useState("")

    // Search TMDB for movies or TV shows
    async function searchTMDB(searchTerm, type) {
        const response = await fetch(
            `https://api.themoviedb.org/3/search/${type}?query=${encodeURIComponent(searchTerm)}`,
            {
                headers: {
                    Authorization: `Bearer ${import.meta.env.VITE_TMDB_API_TOKEN}`,
                    accept: "application/json"
                }
            }
        )

        const data = await response.json()

        if (!response.ok) {
            throw new Error(data.status_message || "TMDB search failed")
        }

        return data.results.map((item) => ({
            id: item.id,
            title: item.title || item.name,
            description: item.overview,
            image: item.poster_path
                ? `https://image.tmdb.org/t/p/w500${item.poster_path}`
                : "",
            year: (item.release_date || item.first_air_date || "").slice(0, 4),
            type: type === "movie" ? "Movie" : "TV Show",
            language: item.original_language
        }))
    }

    // Search based on selected category
    async function searchMedia(event) {
        event.preventDefault()

        if (search.trim() === "") {
            return
        }

        setLoading(true)
        setMediaResults([])

        try {
            let results = []

            if (category === "Movies") {
                results = await searchTMDB(search, "movie")
            } else {
                results = await searchTMDB(search, "tv")

                if (category === "K-dramas") {
                    results = results.filter(
                        (item) => item.language === "ko"
                    )

                    results = results.map((item) => ({
                        ...item,
                        type: "K-drama"
                    }))
                }
            }

            setMediaResults(results)
        } catch (error) {
            console.log(error)
            alert("Unable to search TMDB. Check your API token.")
        }

        setLoading(false)
    }

function addToList(media, status) {
    const alreadySaved = myList.some(
        (item) => item.id === media.id && item.type === media.type
    )

    if (alreadySaved) {
        setMyList((previousList) =>
            previousList.map((item) => {
                if (item.id === media.id && item.type === media.type) {
                    return { ...item, status: status }
                } else {
                    return item
                }
            })
        )
    } else {
        setMyList((previousList) => [
            ...previousList,
            { ...media, status: status }
        ])
    }
}

// Change media status
function updateStatus(id, type, newStatus) {
    setMyList((previousList) =>
        previousList.map((item) => {
            if (item.id === id && item.type === type) {
                return { ...item, status: newStatus }
            } else {
                return item
            }
        })
    )
}

// Remove media from My List
function removeFromList(id, type) {
    setMyList((previousList) =>
        previousList.filter(
            (item) => item.id !== id || item.type !== type
        )
    )
}

    // Change media status
    function updateStatus(id, newStatus) {
        setMyList((previousList) =>
            previousList.map((item) => {
                if (item.id === id) {
                    return { ...item, status: newStatus }
                } else {
                    return item
                }
            })
        )
    }

    // Remove media from My List
    function removeFromList(id) {
        setMyList((previousList) =>
            previousList.filter((item) => item.id !== id)
        )
    }

    // Open review form
    function openReview(media) {
        const existingReview = reviews.find(
            (review) => review.id === media.id && review.type === media.type
        )

        setSelectedMedia(media)

        if (existingReview) {
            setRating(existingReview.rating)
            setReviewText(existingReview.reviewText)
        } else {
            setRating(5)
            setReviewText("")
        }
    }

    // Save review
    function saveReview(event) {
        event.preventDefault()

        const newReview = {
            id: selectedMedia.id,
            title: selectedMedia.title,
            type: selectedMedia.type,
            image: selectedMedia.image,
            rating: Number(rating),
            reviewText: reviewText
        }

        const existingReview = reviews.some(
            (review) => review.id === selectedMedia.id &&
                review.type === selectedMedia.type
        )

        if (existingReview) {
            setReviews((previousReviews) =>
                previousReviews.map((review) => {
                    if (
                        review.id === selectedMedia.id &&
                        review.type === selectedMedia.type
                    ) {
                        return newReview
                    } else {
                        return review
                    }
                })
            )
        } else {
            setReviews((previousReviews) => [
                ...previousReviews,
                newReview
            ])
        }

        setSelectedMedia(null)
    }

    // Delete review
    function deleteReview(id, type) {
        setReviews((previousReviews) =>
            previousReviews.filter(
                (review) => review.id !== id || review.type !== type
            )
        )
    }

    // Display a media card
    function renderMediaCard(media, location) {
        return (
            <div className="media-card" key={`${media.type}-${media.id}`}>
                {media.image && (
                    <img src={media.image} alt={media.title} />
                )}

                <h3>{media.title}</h3>
                <p className="media-type">{media.type}</p>
                <p>{media.year}</p>
                <p>{media.description}</p>

                {location === "Explore" && (
                    <div className="media-buttons">
                        <button onClick={() => addToList(media, "Want to Watch")}>
                            + Add to Watchlist
                        </button>

                        <button onClick={() => addToList(media, "Watched")}>
                            + Add to Watched
                        </button>
                    </div>
                )}

                {location === "My List" && (
                    <>
                        <label>Status:</label>

                        <select
                            value={media.status}
                            onChange={(event) =>
                                updateStatus(media.id, media.type, event.target.value)
                            }
                        >
                            <option>Want to Watch</option>
                            <option>Currently Watching</option>
                            <option>Watched</option>
                        </select>

                        <button onClick={() => openReview(media)}>
                            Write a Review
                        </button>

                        <button onClick={() => removeFromList(media.id, media.type)}>
                            Remove
                        </button>
                    </>
                )}
            </div>
        )
    }

    return (
        <div className="app">
            <h1>Media Tracker</h1>
            <p>Keep track of your favorite movies and TV shows!</p>

            <nav>
                <button onClick={() => setPage("Home")}>Home</button>
                <button onClick={() => setPage("Explore")}>Explore</button>
                <button onClick={() => setPage("My List")}>My List</button>
                <button onClick={() => setPage("My Reviews")}>My Reviews</button>
            </nav>

            {page === "Home" && (
                <div>
                    <h2>Welcome to Media Tracker!</h2>
                    <p>Discover movies and TV shows and keep track of what you watch.</p>

                    <button onClick={() => setPage("Explore")}>
                        Explore Media
                    </button>
                </div>
            )}

            {page === "Explore" && (
                <div>
                    <h2>Explore Media</h2>

                    <form onSubmit={searchMedia}>
                        <select
                            value={category}
                            onChange={(event) => setCategory(event.target.value)}
                        >
                            <option>Movies</option>
                            <option>TV Shows</option>
                            <option>K-dramas</option>
                        </select>

                        <input
                            type="text"
                            placeholder="Search for movies or shows..."
                            value={search}
                            onChange={(event) => setSearch(event.target.value)}
                        />

                        <button type="submit">Search</button>
                    </form>

                    {loading && <p>Searching...</p>}

                    <div className="media-grid">
                        {mediaResults.map((media) =>
                            renderMediaCard(media, "Explore")
                        )}
                    </div>
                </div>
            )}

            {page === "My List" && (
                <div>
                    <h2>My List</h2>

                    <div className="media-grid">
                        {myList.map((media) =>
                            renderMediaCard(media, "My List")
                        )}
                    </div>

                    {myList.length === 0 && (
                        <p>You haven't added anything yet.</p>
                    )}
                </div>
            )}

            {page === "My Reviews" && (
                <div>
                    <h2>My Reviews</h2>

                    <div className="media-grid">
                        {reviews.map((review) => (
                            <div
                                className="media-card"
                                key={`${review.type}-${review.id}`}
                            >
                                {review.image && (
                                    <img src={review.image} alt={review.title} />
                                )}

                                <h3>{review.title}</h3>
                                <p>{review.type}</p>
                                <p>Rating: {review.rating}/5</p>
                                <p>{review.reviewText}</p>

                                <button onClick={() => openReview(review)}>
                                    Edit Review
                                </button>

                                <button
                                    onClick={() => deleteReview(review.id, review.type)}
                                >
                                    Delete Review
                                </button>
                            </div>
                        ))}
                    </div>

                    {reviews.length === 0 && (
                        <p>You haven't written any reviews yet.</p>
                    )}
                </div>
            )}

            {selectedMedia && (
                <div className="review-modal">
                    <div className="review-form">
                        <h2>Review: {selectedMedia.title}</h2>

                        <form onSubmit={saveReview}>
                            <label>Rating:</label>

                            <select
                                value={rating}
                                onChange={(event) => setRating(event.target.value)}
                            >
                                <option value="1">1 Star</option>
                                <option value="2">2 Stars</option>
                                <option value="3">3 Stars</option>
                                <option value="4">4 Stars</option>
                                <option value="5">5 Stars</option>
                            </select>

                            <label>Your Review:</label>

                            <textarea
                                value={reviewText}
                                onChange={(event) => setReviewText(event.target.value)}
                                placeholder="Write your thoughts..."
                            />

                            <button type="submit">Save Review</button>

                            <button
                                type="button"
                                onClick={() => setSelectedMedia(null)}
                            >
                                Cancel
                            </button>
                        </form>
                    </div>
                </div>
            )}
        </div>
    )
}

export default App
