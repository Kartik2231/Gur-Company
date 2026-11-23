import React, { useState, useEffect } from "react";
import logo from '../assets/The Gur Company Round Sticker Transparent 3.png';
import searchicon from '../assets/search-icon.png';
import wishlist from '../assets/icon.png';
import cart from '../assets/icon(1).png';
import profile from '../assets/icon.svg';
import { Link } from "react-router-dom";

const DropdownArrow = () => (
    <svg className="dropdown-arrow" viewBox="0 0 12 8" aria-hidden="true">
        <path d="M1 1.5h10L6 6.5z" fill="currentColor" />
    </svg>
);

function Header() {
    const offers = Array(8).fill("Get 10% OFF on Your First Order");
    const [isOpen, setIsOpen] = useState(false);
    const [isInsiderOpen, setIsInsiderOpen] = useState(false);
    const [isSticky, setIsSticky] = useState(false);
    const [showMobileSearch, setShowMobileSearch] = useState(false);

    useEffect(() => {
        const handleScroll = () => {
            if (window.scrollY > 30) {
                setIsSticky(true);
            } else {
                setIsSticky(false);
            }
        };

        window.addEventListener("scroll", handleScroll);
        return () => window.removeEventListener("scroll", handleScroll);
    }, []);

    return (
        <>
            <div className="top-header">
                <div className="orders">
                    <div className="orders-track">
                        {[...offers, ...offers].map((text, i) => (
                            <span key={i}>{text}</span>
                        ))}
                    </div>
                </div>
            </div>

            {/* Main Header */}
            <header className={isSticky ? "on-scroll" : ""}>
                <div className="container">

                    <button className="nav-toggle-btn" onClick={() => setIsOpen(true)}>
                        &#9776;
                    </button>

                    <div className={`nav-canvas ${isOpen ? "open" : ""}`}>
                        <button className="nav-close-btn" onClick={() => setIsOpen(false)}>
                            &times;
                        </button>
                        <nav>
                            <ul>
                                <li>
                                    <Link to="/" className="active" onClick={() => setIsOpen(false)}>
                                        <span className="nav-link-label">Home</span>
                                    </Link>
                                </li>
                                <li>
                                    <Link to="/about" onClick={() => setIsOpen(false)}>
                                        <span className="nav-link-label">Gur Collection</span>
                                        <DropdownArrow />
                                    </Link>
                                </li>
                                <li>
                                    <div className={`nav-dropdown${isInsiderOpen ? " is-open" : ""}`}>
                                        <button
                                            className="nav-dropdown-trigger"
                                            type="button"
                                            aria-haspopup="true"
                                            aria-expanded={isInsiderOpen}
                                            aria-controls="gur-insider-submenu"
                                            onClick={() => setIsInsiderOpen((open) => !open)}
                                        >
                                            <span className="nav-link-label">Gur Insider</span>
                                            <DropdownArrow />
                                        </button>
                                        <ul className="nav-submenu" id="gur-insider-submenu">
                                            <li>
                                                <Link to="/our-story" onClick={() => {
                                                    setIsOpen(false);
                                                    setIsInsiderOpen(false);
                                                }}>
                                                    Our Story
                                                </Link>
                                            </li>
                                            <li>
                                                <Link to="/blog" onClick={() => {
                                                    setIsOpen(false);
                                                    setIsInsiderOpen(false);
                                                }}>
                                                    Blog
                                                </Link>
                                            </li>
                                        </ul>
                                    </div>
                                </li>
                                <li>
                                    <Link to="/GurLife" onClick={() => setIsOpen(false)}>
                                        <span className="nav-link-label">Gur Life</span>
                                        <DropdownArrow />
                                    </Link>
                                </li>
                                <li>
                                    <a href="#" onClick={() => setIsOpen(false)}>
                                        <span className="nav-link-label">Customers</span>
                                        <DropdownArrow />
                                    </a>
                                </li>
                            </ul>
                        </nav>
                    </div>

                    <div className="logo">
                        <img src={logo} alt="" />
                    </div>

                    <div className="header-controls">
                        <button className="mobile-search-btn" onClick={() => setShowMobileSearch(true)}>
                            <img src={searchicon} alt="search" />
                        </button>

                        <div className={`search-field ${showMobileSearch ? "active-search" : ""}`}>
                            <img src={searchicon} alt="" />
                            <input type="text" placeholder="Search by taste, use, or curiosity." />

                            {/* mobile close button */}
                            <button
                                type="button"
                                className="search-close-btn"
                                onClick={() => setShowMobileSearch(false)}
                                aria-label="Close search"
                            >
                                &times;
                            </button>
                        </div>

                        {/* wishlist section */}
                        <div className="wishlist-section">
                            <div className="icon-box">
                                <img src={wishlist} alt="wishlist" />
                                <p>Wishlist</p>
                            </div>

                            <div className="icon-box">
                                <img src={cart} alt="cart" />
                                <p>Cart</p>
                            </div>

                            <div className="icon-box">
                                <img src={profile} alt="profile" />
                                <p>Profile</p>
                            </div>
                        </div>
                    </div>
                </div>
            </header>
        </>
    )
}
export default Header;
