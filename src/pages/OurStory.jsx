import { Link } from "react-router-dom";
import image from '../assets/image_702191e5.jpeg'
import arrow from '../assets/arrow.png'

function OurStory() {
  return (
    <main className="editorial-page story-page">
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
              <span>Our Story</span>
            </p>
          </div>
          <h1>From Fields to Family</h1>
          <p className="editorial-description">
            A journey of trust, care and a commitment to bring the best from
            nature to your home.
          </p>
          <div className="our-story-btn">
            <a href="#">Our Story</a>
            <img src={arrow} alt="" />
          </div>
        </div>

      </section>

      {/* dream rooted in nature */}
      <section className="nature">
        <div className="container">
          <div className="nature-img">
            <img src={image} alt="Nature" />
          </div>

          <div className="content">
            <div className="icon-box">
              <span className="nature-icon-circle">
                <svg
                  className="nature-icon"
                  xmlns="http://www.w3.org/2000/svg"
                  width="30"
                  height="30"
                  viewBox="0 0 30 30"
                  fill="none"
                  aria-hidden="true"
                >
                  <path
                    d="M15 25V15M14.5 16.5C10.2 16.5 7 13.3 7 9C11.3 9 14.5 12.2 14.5 16.5ZM15.5 13C15.5 8.7 18.7 5.5 23 5.5C23 9.8 19.8 13 15.5 13ZM10 25H20"
                    stroke="currentColor"
                    strokeWidth="1.8"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              </span>
              <p>Our Journey Begins</p>
            </div>
            <h2>A Dream Rooted in Nature</h2>
            <p>Field to Family was born from a simple yet powerful idea — to connect the purity of our farms with the health and happiness of every family. We saw the growing gap between natural farming and modern life, and we decided to bridge it.</p>

            <p>What started as a small effort to support local farmers has grown into a movement — a promise to deliver fresh, natural and farm-to-home goodness, while empowering the people who grow our food.</p>
          </div>

        </div>
      </section>

      {/* journey to growth */}
      <section className="journey-growth">
        <div className="icon-box icon-box-1">
          <span className="journey-icon-circle">
            <svg className="journey-icon" width="30" height="30" viewBox="0 0 64 64" fill="none" aria-hidden="true">
              <path d="M32 52V30M20 52H44" stroke="currentColor" strokeWidth="3" strokeLinecap="round" />
              <path d="M29 34C19 34 12 27 12 17C22 17 29 24 29 34ZM35 26C35 16 42 9 52 9C52 19 45 26 35 26Z" fill="currentColor" />
            </svg>
          </span>
          <h3>our milestones</h3>
        </div>

        <h2>a journey of growth</h2>
        <div className="container">
          <div className="icon-box">
            <span className="journey-icon-circle">
              <svg className="journey-icon" width="64" height="64" viewBox="0 0 64 64" fill="none" aria-hidden="true">
                <path d="M32 52V30M20 52H44" stroke="currentColor" strokeWidth="3" strokeLinecap="round" />
                <path d="M29 34C19 34 12 27 12 17C22 17 29 24 29 34ZM35 26C35 16 42 9 52 9C52 19 45 26 35 26Z" fill="currentColor" />
              </svg>
            </span>
            <h3>2018</h3>
            <p>The Idea</p>
            <p>A dream to support <br /> farmers and families.</p>
          </div>

          <div className="icon-box">
            <span className="journey-icon-circle">
              <svg className="journey-icon" width="64" height="64" viewBox="0 0 512 512" fill="none" aria-hidden="true">
                <g fill="currentColor">
                  <circle cx="112" cy="352" r="96" />
                  <circle cx="432" cy="392" r="64" />
                </g>
                <g fill="currentColor">
                  <path d="M104 266h16v30h-16zM163 284l14-8 15 26-14 8zM196 326l8-14 26 15-8 14zM198 367l30-1v16l-30 1zM164 397l14 8-15 26-14-8zM104 408h16v30h-16zM45 397l14-8 15 26-14 8zM20 367v-16h30v16zM44 327l8-14 26 15-8 14zM57 284l14-8 15 26-14 8z" />
                  <path d="M424 337h16v20h-16zM462 349l12-7 10 18-12 7zM480 379l7-12 18 10-7 12zM480 405h20v16h-20zM462 435l12 7-10 18-12-7zM424 427h16v20h-16zM386 435l-12 7-10-18 12-7zM360 405v-16h20v16zM374 379l-7-12 18-10 7 12zM386 349l-12-7 10-18 12 7z" />
                  <circle cx="112" cy="352" r="40" />
                  <circle cx="432" cy="392" r="16" />
                </g>
                <path d="M40 227c54-31 111-28 157-5 25 13 43 34 51 62v29c-25-37-52-54-87-62-38-9-75-3-107 8z" fill="currentColor" />
                <path d="M249 217c54 0 151 3 239 7v64h-37c-29 0-51 20-51 49v24h88v23h-35c-11-25-33-40-57-40-30 0-55 20-63 48H312v-80c0-14-8-24-20-24h-44v-49c0-12 1-19 1-22z" fill="currentColor" />
                <path d="M152 96h34v80h-34zM152 176h34l14 48h-48zM360 136h32v82h-32zM368 136c0-21 8-36 19-46l12 13c-10 9-15 20-15 33z" fill="currentColor" />
                <path d="M271 95h34l-17 122h-34z" fill="currentColor" />
                <rect x="80" y="64" width="248" height="32" rx="16" fill="currentColor" />
                <path d="M248 304h48v32h-48zM264 368h32v32h-32z" fill="currentColor" />
                <g fill="currentColor">
                  <circle cx="96" cy="352" r="8" />
                  <circle cx="112" cy="336" r="8" />
                  <circle cx="128" cy="352" r="8" />
                  <circle cx="112" cy="368" r="8" />
                  <circle cx="432" cy="392" r="5" />
                </g>
              </svg>
            </span>
            <h3>2019</h3>
            <p>The Start</p>
            <p>Our journey officialy <br /> begins.</p>
          </div>

          <div className="icon-box">
            <span className="journey-icon-circle">
              <svg className="journey-icon" width="64" height="64" viewBox="0 0 64 64" fill="none" aria-hidden="true">
                <circle cx="32" cy="17" r="7" fill="currentColor" />
                <circle cx="15" cy="23" r="6" fill="currentColor" />
                <circle cx="49" cy="23" r="6" fill="currentColor" />
                <path d="M20 49V45C20 37 25 31 32 31C39 31 44 37 44 45V49H20ZM5 48V44C5 37 9 32 15 32C18 32 21 33 23 36C20 39 19 43 19 48H5ZM45 48C45 43 44 39 41 36C43 33 46 32 49 32C55 32 59 37 59 44V48H45Z" fill="currentColor" />
              </svg>
            </span>
            <h3>2021</h3>
            <p>Growing Together</p>
            <p>A dream to support <br /> farmers and families.</p>
          </div>

          <div className="icon-box">
            <span className="journey-icon-circle">
              <svg className="journey-icon" width="64" height="64" viewBox="0 0 64 64" fill="none" aria-hidden="true">
                <path d="M20 12H44V25C44 33 39 38 32 38C25 38 20 33 20 25V12Z" fill="currentColor" />
                <path d="M20 17H12V21C12 27 16 31 23 32M44 17H52V21C52 27 48 31 41 32M29 38H35V46H44V52H20V46H29V38Z" stroke="currentColor" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </span>
            <h3>2023</h3>
            <p>Greater Impact</p>
            <p>A dream to support <br /> farmers and families.</p>
          </div>

          <div className="icon-box">
            <span className="journey-icon-circle">
              <svg className="journey-icon" width="64" height="64" viewBox="0 0 64 64" fill="none" aria-hidden="true">
                <path d="M32 53L11.8 33.6C6.5 28.5 6.7 19.4 12.7 14.6C18.1 10.3 25.7 11.5 30 16.2L32 18.4L34 16.2C38.3 11.5 45.9 10.3 51.3 14.6C57.3 19.4 57.5 28.5 52.2 33.6L32 53Z" fill="currentColor" />
              </svg>
            </span>
            <h3>Today</h3>
            <p>Stronger Together</p>
            <p>Continuing our mission<br /> for a healthier tomorrow.</p>
          </div>

        </div>
      </section>

      {/* our values */}
      <section className="our-values">
        <div className="icon-box-1">
          <span className="journey-icon-circle">
            <svg className="journey-icon" width="30" height="30" viewBox="0 0 64 64" fill="none" aria-hidden="true">
              <path d="M32 52V30M20 52H44" stroke="currentColor" strokeWidth="3" strokeLinecap="round" />
              <path d="M29 34C19 34 12 27 12 17C22 17 29 24 29 34ZM35 26C35 16 42 9 52 9C52 19 45 26 35 26Z" fill="currentColor" />
            </svg>
          </span>

          <h2>Our Values</h2>

        </div>

        <div className="image-box-container">
          <div className="imagebox">
            <svg className="values-icon" viewBox="0 0 64 64" fill="none" aria-hidden="true">
              <path d="M52 9C33 10 17 17 11 31c-5 12 3 23 14 21C43 49 51 31 52 9Z" fill="currentColor" />
              <path d="M10 55c8-12 18-21 32-30" stroke="currentColor" strokeWidth="4" strokeLinecap="round" />
            </svg>
            <h3>Natural Goodness</h3>
            <p>Pure and chemical-free <br />produce</p>
          </div>
          <div className="imagebox">
            <svg className="values-icon" viewBox="0 0 64 64" fill="none" aria-hidden="true">
              <path d="M5 18 14 5l14 9-8 13-7-4-5 4-7-5 4-4Zm54 0L50 5l-14 9 8 13 7-4 5 4 7-5-4-4Z" fill="currentColor" />
              <path d="m18 23 9-10c2-2 5-2 7 0l3 3 2-1c2-1 4 0 5 2l1 1 2-1c2-1 4 0 5 2l1 2 5 4-5 7-4-2-4 5-4-2-4 5-4-2-4 4-14-12c-2-2-2-4 0-5Z" fill="currentColor" />
              <path d="m24 19 9 7c2 2 4 2 6 0l3-3m-7 8 4 3m4-8 4 3m3-8 4 3" stroke="var(--teritary-color)" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
            <h3>Farmer Support</h3>
            <p>Empowering farmers for <br />a better future.</p>
          </div>
          <div className="imagebox">
            <svg className="values-icon" viewBox="0 0 64 64" fill="none" aria-hidden="true">
              <circle cx="32" cy="15" r="9" fill="currentColor" />
              <circle cx="12" cy="22" r="7" fill="currentColor" />
              <circle cx="52" cy="22" r="7" fill="currentColor" />
              <path d="M17 51V43c0-9 6-15 15-15s15 6 15 15v8H17ZM1 49v-6c0-7 5-12 11-12 4 0 7 2 9 5-3 3-4 7-4 13H1Zm46 0c0-6-1-10-4-13 2-3 5-5 9-5 6 0 11 5 11 12v6H47Z" fill="currentColor" />
            </svg>
            <h3>Family First</h3>
            <p>Health and happiness for every family.</p>
          </div>
          <div className="imagebox">
            <svg className="values-icon" viewBox="0 0 64 64" fill="none" aria-hidden="true">
              <circle cx="32" cy="32" r="26" stroke="currentColor" strokeWidth="4" />
              <path d="M6 32h52M32 6c8 8 12 17 12 26S40 50 32 58M32 6C24 14 20 23 20 32s4 18 12 26" stroke="currentColor" strokeWidth="3" strokeLinecap="round" />
              <path d="m20 19 5 2 2 5-4 3-5-2-2-5 4-3Zm16 15 5-2 5 3-1 6-5 2-4-4v-5ZM26 43l4-3 5 2 1 5-4 4-5-2-1-6Z" fill="currentColor" />
            </svg>
            <h3>Sustainable Growth</h3>
            <p>A greener planet for <br />generations.</p>
          </div>
        </div>
      </section>

      {/* happier future */}
      <section className="happier-future">
        <div className="container">

          <h2>Together, let's build a healthier and <br />happier future - <i>from fields to family</i></h2>

          <div className="our-journey-btn">
            <a href="#">Join Our Journey</a>
            <img src={arrow} alt="" />
          </div>
        </div>
      </section>
    </main >
  );
}

export default OurStory;