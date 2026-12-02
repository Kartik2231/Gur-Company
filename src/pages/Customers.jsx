import arrow from '../assets/arrow.png'
import { useEffect, useRef, useState } from 'react';
import priyasharma from '../assets/priya-sharma.jpg'
import rahulmehta from '../assets/rahul-mehta.jpeg'
import nehakapoor from '../assets/neha-kapoor.jpeg'
import caretdown from '../assets/CaretDown.png'
import caretdown1 from '../assets/CaretDown(1).png'
import gurconvert from '../assets/gur-convert.jpeg'
import rotatearrow from '../assets/rotate-arrow.png'
function Customers() {

    const statsRef = useRef(null);
    const [counts, setCounts] = useState({ rating: 0, customers: 0, satisfaction: 0 });

    useEffect(() => {
        const target = { rating: 4.8, customers: 1, satisfaction: 98 };
        const duration = 2000;
        let frame;

        const observer = new IntersectionObserver(([entry]) => {
            if (!entry.isIntersecting) return;
            observer.disconnect();

            const startTime = performance.now();
            const animate = (now) => {
                const p = Math.min((now - startTime) / duration, 1);
                setCounts({
                    rating: target.rating * p,
                    customers: target.customers * p,
                    satisfaction: target.satisfaction * p,
                });
                if (p < 1) frame = requestAnimationFrame(animate);
            };
            frame = requestAnimationFrame(animate);
        }, { threshold: 0.3 });

        if (statsRef.current) observer.observe(statsRef.current);

        return () => {
            observer.disconnect();
            cancelAnimationFrame(frame);
        };
    }, []);

    const baseTestimonials = [
        { img: priyasharma, text: '"Vogue Foods products are absolutely amazing! The taste and quality are outstanding."', name: 'Priya Sharma', city: 'Delhi' },
        { img: rahulmehta, text: '"Healthy, delicious and perfect for my family. Highly recommended!"', name: 'Rahul Mehta', city: 'Mumbai' },
        { img: nehakapoor, text: '"I love the variety and premium quality. A must-try for everyone!"', name: 'Neha Kapoor', city: 'Bangalore' },
    ];

    // 3 ko duplicate karke 6 banaye
    const testimonials = [...baseTestimonials, ...baseTestimonials];

    const [current, setCurrent] = useState(0);
    const [perView, setPerView] = useState(3);

    useEffect(() => {
        const update = () => {
            const w = window.innerWidth;
            setPerView(w <= 767 ? 1 : w <= 1200 ? 2 : 3);
        };
        update();
        window.addEventListener('resize', update);
        return () => window.removeEventListener('resize', update);
    }, []);

    const maxIndex = testimonials.length - perView;
    const safeCurrent = Math.min(current, maxIndex);
    const goPrev = () => setCurrent(safeCurrent <= 0 ? maxIndex : safeCurrent - 1);
    const goNext = () => setCurrent(safeCurrent >= maxIndex ? 0 : safeCurrent + 1);
    return (
        <main>
            <section className="customer-support">
                <div className="container">
                    <div className="content">
                        <div class="breadcrumb">
                            <p>
                                <a href="/" data-discover="true">Home</a>
                                <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                                    <polyline points="9 18 15 12 9 6">
                                    </polyline>
                                </svg>
                                <span>Customers</span>
                            </p>
                        </div>


                        <h1>our Customers</h1>
                        <h2>Our Pride</h2>
                        <p>Pure, wholesome sweetness that brings a smile to every bite. Crafted from nature’s finest sugarcane, our jaggery turns everyday moments into healthy traditions you’ll truly love</p>

                        <div className="shop-now">
                            <a href="/shop">Shop Now</a>
                            <img src={arrow} alt="" />
                        </div>
                    </div>
                </div>
            </section>

            <div className="customer-support-24hour">
                <div className="container">
                    <div className="stats-bar" ref={statsRef}>

                        <div className="stat-item">
                            <div className="stars">★★★★★</div>
                            <h3>{counts.rating.toFixed(1)}/5</h3>
                            <p>Customer Rating</p>
                            <small>(Based on 10,000+ Reviews)</small>
                        </div>

                        <div className="stat-divider"></div>

                        <div className="stat-item">
                            <svg className="stat-icon" viewBox="0 0 64 48" fill="currentColor" xmlns="http://www.w3.org/2000/svg">
                                <circle cx="32" cy="12" r="9" />
                                <path d="M14 44c0-10 8-18 18-18s18 8 18 18c0 1.1-.9 2-2 2H16c-1.1 0-2-.9-2-2z" />
                                <circle cx="10" cy="19" r="6" />
                                <path d="M0 42c0-7 4.5-13 10-13 1.6 0 3.1.5 4.4 1.3C11.200 33.200 9.500 37 9.500 42c0 1.100.2 2.100.5 3H2c-1.100 0-2-.9-2-2v-1z" />
                                <circle cx="54" cy="19" r="6" />
                                <path d="M64 42c0-7-4.5-13-10-13-1.600 0-3.100.5-4.400 1.300 2.800 2.700 4.500 6.500 4.500 11.700 0 1.100-.2 2.100-.5 3H62c1.100 0 2-.9 2-2v-1z" />
                            </svg>
                            <h3>{Math.round(counts.customers)}M+</h3>
                            <p>Happy Customers</p>
                        </div>

                        <div className="stat-divider"></div>

                        <div className="stat-item">
                            <svg className="stat-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                                <circle cx="12" cy="12" r="10" />
                                <path d="M8 14s1.5 2.5 4 2.5S16 14 16 14" />
                                <line x1="9" y1="9" x2="9.01" y2="9" strokeWidth="3" />
                                <line x1="15" y1="9" x2="15.01" y2="9" strokeWidth="3" />
                            </svg>
                            <h3>{Math.round(counts.satisfaction)}%</h3>
                            <p>Customer Satisfaction</p>
                        </div>

                        <div className="stat-divider"></div>


                        <div className="stat-item">
                            <svg className="stat-icon" viewBox="0 0 24 24" fill="currentColor">
                                <path d="M12 2L4 5v6c0 5 3.4 9.3 8 11 4.6-1.7 8-6 8-11V5l-8-3z" />
                                <path d="M8.5 12l2.5 2.5 4.5-5" fill="none" stroke="#fff" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                            </svg>
                            <p className="trusted">Trusted Brand<br />Across India</p>
                        </div>
                    </div>
                </div>
            </div>

            <section className='testimonial-slider'>

                <div className='content'>
                    <h2>What Our Customer Say</h2>
                    <p>Heartfelt words from our valued customers</p>
                </div>

                <div className="slider-area">
                    <div className='previous' onClick={goPrev}>
                        <img src={caretdown} alt="" />
                    </div>

                    <div className="container">
                        <div
                            className="slider-track"
                            style={{ transform: `translateX(calc(${-safeCurrent} * (100% + 30px) / ${perView}))` }}
                        >
                            {testimonials.map((t, i) => (
                                <div
                                    className="slide"
                                    key={i}
                                    style={{ flex: `0 0 calc((100% - ${(perView - 1) * 30}px) / ${perView})` }}
                                >
                                    <div className="image-box">
                                        <div>
                                            <img src={t.img} alt="" />
                                        </div>
                                        <div className='content'>
                                            <div className="stars">★★★★★</div>
                                            <p>{t.text}</p>
                                            <span>— {t.name}</span>
                                            <p>{t.city}</p>
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>

                    <div className='next' onClick={goNext}>
                        <img src={caretdown1} alt="" />
                    </div>
                </div>

                <div className="slider-controller">
                    {Array.from({ length: maxIndex + 1 }).map((_, i) => (
                        <span
                            key={i}
                            className={i === safeCurrent ? 'active' : ''}
                            onClick={() => setCurrent(i)}
                        ></span>
                    ))}
                </div>
            </section>

            {/* customer feedback */}
            <section className='happy-customers'>

                <div className="container">
                    <div className='gur-convert'>
                        <img src={gurconvert} alt="" />
                    </div>

                    <div className="content">
                        <div class="icon-box-1">
                            <span class="journey-icon-circle">
                                <svg class="journey-icon" width="30" height="30" viewBox="0 0 64 64" fill="none" aria-hidden="true">
                                    <path d="M32 52V30M20 52H44" stroke="currentColor" stroke-width="3" stroke-linecap="round">
                                    </path>
                                    <path d="M29 34C19 34 12 27 12 17C22 17 29 24 29 34ZM35 26C35 16 42 9 52 9C52 19 45 26 35 26Z" fill="currentColor">
                                    </path>
                                </svg>
                            </span>
                            <h2>Happy Customers</h2>
                        </div>
                        <h2>Join Our Happy Customers</h2>
                        <p>Every jar and pack of our pure, farm-fresh jaggery carries the warmth of traditional craftsmanship and natural sweetness. From replacing refined sugar in your morning tea to adding wholesome goodness to your family’s favorite recipes, your trust inspires everything we make. We love hearing how our chemical-free gur and jaggery powder have become a healthy part of your daily kitchen rituals. Be a part of our growing family and share your honest experience with us!
                        </p>

                        <div className="review-btn">
                            <a href="#">Share Your Review</a>
                            <img src={rotatearrow} alt="" />
                        </div>

                    </div>
                </div>


            </section>
        </main>
    )
}

export default Customers;