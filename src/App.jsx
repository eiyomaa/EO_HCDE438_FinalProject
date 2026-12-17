
import './App.css'
import { useState, useEffect } from 'react'
import Home from './components/Home'
import Explore from './components/Explore'
import MyList from './components/MyList'
import MyReviews from './components/MyReviews'
import Auth from './components/LoginPage'
import { db, auth } from './firebase'
import { doc, getDoc, setDoc } from 'firebase/firestore'
import { onAuthStateChanged, signOut } from 'firebase/auth'

function App() {
    const [page, setPage] = useState("Login")
    const [user, setUser] = useState(null)

    const [myList, setMyList] = useState([])
    const [reviews, setReviews] = useState([])

    const [selectedMedia, setSelectedMedia] = useState(null)
    const [rating, setRating] = useState(5)
    const [reviewText, setReviewText] = useState("")
    const [authLoading, setAuthLoading] = useState(true)
    const [dataLoaded, setDataLoaded] = useState(false)
    const [canSave, setCanSave] = useState(false)
    const [firebaseError, setFirebaseError] = useState("")

    useEffect(() => {
        let isMounted = true

        const unsubscribe = onAuthStateChanged(auth, async (currentUser) => {
            if (currentUser && currentUser.isAnonymous) {
                await signOut(auth)
                return
            }

            if (!isMounted) {
                return
            }
            if (!currentUser) {
                setUser(null)
                setMyList([])
                setReviews([])
                setPage("Login")
                setDataLoaded(false)
                setCanSave(false)
                setFirebaseError("")
                setAuthLoading(false)
                return
            }
            setUser(currentUser)
            setDataLoaded(false)
            setCanSave(false)
            setFirebaseError("")

            try {
                const userDataRef = doc(
                    db,
                    "users",
                    currentUser.uid,
                    "data",
                    "mediaTracker"
                )

                const document = await getDoc(userDataRef)

                if (!isMounted) {
                    return
                }

                if (document.exists()) {
                    const savedData = document.data()

                    setMyList(savedData.myList || [])
                    setReviews(savedData.reviews || [])
                } else {
                    setMyList([])
                    setReviews([])
                }
                setCanSave(true)
                setPage("Home")

            } catch (error) {
                console.error("Error loading Firebase data:", error)
                setFirebaseError("Unable to load your saved data. Please refresh the page.")
            }

            if (isMounted) {
                setDataLoaded(true)
                setAuthLoading(false)
            }
        })

        return () => {
            isMounted = false
            unsubscribe()
        }
    }, [])

    useEffect(() => {
        async function saveData() {
            if (!user || !dataLoaded || !canSave) {
                return
            }

            try {
                const userDataRef = doc(
                    db,
                    "users",
                    user.uid,
                    "data",
                    "mediaTracker"
                )

                await setDoc(userDataRef, {
                    myList: myList,
                    reviews: reviews
                })

                console.log("Media Tracker data saved!")

            } catch (error) {
                console.error("Error saving Firebase data:", error)
                setFirebaseError("Unable to save your changes.")
            }
        }

        saveData()
    }, [myList, reviews, user, dataLoaded, canSave])

    async function handleLogout() {
        try {
            await signOut(auth)
            setSelectedMedia(null)
            setPage("Login")
        } catch (error) {
            console.error("Logout error:", error)
            setFirebaseError("Unable to log out. Please try again.")
        }
    }

    function openReview(media) {
        const existingReview = reviews.find(
            (review) =>
                review.id === media.id &&
                review.type === media.type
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


    function saveReview(event) {
        event.preventDefault()

        const newReview = {
            id: selectedMedia.id,
            title: selectedMedia.title,
            type: selectedMedia.type,
            image: selectedMedia.image,
            author: selectedMedia.author || "",
            rating: Number(rating),
            reviewText: reviewText
        }

        const existingReview = reviews.some(
            (review) =>
                review.id === selectedMedia.id &&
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

    if (authLoading) {
        return (
            <div className="app">
                <h1>Media Tracker</h1>
                <p>Loading...</p>
            </div>
        )
    }

    if (!user) {
        return (
            <div className="app">
                <h1>Media Tracker</h1>
                <p>Keep track of your favorite movies, TV shows, and books!</p>

                <Auth />
            </div>
        )
    }

    if (!dataLoaded) {
        return (
            <div className="app">
                <h1>Media Tracker</h1>
                <p>Loading your collection...</p>
            </div>
        )
    }

    return (
        <div className="app">
            <h1>Media Tracker</h1>
            <p>Keep track of your favorite movies, TV shows, and books!</p>

            {firebaseError && (
                <p className="auth-error">{firebaseError}</p>
            )}

            {/* Navigation */}
            <nav>
                <button onClick={() => setPage("Home")}>
                    Home
                </button>

                <button onClick={() => setPage("Explore")}>
                    Explore
                </button>

                <button onClick={() => setPage("My List")}>
                    My List
                </button>

                <button onClick={() => setPage("My Reviews")}>
                    My Reviews
                </button>

                <button onClick={handleLogout}>
                    Log Out
                </button>
            </nav>

            {/* Home */}
            {page === "Home" && (
                <Home setPage={setPage} />
            )}

            {/* Explore */}
            {page === "Explore" && (
                <Explore setMyList={setMyList} />
            )}

            {/* My List */}
            {page === "My List" && (
                <MyList
                    myList={myList}
                    setMyList={setMyList}
                    openReview={openReview}
                />
            )}

            {/* My Reviews */}
            {page === "My Reviews" && (
                <MyReviews
                    reviews={reviews}
                    setReviews={setReviews}
                    openReview={openReview}
                />
            )}

            {/* Review Modal */}
            {selectedMedia && (
                <div className="review-modal">
                    <div className="review-form">
                        <h2>Review: {selectedMedia.title}</h2>

                        <form onSubmit={saveReview}>
                            <label>Rating:</label>

                            <select
                                value={rating}
                                onChange={(event) =>
                                    setRating(event.target.value)
                                }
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
                                onChange={(event) =>
                                    setReviewText(event.target.value)
                                }
                                placeholder="Write your thoughts..."
                            />

                            <button type="submit">
                                Save Review
                            </button>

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
