import { useState, useEffect, useLayoutEffect, useRef } from 'react';
import { useAuth, useRequireLogin } from '../context/AuthContext';
import Header from "../components/Header";
import arrow from '../assets/arrow.png';
import jammenu from '../assets/jam_menu.png'
import uilcart from '../assets/uil_cart.png'
import image from '../assets/image.png'
import Banner from '../assets/Banner-Image.png'
import image7 from '../assets/image7.png'
import rotatearrow from '../assets/rotate-arrow.png'
import goldenote from '../assets/golden-note.png'
import iconcontainer from '../assets/IconContainer.png'
import iconcontainer1 from '../assets/IconContainer(1).png'
import iconcontainer2 from '../assets/IconContainer(2).png'
import iconcontainer3 from '../assets/IconContainer(3).png'
import Footer from "../components/Footer";
import arrow1 from '../assets/Frame-2147225464.png'
import Container from '../assets/Container.png'
import Caretdown from '../assets/CaretDown.png'
import Caretdown1 from '../assets/CaretDown(1).png'
import farming from '../assets/farming.png'
import Container1 from '../assets/Container(1).png'
import Maskgroup from '../assets/Maskgroup.png'
import Maskgroup1 from '../assets/Maskgroup(1).png'
import Container2 from '../assets/Container(2).png'
import Container3 from '../assets/Container(3).png'
import rating from '../assets/rating.png'
import amacaado from '../assets/amacaado.png'
import jaggerysyrup from '../assets/jaggery-syrup.png'
import jaggeryblock from '../assets/jaggery-block.png'
import wishlisticon from '../assets/wishlist.png'
import videofff from '../assets/video-hai.mp4'
import pancakevideo from '../assets/pancake-video.mp4'
import mask from '../assets/mask-img.png'
import mobile from '../assets/mobile.png'
import frontcamera from '../assets/front-camera.png'
function Home() {
    const { addToCart, toggleWishlist, wishlist } = useAuth();
    const requireLogin = useRequireLogin();
    const slides = [
        { title: "Organic Jaggery Powder", text: "Lead Nutrition Specialist", icon: arrow, img: Container },
        { title: "Classic Jaggery Cubes", text: "Head Culinary Designer", icon: rotatearrow, img: jaggeryblock },
        { title: "Golden Jaggery Syrup", text: "Operations & Manager", icon: arrow, img: jaggerysyrup },
    ];
    const TOTAL = slides.length;
    const [loopCopies, setLoopCopies] = useState(7);
    const loopSlides = Array.from({ length: loopCopies }, () => slides).flat();

    const sliderRef = useRef(null);
    const viewportRef = useRef(null);
    const trackRef = useRef(null);
    const [index, setIndex] = useState(TOTAL * Math.floor(loopCopies / 2));
    const [activeCardIndex, setActiveCardIndex] = useState(TOTAL * Math.floor(loopCopies / 2));
    const [isCardTransitioning, setIsCardTransitioning] = useState(false);
    const [animate, setAnimate] = useState(true);
    const [isViewportResizing, setIsViewportResizing] = useState(false);
    const [isProductHovered, setIsProductHovered] = useState(false);
    const [dims, setDims] = useState({ cardLeft: 0, cardWidth: 0, vw: 0 });
    const productLock = useRef(false);
    const touchStartX = useRef(null);

    useEffect(() => {
        let resizeTimer;
        const handleResize = () => {
            setIsViewportResizing(true);
            clearTimeout(resizeTimer);
            resizeTimer = setTimeout(() => setIsViewportResizing(false), 180);
        };
        window.addEventListener("resize", handleResize);
        return () => {
            window.removeEventListener("resize", handleResize);
            clearTimeout(resizeTimer);
        };
    }, []);

    useLayoutEffect(() => {
        const track = trackRef.current;
        const viewport = viewportRef.current;
        if (!track || !viewport) return;

        const updateLoopCopies = () => {
            const firstCard = track.children[0];
            const nextSetFirstCard = track.children[TOTAL];
            if (!firstCard || !nextSetFirstCard) return;

            const groupWidth = Math.abs(
                nextSetFirstCard.getBoundingClientRect().left - firstCard.getBoundingClientRect().left
            );
            if (!groupWidth) return;

            const copiesPerSide = Math.ceil(viewport.clientWidth / (2 * groupWidth)) + 1;
            const requiredCopies = Math.max(7, copiesPerSide * 2 + 1);
            setLoopCopies((current) => Math.max(current, requiredCopies));
        };

        updateLoopCopies();
        const observer = new ResizeObserver(updateLoopCopies);
        observer.observe(viewport);
        observer.observe(track);
        window.addEventListener("resize", updateLoopCopies);
        return () => {
            observer.disconnect();
            window.removeEventListener("resize", updateLoopCopies);
        };
    }, [TOTAL]);

    useLayoutEffect(() => {
        const centerStart = Math.floor(loopCopies / 2) * TOTAL;
        const slideIndex = ((index % TOTAL) + TOTAL) % TOTAL;
        const centeredIndex = centerStart + slideIndex;
        if (index !== centeredIndex) {
            setAnimate(false);
            setIndex(centeredIndex);
        }
        setActiveCardIndex(centeredIndex);
        setIsCardTransitioning(false);
    }, [loopCopies]);

    useLayoutEffect(() => {
        const measure = () => {
            const track = trackRef.current;
            const vp = viewportRef.current;
            const activeCard = track && track.children[index];
            if (!track || !vp || !activeCard) return;
            setDims({
                cardLeft: activeCard.offsetLeft,
                cardWidth: activeCard.offsetWidth,
                vw: vp.clientWidth,
            });
        };
        measure();
        const ro = new ResizeObserver(measure);
        ro.observe(viewportRef.current);
        ro.observe(trackRef.current);
        ro.observe(trackRef.current.children[index]);
        window.addEventListener("resize", measure);
        return () => {
            ro.disconnect();
            window.removeEventListener("resize", measure);
        };
    }, [index, loopCopies]);

    useEffect(() => {
        if (isProductHovered || isViewportResizing) return;
        const timer = setTimeout(() => {
            setIsCardTransitioning(true);
            setIndex((p) => p + 1);
        }, 3000);
        return () => clearTimeout(timer);
    }, [index, isProductHovered, isViewportResizing]);

    useEffect(() => {
        if (!animate) {
            const id = requestAnimationFrame(() =>
                requestAnimationFrame(() => setAnimate(true))
            );
            return () => cancelAnimationFrame(id);
        }
    }, [animate]);

    const fixIndex = (i) => {
        const centerStart = Math.floor(loopCopies / 2) * TOTAL;
        let settledIndex = i;
        if (i >= centerStart + TOTAL || i < centerStart) {
            const slideIndex = ((i % TOTAL) + TOTAL) % TOTAL;
            settledIndex = centerStart + slideIndex;
            setAnimate(false);
            setIndex(settledIndex);
        }
        setActiveCardIndex(settledIndex);
        setIsCardTransitioning(false);
        productLock.current = false;
    };

    const handleTransitionEnd = (e) => {
        if (e.target !== e.currentTarget) return;
        fixIndex(index);
    };

    useEffect(() => {
        const timer = setTimeout(() => fixIndex(index), 700);
        return () => clearTimeout(timer);
    }, [index, loopCopies]);

    const goNext = () => {
        if (productLock.current || isViewportResizing) return;
        productLock.current = true;
        setIsCardTransitioning(true);
        setIndex((p) => p + 1);
    };
    const goPrev = () => {
        if (productLock.current || isViewportResizing) return;
        productLock.current = true;
        setIsCardTransitioning(true);
        setIndex((p) => p - 1);
    };

    const handleProductTouchStart = (event) => {
        touchStartX.current = event.touches[0].clientX;
    };

    const handleProductTouchEnd = (event) => {
        if (touchStartX.current === null) return;
        const distance = event.changedTouches[0].clientX - touchStartX.current;
        touchStartX.current = null;
        if (Math.abs(distance) < 45) return;
        if (distance < 0) goNext();
        else goPrev();
    };

    const reviews = [
        {
            img: Container2,
            title: "Variety of flavors",
            text: "The taste reminded me of my grandmother's kitchen. There's no comparison to what you find in supermarkets.The taste reminded me of my grandmother's kitchen.  \"",
            by: "Delphi, Todd’s Bakery",
        },
        {
            img: Container3,
            title: "Variety of flavors",
            text: "The taste reminded me of my grandmother's kitchen. There's no comparison to what you find in supermarkets.The taste reminded me of my grandmother's kitchen.  \"",
            by: "Delphi, Todd’s Bakery",
        },
    ];
    const count = reviews.length;
    const reviewItems = [...reviews, ...reviews];

    const reviewWrapRef = useRef(null);
    const reviewTrackRef = useRef(null);
    const reviewLock = useRef(false);
    const reviewPendingPrev = useRef(false);
    const [isReviewHovered, setIsReviewHovered] = useState(false);
    const [pos, setPos] = useState(0);
    const [reviewMoving, setReviewMoving] = useState(true);
    const [reviewSize, setReviewSize] = useState({ cw: 0, gap: 30, vw: "100%" });

    useEffect(() => {
        const measure = () => {
            const wrap = reviewWrapRef.current;
            const track = reviewTrackRef.current;
            if (!wrap || !track || !track.children[0]) return;
            const cw = track.children[0].offsetWidth;
            const g = parseFloat(getComputedStyle(track).columnGap);
            const gap = Number.isNaN(g) ? 30 : g;
            const available = wrap.clientWidth;
            const per = Math.max(1, Math.min(2, Math.floor((available + gap) / (cw + gap))));
            const vw = Math.min(available, per * cw + (per - 1) * gap);
            setReviewSize({ cw, gap, vw });
        };
        measure();
        const ro = new ResizeObserver(measure);
        ro.observe(reviewWrapRef.current);
        ro.observe(reviewTrackRef.current.children[0]);
        return () => ro.disconnect();
    }, []);

    useEffect(() => {
        if (reviewMoving) return;
        const id = requestAnimationFrame(() =>
            requestAnimationFrame(() => {
                setReviewMoving(true);
                if (reviewPendingPrev.current) {
                    reviewPendingPrev.current = false;
                    setPos(count - 1);
                }
            })
        );
        return () => cancelAnimationFrame(id);
    }, [reviewMoving]);

    const settleReview = () => {
        if (pos >= count) {
            setReviewMoving(false);
            setPos(pos - count);
        }
        reviewLock.current = false;
    };

    useEffect(() => {
        const t = setTimeout(settleReview, 800);
        return () => clearTimeout(t);
    }, [pos]);

    useEffect(() => {
        if (isReviewHovered || isViewportResizing) return;
        const t = setTimeout(() => nextReview(), 3500);
        return () => clearTimeout(t);
    }, [pos, isReviewHovered, isViewportResizing]);

    const nextReview = () => {
        if (reviewLock.current) return;
        reviewLock.current = true;
        setPos((p) => p + 1);
    };

    const prevReview = () => {
        if (reviewLock.current) return;
        reviewLock.current = true;
        if (pos === 0) {
            reviewPendingPrev.current = true;
            setReviewMoving(false);
            setPos(count);
        } else {
            setPos((p) => p - 1);
        }
    };

    const onReviewTransitionEnd = (e) => {
        if (e.target !== e.currentTarget) return;
        settleReview();
    };

    const featured = ["Vogue India", "Better Homes", "Economic Times", "Forbes India", "Vogue India"];
    const featuredWrapRef = useRef(null);
    const featuredSetRef = useRef(null);
    const [featuredCopyCount, setFeaturedCopyCount] = useState(3);
    const [featuredSetWidth, setFeaturedSetWidth] = useState(0);

    useLayoutEffect(() => {
        const wrapper = featuredWrapRef.current;
        const firstSet = featuredSetRef.current;
        if (!wrapper || !firstSet) return;

        const updateCopies = () => {
            const setWidth = firstSet.getBoundingClientRect().width;
            if (!setWidth) return;
            setFeaturedSetWidth(setWidth);
            setFeaturedCopyCount(Math.max(3, Math.ceil(wrapper.clientWidth / setWidth) + 2));
        };

        updateCopies();
        const observer = new ResizeObserver(updateCopies);
        observer.observe(wrapper);
        observer.observe(firstSet);
        window.addEventListener("resize", updateCopies);
        return () => {
            observer.disconnect();
            window.removeEventListener("resize", updateCopies);
        };
    }, []);

    // ===== Compromise section =====
    const [activeIndex, setActiveIndex] = useState(0);
    const [thumb, setThumb] = useState({ top: 0, height: 0 });
    const [trackHeight, setTrackHeight] = useState(0);
    const boxRefs = useRef([]);
    const goldenNoteRef = useRef(null);
    const scrollTrackRef = useRef(null);

    const goldenImages = [goldenote, goldenote, goldenote, goldenote];

    useEffect(() => {
        const note = goldenNoteRef.current;
        if (!note) return;

        const updateTrackHeight = () => setTrackHeight(note.clientHeight);
        const observer = new ResizeObserver(updateTrackHeight);
        observer.observe(note);
        updateTrackHeight();
        return () => observer.disconnect();
    }, []);

    useEffect(() => {
        const timer = setTimeout(() => {
            setActiveIndex((prev) => (prev + 1) % 4);
        }, 3000);
        return () => clearTimeout(timer);
    }, [activeIndex]);

    useEffect(() => {
        const moveThumb = () => {
            const box = boxRefs.current[activeIndex];
            const track = scrollTrackRef.current;
            const boxes = boxRefs.current.filter(Boolean);
            const lastBox = boxes[boxes.length - 1];
            if (!box || !track || !lastBox) return;

            const height = Math.min(box.offsetHeight, track.clientHeight);
            const maxListTop = lastBox.offsetTop;
            const maxTrackTop = track.clientHeight - height;
            const top = maxListTop > 0 ? (box.offsetTop / maxListTop) * maxTrackTop : 0;
            setThumb({ top, height });
        };
        moveThumb();
        window.addEventListener('resize', moveThumb);
        window.addEventListener('load', moveThumb);
        return () => {
            window.removeEventListener('resize', moveThumb);
            window.removeEventListener('load', moveThumb);
        };
    }, [activeIndex, trackHeight]);

    const boxClass = (i) => (activeIndex === i ? 'icon-box active' : 'icon-box');

    const iconItems = [
        { icon: iconcontainer, title: 'Single-Origin Sourcing', text: 'We source only the freshest, locally grown produce to ensure every dish is packed with natural flavor' },
        { icon: iconcontainer1, title: 'Balanced Nutrition for a Better You', text: 'Every recipe is carefully crafted by nutrition experts to give you the perfect balance — of protein, fiber' },
        { icon: iconcontainer2, title: 'Delicious Flavors That Redefine Healthy Eating', text: 'Our chefs combine creativity and care to make every bite satisfying.' },
        { icon: iconcontainer3, title: 'Convenient Choices, Zero Compromise on Health', text: 'Enjoy fresh, ready-to-eat meals delivered to your door or prepared in minutes.' },
    ];

    const [colorIndex, setColorIndex] = useState(0);
    useEffect(() => {
        if (colorIndex === activeIndex) return;
        setColorIndex(null);
        const t = setTimeout(() => setColorIndex(activeIndex), 600);
        return () => clearTimeout(t);
    }, [activeIndex]);

    const videoRef = useRef(null);
    const [playing, setPlaying] = useState(false);

    const togglePlay = () => {
        const v = videoRef.current;
        if (!v) return;

        if (v.paused) {
            v.play();
            setPlaying(true);
        } else {
            v.pause();
            setPlaying(false);
        }
    };
    const pancakeRef = useRef(null);
    const [pancakePlaying, setPancakePlaying] = useState(false);

    useEffect(() => {
        const video = pancakeRef.current;
        if (!video || typeof IntersectionObserver === "undefined") return undefined;

        const observer = new IntersectionObserver(([entry]) => {
            if (entry.isIntersecting) {
                video.play()
                    .then(() => setPancakePlaying(true))
                    .catch(() => setPancakePlaying(false));
            } else {
                video.pause();
                setPancakePlaying(false);
            }
        }, { threshold: 0.25 });
        observer.observe(video);

        return () => {
            observer.disconnect();
            video.pause();
        };
    }, []);

    const togglePancake = () => {
        const v = pancakeRef.current;
        if (!v) return;

        if (v.paused) {
            v.play();
            setPancakePlaying(true);
        } else {
            v.pause();
            setPancakePlaying(false);
        }
    };

    return (
        <main className="home-page">
            <section className="home">
                <div className="header">

                </div>

                <div className="banner">

                    <div className="container">
                        <div className="sweetness-redefined">
                            <div className="flex tagline">
                                <hr />
                                <p>Because integrity belongs in your meals too.</p>
                            </div>
                            <h1>Sweetness, Redefined</h1>
                            <p>Artisanal jaggery crafted with intention. Pure, unrefined, and sourced directly from India's finest sugarcane farms.
                            </p>
                            <div className="dual-button">
                                <a href="#">Explore Colloection </a>

                                <div className="shop-btn">
                                    <a href="/shop">Shop Now </a>
                                    <img src={arrow} alt="" />
                                </div>
                            </div>

                            <div className="highlight-menu">
                                <img src={jammenu} alt="" />
                                <span>Our Highlight Menu</span>
                            </div>

                            <div className="image-box-container">
                                <div className="image-box">
                                    <div>
                                        <h3>Classic Jaggery Cubes</h3>
                                        <p>Hand-cut cubes <br /> perfect for your daily <br /> chai ritual</p>

                                        <div className="addto-cart">
                                            <button type="button" onClick={() => requireLogin(() => addToCart({ id: "home-cubes", name: "Classic Jaggery Cubes", description: "Hand-cut cubes perfect for your daily chai ritual", price: 199 }))}>Add to cart</button>
                                            <img src={uilcart} alt="" />
                                        </div>
                                    </div>

                                    <div className="syrup">
                                        <img src={image} alt="" />
                                    </div>
                                </div>

                                <div className="image-box">
                                    <div>
                                        <h3>Golden Jaggery Syrup</h3>
                                        <p>Hand-cut cubes <br /> perfect for your daily <br /> chai ritual</p>

                                        <div className="addto-cart">
                                            <button type="button" onClick={() => requireLogin(() => addToCart({ id: "home-syrup", name: "Golden Jaggery Syrup", description: "Natural sweetness for everyday use", price: 229 }))}>Add to cart</button>
                                            <img src={uilcart} alt="" />
                                        </div>
                                    </div>

                                    <div className="syrup">
                                        <img src={image} alt="" />
                                    </div>
                                </div>
                            </div>
                        </div>

                        <div className="banner-img">
                            <div className="absolute1">
                                <img src={Banner} alt="" loading="lazy" />
                            </div>

                            <div className="absolute">
                                <img src={image7} alt="" loading="lazy" />
                            </div>
                        </div>
                    </div>
                </div>
            </section>

            <section className='compromise-container'>
                <div className="container">
                    <div>
                        <h2>Quality Without Compromise</h2>
                    </div>

                    <div>
                        <p>At GreenBite, we believe that real wellness begins with mindful eating. Food isn’t just about satisfying hunger — it’s about nourishing your body, mind, and soul.</p>

                        <div className='shop-btn'>
                            <a href="/shop">Shop Now</a>
                            <img src={rotatearrow} alt="" />
                        </div>
                    </div>
                </div>

                <div className='container compromise-gallery'>
                    <div className='golden-note' ref={goldenNoteRef}>
                        <img className='golden-sizer' src={goldenote} alt="" loading="lazy" />
                        {goldenImages.map((src, i) => (
                            <div
                                className='golden-slide'
                                key={i}
                                style={{ transform: `translateY(${(i - activeIndex) * 100}%)` }}
                            >
                                <img src={src} alt="" loading="lazy" />
                            </div>
                        ))}
                    </div>

                    {/* scroll track */}
                    <div className='scroll-track' ref={scrollTrackRef} style={{ height: trackHeight || undefined }}>
                        <div
                            className='scroll-thumb'
                            style={{ transform: `translateY(${thumb.top}px)`, height: thumb.height }}
                        />
                    </div>


                    <div className='icon-box-container'>
                        {iconItems.map((item, i) => (
                            <div
                                key={i}
                                className={boxClass(i)}
                                ref={(el) => (boxRefs.current[i] = el)}
                                onClick={() => setActiveIndex(i)}
                            >
                                <div className={i === 0 ? 'icon-circle baked' : 'icon-circle'}>
                                    <img src={item.icon} alt="" loading="lazy" />
                                </div>
                                <div>
                                    <h3>{item.title}</h3>
                                    <p>{item.text}</p>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            </section>

            <div className="Discerning-Plates">
                <h2>Curated for Discerning Palates</h2>
                <p>At GreenBite, every meal is a result of teamwork. Our chefs, nutritionists, and wellness specialists collaborate to bring you food that’s not only delicious but also deeply nourishing. We believe in combining creativity, science, and compassion — so you can enjoy food that fits  fuels happiness.</p>

                <div className="product-btn">
                    <a href="#">View All Products</a>
                    <img src={arrow1} alt="" />
                </div>

                {/* slider-container */}
                <div className="slider-container" ref={sliderRef}>
                    <div
                        className="slider-viewport"
                        ref={viewportRef}
                        onMouseEnter={() => setIsProductHovered(true)}
                        onMouseLeave={() => setIsProductHovered(false)}
                        onTouchStart={handleProductTouchStart}
                        onTouchEnd={handleProductTouchEnd}
                    >
                        <div
                            className="container slider-track"
                            ref={trackRef}
                            onTransitionEnd={handleTransitionEnd}
                            style={{
                                transform: `translateX(${dims.vw / 2 - dims.cardLeft - dims.cardWidth / 2}px)`,
                                transition: animate && !isViewportResizing ? "transform 550ms ease-out" : "none",
                            }}
                        >
                            {loopSlides.map((item, i) => {
                                const saved = wishlist.some(product => String(product.id) === String(item.title));
                                return (
                                    <div className={`card ${i === activeCardIndex && !isCardTransitioning ? "active" : ""}`} key={i}>
                                        <div className="img-box">
                                            <img src={item.img} alt="" loading="lazy" />
                                            <div>
                                                <h3>{item.title}</h3>
                                                <p>{item.text}</p>
                                                <button className={`wishlist-icon-button${saved ? " saved" : ""}`} onClick={() => requireLogin(() => toggleWishlist({ id: item.title, name: item.title, description: item.text, price: 199 }))} aria-label={saved ? "Remove from wishlist" : "Add to wishlist"} aria-pressed={saved}><img className="wishlist-icon" src={wishlisticon} alt="" /></button>
                                            </div>
                                        </div>

                                        <div className="pos-absolute">
                                            <img src={item.icon} alt="" loading="lazy" />
                                        </div>
                                    </div>
                                );
                            })}
                        </div>

                        <div className="slider-controller">
                            <div onClick={goPrev}>
                                <img src={Caretdown} alt="" />
                            </div>

                            <div>
                                <h2>{String((activeCardIndex % TOTAL) + 1).padStart(2, "0")}</h2>
                            </div>

                            <div onClick={goNext}>
                                <img src={Caretdown1} alt="" />
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            <div className='family-section'>
                <div className="padding">

                    <p>Our Philosophy</p>
                    <h1>From Field to Family</h1>
                    <p>One egg, many benefits. Each Truelay egg is naturally loaded with protein, vitamins, and essential nutrients — giving your body the strength and energy it deserves.</p>

                    <div className='sweet-mobile-img'>
                        <img className="blob" src={mask} alt="" loading="lazy" />

                        <div className='video-section'>
                            <video ref={pancakeRef} loop muted playsInline preload="none">
                                <source src={pancakevideo} type="video/mp4" />
                            </video>

                            <img className="phone-frame" src={mobile} alt="" loading="lazy" />
                            <img className='front-camera' src={frontcamera} alt="" loading="lazy" />

                            <button
                                type="button"
                                className={`play-icon ${pancakePlaying ? 'is-playing' : ''}`}
                                onClick={togglePancake}
                                aria-label={pancakePlaying ? 'Pause video' : 'Play video'}
                            >
                                <svg
                                    xmlns="http://www.w3.org/2000/svg"
                                    viewBox="0 0 490.718 490.718"
                                    width="70"
                                    height="70"
                                >
                                    <circle cx="245.359" cy="245.359" r="245" fill="#000" />
                                    {pancakePlaying ? (
                                        <>
                                            <rect x="165" y="140" width="55" height="210" rx="8" fill="#fff" />
                                            <rect x="270" y="140" width="55" height="210" rx="8" fill="#fff" />
                                        </>
                                    ) : (
                                        <path d="M176.828 341.011V140.824l187.489 100.098z" fill="#fff" />
                                    )}
                                </svg>
                            </button>
                        </div>
                    </div>

                </div>

                {/* farming image inside container */}
                <div className="container">
                    <img src={farming} alt="" loading="lazy" />
                </div>
            </div>

            <div className="crack-cook-create">
                <p>Recipes</p>
                <h2>Crack. Cook. Create</h2>
                <p>At GreenBite, every meal is a result of teamwork. Our chefs, nutritionists, and wellness specialists collaborate to bring you food that’s not only delicious but also deeply nourishing. We believe in combining creativity, science, and compassion — so you can enjoy food that fits  fuels happiness.</p>

                <div className="explore-btn">
                    <a href="#">Explore More Recipes</a>
                    <img src={rotatearrow} alt="" />
                </div>
                <div className="container">
                    <div className="video">
                        <video ref={videoRef} loop muted playsInline preload="none">
                            <source src={videofff} type="video/mp4" />
                        </video>

                        <p>Golden Jaggery Syrup</p>

                        <button
                            type="button"
                            className={`play-icon ${playing ? 'is-playing' : ''}`}
                            onClick={togglePlay}
                            aria-label={playing ? 'Pause video' : 'Play video'}
                        >
                            <svg
                                xmlns="http://www.w3.org/2000/svg"
                                viewBox="0 0 490.718 490.718"
                                width="70"
                                height="70"
                            >
                                <circle cx="245.359" cy="245.359" r="245" fill="#000" />

                                {playing ? (
                                    <>
                                        <rect x="165" y="140" width="55" height="210" rx="8" fill="#fff" />
                                        <rect x="270" y="140" width="55" height="210" rx="8" fill="#fff" />
                                    </>
                                ) : (
                                    <path d="M176.828 341.011V140.824l187.489 100.098z" fill="#fff" />
                                )}
                            </svg>
                        </button>
                    </div>

                    <div className="syrup-content">
                        <img src={Container1} alt="" loading="lazy" />
                        <p>Golden Jaggery Syrup</p>
                    </div>

                    <div className="syrup-content">
                        <img src={Maskgroup} alt="" loading="lazy" />
                        <p>Golden Jaggery Syrup</p>
                    </div>

                    <div className="syrup-content">
                        <img src={Maskgroup1} alt="" loading="lazy" />
                        <p>Golden Jaggery Syrup</p>
                    </div>
                </div>
            </div>

            <div className="customer-say">
                <div
                    className="container"
                    onMouseEnter={() => setIsReviewHovered(true)}
                    onMouseLeave={() => setIsReviewHovered(false)}
                >
                    <div className='customer'>
                        <h2>What Our <br /> Customers Say</h2>
                        <div>
                            <p>At GreenBite, we believe that real wellness begins with mindful eating. Food isn’t just about satisfying hunger — it’s about nourishing your body, mind, and soul.</p>
                            <div className="shop-btn">
                                <a href="/shop">Shop Now</a>
                                <img src={rotatearrow} alt='' />
                            </div>
                        </div>
                    </div>

                    <div className="slider-container" ref={reviewWrapRef}>
                        <div
                            className="review-viewport"
                            style={{ width: reviewSize.vw }}
                        >
                            <div
                                className="review-track"
                                ref={reviewTrackRef}
                                onTransitionEnd={onReviewTransitionEnd}
                                style={{
                                    transform: `translateX(${-pos * (reviewSize.cw + reviewSize.gap)}px)`,
                                    transition: reviewMoving && !isViewportResizing ? "transform 0.6s ease" : "none",
                                }}
                            >
                                {reviewItems.map((item, i) => (
                                    <div className="img-box" key={i}>
                                        <div className='img'>
                                            <img src={item.img} alt="" loading="lazy" />
                                        </div>

                                        <div>
                                            <div className='ratings'>
                                                <img src={rating} alt="" loading="lazy" />
                                                <img src={rating} alt="" loading="lazy" />
                                                <img src={rating} alt="" loading="lazy" />
                                                <img src={rating} alt="" loading="lazy" />
                                                <img src={rating} alt="" loading="lazy" />
                                            </div>
                                            <h3>{item.title}</h3>
                                            <p>{item.text}</p>
                                            <span>{item.by}</span>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>
                    </div>

                    <div className="slider-controller">
                        <div onClick={prevReview}>
                            <img src={Caretdown} alt="" />
                        </div>
                        <div>
                            <h2>{String((pos % count) + 1).padStart(2, "0")}</h2>
                        </div>
                        <div onClick={nextReview}>
                            <img alt="" src={Caretdown1} />
                        </div>
                    </div>
                </div>
            </div>

            <div className='featured-in' ref={featuredWrapRef}>
                <div
                    className='featured-track'
                    style={{ "--featured-scroll-distance": `${-featuredSetWidth}px` }}
                >
                    {Array.from({ length: featuredCopyCount }, (_, copyIndex) => (
                        <div
                            className='featured-set'
                            key={copyIndex}
                            ref={copyIndex === 0 ? featuredSetRef : undefined}
                            aria-hidden={copyIndex > 0}
                        >
                            {featured.map((name, i) => (
                                <div className='img-box' key={`${copyIndex}-${i}`}>
                                    <img src={amacaado} alt="" loading="lazy" />
                                    <h2>{name}</h2>
                                </div>
                            ))}
                        </div>
                    ))}
                </div>
            </div>

            {/* <Footer /> */}
        </main>

    )
}
export default Home;