import React, { useState } from "react";
import { Link, useLocation, useNavigate, useParams } from "react-router-dom";
import { useAuth, useRequireLogin } from "../context/AuthContext";
import { useProductCatalog } from "../context/ProductContext";
import { apiRequest } from "../services/api";
import { gurProducts } from "../data/gurLifeProducts.js";
import { getDeliveryAddressError, getPostalCodeError } from "../../shared/deliveryAddress.js";
import { getPostalCountry, POSTAL_COUNTRIES } from "../../shared/postalCountries.js";

const DEMO_UPI_ID = "thegurcompany@upi";

function ProductBenefit({ symbol, title, detail }) {
  return <div className="pd-benefit">
    <span className="pd-benefit-icon" aria-hidden="true">{symbol}</span>
    <strong>{title}</strong>
    <small>{detail}</small>
  </div>;
}

export function ProductPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { addToCart, toggleWishlist, wishlist } = useAuth();
  const requireLogin = useRequireLogin();
  const { products } = useProductCatalog();
  const catalogue = [...products, ...gurProducts.map(p => ({ ...p, price: p.price || 149, category: "Gur Life" }))];
  const product = catalogue.find(item => String(item.id) === String(id));
  const [quantity, setQuantity] = useState(1);
  const [zoomedProductId, setZoomedProductId] = useState("");
  const [zoomOrigin, setZoomOrigin] = useState("50% 50%");
  const [selectedImage, setSelectedImage] = useState({ productId: id, index: 0 });
  const activeImage = selectedImage.productId === id ? selectedImage.index : 0;
  const zoomOpen = zoomedProductId === id;
  const setActiveImage = index => setSelectedImage({ productId: id, index });

  if (!product) return <main className="account-page"><section className="account-wide"><h1>Product not found</h1><Link to="/shop">Back to Shop</Link></section></main>;

  const includedProducts = Array.isArray(product.includedProductIds)
    ? product.includedProductIds
      .map(includedId => catalogue.find(item => String(item.id) === String(includedId)))
      .filter(Boolean)
    : [];
  const saved = wishlist.some(item => String(item.id) === String(product.id));
  const image = product.image;
  const gallery = product.images?.length ? product.images : [image].filter(Boolean);
  const moveImage = direction => {
    setActiveImage((activeImage + direction + gallery.length) % gallery.length);
  };
  const addSelectedQuantity = () => {
    for (let index = 0; index < quantity; index += 1) addToCart(product);
  };
  const buyNow = () => navigate("/checkout", {
    state: { items: [{ ...product, lineId: `buy-${product.id}-${Date.now()}`, qty: quantity }], directBuy: true }
  });
  const handleImageMove = (event) => {
    const bounds = event.currentTarget.getBoundingClientRect();
    const x = ((event.clientX - bounds.left) / bounds.width) * 100;
    const y = ((event.clientY - bounds.top) / bounds.height) * 100;
    setZoomOrigin(`${x}% ${y}%`);
  };

  return <main className={`product-detail-page pd-page ${includedProducts.length ? "pd-gift-set-page" : ""}`}>
    <div className="product-detail-breadcrumb pd-breadcrumb">
      <Link to="/">⌂ Home</Link><span>›</span><Link to="/shop">Shop</Link><span>›</span><span>{product.name}</span>
    </div>

    <section className="product-detail-layout pd-layout">
      <div className="pd-gallery">
        <div className="pd-thumbnails" aria-label="Product image thumbnails">
          {gallery.map((src, index) => <button
            type="button"
            key={`${product.id}-image-${index}`}
            className={`pd-thumb ${activeImage === index ? "active" : ""}`}
            onClick={() => setActiveImage(index)}
            aria-label={`View ${product.name} image ${index + 1}`}
            aria-pressed={activeImage === index}
          ><img src={src} alt="" /></button>)}
        </div>

        <div className="pd-main-image-wrap">
          <div className="pd-main-image-stage">
            <div
              className="pd-main-image"
              onMouseMove={handleImageMove}
              onMouseLeave={() => setZoomOrigin("50% 50%")}
              onClick={() => setZoomedProductId(id)}
              role="button"
              tabIndex={0}
              aria-label={`Zoom ${product.name} image`}
              onKeyDown={(event) => { if (event.key === "Enter" || event.key === " ") setZoomedProductId(id); }}
            >
              <img src={gallery[activeImage]} alt={product.name} style={{ transformOrigin: zoomOrigin }} />
              <span className="pd-image-tag">✦ {product.tag || "The Gur Collection"}</span>
              <button className="pd-zoom-button" type="button" aria-label="Open product image zoom" onClick={(event) => { event.stopPropagation(); setZoomedProductId(id); }}>
                <svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="10.8" cy="10.8" r="6.5" /><path d="m16 16 5 5M10.8 7.5v6.6M7.5 10.8h6.6" /></svg>
              </button>
            </div>
            {gallery.length > 1 && <>
              <button className="pd-image-arrow is-previous" type="button" aria-label="Previous image" onClick={() => moveImage(-1)}>‹</button>
              <button className="pd-image-arrow is-next" type="button" aria-label="Next image" onClick={() => moveImage(1)}>›</button>
            </>}
          </div>
          <p className="pd-image-hint">Hover to zoom · Click image to view larger</p>
        </div>
      </div>

      <div className="product-detail-copy pd-copy">
        <span className="pd-category">{product.category || "THE GUR COLLECTION"}</span>
        <h1>{product.name}</h1>
        <div className="pd-meta">
          <span className="pd-stars" aria-hidden="true">✦</span>
          <span className="pd-meta-label">A traditional favourite</span>
          <i aria-hidden="true"></i>
          <span className="pd-stock"><b></b> Available to order</span>
        </div>
        <div className="pd-price-row">
          <strong className="product-detail-price">₹{product.price || 149}</strong>
          {product.tag && <span className="pd-offer-tag">{product.tag}</span>}
        </div>
        <p className="product-detail-description pd-description">{product.description || "Discover the traditional taste of gur, made for everyday use."}</p>

        {includedProducts.length > 0 && <section className="pd-gift-contents" aria-labelledby="pd-gift-contents-title">
          <div className="pd-gift-contents-heading">
            <span>CURATED TOGETHER</span>
            <h2 id="pd-gift-contents-title">Inside this set</h2>
          </div>
          <ul>
            {includedProducts.map((item, index) => <li key={item.id}>
              <span className="pd-gift-item-number">0{index + 1}</span>
              <img src={item.image} alt="" loading="lazy" />
              <strong>{item.name}</strong>
            </li>)}
          </ul>
        </section>}

        <div className="pd-purchase-row">
          <div className="pd-quantity" aria-label="Quantity selector">
            <button type="button" aria-label="Decrease quantity" onClick={() => setQuantity(value => Math.max(1, value - 1))}>−</button>
            <span>{quantity}</span>
            <button type="button" aria-label="Increase quantity" onClick={() => setQuantity(value => Math.min(99, value + 1))}>＋</button>
          </div>
          <button className="pd-add-button" type="button" onClick={addSelectedQuantity}>
            <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 4h2l2.1 11.1a2 2 0 0 0 2 1.6h8.8a2 2 0 0 0 1.9-1.4L22 8H6" /><circle cx="10" cy="20" r="1.2" /><circle cx="18" cy="20" r="1.2" /></svg>
            Add to Cart
          </button>
          <button className={`product-wishlist-button pd-wishlist ${saved ? "saved" : ""}`} type="button" aria-label={saved ? "Remove from wishlist" : "Add to wishlist"} aria-pressed={saved} onClick={() => requireLogin(() => toggleWishlist(product))}>
            <span>{saved ? "♥" : "♡"}</span><small>{saved ? "Wishlisted" : "Add to Wishlist"}</small>
          </button>
        </div>
        <button className="pd-buy-button" type="button" onClick={buyNow}><span>ϟ</span> Buy Now</button>
        <p className="product-demo-note pd-demo-note">Demo storefront · No real payment will be collected</p>

        <div className="pd-benefits">
          <ProductBenefit symbol="♧" title="Traditional" detail="Gur goodness" />
          <ProductBenefit symbol="♢" title="Versatile" detail="Everyday use" />
          <ProductBenefit symbol="♡" title="Made for" detail="Your kitchen" />
          <ProductBenefit symbol="♧" title="Easy to use" detail="Simple sweetness" />
        </div>
        <Link to="/shop" className="product-back-link pd-back-link">← Continue shopping</Link>
      </div>
    </section>

    {zoomOpen && <div className="pd-lightbox" role="dialog" aria-modal="true" aria-label={`${product.name} enlarged image`} onClick={() => setZoomedProductId("")}>
      <button className="pd-lightbox-close" type="button" aria-label="Close enlarged image" onClick={() => setZoomedProductId("")}>×</button>
      <img src={gallery[activeImage]} alt={product.name} onClick={(event) => event.stopPropagation()} />
      <span className="pd-lightbox-caption">{product.name}</span>
    </div>}
  </main>;
}

export function CheckoutPage() {
  const location = useLocation();
  const navigate = useNavigate();
  const { cart, clearCart, removeCartItems, addOrder } = useAuth();
  const items = location.state?.items ?? cart;
  const [method, setMethod] = useState("cod");
  const [upiId, setUpiId] = useState("");
  const [upiError, setUpiError] = useState("");
  const [order, setOrder] = useState(null);
  const [checkoutError, setCheckoutError] = useState("");
  const [postalCodeError, setPostalCodeError] = useState("");
  const [postalOffices, setPostalOffices] = useState([]);
  const [verifiedPostalCode, setVerifiedPostalCode] = useState("");
  const [verifiedCountryCode, setVerifiedCountryCode] = useState("");
  const [selectedPostalOfficeId, setSelectedPostalOfficeId] = useState("");
  const [isVerifyingPostalCode, setIsVerifyingPostalCode] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [phoneCountryCode, setPhoneCountryCode] = useState("IN");
  const [customer, setCustomer] = useState({
    name: "",
    phone: "",
    houseStreet: "",
    locality: "",
    city: "",
    state: "",
    countryCode: "IN",
    country: getPostalCountry("IN").name,
    postalCode: "",
  });
  const total = items.reduce((sum, item) => sum + (Number(item.price) || 0) * (Number(item.qty) || 1), 0);
  const update = (field, value) => setCustomer(current => ({ ...current, [field]: value }));
  const isPostalCodeVerified = verifiedCountryCode === customer.countryCode
    && verifiedPostalCode === customer.postalCode.trim()
    && postalOffices.length > 0;
  const changeCountry = (countryCode) => {
    const country = getPostalCountry(countryCode);
    if (!country) return;
    setPhoneCountryCode(countryCode);
    setCustomer(current => ({
      ...current,
      countryCode,
      country: country.name,
      postalCode: "",
      locality: "",
      city: "",
      state: "",
    }));
    setPostalCodeError("");
    setPostalOffices([]);
    setVerifiedPostalCode("");
    setVerifiedCountryCode("");
    setSelectedPostalOfficeId("");
  };
  const verifyPostalCode = async () => {
    setPostalCodeError("");
    setCheckoutError("");
    const postalCode = customer.postalCode.trim();
    const postalError = getPostalCodeError(postalCode, customer.countryCode);
    if (postalError) {
      setPostalCodeError(postalError);
      return;
    }

    setIsVerifyingPostalCode(true);
    setPostalOffices([]);
    setVerifiedPostalCode("");
    setVerifiedCountryCode("");
    setSelectedPostalOfficeId("");
    setCustomer(current => ({ ...current, locality: "", city: "", state: "" }));
    try {
      const { offices, countryCode } = await apiRequest("/api/address/validate-postal-code", {
        method: "POST",
        body: JSON.stringify({ countryCode: customer.countryCode, postalCode }),
      });
      if (!Array.isArray(offices) || offices.length === 0) {
        throw new Error("No postal locations were returned for this code.");
      }
      setPostalOffices(offices);
      setVerifiedPostalCode(postalCode);
      setVerifiedCountryCode(countryCode);
      if (offices.length === 1) {
        const [office] = offices;
        setSelectedPostalOfficeId(office.id);
        setCustomer(current => ({
          ...current,
          locality: office.name,
          city: office.district || office.block || office.division,
          state: office.state,
        }));
      }
    } catch (error) {
      setPostalCodeError(error.message);
    } finally {
      setIsVerifyingPostalCode(false);
    }
  };
  const selectPostalOffice = (officeId) => {
    setSelectedPostalOfficeId(officeId);
    const office = postalOffices.find((candidate) => candidate.id === officeId);
    setCustomer(current => ({
      ...current,
      locality: office?.name || "",
      city: office?.district || office?.block || office?.division || "",
      state: office?.state || "",
    }));
  };
  const placeOrder = async () => {
    setCheckoutError("");
    if (!customer.name.trim() || !customer.phone.trim()) {
      setCheckoutError("Please enter your name and phone number.");
      return;
    }
    const phoneCountry = getPostalCountry(phoneCountryCode);
    if (!phoneCountry) {
      setCheckoutError("Choose a valid phone country calling code.");
      return;
    }
    const phoneDigits = customer.phone.replace(/\D/g, "");
    const callingCodeDigits = phoneCountry.callingCode.replace(/\D/g, "");
    const internationalPhone = phoneDigits.startsWith(callingCodeDigits)
      ? `+${phoneDigits}`
      : `+${callingCodeDigits}${phoneDigits}`;
    if (internationalPhone.replace(/\D/g, "").length < 7
      || internationalPhone.replace(/\D/g, "").length > 15) {
      setCheckoutError("Enter a valid phone number with 7 to 15 digits.");
      return;
    }
    const deliveryAddress = {
      houseStreet: customer.houseStreet,
      locality: customer.locality,
      city: customer.city,
      state: customer.state,
      countryCode: customer.countryCode,
      country: customer.country,
      postalCode: customer.postalCode,
    };
    if (!isPostalCodeVerified || !selectedPostalOfficeId) {
      setCheckoutError("Verify the postal code and select a matching location before placing your order.");
      return;
    }
    const addressError = getDeliveryAddressError(deliveryAddress);
    if (addressError) {
      setCheckoutError(addressError);
      return;
    }
    if (method === "upi" && upiId.trim().toLowerCase() !== DEMO_UPI_ID) {
      setUpiError(upiId.trim()
        ? "We couldn't verify this UPI ID. Please check it and try again."
        : "Please enter your UPI ID to continue.");
      return;
    }
    setIsSubmitting(true);
    try {
      const placedOrder = await addOrder({
        paymentMethod: method,
        upiId: method === "upi" ? upiId.trim() : "",
        customer: {
          name: customer.name.trim(),
          phone: internationalPhone,
          phoneCountryCode,
          address: deliveryAddress,
        },
        items: items.map(item => ({
          id: item.id,
          name: item.name,
          image: item.image,
          price: Number(item.price) || 0,
          qty: Number(item.qty) || 1,
        })),
        total,
      });
      if (!location.state?.directBuy) {
        const lineIds = items.map(item => item.lineId).filter(Boolean);
        if (lineIds.length) removeCartItems(lineIds);
        else clearCart();
      }
      setOrder(placedOrder);
    } catch (error) {
      setCheckoutError(error.message);
    } finally {
      setIsSubmitting(false);
    }
  };
  if (order) return <main className="checkout-page checkout-success-page">
    <div className="checkout-success-overlay">
      <section
        className="checkout-success"
        role="dialog"
        aria-modal="true"
        aria-labelledby="checkout-success-title"
      >
        <div className="checkout-success-icon" aria-hidden="true">
          <svg viewBox="0 0 24 24"><path d="m5 12.5 4.5 4.5L19 7" /></svg>
        </div>
        <h1 id="checkout-success-title">Order has been placed successfully</h1>
        <button className="account-primary" autoFocus onClick={() => navigate("/shop")}>Continue Shopping</button>
      </section>
    </div>
  </main>;
  return <main className="checkout-page">
    <div className="checkout-heading"><span className="account-eyebrow">THE GUR COMPANY</span><h1>Checkout</h1><p>A simple, secure-looking demo checkout experience</p></div>
    {!items.length ? <section className="checkout-empty"><h2>Your cart is empty</h2><Link to="/shop">Explore products</Link></section> : <div className="checkout-layout">
      <section className="checkout-panel"><h2>Delivery details</h2>
        <label>Full name<input value={customer.name} onChange={e => update("name", e.target.value)} placeholder="Your name" required /></label>
        <label>Phone number<div className="checkout-phone-fields">
          <select aria-label="Phone country calling code" value={phoneCountryCode} onChange={event => setPhoneCountryCode(event.target.value)} required>
            {POSTAL_COUNTRIES.map(country => <option key={country.code} value={country.code}>{country.callingCode} {country.name}</option>)}
          </select>
          <input type="tel" value={customer.phone} onChange={event => update("phone", event.target.value)} autoComplete="tel-national" maxLength={24} placeholder={`${getPostalCountry(phoneCountryCode).callingCode} 9876543210`} aria-label="Phone number" required />
        </div></label>
        <label>House / building and street<input value={customer.houseStreet} onChange={e => update("houseStreet", e.target.value)} autoComplete="address-line1" maxLength={200} placeholder="House number, building, street" required /></label>
        <label>Country<select value={customer.countryCode} onChange={event => changeCountry(event.target.value)} disabled={isVerifyingPostalCode} required>
          {POSTAL_COUNTRIES.map(country => <option key={country.code} value={country.code}>{country.name}</option>)}
        </select></label>
        <label>Postal code<input value={customer.postalCode} onChange={event => {
          const postalCode = event.target.value.slice(0, 16);
          setCustomer(current => ({ ...current, postalCode, locality: "", city: "", state: "" }));
          setPostalCodeError("");
          setPostalOffices([]);
          setVerifiedPostalCode("");
          setVerifiedCountryCode("");
          setSelectedPostalOfficeId("");
        }} inputMode={customer.countryCode === "IN" ? "numeric" : "text"} autoComplete="postal-code" maxLength={16} placeholder={customer.countryCode === "IN" ? "6-digit PIN code" : "Postal code for selected country"} disabled={isVerifyingPostalCode} required /></label>
        <button className="checkout-pin-verify" type="button" onClick={verifyPostalCode} disabled={isVerifyingPostalCode}>
          {isVerifyingPostalCode ? "Checking..." : isPostalCodeVerified ? "Check postal code again" : "Verify postal code"}
        </button>
        {postalCodeError && <p className="account-error" role="alert">{postalCodeError}</p>}
        {isPostalCodeVerified && <p className="checkout-address-status" role="status">Postal code found. Select the matching location.</p>}
        <label>Postal location / locality<select value={selectedPostalOfficeId} onChange={event => selectPostalOffice(event.target.value)} disabled={!isPostalCodeVerified} required>
          <option value="">{isPostalCodeVerified ? "Select a matching location" : "Verify the postal code first"}</option>
          {postalOffices.map(office => <option key={office.id} value={office.id}>{office.name} · {office.district || office.block || office.division}, {office.state}</option>)}
        </select></label>
        <label>City<input value={customer.city} autoComplete="address-level2" placeholder="Set by the postal lookup" readOnly required /></label>
        <label>State / region<input value={customer.state} autoComplete="address-level1" placeholder="Set by the postal lookup" readOnly required /></label>
        <p className="checkout-address-hint">Postal lookup is available for the countries in the list and matches the code to its country and location. This does not confirm Gur Company shipping availability, and the lookup cannot verify an individual house or street number.</p>
        <h2 className="checkout-payment-title">Payment method</h2>
        <label className={`checkout-payment-option ${method === "cod" ? "selected" : ""}`}><input type="radio" name="payment-method" checked={method === "cod"} onChange={() => { setMethod("cod"); setUpiError(""); }} /> Cash on Delivery <span>Pay when your order arrives</span></label>
        <label className={`checkout-payment-option ${method === "upi" ? "selected" : ""}`}><input type="radio" name="payment-method" checked={method === "upi"} onChange={() => { setMethod("upi"); setUpiError(""); }} /> UPI <span>Enter your UPI ID to continue</span></label>
        {method === "upi" && <div className="checkout-upi-entry">
          <label htmlFor="checkout-upi-id">Enter your UPI ID</label>
          <input id="checkout-upi-id" type="text" autoComplete="off" value={upiId} onChange={event => { setUpiId(event.target.value); setUpiError(""); }} placeholder="yourname@bank" aria-invalid={Boolean(upiError)} aria-describedby={upiError ? "checkout-upi-example checkout-upi-error" : "checkout-upi-example"} />
          <p id="checkout-upi-example">Example ID for this demo: <code>{DEMO_UPI_ID}</code></p>
          {upiError && <p id="checkout-upi-error" className="checkout-upi-error" role="alert">{upiError}</p>}
        </div>}
        {method === "upi" && <p className="checkout-demo-hint">Demo only — no real payment will be processed.</p>}
        {checkoutError && <p className="account-error" role="alert">{checkoutError}</p>}
      </section>
      <aside className="checkout-panel checkout-summary"><h2>Order summary</h2>
        {items.map((item, index) => <div className="checkout-summary-item" key={item.lineId || `${item.id}-${index}`}><img src={item.image} alt="" />
          <div>
            <strong>
              {item.name}
            </strong>
            <span>Qty: {item.qty || 1}</span>
          </div><b>₹{(Number(item.price) || 0) * (Number(item.qty) || 1)}
          </b>
        </div>)}
        <div className="checkout-total"><span>Total</span><strong>₹{total}</strong></div>
        <button className="account-primary checkout-place-order" onClick={placeOrder} disabled={isSubmitting}>{isSubmitting ? "Saving order..." : method === "upi" ? "Pay & Place Order" : "Place Order"}</button>
        <p className="checkout-demo-hint">Sample order only. No real transaction or shipment.</p>
      </aside>
    </div>}
  </main>;
}
