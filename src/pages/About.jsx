import aboutbg from '../assets/about-img.png'
import { useEffect, useRef } from "react";
import rotatearrow from '../assets/rotate-arrow.png'
import { Link } from 'react-router-dom';
import Home from './Home';
import arrow from '../assets/arrow.png'
import honey from '../assets/honey-image.png'
import plant from '../assets/Plant.png'
import security from '../assets/security.png'
import heart from '../assets/heart.png'
import group from '../assets/group.png'
import image_b from '../assets/image_b510d670.jpeg'
import birthday from '../assets/image_b3b6ca84.jpeg'
function About() {

    const items = [
        {
            text: '100% natural',
            svg: (
                <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" width="64" height="64">
                    <circle cx="32" cy="32" r="30" fill="#AE683C" />
                    <g fill="none" stroke="#F2F2F2" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                        <path d="M27 29c0-7 6-12 13-12 0 7-5 12-13 12z" />
                        <path d="M27 29l7-7" />
                        <path d="M18 39h14c2 0 3.5 1 4.5 2.5l4.5-3.5c1.5-1 3.5-.5 4.2 1 .6 1.3.1 2.8-1.1 3.6L35 48c-2 1.2-4.5 1.5-6.8 1H18v-10z" />
                        <path d="M18 37v14" />
                    </g>
                </svg>
            ),
        },
        {
            text: 'no preservatives',
            svg: (
                <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" width="64" height="64">
                    <circle cx="32" cy="32" r="30" fill="#AE683C" />
                    <g fill="none" stroke="#F2F2F2" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                        <path d="M28 19h8" />
                        <path d="M30 19v7l-7 13c-1 1.8.3 4 2.4 4h13.2c2.1 0 3.4-2.2 2.4-4l-7-13v-7" />
                        <line x1="20" y1="20" x2="44" y2="44" />
                    </g>
                </svg>
            ),
        },
        {
            text: 'diabetic friendly',
            svg: (
                <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" width="64" height="64">
                    <circle cx="32" cy="32" r="30" fill="#AE683C" />
                    <g fill="none" stroke="#F2F2F2" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                        <path d="M32 17c-6 8-11 14-11 21a11 11 0 0 0 22 0c0-7-5-13-11-21z" />
                        <rect x="27" y="34" width="5" height="5" rx="1" />
                        <rect x="33" y="36" width="4.5" height="4.5" rx="1" />
                        <rect x="30" y="29" width="4.5" height="4.5" rx="1" />
                    </g>
                </svg>
            ),
        },
        {
            text: 'cholesterol free',
            svg: (
                <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" width="64" height="64">
                    <circle cx="32" cy="32" r="30" fill="#AE683C" />
                    <g fill="none" stroke="#F2F2F2" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                        <path d="M32 45s-12-7.5-12-16.5A6.8 6.8 0 0 1 32 24a6.8 6.8 0 0 1 12 4.5C44 37.5 32 45 32 45z" />
                        <polyline points="27 32 30.5 35.5 37.5 28.5" />
                    </g>
                </svg>
            ),
        },
        {
            text: 'pure & healthy',
            svg: (
                <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" width="64" height="64">
                    <circle cx="32" cy="32" r="30" fill="#AE683C" />
                    <g fill="none" stroke="#F2F2F2" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                        <path d="M24 20h16v9a8 8 0 0 1-16 0v-9z" />
                        <path d="M24 22h-3a2 2 0 0 0-2 2v2a4 4 0 0 0 4 4h1" />
                        <path d="M40 22h3a2 2 0 0 1 2 2v2a4 4 0 0 1-4 4h-1" />
                        <line x1="32" y1="37" x2="32" y2="43" />
                        <line x1="26" y1="43" x2="38" y2="43" />
                        <circle cx="32" cy="27" r="2" fill="#F2F2F2" />
                    </g>
                </svg>
            ),
        },
    ];

    const ref = useRef(null);

    useEffect(() => {
        const el = ref.current;
        if (!el) return;

        el.classList.add("reveal");

        const observer = new IntersectionObserver(
            ([entry]) => {
                if (entry.isIntersecting) {
                    el.classList.add("in-view");
                    observer.disconnect();
                }
            },
            { threshold: 0.1 }
        );

        observer.observe(el);
        return () => observer.disconnect();
    }, []);

    return (
        <main className="about-page">

            {/* Container */}
            <section className="Container">
                <section className="About-container" ref={ref}>
                    <div className='about-banner'>
                        <div className="breadcrumb">
                            <p>
                                <Link to="/">Home</Link>
                                <svg
                                    xmlns="http://www.w3.org/2000/svg"
                                    width="16"
                                    height="16"
                                    viewBox="0 0 24 24"
                                    fill="none"
                                    stroke="#fff"
                                    strokeWidth="2"
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                >
                                    <polyline points="9 18 15 12 9 6"></polyline>
                                </svg>

                                <span>About us</span>
                            </p>

                        </div>
                        <h1>About Us</h1>
                        <h2>Sweetness, Rooted in Tradition</h2>
                        <p>At Field to Family, we believe in bringing the pure goodness of nature to your table, because every bite should be a celebration of health, taste, and togetherness.

                            We are passionate about creating wholesome, delicious, and naturally inspired food products that make everyday moments healthier and happier.</p>

                        <div className='journey-btn'>
                            <a href="#">Our Jouney</a>
                            <img src={arrow} alt="" />
                        </div>
                    </div>
                    <div className="about-image">
                        <img src={aboutbg} alt="" />
                    </div>
                </section>
            </section>

            {/* quality without compromise */}

            <div className="quality-withoutcompromise">
                <div className="container">
                    <div className='honey-image'>
                        <img src={honey} alt="" />
                    </div>
                    <div className='content'>
                        <div>
                            <div className='eyebrow-text'>
                                <p>Our Story</p>
                                <hr />
                            </div>
                            <h2>Our Story</h2>
                        </div>

                        <p>Field to Family was born from a simple idea — to make wholesome, natural and delicious food accessible to every family. What started as a passion for healthy living is now a trusted brand, loved for its purity, quality and great taste.</p>
                        <p>We source the finest ingredients, follow mindful practices and craft products that nourish you and your loved ones.</p>
                        <a href="/shop">Shop Now</a>
                        <img src={rotatearrow} alt="" />

                    </div>
                </div>
            </div>

            {/* our core values */}

            <div className="our-core-values">
                <h2>Our Values</h2>
                <p>Guiding Every Bite, With Care.</p>

                <div className="container">
                    <div className="imagebox">
                        <img src={plant} alt="" />
                        <h3>Purity</h3>
                        <p>
                            We believe in the goodness of nature and focus on ingredients that bring natural quality to your everyday meals.</p>
                    </div>

                    <div className="imagebox">
                        <img src={security} alt="" />
                        <h3>Quality</h3>
                        <p>
                            Every product reflects our commitment to maintaining high standards of quality, care, and consistency.</p>
                    </div>

                    <div className="imagebox">
                        <img src={heart} alt="" />
                        <h3>Health</h3>
                        <p>We encourage better food choices that support a balanced lifestyle and everyday well-being.</p>
                    </div>

                    <div className="imagebox">
                        <img src={group} alt="" />
                        <h3>Togetherness</h3>
                        <p>Food brings people closer. We create products that make family moments more joyful and meaningful.</p>
                    </div>
                </div>
            </div>

            {/* make us different */}
            <div className="make-us-different">
                <div className="container">
                    <div className="content">

                        <div className="eyebrow-text">
                            <p>why choose us</p>
                            <hr />
                        </div>
                        <h2>What Makes Us Different?</h2>
                        <p>We go beyond just food. At Field to Family, we believe that what you eat should be as good as the moments you share.</p>

                        <div className="icon-box-container">
                            <div className="icon-box">
                                <svg width="30" height="30" viewBox="0 0 24 24" fill="none" xmlns="http://w3.org">
                                    <circle cx="12" cy="12" r="10" fill="#AE683C" />
                                    <path d="M8.5 12.2L10.8 14.5L15.5 9.8" stroke="#FFFFFF" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" />
                                </svg>

                                <span>100% Natural & Wholesome</span>
                            </div>

                            <div className="icon-box">
                                <svg width="30" height="30" viewBox="0 0 24 24" fill="none" xmlns="http://w3.org">
                                    <circle cx="12" cy="12" r="10" fill="#AE683C" />
                                    <path d="M8.5 12.2L10.8 14.5L15.5 9.8" stroke="#FFFFFF" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" />
                                </svg>

                                <span>Delicious & Nutritious</span>
                            </div>

                            <div className="icon-box">
                                <svg width="30" height="30" viewBox="0 0 24 24" fill="none" xmlns="http://w3.org">
                                    <circle cx="12" cy="12" r="10" fill="#AE683C" />
                                    <path d="M8.5 12.2L10.8 14.5L15.5 9.8" stroke="#FFFFFF" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" />
                                </svg>

                                <span>Crafted with Care</span>
                            </div>

                            <div className="icon-box">
                                <svg width="30" height="30" viewBox="0 0 24 24" fill="none" xmlns="http://w3.org">
                                    <circle cx="12" cy="12" r="10" fill="#AE683C" />
                                    <path d="M8.5 12.2L10.8 14.5L15.5 9.8" stroke="#FFFFFF" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" />
                                </svg>

                                <span>Trusted by Families</span>
                            </div>

                            <div className="collection-btn">
                                <a href="/shop">Explore our Collection</a>
                                <img src={rotatearrow} alt="" />
                            </div>
                        </div>
                    </div>

                    <div className="image_b">
                        <img src={image_b} alt="" />
                    </div>
                </div>
            </div>

            {/* our journey */}
            <div className="our-journey">
                <h2>our journey</h2>
                <p>A Journey of Trust, Taste and Togetherness.</p>
                <div className="container">
                    <div className="icon-box">
                        <svg width="64" height="64" viewBox="0 0 64 64" fill="none" xmlns="http://w3.org">
                            <circle cx="32" cy="32" r="32" fill="#AE683C" />
                            <path d="M32 48V31M32 35C32 28.5 26.5 23 20 23C20 29.5 25.5 35 32 35ZM32 31C32 24.5 37.5 19 44 19C44 25.5 38.5 31 32 31Z" stroke="#f2f2f2" stroke-width="4" stroke-linecap="round" stroke-linejoin="round" />
                            <path d="M20 23C20 29.5 25.5 35 32 35C32 28.5 26.5 23 20 23Z" fill="#f2f2f2" />
                            <path d="M44 19C44 25.5 38.5 31 32 31C32 24.5 37.5 19 44 19Z" fill="#f2f2f2" />
                        </svg>
                        <h3>2018</h3>
                        <h4>Our Beginning</h4>

                        <p>A dream to bring</p>
                        <span>healthy food to every home.</span>
                    </div>

                    <div className="icon-box">
                        <svg width="64" height="64" viewBox="0 0 64 64" fill="none" xmlns="http://w3.org">
                            <circle cx="32" cy="32" r="32" fill="#AE683C" />
                            <path d="M32 18L36.1 26.3L45.3 27.6L38.6 34.1L40.2 43.2L32 38.9L23.8 43.2L25.4 34.1L18.7 27.6L27.9 26.3L32 18Z" fill="#f2f2f2" stroke="#f2f2f2" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" />
                        </svg>

                        <h3>2020</h3>
                        <h4>Growing Together</h4>

                        <p>Expanding our range <br /> with more goodness.</p>
                    </div>

                    <div className="icon-box">
                        <svg width="64" height="64" viewBox="0 0 64 64" fill="none" xmlns="http://w3.org">
                            <circle cx="32" cy="32" r="32" fill="#AE683C" />
                            <path d="M32 45.5C32 45.5 18 36.8 18 26.8C18 22.3 21.5 19 25.8 19C28.5 19 30.8 20.4 32 22.5C33.2 20.4 35.5 19 38.2 19C42.5 19 46 22.3 46 26.8C46 36.8 32 45.5 32 45.5Z" fill="#f2f2f2" stroke="#f2f2f2" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" />
                        </svg>

                        <h3>2022</h3>
                        <h4>Winning Trust</h4>

                        <p>Loved by families across <br /> the country.</p>
                    </div>

                    <div className="icon-box">
                        <svg width="64" height="64" viewBox="0 0 64 64" fill="none" xmlns="http://w3.org">
                            <circle cx="32" cy="32" r="32" fill="#AE683C" />
                            <path d="M24 20H40V28C40 32.4183 36.4183 36 32 36C27.5817 36 24 32.4183 24 28V20Z" fill="#f2f2f2" stroke="#f2f2f2" stroke-width="2.5" stroke-linejoin="round" />
                            <path d="M24 22H20C18.8954 22 18 22.8954 18 24V26C18 28.2091 19.7909 30 22 30H24" stroke="#f2f2f2" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" />
                            <path d="M40 22H44C45.1046 22 46 22.8954 46 24V26C46 28.2091 44.2091 30 42 30H40" stroke="#f2f2f2" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" />
                            <path d="M32 36V43M25 44H39" stroke="#f2f2f2" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round" />
                        </svg>

                        <h3>Today</h3>
                        <h4>A Healthier Tomorrow</h4>
                        <p>Continuing to nurture <br /> healthier lives.</p>
                    </div>
                </div>
            </div>

            {/* our promise  */}
            <section className='our-promise'>
                <div className="container">
                    <div className='birthday-img'>
                        <img src={birthday} alt="" />
                    </div>
                    <div className="content">
                        <div className="eyebrow-text">
                            <p>our promise</p>
                            <hr />
                        </div>

                        <h2>Our Promise</h2>
                        <p>At Field to Family, our promise is simple — to bring you the best of nature, packed with goodness, and to be a part of your healthy and happy journey.</p>

                        <div className="shop-btn">
                            <a href="/shop">Shop Now</a>
                            <img src={rotatearrow} alt="" />
                        </div>
                    </div>
                </div>
            </section>

            {/* healthcare and safety */}
            <section className="healthy-environment">
                <div className="container">
                    <div className="marquee-track">
                        {[...items, ...items].map((item, i) => (
                            <div className="icon-box" key={i} aria-hidden={i >= items.length}>
                                {item.svg}
                                <p>{item.text}</p>
                            </div>
                        ))}
                    </div>
                </div>
            </section>
        </main>
    )
}
export default About;