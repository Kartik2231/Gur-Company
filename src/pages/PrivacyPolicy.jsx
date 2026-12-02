import LegalPage from "../components/LegalPage";

const sections = [
  {
    id: "operator",
    title: "Who operates this site",
    paragraphs: [
      "This website is operated by [LEGAL BUSINESS NAME], based in [COUNTRY / STATE]. Add the business’s public support email, phone number and mailing address before publishing: [PUBLIC CONTACT DETAILS].",
    ],
  },
  {
    id: "information",
    title: "Information the site handles",
    paragraphs: ["Depending on how you use the site, it may handle the following information:"],
    bullets: [
      "Account details: name, email address and a password stored as a one-way hash.",
      "Order details: products, quantities, prices, total, payment method and status, plus the recipient’s name, phone number and delivery address.",
      "Demo UPI orders: the UPI ID entered at checkout is saved with the order. The current UPI flow is a demonstration and does not transfer money; do not enter bank credentials or sensitive payment information.",
      "Order issue requests: the reason and requested resolution, and an optional product photo when the form asks for evidence. Submitted evidence is stored with the order for review.",
      "Site preferences: cart and wishlist contents are saved in your browser’s local storage.",
      "A session cookie is used to keep an account signed in.",
      "The current contact form displays a local confirmation only; it does not transmit or store the submitted message.",
    ],
  },
  {
    id: "use",
    title: "How information is used",
    paragraphs: [
      "Information is used to create and secure accounts, prepare and track orders, respond to order issues, operate the site and address misuse or technical problems. Order and account records are stored in the site’s database and may be processed by the hosting and database providers used to run the service.",
    ],
  },
  {
    id: "sharing",
    title: "When information may be shared",
    paragraphs: [
      "Information may be accessed by people and service providers who need it to operate the site, fulfil an order, review a customer request, maintain security or meet a legal obligation. Confirm the operator’s actual sharing and sale practices, and list any delivery, payment or support partners here before publication: [SERVICE PROVIDERS, IF ANY].",
    ],
  },
  {
    id: "retention",
    title: "Storage, security and retention",
    paragraphs: [
      "The site stores passwords as one-way hashes and uses a session cookie; no online service can promise absolute security. Cart and wishlist data remain in your browser until you clear it. Account, order and uploaded evidence records are retained according to the operator’s retention and legal requirements; the specific retention period and deletion process must be set by the business before publication.",
    ],
  },
  {
    id: "choices",
    title: "Your choices and contact",
    paragraphs: [
      "You can clear browser storage to remove locally saved cart and wishlist contents. For a request to access, correct or delete account or order information, contact [PUBLIC SUPPORT EMAIL] and include enough detail for the business to identify the relevant record. Requests are handled subject to applicable law and record-keeping obligations.",
      "The business’s legal name, contact details, applicable privacy jurisdiction and any required regulator contact must be confirmed before this policy is published.",
    ],
  },
];

function PrivacyPolicy() {
  return (
    <LegalPage
      eyebrow="PRIVACY"
      title="Privacy Policy"
      intro="A clear overview of the information this store handles and the choices available to you."
      sections={sections}
    />
  );
}

export default PrivacyPolicy;
