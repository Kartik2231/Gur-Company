import React, { useState, useEffect, useRef } from "react";
import logo from '../assets/The Gur Company Round Sticker Transparent 3.png';
import searchicon from '../assets/search-icon.png';
import wishlistIcon from '../assets/wishlistIcon.png';
import cartIcon from '../assets/cart.png';
import profileIcon from '../assets/Icon.svg';
// import profile from '../assets/icon.svg';
import { Link, useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { useProductCatalog } from "../context/ProductContext";
import { gurProducts } from "../data/gurLifeProducts.js";

const DropdownArrow = () => (
    <svg className="dropdown-arrow" viewBox="0 0 12 8" aria-hidden="true">
        <path d="M1 1.5h10L6 6.5z" fill="currentColor" />
    </svg>
);

function Header() {
    const offers = Array(8).fill("Get 10% OFF on Your First Order");
    const location = useLocation();
    const navigate = useNavigate();
    const { user, logout, cart, wishlist, orders, notifyLoginRequired } = useAuth();
    const { products } = useProductCatalog();
    const [isOpen, setIsOpen] = useState(false);
    const [isInsiderOpen, setIsInsiderOpen] = useState(false);
    const [isCollectionOpen, setIsCollectionOpen] = useState(false);
    const [isGurLifeOpen, setIsGurLifeOpen] = useState(false);
    const [isCustomersOpen, setIsCustomersOpen] = useState(false);
    const [isProfileMenuOpen, setIsProfileMenuOpen] = useState(false);
    const [isSticky, setIsSticky] = useState(false);
    const [showMobileSearch, setShowMobileSearch] = useState(false);
    const [searchQuery, setSearchQuery] = useState("");
    const searchableProducts = [...products, ...gurProducts.map(p => ({ ...p, category: "Gur Life" }))];
    const searchResults = searchQuery.trim() ? searchableProducts.filter(p => `${p.name} ${p.category || ""} ${p.description || ""}`.toLowerCase().includes(searchQuery.trim().toLowerCase())).slice(0, 10) : [];
    const navRef = useRef(null);

    const handleSearchSubmit = (event) => {
        event.preventDefault();
        const query = searchQuery.trim();
        if (!query) return;
        navigate(`/search?q=${encodeURIComponent(query)}`);
        setSearchQuery("");
        setShowMobileSearch(false);
    };

    const handleAccountLink = (event, path) => {
        if (user) return;
        event.preventDefault();
        notifyLoginRequired();
        navigate("/login", { state: { from: path } });
    };

    const handleProfileClick = (event) => {
        if (!user) {
            handleAccountLink(event, "/profile");
            return;
        }
        event.preventDefault();
        setIsProfileMenuOpen(true);
    };

    const handleLogout = async () => {
        if (await logout()) navigate("/");
    };

    const closeMenus = () => {
        setIsCollectionOpen(false);
        setIsInsiderOpen(false);
        setIsGurLifeOpen(false);
        setIsCustomersOpen(false);
        setIsOpen(false);
        setIsProfileMenuOpen(false);
    };

    const toggleMenu = (menu) => {
        setIsCollectionOpen(menu === "collection" ? (open) => !open : false);
        setIsInsiderOpen(menu === "insider" ? (open) => !open : false);
        setIsGurLifeOpen(menu === "gurlife" ? (open) => !open : false);
        setIsCustomersOpen(menu === "customers" ? (open) => !open : false);
    };

    useEffect(() => {
        closeMenus();
        setShowMobileSearch(false);
        setIsProfileMenuOpen(false);
    }, [location.pathname]);

    useEffect(() => {
        const handleOutsideClick = (event) => {
            if (navRef.current && !navRef.current.contains(event.target)) {
                setIsCollectionOpen(false);
                setIsInsiderOpen(false);
                setIsGurLifeOpen(false);
                setIsCustomersOpen(false);
            }
            if (!event.target.closest(".profile-nav-wrap")) setIsProfileMenuOpen(false);
        };
        const handleEscape = (event) => {
            if (event.key === "Escape") closeMenus();
        };
        document.addEventListener("pointerdown", handleOutsideClick);
        document.addEventListener("keydown", handleEscape);
        return () => {
            document.removeEventListener("pointerdown", handleOutsideClick);
            document.removeEventListener("keydown", handleEscape);
        };
    }, []);

    useEffect(() => {
        const handleScroll = () => {
            if (window.scrollY > 30) {
                setIsSticky(true);
            } else {
                setIsSticky(false);
            }
        };

        handleScroll();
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
            <header className={`${isSticky ? "on-scroll " : ""}${location.pathname.toLowerCase() === "/recipes" ? "recipes-route-header " : ""}${location.pathname.toLowerCase() === "/gurlife" ? "gur-life-header " : ""}${location.pathname.toLowerCase() === "/profile" ? "profile-route-header " : ""}${location.pathname.toLowerCase() === "/login" ? "login-route-header " : ""}${location.pathname.toLowerCase().startsWith("/blog/") ? "blog-post-header " : ""}${(["/admin", "/cart", "/wishlist", "/checkout", "/search", "/login", "/orders"].includes(location.pathname.toLowerCase()) || location.pathname.toLowerCase().startsWith("/product/") || location.pathname.toLowerCase().startsWith("/orders/")) ? "account-route-header" : ""}`}>
                <div className="container">

                    <button className="nav-toggle-btn" onClick={() => setIsOpen(true)}>
                        &#9776;
                    </button>

                    <div className={`nav-canvas ${isOpen ? "open" : ""}`} ref={navRef}>
                        <button className="nav-close-btn" onClick={() => setIsOpen(false)}>
                            &times;
                        </button>
                        <nav>
                            <ul>
                                <li>
                                    <Link to="/" className="active" onClick={closeMenus}>
                                        <span className="nav-link-label">Home</span>
                                    </Link>
                                </li>
                                <li>
                                    <div className={`nav-dropdown collection-dropdown${isCollectionOpen ? " is-open" : ""}`}>
                                        <button
                                            className="nav-dropdown-trigger"
                                            type="button"
                                            aria-haspopup="true"
                                            aria-expanded={isCollectionOpen}
                                            aria-controls="gur-collection-submenu"
                                            onClick={() => toggleMenu("collection")}
                                        >
                                            <span className="nav-link-label">Gur Collection</span>
                                            <DropdownArrow />
                                        </button>
                                        <ul className="nav-submenu" id="gur-collection-submenu">
                                            <li><Link to="/shop" onClick={closeMenus}>Shop All Products</Link></li>
                                            <li><Link to="/about" onClick={closeMenus}>About Us</Link></li>
                                        </ul>
                                    </div>
                                </li>
                                <li>
                                    <div className={`nav-dropdown${isInsiderOpen ? " is-open" : ""}`}>
                                        <button
                                            className="nav-dropdown-trigger"
                                            type="button"
                                            aria-haspopup="true"
                                            aria-expanded={isInsiderOpen}
                                            aria-controls="gur-insider-submenu"
                                            onClick={() => toggleMenu("insider")}
                                        >
                                            <span className="nav-link-label">Gur Insider</span>
                                            <DropdownArrow />
                                        </button>
                                        <ul className="nav-submenu" id="gur-insider-submenu">
                                            <li>
                                                <Link to="/our-story" onClick={closeMenus}>
                                                    Our Story
                                                </Link>
                                            </li>
                                            <li>
                                                <Link to="/blog" onClick={closeMenus}>
                                                    Blog
                                                </Link>
                                            </li>
                                        </ul>
                                    </div>
                                </li>
                                <li>
                                    <div className={`nav-dropdown${isGurLifeOpen ? " is-open" : ""}`}>
                                        <button className="nav-dropdown-trigger" type="button" aria-haspopup="true" aria-expanded={isGurLifeOpen} onClick={() => toggleMenu("gurlife")}>
                                            <span className="nav-link-label">Gur Life</span><DropdownArrow />
                                        </button>
                                        <ul className="nav-submenu">
                                            <li><Link to="/GurLife" onClick={closeMenus}>Gur Life</Link></li>
                                            <li><Link to="/recipes" onClick={closeMenus}>Recipes</Link></li>
                                        </ul>
                                    </div>
                                </li>
                                <li>
                                    <div className={`nav-dropdown${isCustomersOpen ? " is-open" : ""}`}>
                                        <button
                                            className="nav-dropdown-trigger"
                                            type="button"
                                            aria-haspopup="true"
                                            aria-expanded={isCustomersOpen}
                                            aria-controls="customers-submenu"
                                            onClick={() => toggleMenu("customers")}
                                        >
                                            <span className="nav-link-label">Customers</span>
                                            <DropdownArrow />
                                        </button>
                                        <ul className="nav-submenu" id="customers-submenu">
                                            <li><Link to="/customers" onClick={closeMenus}>Our Customers</Link></li>
                                            <li><Link to="/Contact" onClick={closeMenus}>Contact Us</Link></li>
                                        </ul>
                                    </div>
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

                        <form className={`search-field ${showMobileSearch ? "active-search" : ""}`} onSubmit={handleSearchSubmit}>
                            <button type="submit" className="search-submit-button" aria-label="Search products">
                                <img src={searchicon} alt="" />
                            </button>
                            <input type="search" value={searchQuery} onChange={(event) => setSearchQuery(event.target.value)} onKeyDown={(event) => { if (event.key === "Escape") setSearchQuery(""); }} placeholder="Search by taste, use, or curiosity." aria-label="Search products" />
                            {searchQuery.trim() && <div className="header-search-results">{searchResults.length ? searchResults.map(product => <Link key={product.id} to={`/product/${product.id}`} onClick={() => { setSearchQuery(""); setShowMobileSearch(false); }}><img src={product.image} alt="" /><span><strong>{product.name}</strong><small>{product.category}</small></span><b>→</b></Link>) : <p>No matching products found</p>}</div>}

                            {/* mobile close button */}
                            <button
                                type="button"
                                className="search-close-btn"
                                onClick={() => setShowMobileSearch(false)}
                                aria-label="Close search"
                            >
                                &times;
                            </button>
                        </form>

                        <div className="wishlist-section">
                            <Link className="account-nav-icon" to="/wishlist" onClick={(event) => handleAccountLink(event, "/wishlist")}>
                                <img src={wishlistIcon} alt="" />
                                <span>Wishlist</span>
                                <b>{wishlist.length}</b>
                            </Link>
                            <Link className="account-nav-icon" to="/cart" onClick={(event) => handleAccountLink(event, "/cart")}>
                                <img src={cartIcon} alt="" />
                                <span>Cart</span>
                                <b>{cart.reduce((n, p) => n + p.qty, 0)}</b>
                            </Link>
                            <div
                                className={`profile-nav-wrap${isProfileMenuOpen ? " is-open" : ""}`}
                                onMouseEnter={() => setIsProfileMenuOpen(true)}
                                onMouseLeave={() => setIsProfileMenuOpen(false)}
                                onFocus={() => setIsProfileMenuOpen(true)}
                                onBlur={(event) => {
                                    if (!event.currentTarget.contains(event.relatedTarget)) setIsProfileMenuOpen(false);
                                }}
                            >
                                <Link className="account-nav-icon" to="/profile" onClick={handleProfileClick} aria-haspopup="true" aria-expanded={isProfileMenuOpen}>
                                    <img src={profileIcon} alt="" />
                                    <span>Profile</span>
                                </Link>
                                <button
                                    className="profile-menu-toggle"
                                    type="button"
                                    aria-label={isProfileMenuOpen ? "Hide profile menu" : "Show profile menu"}
                                    aria-expanded={isProfileMenuOpen}
                                    onClick={() => setIsProfileMenuOpen(open => !open)}
                                >
                                    <svg viewBox="0 0 12 8" aria-hidden="true"><path d="m1 1.5 5 5 5-5" /></svg>
                                </button>
                                <div className="profile-menu-dropdown">
                                    <Link className="profile-menu-link" to="/profile" onClick={() => setIsProfileMenuOpen(false)}>
                                        <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                                            <circle cx="12" cy="8" r="4" />
                                            <path d="M5 21a7 7 0 0 1 14 0" />
                                        </svg>
                                        <span>My Account</span>
                                    </Link>
                                    <Link className="profile-menu-link" to="/orders" onClick={() => setIsProfileMenuOpen(false)}>
                                        <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                                            <path d="M9 5H7a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V7a2 2 0 0 0-2-2h-2" />
                                            <rect x="9" y="3" width="6" height="4" rx="2" />
                                            <path d="M9 12h6" />
                                            <path d="M9 16h6" />
                                        </svg>
                                        <span>My Orders</span>
                                        <b>{orders.length}</b>
                                    </Link>
                                    <button
                                        className="profile-menu-link"
                                        type="button"
                                        onClick={() => {
                                            setIsProfileMenuOpen(false);
                                            handleLogout();
                                        }}
                                    >
                                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                                            <path d="M10 17l5-5-5-5M15 12H3" />
                                            <path d="M12 3h6a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-6" />
                                        </svg>
                                        <span>Sign out</span>
                                    </button>
                                </div>
                            </div>
                            {user
                                ? null
                                : <button className="header-auth-button" onClick={() => navigate("/login")}>Login</button>}
                        </div>
                    </div>
                </div>
            </header>
        </>
    )
}


export default Header;