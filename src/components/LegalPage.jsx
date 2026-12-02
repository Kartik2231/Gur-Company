import { Link } from "react-router-dom";

function LegalPage({ eyebrow, title, intro, sections }) {
  return (
    <main className="legal-page">
      <section className="legal-hero" id="top" aria-labelledby="legal-page-title">
        <div className="legal-container">
          <div className="legal-breadcrumb"><Link to="/">Home</Link><span aria-hidden="true">/</span><span>{eyebrow}</span></div>
          <span className="legal-eyebrow">{eyebrow}</span>
          <h1 id="legal-page-title">{title}</h1>
          <p className="legal-intro">{intro}</p>
          <p className="legal-updated">Last updated: <strong>[Add publication date]</strong></p>
        </div>
      </section>

      <div className="legal-container legal-layout">
        <aside className="legal-toc">
          <p>ON THIS PAGE</p>
          <nav aria-label={`${title} sections`}>
            {sections.map((section, index) => (
              <a href={`#${section.id}`} key={section.id}>
                <span>0{index + 1}</span>{section.title}
              </a>
            ))}
          </nav>
          <Link className="legal-contact-link" to="/Contact">Contact us <span aria-hidden="true">→</span></Link>
        </aside>

        <article className="legal-content">
          <div className="legal-draft-alert" role="note">
            <strong>Draft — complete before publishing.</strong>
            <span>Replace bracketed details, verify every statement against actual business practices and have a qualified local adviser review the text. This draft is not legal advice.</span>
          </div>
          {sections.map((section, index) => (
            <section id={section.id} className="legal-section" key={section.id}>
              <span className="legal-section-number">0{index + 1}</span>
              <div>
                <h2>{section.title}</h2>
                {section.paragraphs?.map((paragraph) => <p key={paragraph}>{paragraph}</p>)}
                {section.bullets && (
                  <ul>
                    {section.bullets.map((bullet) => <li key={bullet}>{bullet}</li>)}
                  </ul>
                )}
              </div>
            </section>
          ))}
          <a className="legal-back-to-top" href="#top">Back to top ↑</a>
        </article>
      </div>
    </main>
  );
}

export default LegalPage;
