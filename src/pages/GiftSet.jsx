import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import giftBox from "../assets/gift-set.jpeg";
import festiveGiftBox from "../assets/gift-rap.jpeg";
import syrupVideo from "../assets/video-hai.mp4";
import { products } from "../data/products";

const giftIdeas = [
  {
    productId: "gift-chai-time",
    eyebrow: "FOR SLOW MORNINGS",
  },
  {
    productId: "gift-family-favourites",
    eyebrow: "MADE TO SHARE",
  },
  {
    productId: "gift-golden-kitchen",
    eyebrow: "FOR THE HOME COOK",
  },
];

const giftingMoments = [
  {
    eyebrow: "FOR CHAI BREAKS",
    title: "A small thank-you",
    description: "A familiar pairing for someone who makes the everyday feel warmer.",
    productId: "gift-chai-time",
    number: "01",
  },
  {
    eyebrow: "FOR FAMILY TABLES",
    title: "Something to share",
    description: "A trio of classic gur favourites for a home that loves to gather.",
    productId: "gift-family-favourites",
    number: "02",
  },
  {
    eyebrow: "FOR HOME COOKS",
    title: "A sweeter kitchen",
    description: "Everyday ingredients for the recipes and rituals they make their own.",
    productId: "gift-golden-kitchen",
    number: "03",
  },
];

function GiftSetVideo() {
  const videoRef = useRef(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [videoError, setVideoError] = useState("");

  useEffect(() => {
    const video = videoRef.current;
    if (!video || typeof IntersectionObserver === "undefined") return undefined;

    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) {
        video.play()
          .then(() => setIsPlaying(true))
          .catch(() => setIsPlaying(false));
      } else {
        video.pause();
        setIsPlaying(false);
      }
    }, { threshold: 0.25 });
    observer.observe(video);

    return () => {
      observer.disconnect();
      video.pause();
    };
  }, []);

  const toggleVideo = () => {
    const video = videoRef.current;
    if (!video) return;

    if (video.paused) {
      video.play()
        .then(() => setVideoError(""))
        .catch(() => setVideoError("The video could not play. Please try again."));
      return;
    }

    video.pause();
  };

  const poster = products.find((product) => product.id === "jaggery-syrup")?.image;

  return (
    <figure className="gift-video-card">
      <video
        ref={videoRef}
        loop
        muted
        playsInline
        preload="none"
        poster={poster}
        onPlay={() => { setIsPlaying(true); setVideoError(""); }}
        onPause={() => setIsPlaying(false)}
        onError={() => setVideoError("The video could not load right now.")}
        aria-label="Golden jaggery syrup being served"
      >
        <source src={syrupVideo} type="video/mp4" />
      </video>
      <button
        className="gift-video-control"
        type="button"
        onClick={toggleVideo}
        aria-label={isPlaying ? "Pause Golden Jaggery Syrup video" : "Play Golden Jaggery Syrup video"}
        aria-pressed={isPlaying}
      >
        <svg viewBox="0 0 64 64" aria-hidden="true">
          <circle cx="32" cy="32" r="31" fill="currentColor" />
          {isPlaying ? (
            <>
              <rect x="22" y="19" width="7" height="26" rx="1.5" fill="#fff" />
              <rect x="35" y="19" width="7" height="26" rx="1.5" fill="#fff" />
            </>
          ) : (
            <path d="M25 19v26l21-13z" fill="#fff" />
          )}
        </svg>
      </button>
      <figcaption>Golden Jaggery Syrup</figcaption>
      {videoError && <p className="gift-video-error" role="status">{videoError}</p>}
    </figure>
  );
}

function GiftSet() {
  return (
    <main className="gift-page">
      <section className="gift-hero">
        <div className="gift-hero-inner">
          <div className="gift-hero-copy">
            <div className="gift-breadcrumb"><Link to="/">Home</Link><span aria-hidden="true">/</span><span>Gift Sets</span></div>
            <span className="gift-eyebrow"><i /> A LITTLE SWEETNESS, BEAUTIFULLY SHARED</span>
            <h1>Thoughtful gifts.<br /><em>Rooted in goodness.</em></h1>
            <p>Share the warmth of traditional gur with a considered collection for the people and moments that matter.</p>
            <a className="gift-primary-link" href="#gift-ideas">Explore gift ideas <span aria-hidden="true">↘</span></a>
            <div className="gift-hero-note"><span aria-hidden="true">✳</span> A sweeter way to say, “I thought of you.”</div>
          </div>
          <div className="gift-hero-visual">
            <img src={giftBox} alt="A gift box filled with jaggery favourites" />
            <span className="gift-visual-stamp">GOOD THINGS<br />TO SHARE</span>
          </div>
        </div>
      </section>

      <section className="gift-intro" aria-label="Gift set highlights">
        <div><span className="gift-intro-mark">01</span><p><strong>Made for sharing</strong><small>Thoughtful picks for every kind of gathering.</small></p></div>
        <div><span className="gift-intro-mark">02</span><p><strong>Rooted in tradition</strong><small>Classic gur favourites with a modern touch.</small></p></div>
        <div><span className="gift-intro-mark">03</span><p><strong>Sweet in the everyday</strong><small>Little rituals and recipes, made more special.</small></p></div>
      </section>

      <section className="gift-ideas" id="gift-ideas">
        <div className="gift-section-heading">
          <div><span className="gift-eyebrow">THE GIFTING EDIT</span><h2>Find their kind of sweet.</h2></div>
          <p>Start with a favourite ritual, then explore the products that bring it to life.</p>
        </div>
        <div className="gift-card-grid">
          {giftIdeas.map((idea, index) => {
            const bundle = products.find((product) => product.id === idea.productId);
            if (!bundle) return null;

            const includedProducts = (bundle.includedProductIds || [])
              .map((id) => products.find((product) => product.id === id))
              .filter(Boolean);

            return (
              <article className="gift-card" key={bundle.id}>
                <Link className="gift-card-image" to={`/product/${bundle.id}`} aria-label={`View ${bundle.name}`}>
                  <img src={bundle.image} alt={`${bundle.name} product set`} loading="lazy" />
                  <span className="gift-card-number">0{index + 1}</span>
                </Link>
                <div className="gift-card-content">
                  <span className="gift-eyebrow">{idea.eyebrow}</span>
                  <h3>{bundle.name}</h3>
                  <p>{bundle.description}</p>
                  <div className="gift-card-includes">
                    <span>INSIDE THIS SET</span>
                    <p>{includedProducts.map((product) => product.name).join(" · ")}</p>
                  </div>
                  <div className="gift-card-bottom">
                    <strong>₹{bundle.price}</strong>
                    <Link className="gift-card-link" to={`/product/${bundle.id}`}>View set <span aria-hidden="true">→</span></Link>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </section>

      <section className="gift-film-section" aria-labelledby="gift-film-title">
        <div className="gift-film-copy">
          <span className="gift-eyebrow">FROM OUR KITCHEN</span>
          <h2 id="gift-film-title">A little sweetness, in motion.</h2>
          <p>See how a drizzle of golden jaggery syrup brings a warm finishing touch to an everyday favourite.</p>
          <Link className="gift-film-link" to="/product/jaggery-syrup">Discover Golden Jaggery Syrup <span aria-hidden="true">→</span></Link>
        </div>
        <GiftSetVideo />
      </section>

      <section className="gift-moments-section" aria-labelledby="gift-moments-title">
        <div className="gift-moments-inner">
          <div className="gift-section-heading">
            <div><span className="gift-eyebrow">A GUIDE TO GIVING</span><h2 id="gift-moments-title">Find a set for their kind of moment.</h2></div>
            <p>Start with what they love. Each set page shows exactly what is included.</p>
          </div>
          <div className="gift-moments-grid">
            {giftingMoments.map((moment) => {
              const bundle = products.find((product) => product.id === moment.productId);
              if (!bundle) return null;

              return (
                <article className="gift-moment-card" key={moment.number}>
                  <span className="gift-moment-number">{moment.number}</span>
                  <span className="gift-eyebrow">{moment.eyebrow}</span>
                  <h3>{moment.title}</h3>
                  <p>{moment.description}</p>
                  <Link to={`/product/${bundle.id}`}>Explore {bundle.name} <span aria-hidden="true">→</span></Link>
                </article>
              );
            })}
          </div>
        </div>
      </section>

      <section className="gift-note">
        <img src={festiveGiftBox} alt="" loading="lazy" />
        <div>
          <span className="gift-eyebrow">A GIFT WITH A STORY</span>
          <h2>Goodness worth passing around.</h2>
          <p>From a cup of chai to a family recipe, bring a little more meaning to the moments you share.</p>
          <Link className="gift-primary-link" to="/shop">Browse the collection <span aria-hidden="true">→</span></Link>
        </div>
      </section>
    </main>
  );
}

export default GiftSet;
