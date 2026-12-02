import { Link } from "react-router-dom";
import { useAuth, useRequireLogin } from "../context/AuthContext";
import arrow from '../assets/arrow.png'
import gurimage from '../assets/gur-image.jpeg'
import rotatearrow from '../assets/rotate-arrow.png'
import gur from '../assets/gur.jpeg'
import freshgurpowder from '../assets/freshgur-powder.jpeg'
import healthygur from '../assets/healthy-gur.jpeg'
import freshgursyrup from '../assets/freshgur-syrup.jpeg';
import jaggeryBlocks from "../assets/gur.jpeg";
import jaggeryPowder from "../assets/gur-powder.jpeg";
import jaggeryCubes from "../assets/fresh-gur.jpeg";
import blocksGalleryImage from "../assets/gur-frame.jpeg";
import blocksFieldImage from "../assets/image_52c69e5e.jpeg";
import powderGalleryImage from "../assets/image_f5dbc933.jpeg";
export const gurProducts = [
    { id: "gur-life-blocks", price: 149, name: "Jaggery Blocks", description: "Rustic jaggery brings molasses-like depth to traditional sweets and slow-cooked sauces. Crumble a little in for a rounded finish.", image: jaggeryBlocks, images: [jaggeryBlocks, blocksGalleryImage, blocksFieldImage], price: 0 },
    { id: "gur-life-powder", price: 199, name: "Jaggery Powder", description: "This fine jaggery dissolves in warm milk and adds a caramel note to puddings. Sprinkle a little over oats or fruit before serving.", image: jaggeryPowder, images: [jaggeryPowder, powderGalleryImage], price: 0 },
    { id: "gur-life-cubes", price: 159, name: "Jaggery Cubes", description: "Small jaggery cubes are easy to portion for lunch boxes, travel or a cup of chai. Enjoy their mellow cane flavour whenever a little sweetness fits.", image: jaggeryCubes, price: 0 },
    { id: "gur-life-syrup", price: 219, name: "Liquid Jaggery", description: "Flowing liquid jaggery stirs smoothly into drinks, marinades and breakfast toppings. Pour just what you need for a balanced, familiar sweetness.", image: freshgursyrup, price: 0 },
];

function GurLife() {
    const { addToCart, toggleWishlist, wishlist } = useAuth();
    const requireLogin = useRequireLogin();
    const isSaved = product => wishlist.some(item => String(item.id) === String(product.id));
    const renderWishlistButton = product => {
        const saved = isSaved(product);
        return (
            <button
                type="button"
                className={`save-product${saved ? " saved" : ""}`}
                onClick={() => requireLogin(() => toggleWishlist(product))}
                aria-label={saved ? "Remove from wishlist" : "Add to wishlist"}
                aria-pressed={saved}
            >
                {saved ? "♥" : "♡"}
            </button>
        );
    };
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
                        <a href="/shop">Shop Now</a>
                        <img src={arrow} alt="" />
                    </div>
                </div>
            </section>

            {/* nature sweet gift */}
            <section className="nature naturesweet-gift">
                <div className="container">
                    <div className="nature-img">
                        <img src={gurimage} alt="Nature" />
                    </div>
                    <div className="content">
                        <div className="icon-box">
                            <span className="nature-icon-circle">
                                <svg className="nature-icon" xmlns="http://www.w3.org/2000/svg" width="30" height="30" viewBox="0 0 30 30" fill="none" aria-hidden="true">
                                    <path d="M15 25V15M14.5 16.5C10.2 16.5 7 13.3 7 9C11.3 9 14.5 12.2 14.5 16.5ZM15.5 13C15.5 8.7 18.7 5.5 23 5.5C23 9.8 19.8 13 15.5 13ZM10 25H20" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">
                                    </path>
                                </svg>
                            </span>
                            <p>About Gur Life</p>
                        </div>
                        <h2>Nature’s Sweet Gift</h2>
                        <p>Gur Life brings you pure, chemical-free jaggery, made from fresh sugarcane. Packed with essential nutrients, it's a natural sweetener that boosts energy, supports digestion and promotes overall well-being.</p>

                        <div className="learnmore-btn">
                            <Link to="/about">Learn More</Link>
                            <img src={rotatearrow} alt="" />
                        </div>
                    </div>
                </div>
            </section>

            {/* gur-life-benefits  */}
            {/* gur-life-benefits */}
            <section className="gur-life-benefits">
                <div className="container">

                    {/* Rich in Minerals */}
                    <div className="icon-box">
                        <svg width="64" height="64" viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
                            <path d="M32 56C12 42 4 32 4 21C4 12 10 7 18 7C24 7 29 10 32 15C35 10 40 7 46 7C54 7 60 12 60 21C60 32 52 42 32 56Z" fill="#AE683C" />
                            <path d="M8 30H21L26 22L33 40L38 28L41 30H56" stroke="#fff" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
                        </svg>
                        <p>Rich in Minerals</p>
                    </div>

                    {/* Boost Immunity */}
                    <div className="icon-box">
                        <svg width="64" height="64" viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
                            <path d="M32 4C38 8 46 10 54 10V30C54 44 46 54 32 60C18 54 10 44 10 30V10C18 10 26 8 32 4Z" fill="#AE683C" />
                            <path d="M22 31L29 38L42 24" stroke="#fff" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" />
                        </svg>
                        <p>Boost Immunity</p>
                    </div>

                    {/* Improve Digestion */}
                    <div className="icon-box">
                        <svg width="64" height="64" viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
                            <path d="M20 4H30V14C30 19 34 21 42 23C52 26 58 34 56 44C54 55 44 61 32 60C18 59 8 52 8 42C8 35 13 31 18 31C20 31 20 28 20 25V4Z" fill="#AE683C" />
                            <path d="M22 44C27 50 38 50 43 44" stroke="#fff" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
                        </svg>
                        <p>Improve Digestion</p>
                    </div>

                    {/* 100% Natural & Chemical-Free */}
                    <div className="icon-box">
                        <svg width="64" height="64" viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
                            <path d="M31 60V44" stroke="#AE683C" strokeWidth="4" strokeLinecap="round" />
                            <path d="M30 54C12 54 6 40 8 26C24 26 32 38 30 54Z" fill="#AE683C" />
                            <path d="M32 48C28 26 40 10 58 8C60 28 50 44 32 48Z" fill="#AE683C" />
                            <path d="M27 49C22 42 16 35 12 30" stroke="#fff" strokeWidth="2.5" strokeLinecap="round" />
                            <path d="M35 43C41 34 48 23 54 13" stroke="#fff" strokeWidth="2.5" strokeLinecap="round" />
                        </svg>
                        <p>100% Natural <br /> & Chemical-Free</p>
                    </div>

                </div>
            </section>

            {/* our gur products */}
            <section className="gur-product-container">
                <div className="icon-box">
                    <span className="nature-icon-circle">
                        <svg className="nature-icon" xmlns="http://www.w3.org/2000/svg" width="30" height="30" viewBox="0 0 30 30" fill="#fff4d8" aria-hidden="true">
                            <path d="M15 25V15M14.5 16.5C10.2 16.5 7 13.3 7 9C11.3 9 14.5 12.2 14.5 16.5ZM15.5 13C15.5 8.7 18.7 5.5 23 5.5C23 9.8 19.8 13 15.5 13ZM10 25H20" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">
                            </path>
                        </svg>
                    </span>
                    <p>Our Gur Products</p>
                </div>

                <h2>Pure. Healhy. Delicious</h2>

                <div className="container">
                    <div className="card">
                        <div className="image-box">
                            <div>
                                <Link to="/product/gur-life-blocks"><img src={jaggeryBlocks} alt="Jaggery blocks" /></Link>
                            </div>
                            <div>
                                <h3><Link to="/product/gur-life-blocks">Jaggery Blocks</Link></h3>
                                <p>Pure and natural jaggery <br /> in traditional form.</p>
                                <div className="buy-nowbtn">
                                    <button type="button" onClick={() => requireLogin(() => addToCart(gurProducts[0]))}>Add to Cart</button>
                                    {renderWishlistButton(gurProducts[0])}
                                    <img src={rotatearrow} alt="" />
                                </div>
                            </div>
                        </div>

                    </div>

                    <div className="card">
                        <div className="image-box">
                            <div>
                                <Link to="/product/gur-life-powder"><img src={jaggeryPowder} alt="Jaggery powder" /></Link>
                            </div>
                            <div>
                                <h3><Link to="/product/gur-life-powder">Jaggery Powder</Link></h3>
                                <p>Finely grounded for easy use.</p>
                                <div className="buy-nowbtn">
                                    <button type="button" onClick={() => requireLogin(() => addToCart(gurProducts[1]))}>Add to Cart</button>
                                    {renderWishlistButton(gurProducts[1])}
                                    <img src={rotatearrow} alt="" />
                                </div>
                            </div>
                        </div>

                    </div>

                    <div className="card">
                        <div className="image-box">
                            <div>
                                <Link to="/product/gur-life-cubes"><img src={jaggeryCubes} alt="Jaggery cubes" /></Link>
                            </div>
                            <div>
                                <h3><Link to="/product/gur-life-cubes">Jaggery Cubes</Link></h3>
                                <p>Healthy sweetness <br /> in bite-sized cubes.</p>
                                <div className="buy-nowbtn">
                                    <button type="button" onClick={() => requireLogin(() => addToCart(gurProducts[2]))}>Add to Cart</button>
                                    {renderWishlistButton(gurProducts[2])}
                                    <img src={rotatearrow} alt="" />
                                </div>
                            </div>
                        </div>

                    </div>

                    <div className="card">
                        <div className="image-box">
                            <div>
                                <Link to="/product/gur-life-syrup"><img src={freshgursyrup} alt="Liquid jaggery" /></Link>
                            </div>
                            <div>
                                <h3><Link to="/product/gur-life-syrup">Liquid Jaggery</Link></h3>
                                <p>A healthy sweetener <br /> for everyday use.</p>
                                <div className="buy-nowbtn">
                                    <button type="button" onClick={() => requireLogin(() => addToCart(gurProducts[3]))}>Add to Cart</button>
                                    {renderWishlistButton(gurProducts[3])}
                                    <img src={rotatearrow} alt="" />
                                </div>
                            </div>
                        </div>

                    </div>
                </div>
            </section>

            {/* healthier sweeter */}
            <section class="happier-future healthier-sweeter">
                <div class="container">
                    <h2>Choose Gur Life for a healthier, <br />sweeter tomorrow.<i>from fields to family</i>
                    </h2>
                    <div class="our-journey-btn">
                        <a href="#">Join Our Community</a>
                        <img alt="" src="/src/assets/arrow.png" />
                    </div>
                </div>
            </section>
        </main>
    )
}

export default GurLife;