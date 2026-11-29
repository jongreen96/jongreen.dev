import { useRef, useState, type MouseEvent, type PointerEvent } from "react";
import profilePhoto from "@/assets/hero-portrait.png";
import { ContactDialog, contactEmail } from "@/components/contact-dialog";
import { SampleGallery } from "@/components/samples";
import { Button } from "@/components/ui/button";

const services = [
  {
    title: "One-page websites",
    price: "£",
    description: "A tidy home for what you do, where you work, and how people can get in touch.",
    includes: "One mobile-friendly page, one round of revisions, and launch. You supply the text and photos.",
  },
  {
    title: "Multi-page websites",
    price: "£",
    description: "More room to explain your services, show your work, and answer common questions.",
    includes: "We’ll agree the pages, features, and content you need before I start.",
  },
  {
    title: "Website redesigns",
    price: "£",
    description: "A fresh look and clearer layout for a website you’ve outgrown.",
    includes: "We’ll go through what’s working, what needs changing, and what will make the site easier to use.",
  },
];

export default function App() {
  const [contactOpen, setContactOpen] = useState(false);
  const contactTrigger = useRef<HTMLButtonElement>(null);

  function openContact(event: MouseEvent<HTMLButtonElement>) {
    contactTrigger.current = event.currentTarget;
    setContactOpen(true);
  }

  function tiltPortrait(event: PointerEvent<HTMLDivElement>) {
    if (event.pointerType !== "mouse") return;

    const portrait = event.currentTarget;
    const { left, top, width, height } = portrait.getBoundingClientRect();
    const x = (event.clientX - left) / width;
    const y = (event.clientY - top) / height;
    portrait.style.setProperty("--portrait-x", String(x));
    portrait.style.setProperty("--portrait-y", String(y));
    portrait.classList.add("is-tilted");
  }

  function resetPortrait(event: PointerEvent<HTMLDivElement>) {
    event.currentTarget.classList.remove("is-tilted");
  }

  return (
    <>
      <a className="skip-link" href="#main">Skip to content</a>

      <header className="site-header">
        <div className="shell header-inner">
          <a className="wordmark" href="#">Jon Green</a>
          <Button type="button" className="site-button header-contact" onClick={openContact}>
            Get in touch
          </Button>
        </div>
      </header>

      <main id="main">
        <section className="shell hero" aria-labelledby="intro-title">
          <div className="hero-copy">
            <h1 id="intro-title">
              Web design
              <span className="hero-title-second-line"><span className="hero-title-ampersand">&amp;</span> development.</span>
            </h1>
            <p className="hero-intro">
              Hi, I’m Jon, a web developer based in Sheffield, South Yorkshire.
              I build new websites and improve existing ones for businesses, organisations and individuals.
            </p>
            <div className="hero-actions">
              <Button type="button" className="site-button" onClick={openContact}>Get in touch</Button>
              <a className="inline-link" href="#samples">See samples</a>
            </div>
          </div>
          <div className="hero-portrait" onPointerMove={tiltPortrait} onPointerLeave={resetPortrait}>
            <div className="hero-portrait-card">
              <img src={profilePhoto} alt="Jon Green" width={1254} height={1254} />
            </div>
          </div>
        </section>

        <section className="samples-section" id="samples" aria-labelledby="samples-title">
          <div className="shell">
            <header className="section-heading">
              <h2 id="samples-title">See what your business website could look like</h2>
              <p>Pick a sample to see one way I could design a website for that kind of business.</p>
            </header>
            <SampleGallery />
          </div>
        </section>

        <section className="services-section" id="services" aria-labelledby="services-title">
          <div className="shell">
            <header className="section-heading">
              <h2 id="services-title">Services and prices</h2>
              <p>After a chat about what you need, I’ll give you a fixed quote before any work starts.</p>
            </header>
            <div className="services-grid">
              {services.map(({ title, price, description, includes }) => (
                <article className="service-card" key={title}>
                  <h3>{title}</h3>
                  <p className="service-price"><strong>{price}</strong></p>
                  <p>{description}</p>
                  <p className="service-includes">{includes}</p>
                </article>
              ))}
            </div>
          </div>
        </section>

        <section className="about-section" id="about" aria-labelledby="about-title">
          <div className="shell about-inner">
            <h2 id="about-title">A bit about me</h2>
            <div className="about-copy">
              <p>I’m a web developer based in Sheffield. I like getting to know how a business works and building a site that makes sense for the people who’ll use it.</p>
              <p>You’ll work directly with me from the first chat through to launch. We’ll talk about what you need, what you already have, and what will make it easier for your customers to find you and get in touch.</p>
            </div>
          </div>
        </section>

        <section className="shell contact-section" aria-labelledby="contact-title">
          <div className="contact-callout">
            <div>
              <h2 id="contact-title">Let’s talk about your website</h2>
              <p>Tell me what you’ve got in mind, even if it’s still a rough idea.</p>
            </div>
            <div className="contact-actions">
              <Button type="button" className="site-button" onClick={openContact}>Get in touch</Button>
              <a className="inline-link" href={`mailto:${contactEmail}`}>{contactEmail}</a>
            </div>
          </div>
        </section>
      </main>

      <footer className="shell site-footer">
        <a className="wordmark" href="#">Jon Green</a>
        <span>© {new Date().getFullYear()} Jon Green</span>
      </footer>

      <ContactDialog
        open={contactOpen}
        onOpenChange={setContactOpen}
        onCloseAutoFocus={(event) => {
          event.preventDefault();
          contactTrigger.current?.focus();
        }}
      />
    </>
  );
}
