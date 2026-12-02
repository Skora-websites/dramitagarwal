"use client";

import { useActionState, useEffect } from "react";

import { saveSettingsAction, type ActionState } from "@/lib/admin/actions";
import { CharField, Feedback, ImageField, SubmitButton, useFocusFirstError } from "@/components/admin/ui";
import { useDirty } from "@/components/admin/useDirty";
import type { SiteSettings } from "@/lib/admin/types";

/** Everything except the SMTP password, which never leaves the server. */
export type SettingsFormValues = Omit<SiteSettings, "integrations"> & {
  integrations: Omit<SiteSettings["integrations"], "smtpPassword">;
};

const EMPTY: ActionState = { ok: false, message: "" };

export default function SettingsForm({
  settings,
  images,
  hasSmtpPassword,
}: {
  settings: SettingsFormValues;
  images: string[];
  hasSmtpPassword: boolean;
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
            name="ga-id"
            label="Google Analytics ID"
            max={30}
            defaultValue={settings.integrations.gaMeasurementId}
            hint="Public — e.g. G-XXXXXXX."
          />
          <CharField
            name="gsc-token"
            label="Search Console verification"
            max={120}
            defaultValue={settings.integrations.searchConsoleToken}
            hint="Public — the HTML tag token."
          />
        </div>

        <div className="admin-field" style={{ marginTop: 16 }}>
          <label className="admin-label" htmlFor="field-smtp-password">
            <span>
              SMTP password <span className="admin-hint">· secret</span>
            </span>
          </label>
          <input
            id="field-smtp-password"
            name="smtp-password"
            type="password"
            className="admin-input"
            placeholder={hasSmtpPassword ? "•••••••• (stored)" : "Not set"}
            autoComplete="new-password"
          />
          <span className="admin-hint">
            Leave blank to keep the stored value. It is never sent back to the
            browser — only whether one exists.
          </span>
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
