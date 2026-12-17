
import homeImage from '../assets/438homeimg.png'

function Home({ setPage }) {
    return (
        <div className="home">

            {/* Welcome section */}
            <div className="home-header">
                <div className="home-intro">
                    <h1>Welcome to Media Tracker!</h1>

                    <p>
                        Keep track of your favorite movies, TV shows, and books
                        all in one place. Discover new media, organize your
                        collection, and share your thoughts through reviews!
                    </p>
                </div>

                <img src={homeImage} alt="Media Tracker" />
            </div>

            {/* Website navigation */}
            <div className="home-sections">
                <h2>Explore Your Media</h2>

                {/* Navigation buttons and descriptions */}
                <div className="home-section-grid">

                    {/* Explore */}
                    <div className="home-section">
                        <button onClick={() => setPage("Explore")}>
                            Explore
                        </button>

                        <p>
                            Discover new movies, TV shows, and books.
                            Search for your favorite media and add them
                            to your list.
                        </p>
                    </div>

                    {/* My List */}
                    <div className="home-section">
                        <button onClick={() => setPage("My List")}>
                            My List
                        </button>

                        <p>
                            Keep track of the media you want to watch or read,
                            what you're currently enjoying, and what you've
                            already finished.
                        </p>
                    </div>

                    {/* My Reviews */}
                    <div className="home-section">
                        <button onClick={() => setPage("My Reviews")}>
                            My Reviews
                        </button>

                        <p>
                            Write and manage reviews for your favorite movies,
                            TV shows, and books. Keep track of your ratings
                            and thoughts.
                        </p>
                    </div>

                </div>
            </div>

        </div>
    )
}

export default Home
