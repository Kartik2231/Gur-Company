import logo from '../assets/The Gur Company Round Sticker Transparent 3.png';
import facebook from '../assets/facebook.png'
import instagram from '../assets/instagram.png'
import twitter from '../assets/twitter.png'
import call from '../assets/call.png'
import envelop from '../assets/envelop.png'
import gps from '../assets/gps.png'
import { Link } from 'react-router-dom';
import GiftSet from '../pages/GiftSet';
function Footer() {
    return (
        <footer>
            <div className="footer-container">
                <div>
                    <img src={logo} alt="" />
                    <p>Bringing the authentic taste of traditional <br /> Indian jaggery to modern kitchens. Pure, <br /> unrefined, conscious.</p>
                    <div className='social-icons'>
                        <img src={facebook} alt="" />
                        <img src={instagram} alt="" />
                        <img src={twitter} alt="" />
                    </div>
                </div>

                <div className='quick-links'>
                    <h2>Quick Links</h2>
                    <ul>
                        <li>
                            <a href="#">Home</a>
                        </li>
                        <li>
                            <a href="#">Our Story</a>
                        </li>
                        <li>
                            <a href="#">Why Choose Us?</a>
                        </li>
                        <li>
                            <a href="#">Contact Us</a>
                        </li>
                    </ul>

                </div>

                <div className='Products'>
                    <h2>Products</h2>
                    <ul>
                        <li>
                            <a href="#">All Products</a>
                        </li>
                        <li>
                            <a href="#">Jaggery Cubes</a>
                        </li>
                        <li>
                            <a href="#">Jaggery Syrup</a>
                        </li>
                        <li>
                            <Link to={'/GiftSet'}>Gift Sets</Link>
                        </li>
                    </ul>

                </div>

                <div className='Support'>
                    <h2>Support</h2>
                    <ul>
                        <li>
                            <a href="#">FAQs</a>
                        </li>
                        <li>
                            <a href="#">Recipes</a>
                        </li>
                        <li>
                            <a href="#">Privacy Policy</a>
                        </li>
                        <li>
                            <a href="#">Terms & Conditions</a>
                        </li>
                    </ul>

                </div>

                <div className='Contact'>
                    <h2>Contact Us</h2>
                    <ul>
                        <li>
                            <img src={call} alt="" />
                            <a href="#"> +91 8297 966 777</a>
                        </li>
                        <li>
                            <img src={envelop} alt="" />
                            <a href="#">support@thegurcompany</a>
                        </li>
                        <li>
                            <img src={gps} alt="" />
                            <a href="#">175 Elizaberth Ave Str, San Jose,
                                CA, 90025</a>
                        </li>
                    </ul>

                </div>
            </div>
        </footer>
    )
}
export default Footer;