"use client";

import { useActionState, useEffect, useRef } from "react";

import { saveHomeAction, type ActionState } from "@/lib/admin/actions";
import { CharField, Feedback, ImageField, SubmitButton, useFocusFirstError } from "@/components/admin/ui";
import { useDirty } from "@/components/admin/useDirty";
import type { BlogRecord, HomeContent } from "@/lib/admin/types";

const EMPTY: ActionState = { ok: false, message: "" };

export default function HomeForm({
  home,
  posts,
  images,
}: {
  home: HomeContent;
  posts: BlogRecord[];
  images: string[];
}) {
  const [state, formAction] = useActionState(saveHomeAction, EMPTY);
  const formRef = useRef<HTMLFormElement>(null);
  const { dirty, markDirty, reset } = useDirty();

  useEffect(() => {
    if (state.ok) reset();
  }, [state, reset]);

  const errors = state.fieldErrors ?? {};
  useFocusFirstError(state);
  const published = posts.filter((post) => post.status === "published");

  return (
    <form
      noValidate
      ref={formRef}
      action={formAction}
      onChange={markDirty}
      onSubmit={reset}
      className="admin-grid"
    >
      <Feedback state={state} />

      <section className="admin-section">
        <div className="admin-section-head">
          <div>
            <h2 className="admin-h2">Hero</h2>
            <p className="admin-h2-hint">
              The first screen. Keep the headline short — it is set in Archivo Black
              and wraps quickly.
            </p>
          </div>
        </div>

        <div className="admin-grid admin-grid--two">
          <CharField
            name="hero-eyebrow"
            label="Eyebrow"
            max={80}
            defaultValue={home.hero.eyebrow}
            error={errors["hero-eyebrow"]}
          />
          <CharField
            name="hero-headline"
            label="Headline"
            max={100}
            defaultValue={home.hero.headline}
            error={errors["hero-headline"]}
            required
          />
        </div>

        <div style={{ marginTop: 16 }}>
          <CharField
            name="hero-subheadline"
            label="Sub-headline"
            max={260}
            multiline
            rows={2}
            defaultValue={home.hero.subheadline}
          />
        </div>

        <div className="admin-grid admin-grid--two" style={{ marginTop: 16 }}>
          <CharField
            name="hero-cta-label"
            label="Primary button label"
            max={40}
            defaultValue={home.hero.primaryCtaLabel}
          />
          <CharField
            name="hero-cta-href"
            label="Primary button link"
            max={400}
            defaultValue={home.hero.primaryCtaHref}
            error={errors["hero-cta-href"]}
            hint="Full https:// URL or a site path such as /blog. Booking buttons open the appointment overlay and ignore this."
          />
          <CharField
            name="hero-cta2-label"
            label="Secondary link label"
            max={40}
            defaultValue={home.hero.secondaryCtaLabel}
          />
          <CharField
            name="hero-cta2-href"
            label="Secondary link"
            max={400}
            defaultValue={home.hero.secondaryCtaHref}
          />
        </div>

        <div className="admin-grid admin-grid--two" style={{ marginTop: 16 }}>
          <ImageField
            name="hero-image"
            label="Hero image"
            images={images}
            defaultValue={home.hero.image}
            error={errors["hero-image"]}
            hint="Transparent cut-out works best against the grid."
          />
          <CharField
            name="hero-image-alt"
            label="Hero image alt text"
            max={160}
            defaultValue={home.hero.imageAlt}
            hint="Describe the person and setting, not the file name."
          />
        </div>
      </section>

      <section className="admin-section">
        <div className="admin-section-head">
          <div>
            <h2 className="admin-h2">About the doctor</h2>
            <p className="admin-h2-hint">
              Copy and numbers used by the about block, in the order shown.
            </p>
          </div>
        </div>

        <div className="admin-grid admin-grid--two">
          <CharField
            name="about-caption"
            label="Section caption"
            max={60}
            defaultValue={home.about.caption}
          />
          <ImageField
            name="about-image"
            label="Portrait"
            images={images}
            defaultValue={home.about.image}
          />
        </div>

        <div style={{ marginTop: 16 }}>
          <CharField
            name="about-lead"
            label="Lead paragraph"
            max={600}
            multiline
            rows={4}
            defaultValue={home.about.lead}
          />
        </div>

        <h3 className="admin-h2" style={{ marginTop: 22 }}>
          Highlights
        </h3>
        <div className="admin-grid admin-grid--two">
          {home.about.highlights.map((item, index) => (
            <div key={`highlight-${index}`} className="admin-grid">
              <CharField
                name={`highlight-title-${index}`}
                label={`Highlight ${index + 1} title`}
                max={60}
                defaultValue={item.title}
              />
              <CharField
                name={`highlight-text-${index}`}
                label={`Highlight ${index + 1} text`}
                max={240}
                multiline
                rows={2}
                defaultValue={item.text}
              />
            </div>
          ))}
        </div>

        <h3 className="admin-h2" style={{ marginTop: 22 }}>
          Numbers
        </h3>
        <div className="admin-grid admin-grid--two">
          {home.about.stats.map((item, index) => (
            <div key={`stat-${index}`} className="admin-grid admin-grid--two">
              <CharField
                name={`stat-value-${index}`}
                label={`Number ${index + 1}`}
                max={12}
                defaultValue={item.value}
              />
              <CharField
                name={`stat-label-${index}`}
                label={`Number ${index + 1} label`}
                max={80}
                defaultValue={item.label}
              />
            </div>
          ))}
        </div>
      </section>

      <section className="admin-section">
        <div className="admin-section-head">
          <div>
            <h2 className="admin-h2">Closing call to action</h2>
            <p className="admin-h2-hint">
              The band above the footer. The title breaks where you put a line break.
            </p>
          </div>
        </div>

        <div className="admin-grid admin-grid--two">
          <CharField
            name="cta-slogan"
            label="Slogan"
            max={120}
            defaultValue={home.cta.slogan}
          />
          <CharField
            name="cta-button-label"
            label="Button label"
            max={40}
            defaultValue={home.cta.buttonLabel}
          />
        </div>

        <div style={{ marginTop: 16 }}>
          <CharField
            name="cta-title"
            label="Title"
            max={160}
            multiline
            rows={2}
            defaultValue={home.cta.title}
          />
        </div>

        <div style={{ marginTop: 16 }}>
          <CharField
            name="cta-subtitle"
            label="Subtitle"
            max={400}
            multiline
            rows={3}
            defaultValue={home.cta.subtitle}
          />
        </div>

        <div className="admin-grid admin-grid--two" style={{ marginTop: 16 }}>
          <CharField
            name="cta-button-href"
            label="Button link (not used)"
            max={400}
            defaultValue={home.cta.buttonHref}
            error={errors["cta-button-href"]}
            hint="The closing appointment button opens the WhatsApp overlay."
          />
          <ImageField
            name="cta-background"
            label="Background image"
            images={images}
            defaultValue={home.cta.backgroundImage}
          />
        </div>
      </section>

      <section className="admin-section">
        <div className="admin-section-head">
          <div>
            <h2 className="admin-h2">Contact details</h2>
            <p className="admin-h2-hint">
              Used anywhere the clinic's phone, address or hours are printed.
            </p>
          </div>
        </div>

        <div className="admin-grid admin-grid--two">
          <CharField
            name="contact-phone"
            label="Phone (as shown)"
            max={40}
            defaultValue={home.contact.phone}
          />
          <CharField
            name="contact-email"
            label="Email"
            type="email"
            max={160}
            defaultValue={home.contact.email}
          />
          <CharField
            name="contact-address"
            label="Address"
            max={160}
            defaultValue={home.contact.address}
          />
          <CharField
            name="contact-hours"
            label="Opening hours"
            max={120}
            defaultValue={home.contact.hours}
          />
          <CharField
            name="contact-map"
            label="Map link"
            max={400}
            defaultValue={home.contact.mapUrl}
            error={errors["contact-map"]}
          />
        </div>
      </section>

      <section className="admin-section">
        <div className="admin-section-head">
          <div>
            <h2 className="admin-h2">Featured articles</h2>
            <p className="admin-h2-hint">
              Pick up to three published posts for the home page journal block. This
              one is live: the block reads it immediately after saving.
            </p>
          </div>
        </div>

        {published.length ? (
          <div className="admin-grid admin-grid--two">
            {published.map((post) => (
              <label className="admin-check" key={post.id}>
                <input
                  type="checkbox"
                  name="featured"
                  value={post.slug}
                  defaultChecked={home.featuredSlugs.includes(post.slug)}
                />
                <span>
                  {post.title}
                  <br />
                  <span className="admin-muted" style={{ fontSize: 12 }}>
                    {post.category} · {post.readTime}
                  </span>
                </span>
              </label>
            ))}
          </div>
        ) : (
          <p className="admin-hint">
            No published posts yet — the home block falls back to the newest three.
          </p>
        )}
      </section>

      <div className="admin-savebar">
        <span className="admin-savebar-note" role="status" aria-live="polite">
          {dirty ? "Unsaved changes." : `Last saved ${new Date(home.updatedAt).toLocaleString()}`}
        </span>
        <div className="admin-savebar-actions">
          <a className="admin-btn admin-btn--ghost" href="/" target="_blank" rel="noreferrer">
            Preview site ↗
          </a>
          <SubmitButton pendingLabel="Saving…">Save home page</SubmitButton>
        </div>
      </div>
    </form>
  );
}
