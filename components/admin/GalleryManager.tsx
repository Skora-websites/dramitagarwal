"use client";

import Image from "next/image";
import { useActionState, useEffect, useState } from "react";

import {
  deleteSlideAction,
  moveSlideAction,
  saveSlideAction,
  type ActionState,
} from "@/lib/admin/actions";
import {
  ActionForm,
  CharField,
  Feedback,
  ImageField,
  SubmitButton, useFocusFirstError } from "@/components/admin/ui";
import type { GallerySlide } from "@/lib/admin/types";

const EMPTY: ActionState = { ok: false, message: "" };

function SlideForm({
  slide,
  images,
  onClose,
}: {
  slide?: GallerySlide;
  images: string[];
  onClose: () => void;
}) {
  const [state, formAction] = useActionState(saveSlideAction, EMPTY);
  const errors = state.fieldErrors ?? {};
  useFocusFirstError(state);

  useEffect(() => {
    if (state.ok) onClose();
  }, [state, onClose]);

  return (
    <form
      action={formAction}
      className="admin-grid"
      style={{ marginTop: 12 }}
      noValidate
    >
      {slide ? <input type="hidden" name="id" value={slide.id} /> : null}
      <Feedback state={state} />

      <div className="admin-grid admin-grid--two">
        <ImageField
          name="src"
          label="Image"
          images={images}
          defaultValue={slide?.src}
          error={errors.src}
        />
        <div className="admin-grid">
          <CharField
            name="caption"
            label="Caption"
            max={80}
            defaultValue={slide?.caption}
            error={errors.caption}
            required
            hint="Shown in the copy line under the carousel."
          />
          <CharField
            name="alt"
            label="Alt text"
            max={160}
            defaultValue={slide?.alt}
            error={errors.alt}
            required
            hint="Describe what is happening in the photo."
          />
          <CharField
            name="href"
            label="Link (optional)"
            max={400}
            defaultValue={slide?.href}
            hint="Where a click on this slide should go."
          />
          <div className="admin-field">
            <label className="admin-label" htmlFor={`status-${slide?.id ?? "new"}`}>
              <span>Visibility</span>
            </label>
            <select
              id={`status-${slide?.id ?? "new"}`}
              name="status"
              className="admin-select"
              defaultValue={slide?.status ?? "published"}
            >
              <option value="published">Published — in the carousel</option>
              <option value="draft">Hidden — kept but not shown</option>
            </select>
          </div>
        </div>
      </div>

      <div className="admin-btn-row">
        <SubmitButton pendingLabel="Saving…">
          {slide ? "Save slide" : "Add slide"}
        </SubmitButton>
        <button type="button" className="admin-btn admin-btn--ghost" onClick={onClose}>
          Cancel
        </button>
      </div>
    </form>
  );
}

export default function GalleryManager({
  slides,
  images,
}: {
  slides: GallerySlide[];
  images: string[];
}) {
  const [editing, setEditing] = useState<string | null>(null);

  return (
    <div>
      <section className="admin-section">
        <div className="admin-section-head">
          <div>
            <h2 className="admin-h2">Carousel slides</h2>
            <p className="admin-h2-hint">
              Order here is the order in the gallery carousel. Hidden slides stay in
              the list but drop out of the carousel.
            </p>
          </div>
          <button
            type="button"
            className="admin-btn"
            onClick={() => setEditing(editing === "new" ? null : "new")}
            aria-expanded={editing === "new"}
          >
            {editing === "new" ? "Close" : "Add slide"}
          </button>
        </div>

        {editing === "new" ? (
          <div className="admin-picker">
            <SlideForm images={images} onClose={() => setEditing(null)} />
          </div>
        ) : null}

        {slides.length ? (
          <ul className="admin-slide-list" style={{ marginTop: 16 }}>
            {slides.map((slide, index) => (
              <li className="admin-slide" key={slide.id}>
                <div className="admin-slide-thumb">
                  <Image
                    src={slide.src}
                    alt=""
                    width={84}
                    height={62}
                    sizes="84px"
                    style={{ objectFit: "cover", width: "100%", height: "100%" }}
                  />
                </div>

                <div className="admin-slide-main">
                  <p className="admin-slide-caption">
                    <span className="admin-order-badge">{index + 1}</span>
                    {slide.caption}
                  </p>
                  <p className="admin-slide-meta">
                    <span className={`admin-pill admin-pill--${slide.status === "published" ? "published" : "draft"}`}>
                      {slide.status === "published" ? "Live" : "Hidden"}
                    </span>{" "}
                    {slide.alt}
                    {slide.href ? (
                      <>
                        <br />
                        <span className="admin-mono">{slide.href}</span>
                      </>
                    ) : null}
                  </p>

                  {editing === slide.id ? (
                    <SlideForm
                      slide={slide}
                      images={images}
                      onClose={() => setEditing(null)}
                    />
                  ) : null}
                </div>

                <div className="admin-slide-actions">
                  <button
                    type="button"
                    className="admin-btn admin-btn--ghost admin-btn--sm"
                    onClick={() => setEditing(editing === slide.id ? null : slide.id)}
                    aria-expanded={editing === slide.id}
                  >
                    {editing === slide.id ? "Close" : "Edit"}
                  </button>

                  <ActionForm
                    action={moveSlideAction}
                    fields={{ id: slide.id, direction: "up" }}
                    label="↑"
                    pendingLabel="…"
                    className="admin-inline-form"
                  />
                  <ActionForm
                    action={moveSlideAction}
                    fields={{ id: slide.id, direction: "down" }}
                    label="↓"
                    pendingLabel="…"
                  />
                  <ActionForm
                    action={deleteSlideAction}
                    fields={{ id: slide.id }}
                    label="Delete"
                    variant="danger"
                    confirm={{
                      title: "Delete this slide?",
                      body: `“${slide.caption}” will be removed from the carousel. This cannot be undone — hide it instead if you may want it back.`,
                      confirmLabel: "Delete slide",
                    }}
                  />
                </div>
              </li>
            ))}
          </ul>
        ) : (
          <div className="admin-empty">
            <h3>No slides yet</h3>
            <p>The carousel needs at least one slide to show.</p>
            <button type="button" className="admin-btn" onClick={() => setEditing("new")}>
              Add the first slide
            </button>
          </div>
        )}
      </section>
    </div>
  );
}
