import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { getProducts } from "../api";
import FeaturedCarousel from "../components/FeaturedCarousel";
import CategoryLinks from "../components/CategoryLinks";
import Promotions from "../components/Promotions";
import ProductCard from "../components/ProductCard";

function HomePage() {
  const [featured, setFeatured] = useState([]);
  const [catalog, setCatalog] = useState([]);
  const [selectedBrand, setSelectedBrand] = useState("");

  const serviceHighlights = [
    {
      title: "Same-Day Valley Delivery",
      detail: "Order before 3 PM and receive your device the same evening inside Kathmandu valley.",
    },
    {
      title: "100% Genuine Products",
      detail: "Every phone and accessory is sourced from authorized channels with warranty support.",
    },
    {
      title: "Easy EMI & Exchange",
      detail: "Split payments with partner banks and upgrade with our transparent exchange process.",
    },
    {
      title: "Price Match Promise",
      detail: "Found a better verified offer? We work to match competitive pricing on eligible models.",
    },
    {
      title: "In-Store Pickup",
      detail: "Reserve online and collect from our pickup points with quick verification and billing.",
    },
    {
      title: "Live Expert Support",
      detail: "Chat with our product specialists for model comparison, setup help, and after-sales guidance.",
    },
  ];

  const buyingGuide = [
    {
      heading: "Gaming Phones",
      copy: "High refresh displays, sustained performance, and thermal stability for long sessions.",
      link: "/products?category=gaming",
    },
    {
      heading: "Camera First",
      copy: "Advanced sensors, image processing, and OIS to capture low-light shots with confidence.",
      link: "/products?category=camera",
    },
    {
      heading: "Value Champions",
      copy: "Balanced devices with reliable battery life and clean software for everyday productivity.",
      link: "/products?category=budget",
    },
    {
      heading: "Battery Kings",
      copy: "Big battery phones that comfortably last through work, streaming, and travel-heavy days.",
      link: "/products?category=battery",
    },
    {
      heading: "Compact & Premium",
      copy: "Lightweight premium devices with top-tier performance for users who prefer one-hand comfort.",
      link: "/products?category=compact",
    },
    {
      heading: "Creator Picks",
      copy: "Optimized chipsets, large storage, and reliable cameras for content creators and vloggers.",
      link: "/products?category=creator",
    },
  ];

  const topBrands = [
    "Apple",
    "Samsung",
    "Xiaomi",
    "OnePlus",
    "Vivo",
    "Oppo",
    "Realme",
    "Nothing",
    "Google Pixel",
    "Motorola",
    "Honor",
    "Tecno",
  ];

  const purchaseSteps = [
    {
      title: "Pick Your Device",
      text: "Use smart filters and expert picks to shortlist the right phone for your budget and needs.",
    },
    {
      title: "Choose Payment Option",
      text: "Pay instantly, select EMI plans, or apply exchange value directly during checkout.",
    },
    {
      title: "Get Fast Delivery",
      text: "Track your order in real time and receive sealed, warranty-ready products at your doorstep.",
    },
  ];

  const faqs = [
    {
      question: "Do you provide official warranty in Nepal?",
      answer:
        "Yes. Products are sourced from authorized channels, and we share valid warranty details at checkout.",
    },
    {
      question: "Can I exchange my current phone?",
      answer:
        "Yes. Share your device condition during checkout to receive an instant exchange estimate and final verification.",
    },
    {
      question: "How long does delivery take?",
      answer:
        "Most valley orders are delivered same day, while outside valley typically takes 1 to 3 business days.",
    },
    {
      question: "Do you offer installment plans?",
      answer:
        "Yes. EMI is available through selected banks and payment partners, depending on product and eligibility.",
    },
    {
      question: "Can I return a product after delivery?",
      answer:
        "Eligible returns can be requested within the policy window if the product is unused and in original condition.",
    },
    {
      question: "Do you sell official accessories too?",
      answer:
        "Yes. We stock verified chargers, cables, cases, earbuds, and wearables from trusted brands.",
    },
  ];

  const testimonials = [
    {
      quote:
        "Quick delivery and authentic products. The team even helped me transfer data to my new phone.",
      name: "Pratiksha R.",
    },
    {
      quote: "Best place for exchange deals. I got fair value for my old device and saved a lot on upgrade.",
      name: "Sagar K.",
    },
    {
      quote: "Support was responsive and transparent. Warranty registration was done instantly at checkout.",
      name: "Nisha M.",
    },
    {
      quote: "I compared multiple models and got the right recommendation for gaming and camera balance.",
      name: "Ritesh B.",
    },
    {
      quote: "Checkout was smooth and EMI approval was much faster than I expected.",
      name: "Aastha P.",
    },
    {
      quote: "Packaging was secure and delivery updates were very clear from order to doorstep.",
      name: "Nirajan T.",
    },
  ];

  const launchVideos = [
    {
      title: "New Smartphone Launch Preview",
      category: "Smartphone",
      src: "https://assets.mixkit.co/videos/preview/mixkit-woman-using-her-smartphone-outdoors-4605-large.mp4",
      link: "https://assets.mixkit.co/videos/preview/mixkit-woman-using-her-smartphone-outdoors-4605-large.mp4",
      description: "See the latest design, camera upgrades, and performance highlights from our new phone arrivals.",
    },
    {
      title: "Smartwatch Series First Look",
      category: "Smartwatch",
      src: "https://assets.mixkit.co/videos/preview/mixkit-checking-time-on-a-smartwatch-32909-large.mp4",
      link: "https://assets.mixkit.co/videos/preview/mixkit-checking-time-on-a-smartwatch-32909-large.mp4",
      description: "Explore health tracking, battery life improvements, and new premium watch finishes.",
    },
    {
      title: "Wireless Headset Release Spotlight",
      category: "Headset",
      src: "https://assets.mixkit.co/videos/preview/mixkit-man-listening-to-music-with-headphones-44540-large.mp4",
      link: "https://assets.mixkit.co/videos/preview/mixkit-man-listening-to-music-with-headphones-44540-large.mp4",
      description: "Watch ANC demos, sound profile updates, and comfort-focused features in the newest headsets.",
    },
  ];

  useEffect(() => {
    getProducts({ featured: "true" })
      .then((data) => setFeatured(data.slice(0, 4)))
      .catch(() => setFeatured([]));
  }, []);

  useEffect(() => {
    getProducts({ limit: 120, sort: "popular" })
      .then((data) => setCatalog(data))
      .catch(() => setCatalog([]));
  }, []);

  const availableProducts = useMemo(
    () => catalog.filter((item) => item.stock === undefined || item.stock > 0),
    [catalog]
  );

  const brandSummaries = useMemo(() => {
    const grouped = availableProducts.reduce((acc, item) => {
      const brandKey = item.brand || "Other";
      if (!acc[brandKey]) {
        acc[brandKey] = {
          name: brandKey,
          count: 0,
          lowestPrice: item.price,
        };
      }

      acc[brandKey].count += 1;
      acc[brandKey].lowestPrice = Math.min(acc[brandKey].lowestPrice, item.price);
      return acc;
    }, {});

    return Object.values(grouped).sort((a, b) => b.count - a.count || a.name.localeCompare(b.name));
  }, [availableProducts]);

  useEffect(() => {
    if (!brandSummaries.length) {
      setSelectedBrand("");
      return;
    }

    const isCurrentBrandValid = brandSummaries.some((item) => item.name === selectedBrand);
    if (!selectedBrand || !isCurrentBrandValid) {
      setSelectedBrand(brandSummaries[0].name);
    }
  }, [brandSummaries, selectedBrand]);

  const selectedBrandItems = useMemo(() => {
    if (!selectedBrand) return [];
    return availableProducts
      .filter((item) => item.brand === selectedBrand)
      .sort((a, b) => (b.popularity || 0) - (a.popularity || 0))
      .slice(0, 8);
  }, [availableProducts, selectedBrand]);

  const brandSignature = (brand) => {
    const tokens = String(brand || "").trim().split(/\s+/).filter(Boolean);
    if (!tokens.length) return "MS";
    if (tokens.length === 1) return tokens[0].slice(0, 2).toUpperCase();
    return `${tokens[0][0]}${tokens[1][0]}`.toUpperCase();
  };

  return (
    <div className="page-stack home-page">
      <section className="hero-banner home-hero-enhanced">
        <p className="hero-kicker">Nepal's Trusted Mobile Destination</p>
        <h1>Find Your Next Smartphone, Smarter</h1>
        <p>
          Compare top brands, discover genuine accessories, and get expert-backed recommendations in one place.
        </p>
        <div className="hero-actions">
          <Link to="/products">Shop New Arrivals</Link>
          <Link className="hero-ghost-link" to="/deals">
            View Today's Deals
          </Link>
        </div>
        <div className="hero-stats">
          <article>
            <strong>15k+</strong>
            <span>Happy Customers</span>
          </article>
          <article>
            <strong>250+</strong>
            <span>Models In Stock</span>
          </article>
          <article>
            <strong>4.8/5</strong>
            <span>Average Rating</span>
          </article>
        </div>
      </section>

      <FeaturedCarousel products={featured} />

      <section>
        <h2>Why Shop With MobileStore?</h2>
        <div className="home-highlight-grid">
          {serviceHighlights.map((item) => (
            <article key={item.title}>
              <h3>{item.title}</h3>
              <p>{item.detail}</p>
            </article>
          ))}
        </div>
      </section>

      <CategoryLinks />
      <Promotions />

      <section className="home-launch-videos">
        <div className="home-launch-videos-head row-between">
          <div>
            <h2>Latest Launch Videos</h2>
            <p>
              Watch quick previews of newly launched smartphones, watches, and headsets before you buy.
            </p>
          </div>
          <Link to="/products">Shop New Launches</Link>
        </div>

        <div className="home-launch-videos-grid">
          {launchVideos.map((video) => (
            <article key={video.category}>
              <span className="tag">{video.category}</span>
              <h3>{video.title}</h3>
              <p>{video.description}</p>
              <div className="home-launch-video-frame">
                <video controls preload="metadata" playsInline>
                  <source src={video.src} type="video/mp4" />
                  Your browser does not support the video tag.
                </video>
              </div>
              <a href={video.link} target="_blank" rel="noreferrer">
                Open Video Link
              </a>
            </article>
          ))}
        </div>
      </section>

      <section>
        <h2>Top Brands We Carry</h2>
        <div className="home-brand-strip">
          {topBrands.map((brand) => (
            <article key={brand}>{brand}</article>
          ))}
        </div>
      </section>

      <section className="home-brand-catalog">
        <div className="home-brand-catalog-head row-between">
          <div>
            <h2>Available Items by Brand</h2>
            <p>
              Pick a brand to see items currently in stock and ready for quick checkout.
            </p>
          </div>
          <div className="home-brand-head-actions">
            <Link to="/products">View Full Catalog</Link>
            {selectedBrand ? (
              <Link to={`/products?brand=${encodeURIComponent(selectedBrand)}`}>
                View All {selectedBrand}
              </Link>
            ) : null}
          </div>
        </div>

        <div className="home-brand-tabs">
          {brandSummaries.map((brand) => (
            <button
              key={brand.name}
              type="button"
              className={selectedBrand === brand.name ? "home-brand-tab active" : "home-brand-tab"}
              onClick={() => setSelectedBrand(brand.name)}
            >
              <span className="home-brand-tab-logo" aria-hidden="true">
                {brandSignature(brand.name)}
              </span>
              <strong>{brand.name}</strong>
              <span>{brand.count} items</span>
              <small>From NPR {brand.lowestPrice.toLocaleString()}</small>
            </button>
          ))}
        </div>

        {selectedBrandItems.length ? (
          <div className="product-grid">
            {selectedBrandItems.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        ) : (
          <p className="muted">No available items found for this brand right now.</p>
        )}
      </section>

      <section>
        <div className="home-buying-guide-header row-between">
          <h2>Shop By Your Priority</h2>
          <Link to="/products">Browse All Phones</Link>
        </div>
        <div className="home-buying-guide-grid">
          {buyingGuide.map((guide) => (
            <article key={guide.heading}>
              <h3>{guide.heading}</h3>
              <p>{guide.copy}</p>
              <Link to={guide.link}>Explore {guide.heading}</Link>
            </article>
          ))}
        </div>
      </section>

      <section className="home-testimonial-panel">
        <h2>What Customers Are Saying</h2>
        <div className="home-testimonial-grid">
          {testimonials.map((item) => (
            <article key={item.name}>
              <p>"{item.quote}"</p>
              <strong>{item.name}</strong>
            </article>
          ))}
        </div>
      </section>

      <section>
        <h2>How MobileStore Works</h2>
        <div className="home-steps-grid">
          {purchaseSteps.map((step, index) => (
            <article key={step.title}>
              <span>{String(index + 1).padStart(2, "0")}</span>
              <h3>{step.title}</h3>
              <p>{step.text}</p>
            </article>
          ))}
        </div>
      </section>

      <section>
        <h2>Quick FAQs</h2>
        <div className="home-faq-stack">
          {faqs.map((faq) => (
            <details key={faq.question}>
              <summary>{faq.question}</summary>
              <p>{faq.answer}</p>
            </details>
          ))}
        </div>
      </section>

      <section className="home-newsletter-strip">
        <div>
          <h2>Get Early Access to Launch Offers</h2>
          <p>Receive limited stock alerts, festive bundles, and members-only discounts in your inbox.</p>
        </div>
        <Link to="/register">Create Free Account</Link>
      </section>

      <section>
        <h2>Explore More</h2>
        <div className="category-links">
          <Link to="/categories">All Categories</Link>
          <Link to="/deals">Hot Deals</Link>
          <Link to="/about">About Us</Link>
          <Link to="/contact">Contact</Link>
        </div>
      </section>
    </div>
  );
}

export default HomePage;