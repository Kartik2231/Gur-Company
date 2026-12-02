import { useMemo, useState } from "react";
import { Link, useParams } from "react-router-dom";
import rotateArrow from "../assets/rotate-arrow.png";
import healthySoilImage from "../assets/image_a4ea8412.jpeg";
import organicFarmingImage from "../assets/image_617ce510.jpeg";
import wholeGrainsImage from "../assets/image_8d5e57d0.jpeg";
import familyImage from "../assets/image_ea7636fb.jpeg";
import sustainableFarmingImage from "../assets/image_4062911f.jpeg";
import dairyImage from "../assets/image_7f5a11a1.jpeg";
import arrow from '../assets/arrow.png'

const categories = [
  "All Blogs",
  "Farming Tips",
  "Healthy Living",
  "Food & Nutrition",
  "Lifestyle",
];

const articles = [
  {
    title: "5 Easy Tips for Healthy Soil",
    category: "Farming Tips",
    date: "25 Apr 2025",
    image: healthySoilImage,
    excerpt:
      "Healthy soil is the foundation of healthy crops. Here are five simple tips to keep your soil fertile and productive naturally.",
  },
  {
    title: "Organic Farming: A Better Choice",
    category: "Farming Tips",
    date: "20 Apr 2025",
    image: organicFarmingImage,
    excerpt:
      "Learn why organic farming is good for your health, your farm, and the environment.",
  },
  {
    title: "Benefits of Whole Grains",
    category: "Food & Nutrition",
    date: "15 Apr 2025",
    image: wholeGrainsImage,
    excerpt:
      "Whole grains are packed with nutrients. Discover their amazing health benefits.",
  },
  {
    title: "Healthy Food for a Happy Family",
    category: "Healthy Living",
    date: "10 Apr 2025",
    image: familyImage,
    excerpt:
      "Simple and nutritious food choices for a healthier, happier family.",
  },
  {
    title: "Smart Farming for a Sustainable Future",
    category: "Farming Tips",
    date: "05 Apr 2025",
    image: sustainableFarmingImage,
    excerpt:
      "Discover modern farming techniques to increase yield and protect nature.",
  },
  {
    title: "The Power of Dairy Products",
    category: "Food & Nutrition",
    date: "01 Apr 2025",
    image: dairyImage,
    excerpt:
      "How milk and dairy products support strong bones and overall health.",
  },
  {
    title: "Everyday Ways to Enjoy Natural Sweetness",
    category: "Lifestyle",
    date: "28 Mar 2025",
    image: wholeGrainsImage,
    excerpt:
      "Bring a touch of traditional jaggery to your favorite drinks and recipes.",
  },
  {
    title: "Choosing Better Ingredients for Your Kitchen",
    category: "Healthy Living",
    date: "22 Mar 2025",
    image: organicFarmingImage,
    excerpt:
      "A few thoughtful ingredient swaps can make everyday meals feel special.",
  },
  {
    title: "Small Rituals for Mindful Eating",
    category: "Lifestyle",
    date: "16 Mar 2025",
    image: dairyImage,
    excerpt:
      "Make more room for nourishing food and meaningful moments around the table.",
  },
  {
    title: "Composting at Home Made Simple",
    category: "Farming Tips",
    date: "10 Mar 2025",
    image: healthySoilImage,
    excerpt:
      "Turn kitchen scraps into nutrient-rich compost and give your garden soil a natural boost.",
  },
  {
    title: "Save Water and Grow a Better Harvest",
    category: "Farming Tips",
    date: "04 Mar 2025",
    image: sustainableFarmingImage,
    excerpt:
      "Smart watering habits help crops thrive while making every drop count on the farm.",
  },
  {
    title: "Fresh Vegetables for Everyday Meals",
    category: "Food & Nutrition",
    date: "26 Feb 2025",
    image: organicFarmingImage,
    excerpt:
      "Add color, flavor, and helpful nutrients to your plate with seasonal vegetables.",
  },
  {
    title: "A Wholesome Start with Whole Grains",
    category: "Food & Nutrition",
    date: "20 Feb 2025",
    image: wholeGrainsImage,
    excerpt:
      "Choose filling whole grains for an easy, nourishing start to your day.",
  },
  {
    title: "Small Healthy Habits for the Whole Family",
    category: "Healthy Living",
    date: "14 Feb 2025",
    image: familyImage,
    excerpt:
      "Simple routines around food and family time can support wellbeing every day.",
  },
  {
    title: "Choosing Dairy for a Balanced Diet",
    category: "Food & Nutrition",
    date: "08 Feb 2025",
    image: dairyImage,
    excerpt:
      "Explore easy ways to enjoy dairy as part of a varied and balanced diet.",
  },
  {
    title: "Make Mindful Eating Part of Your Day",
    category: "Lifestyle",
    date: "02 Feb 2025",
    image: familyImage,
    excerpt:
      "Slow down, enjoy each bite, and make everyday meals a little more meaningful.",
  },
  {
    title: "Fresh Herbs to Brighten Your Kitchen",
    category: "Lifestyle",
    date: "27 Jan 2025",
    image: organicFarmingImage,
    excerpt:
      "A handful of fresh herbs can bring more aroma and flavor to home-cooked food.",
  },
  {
    title: "Farm-Fresh Choices for a Healthier Table",
    category: "Healthy Living",
    date: "21 Jan 2025",
    image: sustainableFarmingImage,
    excerpt:
      "Thoughtful, fresh ingredients make it easier to create nourishing family meals.",
  },
];

const POSTS_PER_PAGE = 6;

function LeafMark() {
  return (
    <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path d="M20 4C11 4 5 7 4 13c-.7 4 2.2 6.5 5.7 5.2C15.5 16 18.5 10 20 4Z" fill="currentColor" />
      <path d="M3 21c3-5 7-8 12-11" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
    </svg>
  );
}

function Blog() {
  const [activeCategory, setActiveCategory] = useState("All Blogs");
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);

  const filteredArticles = useMemo(() => {
    const query = search.trim().toLowerCase();
    return articles.filter((article) => {
      const matchesCategory =
        activeCategory === "All Blogs" || article.category === activeCategory;
      const matchesSearch =
        !query ||
        `${article.title} ${article.category} ${article.excerpt}`
          .toLowerCase()
          .includes(query);
      return matchesCategory && matchesSearch;
    });
  }, [activeCategory, search]);

  const pageCount = Math.max(
    1,
    Math.ceil(filteredArticles.length / POSTS_PER_PAGE),
  );
  const currentPage = Math.min(page, pageCount);
  const pageArticles = filteredArticles.slice(
    (currentPage - 1) * POSTS_PER_PAGE,
    currentPage * POSTS_PER_PAGE,
  );

  const selectCategory = (category) => {
    setActiveCategory(category);
    setPage(1);
  };

  return (
    <main className="editorial-page blog-page">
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
              <span>Blog</span>
            </p>
          </div>
          <p className="editorial-eyebrow">Our Blogs</p>
          <h1>Blog</h1>
          <p className="editorial-description">
            Explore practical farming tips, healthy living ideas, and food
            inspiration to bring natural goodness to your family’s table.
          </p>
          <div className="blog-shop-btn">
            <a href="/shop">Shop Now</a>
            <img src={arrow} alt="" />
          </div>
        </div>
      </section>

      <section className="blog-articles">
        <div className="container blog-layout">
          <div className="blog-main">
            <div className="blog-tabs" role="tablist" aria-label="Blog categories">
              {categories.map((category) => (
                <button
                  type="button"
                  role="tab"
                  id={`blog-tab-${categories.indexOf(category)}`}
                  aria-selected={activeCategory === category}
                  aria-controls="blog-posts"
                  className={activeCategory === category ? "is-active" : ""}
                  key={category}
                  onClick={() => selectCategory(category)}
                >
                  {category !== "All Blogs" && <LeafMark />}
                  {category}
                </button>
              ))}
            </div>

            {pageArticles.length ? (
              <div
                className="blog-card-grid"
                id="blog-posts"
                role="tabpanel"
                aria-labelledby={`blog-tab-${categories.indexOf(activeCategory)}`}
              >
                {pageArticles.map((article) => (
                  <article className="blog-card" id={`blog-${articles.indexOf(article)}`} key={article.title}>
                    <div className="blog-card-media">
                      <img className="blog-card-image" src={article.image} alt="" />
                      <span className="blog-date">
                        <svg viewBox="0 0 16 16" fill="none" aria-hidden="true">
                          <rect x="2" y="3.5" width="12" height="10" rx="1.5" stroke="currentColor" strokeWidth="1.5" />
                          <path d="M5 2v3M11 2v3M2 6.5h12" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
                        </svg>
                        {article.date}
                      </span>
                    </div>
                    <div className="blog-card-content">
                      <h2>{article.title}</h2>
                      <p>{article.excerpt}</p>
                      <Link to={`/blog/${article.title.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "")}`} className="blog-read-more">
                        Read More
                        <img className="blog-read-more-arrow" src={rotateArrow} alt="" />
                      </Link>
                    </div>
                  </article>
                ))}
              </div>
            ) : (
              <p className="blog-empty">No blog posts match your search.</p>
            )}

            {pageCount > 1 && (
              <nav className="blog-pagination" aria-label="Blog pages">
                <button
                  type="button"
                  aria-label="Previous page"
                  disabled={currentPage === 1}
                  onClick={() => setPage(currentPage - 1)}
                >
                  ‹
                </button>
                {Array.from({ length: pageCount }, (_, index) => index + 1).map(
                  (pageNumber) => (
                    <button
                      type="button"
                      aria-label={`Page ${pageNumber}`}
                      aria-current={currentPage === pageNumber ? "page" : undefined}
                      className={currentPage === pageNumber ? "is-active" : ""}
                      key={pageNumber}
                      onClick={() => setPage(pageNumber)}
                    >
                      {pageNumber}
                    </button>
                  ),
                )}
                <button
                  type="button"
                  aria-label="Next page"
                  disabled={currentPage === pageCount}
                  onClick={() => setPage(currentPage + 1)}
                >
                  ›
                </button>
              </nav>
            )}
          </div>

          <aside className="blog-sidebar">
            <label className="blog-search">
              <input
                type="search"
                aria-label="Search blogs"
                placeholder="Search blogs..."
                value={search}
                onChange={(event) => {
                  setSearch(event.target.value);
                  setPage(1);
                }}
              />
              <span className="blog-search-icon" aria-hidden="true">
                <svg viewBox="0 0 24 24" fill="none">
                  <circle cx="10.8" cy="10.8" r="6.8" stroke="currentColor" strokeWidth="2" />
                  <path d="m16 16 5 5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
                </svg>
              </span>
            </label>

            <section className="blog-sidebar-panel">
              <h2><LeafMark /> Categories</h2>
              {categories.slice(1).map((category) => (
                <button type="button" key={category} onClick={() => selectCategory(category)}>
                  {category}<span aria-hidden="true">›</span>
                </button>
              ))}
            </section>

            <section className="blog-sidebar-panel blog-recent">
              <h2><LeafMark /> Recent Posts</h2>
              {articles.slice(0, 3).map((article) => (
                <button
                  type="button"
                  className="blog-recent-post"
                  key={article.title}
                  onClick={() => {
                    setActiveCategory("All Blogs");
                    setSearch("");
                    setPage(Math.floor(articles.indexOf(article) / POSTS_PER_PAGE) + 1);
                  }}
                >
                  <img src={article.image} alt="" />
                  <span>
                    <strong>{article.title}</strong>
                    <small>{article.date}</small>
                  </span>
                </button>
              ))}
            </section>
          </aside>
        </div>
      </section>


      {/*  */}
      <section className="happier-future field-to-family">
        <div className="container">
          <div className="content">
            <h2>Stay Updated with Field to Family
            </h2>
            <p>Get the latest blogs, farming tips and healthy living ideas straight to your inbox.</p>
          </div>
          <div className="our-journey-btn">
            <svg className="mail-icon" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
              <path d="M2 5.5A1.5 1.5 0 0 1 3.5 4h17A1.5 1.5 0 0 1 22 5.5v.4l-10 6.2L2 5.9v-.4Zm0 3.1V18.5A1.5 1.5 0 0 0 3.5 20h17a1.5 1.5 0 0 0 1.5-1.5V8.6l-9.5 5.9a1 1 0 0 1-1 0L2 8.6Z" />
            </svg>
            <input type="email" placeholder="Your Email Address" />
            <a href="#">Subscribe</a>
            <img alt="" src="/src/assets/arrow.png" />
          </div>
        </div>
      </section>
    </main>
  );
}



export function BlogPost() {
  const { slug } = useParams();
  const article = articles.find((item) =>
    item.title.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "") === slug
  );

  if (!article) {
    return (
      <main className="blog-single-page">
        <div className="blog-single-inner">
          <p className="editorial-eyebrow">Our Blogs</p>
          <h1>Article not found</h1>
          <Link className="blog-back-link" to="/blog">← Back to all blogs</Link>
        </div>
      </main>
    );
  }

  return (
    <main className="blog-single-page">
      <article className="blog-single-inner">
        <div className="blog-single-breadcrumb">
          <Link to="/">Home</Link><span>›</span><Link to="/blog">Blog</Link><span>›</span><span>{article.title}</span>
        </div>
        <p className="editorial-eyebrow">{article.category} · {article.date}</p>
        <h1>{article.title}</h1>
        <img className="blog-single-image" src={article.image} alt={article.title} />
        <p className="blog-single-lead">{article.excerpt}</p>
        <Link className="blog-back-link" to="/blog">← Back to all blogs</Link>
      </article>
    </main>
  );
}

export default Blog;
