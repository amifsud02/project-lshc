"use client"

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { Pause, Play } from "lucide-react";
import { Crest, matchWhen } from "@/components/Match/MatchCard";
import { venueName } from "@/lib/fixtures/venues";
import type { NormalizedFixture } from "@/lib/utils/normalize/sports";
import styles from "./Hero.module.css";
import Slider from "react-slick";
import { RichText } from "@payloadcms/richtext-lexical/react";
import type { SerializedEditorState } from "@payloadcms/richtext-lexical/lexical";

export type HeroSlide = {
  src: string;
  alt?: string;
};

export type HeroSocial = {
  facebook?: string;
  instagram?: string;
  tiktok?: string;
};

export type HeroButton = {
  label: string;
  href: string;
  style?: "primary" | "secondary";
};

export type HeroProps = {
  title?: string | SerializedEditorState | null;
  subtitle?: string;
  slides?: HeroSlide[];
  /** Kept for older callers; the social links now live in the footer. */
  social?: HeroSocial;
  /** Up to two buttons under the title. Defaults to "Become a member" and "Fixtures and results". */
  buttons?: HeroButton[];
  /** The club's next match, shown as a strip along the bottom. */
  nextMatch?: NormalizedFixture | null;
};

const DEFAULT_BUTTONS: HeroButton[] = [
  { label: "Become a member", href: "/membership", style: "primary" },
  { label: "Fixtures and results", href: "/fixtures", style: "secondary" },
];

const DEFAULT_SLIDES: HeroSlide[] = [
  { src: "/la-salle-hero.jpg", alt: "La Salle Hero 1" },
  { src: "/women-team-hero.jpg", alt: "La Salle Hero 2" },
];

const HeroSection = ({
  title = "La Salle",
  subtitle = "Handball Club",
  slides,
  buttons,
  nextMatch,
}: HeroProps = {}) => {
  const resolvedButtons = (buttons?.length ? buttons : DEFAULT_BUTTONS).slice(0, 2);
  const resolvedSlides = slides?.length ? slides : DEFAULT_SLIDES;
  // react-slick stacks cloned slides vertically when it is asked to loop a
  // single slide, so only enable looping/autoplay/dots with 2+ slides
  const hasMultiple = resolvedSlides.length > 1;
  const sliderRef = useRef<Slider>(null);
  const [paused, setPaused] = useState(false);

  // Respect the OS "reduce motion" setting: start paused, and let the
  // visitor press play if they want the slideshow (WCAG 2.2.2).
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      sliderRef.current?.slickPause();
      // eslint-disable-next-line react-hooks/set-state-in-effect -- syncs with a browser setting on mount
      setPaused(true);
    }
  }, []);

  const togglePlay = () => {
    if (paused) sliderRef.current?.slickPlay();
    else sliderRef.current?.slickPause();
    setPaused(!paused);
  };

  const settings = {
    // No dots: the next-match strip sits where they were; the pause button controls motion.
    dots: false,
    infinite: hasMultiple,
    speed: 500,
    slidesToShow: 1,
    slidesToScroll: 1,
    autoplay: hasMultiple,
    autoplaySpeed: 4000,
    pauseOnHover: true,
    pauseOnFocus: true,
    arrows: false,
  };

  return (
    <section className={styles.hero} style={{ position: 'relative', overflow: 'hidden' }}>
      <Slider ref={sliderRef} {...settings}>
        {resolvedSlides.map((slide, i) => (
          <div key={i}>
            {/* react-slick overwrites the direct child's inline style, so the
                sizing lives on a nested element instead */}
            <div className={styles.slide}>
              <Image
                src={slide.src}
                alt={slide.alt ?? ""}
                fill
                className="object-cover"
                priority={i === 0}
              />
              <div className={styles.slideOverlay} />
            </div>
          </div>
        ))}
      </Slider>
      <div className={styles.content}>
        <div className={`parent ${styles.inner}`}>
          <div className={`${styles.animate__animated} ${styles.animate__backInLeft} ${styles.hpTitle}`}>
            {typeof title === "object" && title !== null ? (
              <div className={styles.richTitle}>
                <RichText data={title} />
              </div>
            ) : (
              <h1 className={styles.title}>
                {title}
                {subtitle ? (
                  <>
                    <br />
                    <span className={styles.subtitle}>{subtitle}</span>
                  </>
                ) : null}
              </h1>
            )}
          </div>
          {resolvedButtons.length ? (
            <div className={styles.buttons}>
              {resolvedButtons.map((b, i) => (
                <Link
                  key={b.href + b.label}
                  href={b.href}
                  className={`btn ${(b.style ?? (i === 0 ? "primary" : "secondary")) === "primary" ? "btn--light" : styles.btnOutline}`}
                >
                  {b.label}
                </Link>
              ))}
            </div>
          ) : null}
        </div>
        {nextMatch ? <NextMatchStrip fixture={nextMatch} /> : null}
      </div>
      {hasMultiple ? (
        <button
          type="button"
          className={styles.playToggle}
          onClick={togglePlay}
          aria-label={paused ? "Play slideshow" : "Pause slideshow"}
        >
          {paused ? <Play size={18} aria-hidden="true" /> : <Pause size={18} aria-hidden="true" />}
        </button>
      ) : null}
    </section>
  );
};

/** The club's next match along the bottom of the hero. */
function NextMatchStrip({ fixture }: { fixture: NormalizedFixture }) {
  const when = matchWhen(fixture.startDate);
  const venue = venueName(fixture.venue);
  return (
    <div className={styles.strip}>
      <div className={`parent ${styles.stripInner}`}>
        <p className={styles.stripKicker}>Next match · {fixture.competition?.name ?? "Match"}</p>
        <p className={styles.stripTeams}>
          <span className={styles.stripTeam}>
            <Crest team={fixture.homeTeam} size={28} tone="dark" />
            {fixture.homeTeam.name}
          </span>
          <span className={styles.stripVs} aria-label="versus">v</span>
          <span className={styles.stripTeam}>
            <Crest team={fixture.awayTeam} size={28} tone="dark" />
            {fixture.awayTeam.name}
          </span>
        </p>
        <p className={styles.stripWhen}>
          <time dateTime={fixture.startDate}>
            {when.date} · {when.time}
          </time>
          {venue ? <span> · {venue}</span> : null}
        </p>
        <Link href={`/fixtures/${fixture.slug}`} className={`btn btn--sm btn--light ${styles.stripCta}`}>
          Match centre
        </Link>
      </div>
    </div>
  );
}

export default HeroSection;
