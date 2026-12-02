import React, { useEffect, useRef, useState } from "react";
import { Link, Navigate, useNavigate, useParams } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

const issueLabels = {
  defective: "The item arrived defective",
  wrong_item: "I received the wrong item",
  missing_item: "An item was missing from the package",
  other: "No product issue",
};
const reasonLabels = {
  ordered_by_mistake: "I ordered by mistake",
  delivery_taking_too_long: "Delivery is taking longer than expected",
  found_better_price: "I found a better price",
  no_longer_needed: "I no longer need this order",
  payment_issue: "I have a payment issue",
  other: "My reason is not listed here",
};
const resolutionLabels = {
  refund: "Refund",
  replacement: "Replacement",
  exchange: "Exchange",
};

const formatOrderDate = (value, includeTime = false) => {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "Date unavailable";
  return includeTime
    ? date.toLocaleString("en-IN", {
      day: "numeric",
      month: "long",
      year: "numeric",
      hour: "numeric",
      minute: "2-digit",
      timeZoneName: "short",
      timeZone: "Asia/Kolkata",
    })
    : date.toLocaleDateString("en-IN", {
      day: "numeric",
      month: "long",
      year: "numeric",
      timeZone: "Asia/Kolkata",
    });
};

const formatPaymentMethod = order => order.paymentMethod === "upi"
  ? `UPI${order.upiId ? ` · ${order.upiId}` : ""}`
  : order.paymentMethod === "cod" ? "Cash on Delivery" : "Not available";

const getPaymentStatus = order => order.paymentStatus
  || (order.paymentMethod === "upi" ? "Successful (demo)" : order.paymentMethod === "cod" ? "Due on delivery" : "Not available");

const formatPrice = amount => `₹${(Number(amount) || 0).toLocaleString("en-IN")}`;
const getOrderStatus = order => String(order.status || "Confirmed");
const isCancelledOrder = order => String(order.status || "").toLowerCase() === "cancelled";

function OrderStatus({ order }) {
  const status = getOrderStatus(order);
  const statusClass = status.toLowerCase().replace(/[^a-z0-9]+/g, "-");

  return <span className={`order-status-pill is-${statusClass}`}><i aria-hidden="true" />{status}</span>;
}

function OrderSummary({ order, compact = false }) {
  return <div className={`order-summary-box${compact ? " is-compact" : ""}`}>
    <div><span>Order total</span><strong>{formatPrice(order.total)}</strong></div>
    <div><span>Payment method</span><strong>{formatPaymentMethod(order)}</strong></div>
    {!compact && <>
      <div><span>Payment status</span><strong>{getPaymentStatus(order)}</strong></div>
      <div><span>Order placed</span><strong>{formatOrderDate(order.placedAt, true)}</strong></div>
    </>}
  </div>;
}

function DeliveryInformation({ order }) {
  return <section className="order-detail-section order-delivery-card" aria-labelledby="expected-delivery-title">
    <div className="order-delivery-heading">
      <span className="order-delivery-check" aria-hidden="true">✓</span>
      <div>
        <h2 id="expected-delivery-title">Expected delivery</h2>
        <strong>{formatOrderDate(order.deliveryDate)}</strong>
      </div>
    </div>
    <div className="order-customer-details">
      <div><span>Delivering to</span><strong>{order.customer?.name || "Not provided"}</strong></div>
      <div><span>Phone number</span><strong>{order.customer?.phone || "Not provided"}</strong></div>
      <div><span>Delivery address</span><strong>{order.customer?.address || "Not provided"}</strong></div>
    </div>
  </section>;
}

function OrderDeliveryTimeline({ order, embedded = false }) {
  const delivered = order.status === "Delivered";
  const className = [
    "order-delivery-timeline",
    embedded ? "is-embedded" : "order-detail-section",
    delivered ? "is-delivered" : "",
  ].filter(Boolean).join(" ");

  return <section className={className} aria-labelledby="order-delivery-updates-title">
    <h2 id="order-delivery-updates-title">Order updates</h2>
    <ol>
      <li className="is-complete">
        <span className="order-delivery-timeline-marker" aria-hidden="true">✓</span>
        <div><strong>Order confirmed</strong><small>{formatOrderDate(order.placedAt, true)}</small></div>
      </li>
      <li className={delivered ? "is-complete" : "is-pending"}>
        <span className="order-delivery-timeline-marker" aria-hidden="true">{delivered ? "✓" : "·"}</span>
        <div>
          <strong>Order delivered</strong>
          <small>{delivered ? formatOrderDate(order.deliveredAt, true) : `Expected by ${formatOrderDate(order.deliveryDate)}`}</small>
        </div>
      </li>
    </ol>
    <p className="order-delivery-timeline-message">{delivered ? "Your order has been delivered." : "We'll update this timeline when your order is delivered."}</p>
  </section>;
}

function OrderThumbnail({ item }) {
  return <span className="order-product-thumbnail" aria-hidden="true">
    {item.image
      ? <img src={item.image} alt="" />
      : <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
        <path d="m3 7 9-4 9 4-9 4-9-4Z" />
        <path d="M3 7v10l9 4 9-4V7M12 11v10" />
      </svg>}
  </span>;
}

function OrderProducts({ order }) {
  const items = Array.isArray(order.items) ? order.items : [];

  return <section className="order-detail-section order-products-section" aria-labelledby="order-products-title">
    <h2 id="order-products-title">Items in this order</h2>
    <div className="order-detail-items">
      {items.map((item, index) => <article className="order-detail-item" key={`${order.id}-${item.id || item.name}-${index}`}>
        <OrderThumbnail item={item} />
        <div className="order-detail-item-copy">
          <strong>{item.name || "Product"}</strong>
          <span>Quantity: {Number(item.qty) || 1}</span>
          {item.id && <Link to={`/product/${encodeURIComponent(item.id)}`}>View product</Link>}
        </div>
        <strong className="order-detail-item-price">{formatPrice((Number(item.price) || 0) * (Number(item.qty) || 1))}</strong>
      </article>)}
      {items.length === 0 && <p className="order-items-empty">No item details are available for this order.</p>}
    </div>
  </section>;
}

function OrderItemLink({ order, item, cancelled = false }) {
  const detailPath = cancelled
    ? `/orders/cancelled/${encodeURIComponent(order.id)}`
    : `/orders/${encodeURIComponent(order.id)}`;

  return <Link className="order-item-link" to={detailPath}>
    <OrderThumbnail item={item} />
    <span className="order-item-copy">
      <strong>{item.name || "Product"}</strong>
      <small>Qty: {Number(item.qty) || 1} · {formatPrice(item.price)} each</small>
    </span>
    <span className="order-item-arrow" aria-hidden="true">›</span>
  </Link>;
}

function OrderCard({ order, cancelled = false }) {
  const detailPath = cancelled
    ? `/orders/cancelled/${encodeURIComponent(order.id)}`
    : `/orders/${encodeURIComponent(order.id)}`;

  return <article className="order-card" key={order.id}>
    <div className="order-card-header">
      <div><span>Order ID</span><strong>{order.id}</strong></div>
      <div><span>Order placed</span><strong>{formatOrderDate(order.placedAt)}</strong></div>
      <div><span>Order total</span><strong>{formatPrice(order.total)}</strong></div>
      <div><span>Payment</span><strong>{formatPaymentMethod(order)}</strong></div>
      <div className="order-card-actions">
        <OrderStatus order={order} />
        <Link className="order-view-link" to={detailPath}>View details <span aria-hidden="true">→</span></Link>
      </div>
    </div>
    <div className="order-card-items">
      {(Array.isArray(order.items) ? order.items : []).map((item, index) =>
        <OrderItemLink key={`${order.id}-${item.id || item.name}-${index}`} order={order} item={item} cancelled={cancelled} />
      )}
    </div>
    {order.resolution && <div className="order-card-request">
      <strong>{isCancelledOrder(order) ? "Cancelled" : order.status}</strong>
      <span>{order.cancellationReason === "other" ? order.customCancellationReason : reasonLabels[order.cancellationReason] || "Request submitted"}{order.requestSubmittedAt ? ` · ${formatOrderDate(order.requestSubmittedAt, true)}` : ""}</span>
      {order.resolution === "refund" && <span className={`order-refund-inline${order.refundStatus === "complete" ? " is-complete" : ""}`}>
        {order.refundStatus === "complete" ? "Demo refund complete · no money was moved" : `Demo refund processing${order.refundDueAt ? ` · expected by ${formatOrderDate(order.refundDueAt, true)}` : ""}`}
      </span>}
    </div>}
  </article>;
}

function OrderRequestInformation({ order }) {
  if (!order.resolution) return null;
  const reason = order.cancellationReason === "other"
    ? order.customCancellationReason
    : reasonLabels[order.cancellationReason] || "Not provided";
  const requestDate = order.requestSubmittedAt || order.cancelledAt;

  return <section className="order-detail-section order-request-card" aria-labelledby="order-request-title">
    <div className="order-request-heading">
      <span className="order-request-icon" aria-hidden="true">{order.status === "Cancelled" ? "✓" : "↻"}</span>
      <div>
        <h2 id="order-request-title">{order.status === "Cancelled" ? "Order cancelled" : "Resolution request submitted"}</h2>
        <p>{requestDate ? `Submitted ${formatOrderDate(requestDate, true)}` : "Your request has been recorded."}</p>
      </div>
    </div>
    <dl className="order-request-details">
      <div><dt>Selected reason</dt><dd>{reason}</dd></div>
      <div><dt>Issue type</dt><dd>{issueLabels[order.issueType] || "Not provided"}</dd></div>
      <div><dt>Requested outcome</dt><dd>{resolutionLabels[order.resolution] || order.resolution}</dd></div>
      {order.hasEvidence && <div><dt>Photo evidence</dt><dd>{order.evidenceStatus === "pending_review" ? "Saved · pending review" : "Uploaded"}</dd></div>}
    </dl>
    {order.resolution === "refund" && <div className="order-refund-note" role="status">
      <strong>{order.refundStatus === "complete" ? "Demo refund marked complete" : "Demo refund is processing"}</strong>
      <span>{order.refundStatus === "complete"
        ? "This is a website simulation only; no money has been moved."
        : `It will be marked complete 24 hours after your request${order.refundDueAt ? `, by ${formatOrderDate(order.refundDueAt, true)}` : ""}. This is a simulation only; no money will be moved.`}</span>
    </div>}
    {order.resolution !== "refund" && <p className="order-resolution-note">This demo records the {resolutionLabels[order.resolution]?.toLowerCase()} request only; it is not connected to a fulfilment provider.</p>}
  </section>;
}

function RefundCompletionRefresher({ orders, refreshOrders }) {
  useEffect(() => {
    const deadlines = orders
      .filter(order => order.refundStatus === "pending" && order.refundDueAt)
      .map(order => new Date(order.refundDueAt).getTime())
      .filter(Number.isFinite);
    if (!deadlines.length) return undefined;
    const deadline = Math.min(...deadlines);
    const delay = deadline > Date.now() ? deadline - Date.now() + 1000 : 30000;
    const timer = window.setTimeout(() => refreshOrders(), delay);
    return () => window.clearTimeout(timer);
  }, [orders, refreshOrders]);

  return null;
}

const issueOptions = [
  { value: "defective", title: "The item is defective", detail: "The product arrived damaged or does not work as expected." },
  { value: "wrong_item", title: "Wrong item delivered", detail: "The item in the package is different from what I ordered." },
  { value: "missing_item", title: "An item is missing", detail: "One or more ordered items were not in the package." },
  { value: "other", title: "No product issue", detail: "I need to cancel for another reason; no photo is required." },
];
const cancellationReasons = [
  { value: "ordered_by_mistake", label: reasonLabels.ordered_by_mistake },
  { value: "delivery_taking_too_long", label: reasonLabels.delivery_taking_too_long },
  { value: "found_better_price", label: reasonLabels.found_better_price },
  { value: "no_longer_needed", label: reasonLabels.no_longer_needed },
  { value: "payment_issue", label: reasonLabels.payment_issue },
  { value: "other", label: reasonLabels.other },
];
const resolutionOptions = [
  { value: "refund", title: "Refund", detail: "Demo only — the order is cancelled and the refund is marked complete after 24 hours. No money is moved." },
  { value: "replacement", title: "Replacement", detail: "Record a request for the same item to be sent again." },
  { value: "exchange", title: "Exchange", detail: "Record a request to exchange this item." },
];

function CancellationStepHeader({ step }) {
  return <ol className="cancellation-stepper" aria-label="Cancellation steps">
    {["Tell us what happened", "Choose a reason", "Choose an outcome"].map((label, index) => <li className={index + 1 <= step ? "is-active" : ""} key={label}>
      <span>{index + 1}</span><small>{label}</small>
    </li>)}
  </ol>;
}

export function OrderCancellationPage() {
  const { orderId } = useParams();
  const navigate = useNavigate();
  const { orders, ordersLoading, ordersError, refreshOrders, submitOrderCancellation } = useAuth();
  const order = orders.find(item => item.id === orderId);
  const [step, setStep] = useState(1);
  const [issueType, setIssueType] = useState("");
  const [reason, setReason] = useState("");
  const [customReason, setCustomReason] = useState("");
  const [resolution, setResolution] = useState("");
  const [evidence, setEvidence] = useState(null);
  const [previewUrl, setPreviewUrl] = useState("");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const fileInput = useRef(null);
  const previewUrlRef = useRef("");

  useEffect(() => {
    return () => {
      if (previewUrlRef.current) URL.revokeObjectURL(previewUrlRef.current);
    };
  }, []);

  const clearEvidence = () => {
    if (previewUrlRef.current) URL.revokeObjectURL(previewUrlRef.current);
    previewUrlRef.current = "";
    setPreviewUrl("");
    setEvidence(null);
  };

  const chooseIssue = value => {
    setIssueType(value);
    clearEvidence();
    setError("");
    if (value !== "other") fileInput.current?.click();
  };
  const selectEvidence = event => {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;
    if (!["image/jpeg", "image/png", "image/webp"].includes(file.type) || file.size > 3 * 1024 * 1024) {
      clearEvidence();
      setError("Choose a JPEG, PNG, or WebP image that is 3 MB or smaller.");
      return;
    }
    if (previewUrlRef.current) URL.revokeObjectURL(previewUrlRef.current);
    previewUrlRef.current = URL.createObjectURL(file);
    setPreviewUrl(previewUrlRef.current);
    setEvidence(file);
    setError("");
  };
  const continueFromIssue = () => {
    if (!issueType || (issueType !== "other" && !evidence)) {
      setError(issueType === "other" ? "Choose an issue to continue." : "Upload a photo for this product issue.");
      return;
    }
    setError("");
    setStep(2);
  };
  const continueFromReason = () => {
    if (!reason) {
      setError("Choose a cancellation reason.");
      return;
    }
    if (reason === "other" && !customReason.trim()) {
      setError("Please enter your reason before continuing.");
      return;
    }
    setError("");
    setStep(3);
  };
  const submitRequest = async () => {
    if (!resolution) {
      setError("Choose what you would like us to do.");
      return;
    }
    setSubmitting(true);
    setError("");
    try {
      const updatedOrder = await submitOrderCancellation(order.id, { issueType, reason, customReason, resolution, evidence });
      const detailsPath = isCancelledOrder(updatedOrder)
        ? `/orders/cancelled/${encodeURIComponent(updatedOrder.id)}`
        : `/orders/${encodeURIComponent(updatedOrder.id)}`;
      navigate(detailsPath, { replace: true });
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setSubmitting(false);
    }
  };

  if (ordersLoading) return <main className="account-page orders-page"><section className="orders-content order-cancellation-content orders-not-found" role="status"><p>Loading order details...</p></section></main>;
  if (ordersError) return <main className="account-page orders-page"><section className="orders-content order-cancellation-content orders-not-found" role="alert">
    <h1>We couldn't load this order</h1><p>{ordersError}</p><button className="account-primary" type="button" onClick={refreshOrders}>Try again</button>
  </section></main>;
  if (!order) return <main className="account-page orders-page"><section className="orders-content order-cancellation-content orders-not-found">
    <h1>We couldn't find this order</h1><p>This order isn't available in your account.</p><Link className="account-primary" to="/orders">Back to My Orders</Link>
  </section></main>;
  if (order.resolution || ["Cancelled", "Replacement requested", "Exchange requested"].includes(order.status)) return <main className="account-page orders-page">
    <section className="orders-content order-cancellation-content orders-not-found">
      <h1>A request already exists</h1><p>This order already has a cancellation or resolution request.</p><Link className="account-primary" to={`/orders/${encodeURIComponent(order.id)}`}>View order details</Link>
    </section>
  </main>;

  const regularCancellationAllowed = ["confirmed", "processing"].includes(String(order.status).toLowerCase());
  const visibleIssueOptions = issueOptions.filter(option => option.value !== "other" || regularCancellationAllowed);

  return <main className="account-page orders-page">
    <section className="orders-content order-cancellation-content">
      <Link className="orders-back-link" to={`/orders/${encodeURIComponent(order.id)}`}>← Back to order details</Link>
      <div className="cancellation-page-heading">
        <span className="account-eyebrow">ORDER {order.id}</span>
        <h1>{step === 1 ? "How can we help?" : step === 2 ? "Why are you cancelling?" : "What would you prefer?"}</h1>
        <p>{step === 1 ? "Tell us what happened with this order." : step === 2 ? "Choose the reason that best describes your request." : "Choose the outcome you want for this order."}</p>
      </div>
      <CancellationStepHeader step={step} />

      {step === 1 && <section className="order-cancellation-panel">
        <h2>What happened to your order?</h2>
        <div className="cancellation-choice-list">
          {visibleIssueOptions.map(option => <label className={`cancellation-choice${issueType === option.value ? " is-selected" : ""}`} key={option.value}>
            <input type="radio" name="order-issue" value={option.value} checked={issueType === option.value} onChange={() => chooseIssue(option.value)} />
            <span className="cancellation-choice-copy"><strong>{option.title}</strong><small>{option.detail}</small></span>
            <span className="cancellation-choice-mark" aria-hidden="true">{issueType === option.value ? "✓" : ""}</span>
          </label>)}
        </div>
        <input ref={fileInput} className="cancellation-file-input" type="file" accept="image/jpeg,image/png,image/webp" onChange={selectEvidence} aria-hidden="true" tabIndex={-1} />
        {issueType && issueType !== "other" && <div className="cancellation-evidence">
          {evidence ? <div className="cancellation-evidence-preview"><img src={previewUrl} alt="Selected evidence preview" /><div><strong>{evidence.name}</strong><span>Ready to submit · {Math.ceil(evidence.size / 1024)} KB</span></div><button type="button" onClick={() => fileInput.current?.click()}>Choose another</button></div>
            : <button className="cancellation-upload-button" type="button" onClick={() => fileInput.current?.click()}>Choose evidence photo</button>}
          <p>Photo upload is required and will be stored privately as evidence pending review. The site cannot automatically verify what the image depicts.</p>
        </div>}
        {error && <p className="account-error" role="alert">{error}</p>}
        <div className="cancellation-form-actions"><button className="account-primary" type="button" onClick={continueFromIssue}>Continue</button></div>
      </section>}

      {step === 2 && <section className="order-cancellation-panel">
        <h2>Select one reason</h2>
        <div className="cancellation-reason-list">
          {cancellationReasons.map(option => <label className={`cancellation-reason-option${reason === option.value ? " is-selected" : ""}`} key={option.value}>
            <input type="radio" name="cancellation-reason" value={option.value} checked={reason === option.value} onChange={() => { setReason(option.value); setError(""); }} />
            <span>{option.label}</span>
          </label>)}
        </div>
        {reason === "other" && <label className="cancellation-custom-reason">
          <span>Tell us your reason</span>
          <textarea value={customReason} onChange={event => setCustomReason(event.target.value)} maxLength={500} rows={4} placeholder="Write your reason here..." />
          <small>{customReason.length}/500 characters</small>
        </label>}
        {error && <p className="account-error" role="alert">{error}</p>}
        <div className="cancellation-form-actions">
          <button className="order-secondary-button" type="button" onClick={() => { setError(""); setStep(1); }}>Back</button>
          <button className="account-primary" type="button" onClick={continueFromReason}>Continue</button>
        </div>
      </section>}

      {step === 3 && <section className="order-cancellation-panel">
        <h2>Choose an outcome</h2>
        <div className="cancellation-choice-list">
          {resolutionOptions.map(option => <label className={`cancellation-choice${resolution === option.value ? " is-selected" : ""}`} key={option.value}>
            <input type="radio" name="order-resolution" value={option.value} checked={resolution === option.value} onChange={() => { setResolution(option.value); setError(""); }} />
            <span className="cancellation-choice-copy"><strong>{option.title}</strong><small>{option.detail}</small></span>
            <span className="cancellation-choice-mark" aria-hidden="true">{resolution === option.value ? "✓" : ""}</span>
          </label>)}
        </div>
        {error && <p className="account-error" role="alert">{error}</p>}
        <div className="cancellation-form-actions">
          <button className="order-secondary-button" type="button" disabled={submitting} onClick={() => { setError(""); setStep(2); }}>Back</button>
          <button className="account-primary" type="button" disabled={submitting} onClick={submitRequest}>{submitting ? "Submitting..." : "Confirm request"}</button>
        </div>
      </section>}
    </section>
  </main>;
}

export function OrdersPage() {
  const { orders, ordersLoading, ordersError, refreshOrders } = useAuth();
  const activeOrders = orders.filter(order => !isCancelledOrder(order));
  const cancelledCount = orders.filter(isCancelledOrder).length;

  return <main className="account-page orders-page">
    <RefundCompletionRefresher orders={orders} refreshOrders={refreshOrders} />
    <section className="orders-content">
      <div className="orders-heading">
        <div>
          <span className="account-eyebrow">YOUR PURCHASES</span>
          <h1>My Orders</h1>
          <p className="orders-intro">Track your orders and revisit their details.</p>
        </div>
        <div className="orders-heading-actions">
          <Link className="orders-cancelled-link" to="/orders/cancelled">
            Cancelled orders <span>{cancelledCount}</span>
          </Link>
          <div className="orders-overview">
            <span className="orders-overview-icon" aria-hidden="true">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
                <path d="m3 7 9-4 9 4-9 4-9-4Z" />
                <path d="M3 7v10l9 4 9-4V7M12 11v10" />
              </svg>
            </span>
            <span><strong>{activeOrders.length}</strong><small>{activeOrders.length === 1 ? "active order" : "active orders"}</small></span>
          </div>
        </div>
      </div>
      {ordersLoading
        ? <div className="orders-empty" role="status"><h2>Loading your orders</h2><p>Please wait while we fetch your order history.</p></div>
        : ordersError
          ? <div className="orders-not-found" role="alert"><h2>Orders couldn't be loaded</h2><p>{ordersError}</p><button className="account-primary" type="button" onClick={refreshOrders}>Try again</button></div>
          : activeOrders.length ? <div className="orders-list">
        {activeOrders.map(order => <OrderCard order={order} key={order.id} />)}
      </div> : orders.length ? <div className="orders-empty">
        <span className="orders-empty-icon" aria-hidden="true">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
            <path d="m3 7 9-4 9 4-9 4-9-4Z" />
            <path d="M3 7v10l9 4 9-4V7M12 11v10" />
          </svg>
        </span>
        <h2>No active orders</h2>
        <p>Your cancelled orders are saved separately from current orders.</p>
        <Link className="account-primary" to="/orders/cancelled">View cancelled orders</Link>
      </div> : <div className="orders-empty">
        <span className="orders-empty-icon" aria-hidden="true">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
            <path d="m3 7 9-4 9 4-9 4-9-4Z" />
            <path d="M3 7v10l9 4 9-4V7M12 11v10" />
          </svg>
        </span>
        <h2>No orders yet</h2>
        <p>Your order history, payment details and delivery updates will appear here after checkout.</p>
        <Link className="account-primary" to="/shop">Explore the shop</Link>
      </div>}
    </section>
  </main>;
}

export function CancelledOrdersPage() {
  const { orders, ordersLoading, ordersError, refreshOrders } = useAuth();
  const cancelledOrders = orders.filter(isCancelledOrder);

  return <main className="account-page orders-page">
    <RefundCompletionRefresher orders={cancelledOrders} refreshOrders={refreshOrders} />
    <section className="orders-content">
      <Link className="orders-back-link" to="/orders">← Back to My Orders</Link>
      <div className="orders-heading cancelled-orders-heading">
        <div>
          <span className="account-eyebrow">ORDER HISTORY</span>
          <h1>Cancelled Orders</h1>
          <p className="orders-intro">Orders you cancelled are kept here for easy reference.</p>
        </div>
        <span className="cancelled-orders-count">{cancelledOrders.length} {cancelledOrders.length === 1 ? "order" : "orders"}</span>
      </div>
      {ordersLoading
        ? <div className="orders-empty" role="status"><h2>Loading cancelled orders</h2><p>Please wait while we fetch your order history.</p></div>
        : ordersError
          ? <div className="orders-not-found" role="alert"><h2>Orders couldn't be loaded</h2><p>{ordersError}</p><button className="account-primary" type="button" onClick={refreshOrders}>Try again</button></div>
          : cancelledOrders.length
            ? <div className="orders-list">{cancelledOrders.map(order => <OrderCard order={order} cancelled key={order.id} />)}</div>
            : <div className="orders-empty">
              <span className="orders-empty-icon" aria-hidden="true">✓</span>
              <h2>No cancelled orders</h2>
              <p>Orders you cancel will appear here.</p>
              <Link className="account-primary" to="/orders">Back to My Orders</Link>
            </div>}
    </section>
  </main>;
}

export function CancelledOrderDetailsPage() {
  const { orderId } = useParams();
  const { orders, ordersLoading, ordersError, refreshOrders } = useAuth();
  const [showUpdates, setShowUpdates] = useState(false);
  const order = orders.find(item => String(item.id) === String(orderId) && isCancelledOrder(item));
  const items = Array.isArray(order?.items) ? order.items : [];
  const cancelledDate = order?.cancelledAt || order?.requestSubmittedAt || order?.placedAt;
  const reason = order?.cancellationReason === "other"
    ? order.customCancellationReason || "Not provided"
    : reasonLabels[order?.cancellationReason] || "Not provided";

  if (ordersLoading) return <main className="account-page orders-page"><section className="orders-content orders-not-found" role="status"><p>Loading cancelled order...</p></section></main>;
  if (ordersError) return <main className="account-page orders-page"><section className="orders-content orders-not-found" role="alert">
    <h1>Order details couldn't be loaded</h1><p>{ordersError}</p><button className="account-primary" type="button" onClick={refreshOrders}>Try again</button>
  </section></main>;
  if (!order) return <main className="account-page orders-page"><section className="orders-content orders-not-found">
    <h1>Cancelled order not found</h1><p>This cancelled order isn't available in your account.</p><Link className="account-primary" to="/orders/cancelled">Back to Cancelled Orders</Link>
  </section></main>;

  return <main className="account-page orders-page">
    <RefundCompletionRefresher orders={[order]} refreshOrders={refreshOrders} />
    <section className="orders-content cancelled-order-content">
      <div className="cancelled-order-breadcrumb">
        <Link to="/orders">My Orders</Link><span>›</span><Link to="/orders/cancelled">Cancelled Orders</Link><span>›</span><strong>{order.id}</strong>
      </div>
      <div className="cancelled-order-heading">
        <div><span className="account-eyebrow">ORDER DETAILS</span><h1>Order cancelled</h1><p>Order ID: <strong>{order.id}</strong></p></div>
        <OrderStatus order={order} />
      </div>

      <div className="cancelled-order-layout">
        <section className="cancelled-order-primary">
          <h2>Items in this order</h2>
          <div className="cancelled-products">
            {items.length ? items.map((item, index) => {
              const productPath = item.id ? `/product/${encodeURIComponent(item.id)}` : "";
              const content = <>
                <OrderThumbnail item={item} />
                <span className="cancelled-product-copy">
                  <strong>{item.name || "Product"}</strong>
                  <small>Quantity: {Number(item.qty) || 1}</small>
                  <span>View product <b aria-hidden="true">→</b></span>
                </span>
                <strong className="cancelled-product-price">{formatPrice((Number(item.price) || 0) * (Number(item.qty) || 1))}</strong>
              </>;
              return productPath
                ? <Link className="cancelled-product-link" to={productPath} key={`${order.id}-${item.id}-${index}`}>{content}</Link>
                : <div className="cancelled-product-link" key={`${order.id}-${item.name}-${index}`}>{content}</div>;
            }) : <p className="order-items-empty">No item details are available for this order.</p>}
          </div>

          <section className={`cancelled-order-timeline${order.status === "Cancelled" ? " is-cancelled" : ""}`} aria-labelledby="cancelled-timeline-title">
            <h2 id="cancelled-timeline-title">Order updates</h2>
            <ol>
              <li className="is-complete">
                <span className="cancelled-timeline-marker" aria-hidden="true">✓</span>
                <div><strong>Order confirmed</strong><small>{formatOrderDate(order.placedAt, true)}</small></div>
              </li>
              <li className="is-cancelled">
                <span className="cancelled-timeline-marker" aria-hidden="true">×</span>
                <div><strong>Order cancelled</strong><small>{formatOrderDate(cancelledDate, true)}</small></div>
              </li>
            </ol>
            <p className="cancelled-order-message">This order was cancelled as per your request.</p>
            <button className="cancelled-updates-toggle" type="button" onClick={() => setShowUpdates(value => !value)}>
              {showUpdates ? "Hide details" : "See all updates"} <span aria-hidden="true">{showUpdates ? "⌃" : "⌄"}</span>
            </button>
            {showUpdates && <dl className="cancelled-update-details">
              <div><dt>Cancellation reason</dt><dd>{reason}</dd></div>
              <div><dt>Issue reported</dt><dd>{issueLabels[order.issueType] || "Not provided"}</dd></div>
              <div><dt>Requested outcome</dt><dd>{resolutionLabels[order.resolution] || order.resolution || "Not provided"}</dd></div>
            </dl>}
            {order.resolution === "refund" && <div className={`cancelled-refund-message${order.refundStatus === "complete" ? " is-complete" : ""}`} role="status">
              <strong>{order.refundStatus === "complete" ? "Demo refund complete" : "Demo refund processing"}</strong>
              <span>{order.refundStatus === "complete"
                ? "This is a website simulation only; no money has been moved."
                : `It will be marked complete 24 hours after cancellation${order.refundDueAt ? `, by ${formatOrderDate(order.refundDueAt, true)}` : ""}. No real payment is processed.`}</span>
            </div>}
          </section>
        </section>

        <aside className="cancelled-order-sidebar">
          <details className="cancelled-order-side-card" open>
            <summary><strong>Delivery details</strong><span aria-hidden="true">⌄</span></summary>
            <div className="cancelled-order-side-content">
              <div><span>Delivering to</span><strong>{order.customer?.name || "Not provided"}</strong></div>
              <div><span>Phone number</span><strong>{order.customer?.phone || "Not provided"}</strong></div>
              <div><span>Delivery address</span><strong>{order.customer?.address || "Not provided"}</strong></div>
              {order.deliveryDate && <div><span>Original delivery estimate</span><strong>{formatOrderDate(order.deliveryDate)}</strong></div>}
            </div>
          </details>
          <details className="cancelled-order-side-card" open>
            <summary><strong>Price details</strong><span aria-hidden="true">⌄</span></summary>
            <div className="cancelled-order-side-content">
              <div><span>Order total</span><strong>{formatPrice(order.total)}</strong></div>
              <div><span>Payment method</span><strong>{formatPaymentMethod(order)}</strong></div>
              <div><span>Payment status</span><strong>{getPaymentStatus(order)}</strong></div>
              {order.resolution === "refund" && <div><span>Refund status</span><strong>{order.refundStatus === "complete" ? "Complete (demo)" : "Expected within 24 hours"}</strong></div>}
            </div>
          </details>
          <div className="cancelled-order-id-card"><span>Order ID</span><strong>{order.id}</strong><small>Cancelled {formatOrderDate(cancelledDate)}</small></div>
        </aside>
      </div>
    </section>
  </main>;
}

function DeliveredOrderDetails({ order }) {
  const items = Array.isArray(order.items) ? order.items : [];

  return <main className="account-page orders-page">
    <section className="orders-content cancelled-order-content delivered-order-content">
      <div className="cancelled-order-breadcrumb">
        <Link to="/orders">My Orders</Link><span>›</span><strong>Delivered Orders</strong><span>›</span><strong>{order.id}</strong>
      </div>
      <div className="cancelled-order-heading">
        <div><span className="account-eyebrow">ORDER DETAILS</span><h1>Order delivered</h1><p>Order ID: <strong>{order.id}</strong></p></div>
        <OrderStatus order={order} />
      </div>

      <div className="cancelled-order-layout">
        <section className="cancelled-order-primary">
          <h2>Items in this order</h2>
          <div className="cancelled-products">
            {items.length ? items.map((item, index) => {
              const productPath = item.id ? `/product/${encodeURIComponent(item.id)}` : "";
              const content = <>
                <OrderThumbnail item={item} />
                <span className="cancelled-product-copy">
                  <strong>{item.name || "Product"}</strong>
                  <small>Quantity: {Number(item.qty) || 1}</small>
                  <span>View product <b aria-hidden="true">→</b></span>
                </span>
                <strong className="cancelled-product-price">{formatPrice((Number(item.price) || 0) * (Number(item.qty) || 1))}</strong>
              </>;
              return productPath
                ? <Link className="cancelled-product-link" to={productPath} key={`${order.id}-${item.id}-${index}`}>{content}</Link>
                : <div className="cancelled-product-link" key={`${order.id}-${item.name}-${index}`}>{content}</div>;
            }) : <p className="order-items-empty">No item details are available for this order.</p>}
          </div>
          <OrderDeliveryTimeline order={order} embedded />
        </section>

        <aside className="cancelled-order-sidebar">
          <details className="cancelled-order-side-card" open>
            <summary><strong>Delivery details</strong><span aria-hidden="true">⌄</span></summary>
            <div className="cancelled-order-side-content">
              <div><span>Delivering to</span><strong>{order.customer?.name || "Not provided"}</strong></div>
              <div><span>Phone number</span><strong>{order.customer?.phone || "Not provided"}</strong></div>
              <div><span>Delivery address</span><strong>{order.customer?.address || "Not provided"}</strong></div>
              {order.deliveryDate && <div><span>Original delivery estimate</span><strong>{formatOrderDate(order.deliveryDate)}</strong></div>}
              <div><span>Delivered on</span><strong>{formatOrderDate(order.deliveredAt, true)}</strong></div>
            </div>
          </details>
          <details className="cancelled-order-side-card" open>
            <summary><strong>Price details</strong><span aria-hidden="true">⌄</span></summary>
            <div className="cancelled-order-side-content">
              <div><span>Order total</span><strong>{formatPrice(order.total)}</strong></div>
              <div><span>Payment method</span><strong>{formatPaymentMethod(order)}</strong></div>
              <div><span>Payment status</span><strong>{getPaymentStatus(order)}</strong></div>
            </div>
          </details>
          <div className="cancelled-order-id-card"><span>Order ID</span><strong>{order.id}</strong><small>Delivered {formatOrderDate(order.deliveredAt)}</small></div>
        </aside>
      </div>
    </section>
  </main>;
}

export function OrderDetailsPage() {
  const { orderId } = useParams();
  const { orders, ordersLoading, ordersError, refreshOrders } = useAuth();
  const order = orders.find(item => item.id === orderId);

  if (ordersLoading) return <main className="account-page orders-page">
    <section className="orders-content order-detail-content orders-not-found" role="status">
      <p>Loading order details...</p>
    </section>
  </main>;

  if (ordersError) return <main className="account-page orders-page">
    <section className="orders-content order-detail-content orders-not-found" role="alert">
      <span className="account-eyebrow">ORDER DETAILS</span>
      <h1>Order details couldn't be loaded</h1>
      <p>{ordersError}</p>
      <button className="account-primary" type="button" onClick={refreshOrders}>Try again</button>
      <Link className="orders-back-link" to="/orders">Back to My Orders</Link>
    </section>
  </main>;

  if (!order) return <main className="account-page orders-page">
    <section className="orders-content orders-not-found">
      <span className="account-eyebrow">ORDER DETAILS</span>
      <h1>We couldn't find this order</h1>
      <p>We couldn't find an order with this ID in your account.</p>
      <Link className="account-primary" to="/orders">Back to My Orders</Link>
    </section>
  </main>;

  if (isCancelledOrder(order)) return <Navigate to={`/orders/cancelled/${encodeURIComponent(order.id)}`} replace />;
  if (order.status === "Delivered") return <DeliveredOrderDetails order={order} />;

  return <main className="account-page orders-page">
    <RefundCompletionRefresher orders={orders} refreshOrders={refreshOrders} />
    <section className="orders-content order-detail-content">
      <Link className="orders-back-link" to="/orders">← Back to My Orders</Link>
      <div className="order-detail-heading">
        <div>
          <span className="account-eyebrow">ORDER DETAILS</span>
          <h1>{order.status === "Cancelled" ? "Order cancelled" : order.status.includes("requested") ? "Order request submitted" : "Order placed"}</h1>
          <p>Order ID: <strong>{order.id}</strong></p>
        </div>
        <OrderStatus order={order} />
      </div>

      <OrderRequestInformation order={order} />
      {order.status === "Confirmed" && !order.resolution && <OrderDeliveryTimeline order={order} />}
      {order.resolution !== "refund" && order.status !== "Cancelled" && !["Replacement requested", "Exchange requested"].includes(order.status) && <div className="order-cancel-action">
        <div><strong>Need to cancel this order?</strong><span>Tell us what happened and choose how you want us to resolve it.</span></div>
        <Link className="order-cancel-button" to={`/orders/${encodeURIComponent(order.id)}/cancel`}>Cancel order</Link>
      </div>}
      <section className="order-detail-section order-detail-summary" aria-labelledby="payment-summary-title">
        <h2 id="payment-summary-title">Payment summary</h2>
        <OrderSummary order={order} />
      </section>

      <DeliveryInformation order={order} />
      <OrderProducts order={order} />
    </section>
  </main>;
}
