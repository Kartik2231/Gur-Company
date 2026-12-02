import rotatearrow from '../assets/rotate-arrow.png'
import arrow from '../assets/arrow.png'
import giftrap from '../assets/gift-rap.jpeg'
function GiftSet() {
    return (
        <main>
            <section className="GiftBanner">
                <div className="container">
                    <div className="content">

                        <div class="breadcrumb"><p><a href="/" data-discover="true">Home</a><svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="9 18 15 12 9 6"></polyline></svg><span>Gift Set</span></p></div>

                        <div className='tagline'>
                            <hr />
                            <p className="eyebrow-text">THE PERFECT GIFT</p>
                        </div>
                        <h1>Thoughtful Gift Sets</h1>
                        <p>Celebrate every special moment with the rich, chemical-free sweetness of pure jaggery. Our curated gift sets blend traditional taste with wellness, making them an ideal gift for anyone.</p>

                        <div className="gift-set-btn">
                            <a href="#">Explore Gift Sets</a>
                            <img src={arrow} alt="" />
                        </div>
                    </div>
                </div>
            </section>

            {/* delivery gur products */}
            <section className="all-india-delivery">
                <div className="container">
                    <div className="icon-box">
                        <svg xmlns="http://w3.org" width="32" height="32" viewBox="0 0 24 24" fill="#7C3C1A">
                            <path d="M20 7h-2.18A3 3 0 0 0 15 3a2.99 2.99 0 0 0-3 2.09A2.99 2.99 0 0 0 9 3a3 3 0 0 0-2.82 4H4a2 2 0 0 0-2 2v3h9V7h2v5h9V9a2 2 0 0 0-2-2zM9 5a1 1 0 0 1 1 1v1H9a1 1 0 0 1 0-2zm6 2h-1V6a1 1 0 0 1 2 0 1 1 0 0 1-1 1zM3 14v6a2 2 0 0 0 2 2h6v-8H3zm10 0v8h6a2 2 0 0 0 2-2v-6h-8z" />
                        </svg>

                        <h3>Perfect for <br /> Every Ocassion</h3>
                    </div>

                    <div className="icon-box">
                        <svg xmlns="http://w3.org" width="32" height="32" viewBox="0 0 24 24" fill="#7C3C1A">
                            <path d="M20 7h-2.18A3 3 0 0 0 15 3a2.99 2.99 0 0 0-3 2.09A2.99 2.99 0 0 0 9 3a3 3 0 0 0-2.82 4H4a2 2 0 0 0-2 2v3h9V7h2v5h9V9a2 2 0 0 0-2-2zM9 5a1 1 0 0 1 1 1v1H9a1 1 0 0 1 0-2zm6 2h-1V6a1 1 0 0 1 2 0 1 1 0 0 1-1 1zM3 14v6a2 2 0 0 0 2 2h6v-8H3zm10 0v8h6a2 2 0 0 0 2-2v-6h-8z" />
                        </svg>

                        <h3>Perfect for <br /> Every Ocassion</h3>
                    </div>

                    <div className="icon-box">
                        <svg xmlns="http://w3.org" width="32" height="32" viewBox="0 0 24 24" fill="#7C3C1A">
                            <path d="M20 7h-2.18A3 3 0 0 0 15 3a2.99 2.99 0 0 0-3 2.09A2.99 2.99 0 0 0 9 3a3 3 0 0 0-2.82 4H4a2 2 0 0 0-2 2v3h9V7h2v5h9V9a2 2 0 0 0-2-2zM9 5a1 1 0 0 1 1 1v1H9a1 1 0 0 1 0-2zm6 2h-1V6a1 1 0 0 1 2 0 1 1 0 0 1-1 1zM3 14v6a2 2 0 0 0 2 2h6v-8H3zm10 0v8h6a2 2 0 0 0 2-2v-6h-8z" />
                        </svg>

                        <h3>Perfect for <br /> Every Ocassion</h3>
                    </div>

                    <div className="icon-box">
                        <svg xmlns="http://w3.org" width="32" height="32" viewBox="0 0 24 24" fill="#7C3C1A">
                            <path d="M20 7h-2.18A3 3 0 0 0 15 3a2.99 2.99 0 0 0-3 2.09A2.99 2.99 0 0 0 9 3a3 3 0 0 0-2.82 4H4a2 2 0 0 0-2 2v3h9V7h2v5h9V9a2 2 0 0 0-2-2zM9 5a1 1 0 0 1 1 1v1H9a1 1 0 0 1 0-2zm6 2h-1V6a1 1 0 0 1 2 0 1 1 0 0 1-1 1zM3 14v6a2 2 0 0 0 2 2h6v-8H3zm10 0v8h6a2 2 0 0 0 2-2v-6h-8z" />
                        </svg>

                        <h3>Perfect for <br /> Every Ocassion</h3>
                    </div>
                </div>
            </section>

        </main>
    )
}

export default GiftSet;