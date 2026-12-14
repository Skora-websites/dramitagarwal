"use client";

import { useActionState, useEffect } from "react";

import { saveSettingsAction, type ActionState } from "@/lib/admin/actions";
import { CharField, Feedback, ImageField, SubmitButton, useFocusFirstError } from "@/components/admin/ui";
import { useDirty } from "@/components/admin/useDirty";
import type { PageSeo, SiteSettings } from "@/lib/admin/types";

export type SettingsFormValues = SiteSettings;

const EMPTY: ActionState = { ok: false, message: "" };

function PageSeoFields({
  prefix,
  heading,
  url,
  values,
  images,
  errors,
}: {
  prefix: string;
  heading: string;
  url: string;
  values: PageSeo;
  images: string[];
  errors: Record<string, string>;
}) {
  return (
    <div className="admin-seo-group">
      <h3 className="admin-h3">{heading}</h3>
      <p className="admin-hint">
        Appears at <code>{url}</code>. The preview updates when you save.
      </p>
      <div className="admin-grid admin-grid--two">
        <CharField
          name={`${prefix}-title`}
          label="Title tag"
          max={70}
          counterTarget={60}
          defaultValue={values.title}
          error={errors[`${prefix}-title`]}
          required
        />
        <CharField
          name={`${prefix}-keywords`}
          label="Keywords"
          max={300}
          defaultValue={values.keywords}
          hint="Comma-separated. A hint for search engines, not a ranking lever."
        />
        <CharField
          name={`${prefix}-description`}
          label="Meta description"
          max={200}
          counterTarget={160}
          multiline
          rows={2}
          defaultValue={values.description}
        />
        <CharField
          name={`${prefix}-canonical`}
          label="Canonical URL"
          max={400}
          defaultValue={values.canonical}
          error={errors[`${prefix}-canonical`]}
          hint="The address search engines should treat as this page's real URL. A path such as / or /blog, or a full https:// URL."
        />
        <ImageField
          name={`${prefix}-image`}
          label="Share image"
          images={images}
          defaultValue={values.ogImage}
          hint="Shown when the page is shared on social apps."
        />
        <div className="admin-grid">
          <label className="admin-check">
            <input
              type="checkbox"
              name={`${prefix}-index`}
              value="true"
              defaultChecked={values.index}
            />
            <span>Allow search engines to index this page</span>
          </label>
          <label className="admin-check">
            <input
              type="checkbox"
              name={`${prefix}-follow`}
              value="true"
              defaultChecked={values.follow}
            />
            <span>Let search engines follow links on it</span>
          </label>
        </div>
      </div>
    </div>
  );
}

export default function SettingsForm({
  settings,
  images,
}: {
  settings: SettingsFormValues;
  images: string[];
}) {
  const [state, formAction] = useActionState(saveSettingsAction, EMPTY);
  const { dirty, markDirty, reset } = useDirty();
  const errors = state.fieldErrors ?? {};
  useFocusFirstError(state);

  useEffect(() => {
    if (state.ok) reset();
  }, [state, reset]);

  return (
    <form
      action={formAction}
      onChange={markDirty}
      onSubmit={reset}
      className="admin-grid"
      noValidate
    >
      <Feedback state={state} />

      <section className="admin-section">
        <div className="admin-section-head">
          <div>
            <h2 className="admin-h2">Identity</h2>
            <p className="admin-h2-hint">
              Public — printed in titles, schema markup and the footer.
            </p>
          </div>
        </div>

        <div className="admin-grid admin-grid--two">
          <CharField
            name="siteName"
            label="Site name"
            max={80}
            defaultValue={settings.siteName}
            required
          />
          <CharField
            name="doctorName"
            label="Practitioner name"
            max={80}
            defaultValue={settings.doctorName}
          />
          <CharField
            name="tagline"
            label="Tagline"
            max={140}
            defaultValue={settings.tagline}
          />
          <CharField
            name="description"
            label="Short description"
            max={320}
            multiline
            rows={2}
            defaultValue={settings.description}
          />
          <ImageField
            name="logo"
            label="Logo"
            images={images}
            defaultValue={settings.logo}
          />
          <ImageField
            name="favicon"
            label="Favicon"
            images={images}
            defaultValue={settings.favicon}
            hint="A 512×512 PNG or an .ico both work."
          />
        </div>
      </section>

      <section className="admin-section">
        <div className="admin-section-head">
          <div>
            <h2 className="admin-h2">Contact details</h2>
            <p className="admin-h2-hint">
              Public — printed in the footer, the closing call-to-action band and the
              WhatsApp links.
            </p>
          </div>
        </div>

        <div className="admin-grid admin-grid--two">
          <CharField
            name="contact-phone"
            label="Phone"
            max={40}
            defaultValue={settings.contact.phone}
            error={errors["contact-phone"]}
            required
          />
          <CharField
            name="contact-email"
            label="Email"
            type="email"
            max={160}
            defaultValue={settings.contact.email}
          />
          <CharField
            name="contact-address"
            label="Clinic address"
            max={160}
            defaultValue={settings.contact.address}
          />
          <CharField
            name="contact-hours"
            label="Opening hours"
            max={120}
            defaultValue={settings.contact.hours}
            hint="Shown on the contact line, for example “Mon–Sat, 9 am – 10 pm”"
          />
          <CharField
            name="contact-map"
            label="Google Maps link"
            max={400}
            defaultValue={settings.contact.mapUrl}
          />
        </div>
      </section>

      <section className="admin-section">
        <div className="admin-section-head">
          <div>
            <h2 className="admin-h2">Social links</h2>
            <p className="admin-h2-hint">
              Public — these also feed <code>sameAs</code> in the clinic schema.
            </p>
          </div>
        </div>

        <div className="admin-grid admin-grid--two">
          {settings.socials.map((social, index) => (
            <div key={`social-${index}`} className="admin-grid admin-grid--two">
              <CharField
                name={`social-label-${index}`}
                label={`Link ${index + 1} label`}
                max={40}
                defaultValue={social.label}
              />
              <CharField
                name={`social-href-${index}`}
                label={`Link ${index + 1} URL`}
                max={400}
                defaultValue={social.href}
              />
            </div>
          ))}
        </div>
      </section>

      <section className="admin-section">
        <div className="admin-section-head">
          <div>
            <h2 className="admin-h2">Page SEO</h2>
            <p className="admin-h2-hint">
              The title, description and tags search engines and social apps show
              for these two pages. Article pages carry their own SEO in the blog
              editor.
            </p>
          </div>
        </div>

        <PageSeoFields
          prefix="home-seo"
          heading="Home page"
          url="/"
          values={settings.pageSeo.home}
          images={images}
          errors={errors}
        />
        <PageSeoFields
          prefix="blog-seo"
          heading="Blog listing"
          url="/blog"
          values={settings.pageSeo.blog}
          images={images}
          errors={errors}
        />
      </section>

      <section className="admin-section">
        <div className="admin-section-head">
          <div>
            <h2 className="admin-h2">Default SEO</h2>
            <p className="admin-h2-hint">
              Used by pages that do not set their own metadata.
            </p>
          </div>
        </div>

        <div className="admin-grid admin-grid--two">
          <CharField
            name="seo-title"
            label="Default title"
            max={70}
            defaultValue={settings.defaultSeo.title}
            error={errors["seo-title"]}
            required
          />
          <CharField
            name="seo-description"
            label="Default description"
            max={200}
            multiline
            rows={2}
            defaultValue={settings.defaultSeo.description}
          />
          <ImageField
            name="seo-image"
            label="Default share image"
            images={images}
            defaultValue={settings.defaultSeo.image}
          />

          <div className="admin-grid">
            <label className="admin-check">
              <input
                type="checkbox"
                name="seo-index"
                value="true"
                defaultChecked={settings.defaultSeo.index}
              />
              <span>Allow indexing by default</span>
            </label>
            <label className="admin-check">
              <input
                type="checkbox"
                name="seo-follow"
                value="true"
                defaultChecked={settings.defaultSeo.follow}
              />
              <span>Allow following links by default</span>
            </label>
          </div>
        </div>
      </section>

      <section className="admin-section">
        <div className="admin-section-head">
          <div>
            <h2 className="admin-h2">Integrations</h2>
            <p className="admin-h2-hint">
              Public ids are safe to show. Anything marked secret is stored
              server-side and never sent to a browser.
            </p>
          </div>
        </div>

        <div className="admin-grid admin-grid--two">
          <CharField
            name="whatsapp"
            label="WhatsApp number"
            max={20}
            defaultValue={settings.integrations.whatsappNumber}
            hint="Digits only, including country code."
          />
          <CharField
            name="gsc-token"
            label="Search Console verification"
            max={120}
            defaultValue={settings.integrations.searchConsoleToken}
            hint="Public — the HTML tag token."
          />
        </div>
      </section>

      <div className="admin-savebar">
        <span className="admin-savebar-note" role="status" aria-live="polite">
          {dirty
            ? "Unsaved changes."
            : `Last saved ${new Date(settings.updatedAt).toLocaleString()}`}
        </span>
        <div className="admin-savebar-actions">
          <SubmitButton pendingLabel="Saving…">Save settings</SubmitButton>
        </div>
      </div>
    </form>
  );
}
