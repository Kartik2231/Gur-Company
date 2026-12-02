import LegalPage from "../components/LegalPage";

const sections = [
  {
    id: "business",
    title: "The business and these terms",
    paragraphs: [
      "This website is operated by [LEGAL BUSINESS NAME] in [COUNTRY / STATE]. By using the website, you agree to these terms and any policies linked from the site. Add the operator’s official contact details and governing-law jurisdiction before publishing.",
    ],
  },
  {
    id: "products",
    title: "Products, gift ideas and prices",
    paragraphs: [
      "Product availability, descriptions, images and prices are shown on the relevant product pages and may change. Gift sets listed in the shop are bundle products; each gift-set product page identifies the items included and shows its price. Decorative boxes, ribbons, cards or other props shown in lifestyle images are not included unless the product listing explicitly says so. Separate gift wrapping is not promised unless listed.",
      "Please review product packaging for ingredients, allergen and use information. Website descriptions are not medical or dietary advice.",
    ],
  },
  {
    id: "orders",
    title: "Accounts and orders",
    paragraphs: [
      "Keep account details accurate and protect your sign-in information. An order request must include valid delivery details and at least one product. Review the items, quantities, address and total before submitting. The site will display an order confirmation and status when the request is recorded.",
    ],
  },
  {
    id: "payments",
    title: "Payments",
    paragraphs: [
      "Cash on delivery is available where shown in checkout. The current UPI option is demo-only: it does not process a real payment or transfer funds, and a displayed demo payment or refund status is not proof of settlement. Do not rely on the demo flow for a real transaction. The business must replace or disable demo payment options before accepting live orders.",
    ],
  },
  {
    id: "delivery",
    title: "Shipping and delivery",
    paragraphs: [
      "Delivery areas, charges, dispatch and estimated delivery timelines have not been confirmed for this draft. Publish the actual serviceable locations, delivery fees, order processing times and delay process here before taking live orders: [SHIPPING POLICY DETAILS]. Any estimate shown during checkout should be treated according to the final published policy.",
    ],
  },
  {
    id: "cancellations",
    title: "Cancellations, returns and refunds",
    paragraphs: [
      "The website currently accepts certain order cancellation, refund, replacement or exchange requests and may ask for a product photo for an issue report. Eligibility, request deadlines, return shipping, product condition requirements and real refund timelines have not been provided for this draft. Add the business’s actual rules here before launch: [CANCELLATION, RETURN AND REFUND POLICY].",
      "The current order/refund workflow is a demonstration and does not move money. Any simulated status or timing is not a commitment to a real refund.",
    ],
  },
  {
    id: "site-use",
    title: "Acceptable use and site availability",
    paragraphs: [
      "Do not misuse the website, interfere with its operation or submit information you are not authorised to provide. The site may be changed or temporarily unavailable for maintenance, security or operational reasons. Nothing in these terms removes rights that cannot be limited under applicable law.",
    ],
  },
  {
    id: "law-contact",
    title: "Changes, governing law and contact",
    paragraphs: [
      "These terms may be updated when the service or applicable requirements change. The version and effective date should be shown on this page. The governing law and courts must be specified by the business: [GOVERNING LAW / JURISDICTION]. For questions, contact [PUBLIC SUPPORT EMAIL] or [PUBLIC PHONE].",
    ],
  },
];

function TermsAndConditions() {
  return (
    <LegalPage
      eyebrow="TERMS"
      title="Terms & Conditions"
      intro="The rules for using this store, placing an order and understanding the current demo checkout."
      sections={sections}
    />
  );
}

export default TermsAndConditions;
