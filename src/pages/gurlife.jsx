import { Link } from "react-router-dom";
import arrow from '../assets/arrow.png'
import gurimage from '../assets/gur-image.jpeg'
import rotatearrow from '../assets/rotate-arrow.png'
function GurLife() {
    return (
        <main className="editorial-page gur-life">
            <section className="editorial-hero">
                <div className="container">
                    <div className="breadcrumb editorial-breadcrumb">
                        <p>
                            <Link to="/">Home</Link>
                            <svg
                                xmlns="http://www.w3.org/2000/svg"
                                width="16"
                                height="16"
                                viewBox="0 0 24 24"
                                fill="none"
                                stroke="currentColor"
                                strokeWidth="2"
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                aria-hidden="true"
                            >
                                <polyline points="9 18 15 12 9 6" />
                            </svg>
                            <span>Gur Life</span>
                        </p>
                    </div>

                    <h1>Pure Goodness <br />in Every Bite</h1>
                    <p>
                        Discover the goodness of traditional jaggery, <br />
                        made naturally for everyday wellness.
                    </p>

                    <div className="shop-btn">
                        <a href="#">Shop Now</a>
                        <img src={arrow} alt="" />
                    </div>
                </div>
            </section>

            {/* nature sweet gift */}
            <section class="nature naturesweet-gift">
                <div class="container">
                    <div class="nature-img">
                        <img alt="Nature" src={gurimage} />
                    </div>
                    <div class="content">
                        <div class="icon-box">
                            <span class="nature-icon-circle">
                                <svg class="nature-icon" xmlns="http://www.w3.org/2000/svg" width="30" height="30" viewBox="0 0 30 30" fill="none" aria-hidden="true">
                                    <path d="M15 25V15M14.5 16.5C10.2 16.5 7 13.3 7 9C11.3 9 14.5 12.2 14.5 16.5ZM15.5 13C15.5 8.7 18.7 5.5 23 5.5C23 9.8 19.8 13 15.5 13ZM10 25H20" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">
                                    </path>
                                </svg>
                            </span>
                            <p>About Gur Life</p>
                        </div>
                        <h2>Nature’s Sweet Gift</h2>
                        <p>Gur Life brings you pure, chemical-free jaggery, made from fresh sugarcane. Packed with essential nutrients, it's a natural sweetener that boosts energy, supports digestion and promotes overall well-being.</p>

                        <div className="learnmore-btn">
                            <a href="#">Learn More</a>
                            <img src={rotatearrow} alt="" />
                        </div>
                    </div>
                </div>
            </section>

            {/* gur-life-benefits  */}
            <section className="gur-life-benefits">
                <div className="container">
                    <div className="benefit-item">
                        <svg viewBox="0 0 64 64" aria-hidden="true">
                            <path d="M32 54S11 41 11 25a12 12 0 0 1 21-8 12 12 0 0 1 21 8C53 41 32 54 32 54Z" />
                            <path d="M15 32h10l4-9 7 19 5-10h8" />
                        </svg>
                        <p>Rich in Minerals</p>
                    </div>
                    <div className="benefit-item">
                        <svg viewBox="0 0 64 64" aria-hidden="true">
                            <path d="m32 7 20 8v15c0 13-8 22-20 28-12-6-20-15-20-28V15l20-8Z" />
                            <path d="m22 31 7 7 14-15" />
                        </svg>
                        <p>Boosts Immunity</p>
                    </div>
                    <div className="benefit-item">
                        <svg viewBox="0 0 64 64" aria-hidden="true">
                            <path d="M25 9v15c0 5-3 8-8 8s-8 4-8 10c0 10 8 17 20 17 15 0 25-9 25-21 0-7-4-12-11-12s-10-4-10-11V9" />
                            <path d="M17 44c4-4 9-5 13-2s9 2 14-2" />
                        </svg>
                        <p>Improves Digestion</p>
                    </div>
                    <div className="benefit-item">
                        <svg viewBox="0 0 64 64" aria-hidden="true">
                            <path d="M31 55c0-19 8-34 25-45 0 21-8 36-25 45Z" />
                            <path d="M32 55C31 38 23 25 8 17c0 18 7 31 24 38ZM31 55l14-25M31 55 18 32" />
                        </svg>
                        <p>100% Natural &amp; Chemical-Free</p>
                    </div>
                </div>
            </section>
        </main>
    )
}

export default GurLife;