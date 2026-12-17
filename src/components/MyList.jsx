
import { useState } from 'react'

function MyList({ myList, setMyList, openReview }) {
    const [activeTab, setActiveTab] = useState("Movies")
    const [listFilter, setListFilter] = useState("All")

    const statusOptions = {
        Movies: ["Want to Watch", "Currently Watching", "Watched"],
        "TV Shows": ["Want to Watch", "Currently Watching", "Watched"],
        Books: ["Want to Read", "Currently Reading", "Read"]
    }

    const filterLabels = {
        "Want to Watch": "Watchlist",
        "Currently Watching": "Currently Watching",
        "Watched": "Watched",
        "Want to Read": "Want to Read",
        "Currently Reading": "Currently Reading",
        "Read": "Read"
    }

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

    function removeFromList(id, type) {
        setMyList((previousList) =>
            previousList.filter(
                (item) => item.id !== id || item.type !== type
            )
        )
    }

    const tabMedia = myList.filter((media) => {
        if (activeTab === "Movies") {
            return media.type === "Movie"
        } else if (activeTab === "TV Shows") {
            return media.type === "TV Show"
        } else {
            return media.type === "Book"
        }
    })

    const filteredList = tabMedia.filter((media) => {
        if (listFilter === "All") {
            return true
        } else {
            return media.status === listFilter
        }
    })

    function renderMediaCard(media) {
        return (
            <div
                className="media-card"
                key={`${media.type}-${media.id}`}
            >
                {media.image && (
                    <img src={media.image} alt={media.title} />
                )}

                <h3>{media.title}</h3>

                {media.author && (
                    <p>By {media.author}</p>
                )}

                <p className="media-type">{media.type}</p>
                <p>{media.year}</p>
                <p>{media.description}</p>

                <label>Status:</label>

                <select
                    value={media.status}
                    onChange={(event) =>
                        updateStatus(media.id, media.type, event.target.value)
                    }
                >
                    {statusOptions[activeTab].map((status) => (
                        <option key={status} value={status}>
                            {status}
                        </option>
                    ))}
                </select>

                <button onClick={() => openReview(media)}>
                    Write a Review
                </button>

                <button onClick={() => removeFromList(media.id, media.type)}>
                    Remove
                </button>
            </div>
        )
    }

    return (
        <div>
            <h2>My List</h2>

            {/* Media tabs */}
            <div className="list-tabs">
                <button
                    className={activeTab === "Movies" ? "active" : ""}
                    onClick={() => {
                        setActiveTab("Movies")
                        setListFilter("All")
                    }}
                >
                    Movies
                </button>

                <button
                    className={activeTab === "TV Shows" ? "active" : ""}
                    onClick={() => {
                        setActiveTab("TV Shows")
                        setListFilter("All")
                    }}
                >
                    TV Shows
                </button>

                <button
                    className={activeTab === "Books" ? "active" : ""}
                    onClick={() => {
                        setActiveTab("Books")
                        setListFilter("All")
                    }}
                >
                    Books
                </button>
            </div>

            {/* Status filters */}
            <div className="list-filters">
                <button
                    className={listFilter === "All" ? "active" : ""}
                    onClick={() => setListFilter("All")}
                >
                    All
                </button>

                {statusOptions[activeTab].map((status) => (
                    <button
                        key={status}
                        className={listFilter === status ? "active" : ""}
                        onClick={() => setListFilter(status)}
                    >
                        {filterLabels[status]}
                    </button>
                ))}
            </div>

            {/* Media cards */}
            <div className="media-grid">
                {filteredList.map((media) => renderMediaCard(media))}
            </div>

            {/* Empty messages */}
            {tabMedia.length === 0 && (
                <p>
                    You haven't added any {activeTab.toLowerCase()} yet.
                </p>
            )}

            {tabMedia.length > 0 && filteredList.length === 0 && (
                <p>No {activeTab.toLowerCase()} in this category.</p>
            )}
        </div>
    )
}

export default MyList
