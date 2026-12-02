import { Link } from "react-router-dom";
import arrow from '../assets/arrow.png'
import honey from '../assets/image_df61a5c4.jpeg'
import imagefa from '../assets/image_ffa1735.jpeg'
import rotatearrow from '../assets/rotate-arrow.png'
import { useState } from "react";

function Contact() {

    const [formData, setFormData] = useState({
        name: "",
        email: "",
        subject: "",
        message: "",
    });
    const [errors, setErrors] = useState({});
    const [success, setSuccess] = useState("");
    const [openFaqIndex, setOpenFaqIndex] = useState(null);

    const faqItems = [
        {
            question: "How can I place an order?",
            answer: "Choose the products you want, add them to your cart, and complete checkout with your delivery details. If you need help placing an order, email us at hello@fieldtofamily.com.",
        },
        {
            question: "What are your shipping charges?",
            answer: "Shipping charges and estimated delivery details are shown at checkout after you enter your delivery address.",
        },
        {
            question: "Can I return a product?",
            answer: "Email us at hello@fieldtofamily.com with your order details. Our team will guide you through the next steps based on the product and its condition.",
        },
    ];

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData({ ...formData, [name]: value });
        setErrors({ ...errors, [name]: "" });
        setSuccess("");
    };

    const validate = () => {
        const newErrors = {};

        if (!formData.name.trim()) {
            newErrors.name = "Name is required";
        }

        if (!formData.email.trim()) {
            newErrors.email = "Email is required";
        } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
            newErrors.email = "Enter a valid email";
        }

        if (!formData.subject.trim()) {
            newErrors.subject = "Subject is required";
        }

        if (!formData.message.trim()) {
            newErrors.message = "Message is required";
        }

        return newErrors;
    };

    const handleSubmit = (e) => {
        e.preventDefault();
        const validationErrors = validate();

        if (Object.keys(validationErrors).length > 0) {
            setErrors(validationErrors);
            setSuccess("");
            return;
        }

        setErrors({});
        setSuccess("Message sent successfully");
        setFormData({ name: "", email: "", subject: "", message: "" });
    };
    return (
        <section className="contact">
            <div className="contact-banner">
                <div className="container">
                    <div className="content">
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

                                <span>Contact Us</span>
                            </p>
                        </div>

                        <h1>Contact Us</h1>
                        <h3>We’d Love to Hear From You!</h3>
                        <p>Have a question, feedback, or need assistance? Our team is here to help you. Reach out to us anytime — we’re just a message away!</p>

                        <div className="get-touch-btn">
                            <a href="#">Get in Touch</a>
                            <img src={arrow} alt="" />
                        </div>
                    </div>

                    <div className="honey">
                        <img src={honey} alt="" />
                    </div>

                </div>
            </div>


            {/* // icon boxes */}
            <section className="icon-boxes">
                <div class="container">
                    <div class="imagebox">
                        <svg width="48" height="48" viewBox="0 0 48 48" fill="none" xmlns="http://w3.org">
                            <circle cx="24" cy="24" r="24" fill="#AE683C" />
                            <path d="M29.5 27.2C28.4 27.2 27.3 27 26.3 26.7C26 26.6 25.6 26.7 25.4 26.9L23.4 28.9C20.9 27.6 18.9 25.6 17.6 23.1L19.6 21.1C19.8 20.9 19.9 20.5 19.8 20.2C19.5 19.2 19.3 18.1 19.3 17C19.3 16.5 18.9 16.1 18.4 16.1H15.4C14.9 16.1 14.5 16.5 14.5 17C14.5 25.3 21.2 32 29.5 32C30 32 30.4 31.6 30.4 31.1V28.1C30.4 27.6 30 27.2 29.5 27.2Z" fill="#f2f2f2" />
                        </svg>

                        <h3>Call Us</h3>
                        <p>+91 9876543210</p>
                        <p>Mon - Sat, 9AM - 6PM</p>
                    </div>
                    <div class="imagebox">
                        <svg width="48" height="48" viewBox="0 0 48 48" fill="none" xmlns="http://w3.org">
                            <circle cx="24" cy="24" r="24" fill="#AE683C" />
                            <path d="M31 18H17C16.175 18 15.5075 18.675 15.5075 19.5L15.5 28.5C15.5 29.325 16.175 30 17 30H31C31.825 30 32.5 29.325 32.5 28.5V19.5C32.5 18.675 31.825 18 31 18ZM31 21L24 25.375L17 21V19.5L24 23.875L31 19.5V21Z" fill="#f2f2f2" />
                        </svg>
                        <h3>Enail Us</h3>
                        <p>hello@fieldtofamily.com</p>
                        <p>We'll reply soon</p>
                    </div>
                    <div class="imagebox">
                        <svg width="48" height="48" viewBox="0 0 48 48" fill="none" xmlns="http://w3.org">
                            <circle cx="24" cy="24" r="24" fill="#AE683C" />
                            <path d="M24 15C20.685 15 18 17.685 18 21C18 25.5 24 32.5 24 32.5C24 32.5 30 25.5 30 21C30 17.685 27.315 15 24 15ZM24 23.25C22.755 23.25 21.75 22.245 21.75 21C21.75 19.755 22.755 18.75 24 18.75C25.245 18.75 26.25 19.755 26.25 21C26.25 22.245 25.245 23.25 24 23.25Z" fill="#f2f2f2" />
                        </svg>

                        <h3>Our Address</h3>
                        <p>123 Wellness Street,</p>
                        <p>New Delhi, India - 110001</p>
                    </div>
                    <div class="imagebox">
                        <svg width="48" height="48" viewBox="0 0 48 48" fill="none" xmlns="http://w3.org">
                            <circle cx="24" cy="24" r="24" fill="#AE683C" />
                            <path d="M28.5 26.5C27.85 26.5 27.27 26.75 26.82 27.16L20.89 23.71C20.94 23.51 20.98 23.31 20.98 23.1C20.98 22.89 20.94 22.69 20.89 22.49L26.75 19.07C27.21 19.5 27.82 19.77 28.5 19.77C29.92 19.77 31.07 18.62 31.07 17.2C31.07 15.78 29.92 14.63 28.5 14.63C27.08 14.63 25.93 15.78 25.93 17.2C25.93 17.41 25.97 17.61 26.02 17.81L20.16 21.23C19.7 20.8 19.09 20.53 18.41 20.53C16.99 20.53 15.84 21.68 15.84 23.1C15.84 24.52 16.99 25.67 18.41 25.67C19.09 25.67 19.7 25.4 20.16 24.97L26.08 28.43C26.03 28.61 26 28.8 26 29C26 30.38 27.12 31.5 28.5 31.5C29.88 31.5 31 30.38 31 29C31 27.62 29.88 26.5 28.5 26.5Z" fill="#f2f2f2" />
                        </svg>

                        <h3>Follow Us</h3>

                        <svg width="48" height="48" viewBox="0 0 48 48" fill="none" xmlns="http://w3.org">
                            <circle cx="24" cy="24" r="24" fill="#AE683C" />
                            <path d="M26.5 25.5H29L30 21.5H26.5V19.5C26.5 18.47 26.5 17.5 28.5 17.5H30V14.14C29.674 14.097 28.443 14 27.143 14C24.428 14 22.5 15.657 22.5 18.7V21.5H19.5V25.5H22.5V34H26.5V25.5Z" fill="#f2f2f2" />
                        </svg>

                        <svg width="48" height="48" viewBox="0 0 48 48" fill="none" xmlns="http://w3.org">
                            <circle cx="24" cy="24" r="24" fill="#AE683C" />
                            <path d="M24 15.8C26.67 15.8 26.987 15.81 28.041 15.858C29.016 15.902 29.545 16.065 29.898 16.202C30.365 16.383 30.698 16.6 31.048 16.95C31.398 17.3 31.615 17.633 31.796 18.1C31.933 18.453 32.096 18.982 32.14 19.957C32.188 21.011 32.198 21.328 32.198 23.998C32.198 26.668 32.188 26.985 32.14 28.039C32.096 29.014 31.933 29.543 31.796 29.896C31.615 30.363 31.398 30.696 31.048 31.046C30.698 31.396 30.365 31.613 29.898 31.794C29.545 31.931 29.016 32.094 28.041 32.138C26.987 32.186 26.67 32.196 24 32.196C21.33 32.196 21.013 32.186 19.959 32.138C18.984 32.094 18.455 31.931 18.102 31.794C17.635 31.613 17.302 31.396 16.952 31.046C16.602 30.696 16.385 30.363 16.204 29.896C16.067 29.543 15.904 29.014 15.86 28.039C15.812 26.985 15.802 26.668 15.802 23.998C15.802 21.328 15.812 21.011 15.86 19.957C15.904 18.982 16.067 18.453 16.204 18.1C16.385 17.633 16.602 17.3 16.952 16.95C17.302 16.6 17.635 16.383 18.102 16.202C18.455 16.065 18.984 15.902 19.959 15.858C21.013 15.81 21.33 15.8 24 15.8ZM24 14C21.284 14 20.944 14.012 19.877 14.06C18.813 14.109 18.086 14.278 17.45 14.525C16.792 14.78 16.235 15.123 15.679 15.679C15.123 16.235 14.78 16.792 14.525 17.45C14.278 18.086 14.109 18.813 14.06 19.877C14.012 20.944 14 21.284 14 24C14 26.716 14.012 27.056 14.06 28.123C14.109 29.187 14.278 29.914 14.525 30.55C14.78 31.208 15.123 31.765 15.679 32.321C16.235 32.877 16.792 33.22 17.45 33.475C18.086 33.722 18.813 33.891 19.877 33.94C20.944 33.988 21.284 34 24 34C26.716 34 27.056 33.988 28.123 33.94C29.187 33.891 29.914 33.722 30.55 33.475C31.208 33.22 31.765 32.877 32.321 32.321C32.877 31.765 33.22 31.208 33.475 30.55C33.722 29.914 33.891 29.187 33.94 28.123C33.988 27.056 34 26.716 34 24C34 21.284 33.988 20.944 33.94 19.877C33.891 18.813 33.722 18.086 33.475 17.45C33.22 16.792 32.877 16.235 32.321 15.679C31.765 15.123 31.208 14.78 30.55 14.525C29.914 14.278 29.187 14.109 28.123 14.06C27.056 14.012 26.716 14 24 14Z" fill="#f2f2f2" />
                            <path d="M24 18.865C21.164 18.865 18.865 21.164 18.865 24C18.865 26.836 21.164 29.135 24 29.135C26.836 29.135 29.135 26.836 29.135 24C29.135 21.164 26.836 18.865 24 18.865ZM24 27.333C22.159 27.333 20.667 25.841 20.667 24C20.667 22.159 22.159 20.667 24 20.667C25.841 20.667 27.333 22.159 27.333 24C27.333 25.841 25.841 27.333 24 27.333Z" fill="#f2f2f2" />
                            <circle cx="29.338" cy="18.662" r="1.2" fill="#f2f2f2" />
                        </svg>

                        <svg width="48" height="48" viewBox="0 0 48 48" fill="none" xmlns="http://w3.org">
                            <circle cx="24" cy="24" r="24" fill="#AE683C" />
                            <path d="M33.58 19.2C33.35 18.34 32.67 17.66 31.81 17.43C30.25 17 24 17 24 17C24 17 17.75 17 16.19 17.43C15.33 17.66 14.65 18.34 14.42 19.2C14 20.76 14 24 14 24C14 24 14 27.24 14.42 28.8C14.65 29.66 15.33 30.34 16.19 30.57C17.75 31 24 31 24 31C24 31 30.25 31 31.81 30.57C32.67 30.34 33.35 29.66 33.58 28.8C34 27.24 34 24 34 24C34 24 34 20.76 33.58 19.2ZM22 27V21L27.2 24L22 27Z" fill="#f2f2f2" />
                        </svg>

                    </div>
                </div>
            </section>

            {/* msg sent form */}
            <div className="container">

                <div className="image-fa">
                    <img src={imagefa} alt="" />
                </div>
                <div className="content">
                    <div className="eyebrow-text">
                        <p>send us a message</p>
                        <hr />
                    </div>

                    <h2>get in touch</h2>
                    <p>Fill out the form below and we’ll get back to you shortly.</p>

                    <form onSubmit={handleSubmit} noValidate>
                        <div className="form-row">
                            <div className="field">
                                <div className="icon-box">
                                    <svg xmlns="http://www.w3.org/2000/svg" width="30" height="30" viewBox="0 0 24 24" fill="#AE683C">
                                        <path d="M12 12c2.21 0 4-1.79 4-4s-1.79-4-4-4-4 1.79-4 4 1.79 4 4 4zm0 2c-2.67 0-8 1.34-8 4v2h16v-2c0-2.66-5.33-4-8-4z" />
                                    </svg>
                                    <input type="text" name="name" placeholder="Your Name *" value={formData.name} onChange={handleChange} />
                                </div>
                                {errors.name && <p className="error-text">{errors.name}</p>}
                            </div>

                            <div className="field">
                                <div className="icon-box">
                                    <svg xmlns="http://www.w3.org/2000/svg" width="30" height="30" viewBox="0 0 24 24" fill="#AE683C">
                                        <path d="M20 4H4c-1.1 0-1.99.9-1.99 2L2 18c0 1.1.9 2 2 2h16c1.1 0 2-.9 2-2V6c0-1.1-.9-2-2-2zm0 4l-8 5-8-5V6l8 5 8-5v2z" />
                                    </svg>
                                    <input type="email" name="email" placeholder="Your Email *" value={formData.email} onChange={handleChange} />
                                </div>
                                {errors.email && <p className="error-text">{errors.email}</p>}
                            </div>
                        </div>

                        <div className="field">
                            <div className="icon-box">
                                <svg xmlns="http://www.w3.org/2000/svg" width="30" height="30" viewBox="0 0 24 24" fill="#AE683C">
                                    <path d="M21.41 11.58l-9-9C12.05 2.22 11.55 2 11 2H4c-1.1 0-2 .9-2 2v7c0 .55.22 1.05.59 1.42l9 9c.36.36.86.58 1.41.58.55 0 1.05-.22 1.41-.59l7-7c.37-.36.59-.86.59-1.41 0-.55-.23-1.06-.59-1.42zM5.5 7C4.67 7 4 6.33 4 5.5S4.67 4 5.5 4 7 4.67 7 5.5 6.33 7 5.5 7z" />
                                </svg>
                                <input type="text" name="subject" placeholder="Subject *" value={formData.subject} onChange={handleChange} />
                            </div>
                            {errors.subject && <p className="error-text">{errors.subject}</p>}
                        </div>

                        <div className="field">
                            <div className="icon-box">
                                <svg xmlns="http://www.w3.org/2000/svg" width="30" height="30" viewBox="0 0 24 24" fill="#AE683C">
                                    <path d="M20 2H4c-1.1 0-2 .9-2 2v18l4-4h14c1.1 0 2-.9 2-2V4c0-1.1-.9-2-2-2zM8 11c-.55 0-1-.45-1-1s.45-1 1-1 1 .45 1 1-.45 1-1 1zm4 0c-.55 0-1-.45-1-1s.45-1 1-1 1 .45 1 1-.45 1-1 1zm4 0c-.55 0-1-.45-1-1s.45-1 1-1 1 .45 1 1-.45 1-1 1z" />
                                </svg>
                                <textarea name="message" placeholder="Your message *" value={formData.message} onChange={handleChange}></textarea> <br /> <br />

                            </div>
                            {errors.message && <p className="error-text">{errors.message}</p>}
                        </div>

                        <div className="msg-button">
                            <a href="#" onClick={handleSubmit}>send Message</a>
                            <img src={rotatearrow} alt="" />
                        </div>

                        {success && <p className="success-text">{success}</p>}
                    </form>
                </div>
            </div>

            {/* find a location */}
            <section className="gps-tracker">
                <div className="container">
                    <div className="find-gps">
                        <h2>Find Us on Map</h2>
                        <p>Visit us at our location. We'd love to see you!</p>
                        <div className="map-wrapper">
                            <iframe
                                title="Our location"
                                src="https://www.google.com/maps?q=123+Wellness+Street,+New+Delhi,+India+110001&output=embed"
                                loading="lazy"
                                referrerPolicy="no-referrer-when-downgrade"
                                allowFullScreen
                            ></iframe>
                        </div>
                    </div>

                    <div className="faq">
                        <div className="faq-heading">
                            <h2>Frequently Asked Questions</h2>
                            <p>Quick answers to common questions.</p>
                        </div>

                        <div className="faq-questions">
                            {faqItems.map((item, index) => {
                                const isOpen = openFaqIndex === index;
                                const answerId = `contact-faq-answer-${index}`;

                                return (
                                    <div className={`faq-item${isOpen ? " is-open" : ""}`} key={item.question}>
                                        <button
                                            className="faq-question"
                                            type="button"
                                            aria-expanded={isOpen}
                                            aria-controls={answerId}
                                            onClick={() => setOpenFaqIndex(isOpen ? null : index)}
                                        >
                                            <span>{item.question}</span>
                                            <svg
                                                className="faq-toggle-icon"
                                                width="38"
                                                height="38"
                                                viewBox="0 0 38 38"
                                                aria-hidden="true"
                                            >
                                                <circle cx="19" cy="19" r="19" fill="currentColor" />
                                                <path d="M11 19h16" stroke="white" strokeWidth="2.5" strokeLinecap="round" />
                                                {!isOpen && (
                                                    <path d="M19 11v16" stroke="white" strokeWidth="2.5" strokeLinecap="round" />
                                                )}
                                            </svg>
                                        </button>
                                        <div
                                            className="faq-answer"
                                            id={answerId}
                                            aria-hidden={!isOpen}
                                        >
                                            <p>{item.answer}</p>
                                        </div>
                                    </div>
                                );
                            })}
                        </div>

                        <div className="faq-more-actions">
                            <a className="faq-more-button" href="mailto:hello@fieldtofamily.com?subject=FAQ%20question">
                                View More FAQs
                            </a>
                            <img className="faq-more-icon" src={rotatearrow} alt="" />
                        </div>
                    </div>
                </div>
            </section>

            <div className="icon-box-container">
                <div className="container">
                    <div className="icon-box">
                        <svg viewBox="0 0 24 24" aria-hidden="true">
                            <path d="M20 4c-7 0-13 3-13 10a6 6 0 0 0 6 6c7 0 10-6 7-16Z" />
                            <path d="M7 20c3-5 6-7 10-10" />
                        </svg>
                        <h3>100% Natural<br />Goodness</h3>
                    </div>
                    <div className="icon-box">
                        <svg viewBox="0 0 24 24" aria-hidden="true">
                            <path d="M12 3 19 6v5c0 5-3 8-7 10-4-2-7-5-7-10V6l7-3Z" />
                            <path d="m9 12 2 2 4-4" />
                        </svg>
                        <h3>Quality You<br />Can Trust</h3>
                    </div>
                    <div className="icon-box">
                        <svg viewBox="0 0 24 24" aria-hidden="true">
                            <path d="M5 14c-1.6-1-2-3.1-.9-4.8.8-1.2 2.2-1.8 3.6-1.4C8.1 4.8 9.8 3 12 3s3.9 1.8 4.3 4.8c1.4-.4 2.8.2 3.6 1.4 1.1 1.7.7 3.8-.9 4.8" />
                            <path d="M5 14h14v6H5zM9 16v2m3-2v2m3-2v2" />
                        </svg>
                        <h3>Thoughtfully<br />Crafted</h3>
                    </div>
                    <div className="icon-box">
                        <svg viewBox="0 0 24 24" aria-hidden="true">
                            <path d="M20.8 8.8c0 5.2-8.8 11-8.8 11s-8.8-5.8-8.8-11A4.8 4.8 0 0 1 12 6.1a4.8 4.8 0 0 1 8.8 2.7Z" />
                        </svg>
                        <h3>Made with Care</h3>
                    </div>
                    <div className="icon-box">
                        <svg viewBox="0 0 24 24" aria-hidden="true">
                            <path d="M3 8 6 4h12l3 4-9 12L3 8Z" />
                            <path d="M3 8h18M6 4l6 16 6-16M8 8l4-4 4 4" />
                        </svg>
                        <h3>Pure &amp; Wholesome</h3>
                    </div>
                </div>
            </div>



        </section>

    )
}
export default Contact;