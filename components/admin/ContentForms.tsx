"use client";

/**
 * Editors for the three content collections the home page renders: services,
 * patient testimonials and the video library. Each record is one card with its
 * own form, so a save never rewrites its neighbours.
 */

import { useActionState } from "react";

import {
  deleteServiceAction,
  deleteTestimonialAction,
  deleteVideoAction,
  saveServiceAction,
  saveTestimonialAction,
  saveVideoAction,
  type ActionState,
} from "@/lib/admin/actions";
import {
  ActionForm,
  CharField,
  Feedback,
  ImageField,
  SubmitButton,
} from "@/components/admin/ui";
import type {
  ContentStatus,
  ServiceRecord,
  TestimonialRecord,
  VideoRecord,
} from "@/lib/admin/types";

const EMPTY: ActionState = { ok: false, message: "" };

function StatusField({
  prefix,
  value = "published",
}: {
  prefix: string;
  value?: ContentStatus;
}) {
  const id = `status-${prefix}`;
  return (
    <div className="admin-field">
      <label className="admin-label" htmlFor={id}>
        <span>Visibility</span>
      </label>
      <select
        id={id}
        name="status"
        className="admin-select"
        defaultValue={value === "scheduled" ? "published" : value}
      >
        <option value="published">Published — live on the site</option>
        <option value="draft">Draft — hidden from the site</option>
      </select>
    </div>
  );
}

function RecordHead({
  title,
  note,
  onDelete,
  action,
  id,
  confirm,
}: {
  title: string;
  note?: string;
  onDelete?: boolean;
  action?: typeof deleteServiceAction;
  id?: string;
  confirm?: { title: string; body: string; confirmLabel: string };
}) {
  return (
    <div className="admin-record-head">
      <div>
        <h3 className="admin-record-title">{title}</h3>
        {note ? <p className="admin-hint">{note}</p> : null}
      </div>
      {onDelete && action && id && confirm ? (
        <ActionForm
          action={action}
          fields={{ id }}
          label="Delete"
          variant="danger"
          confirm={confirm}
        />
      ) : null}
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/*                                  services                                  */
/* -------------------------------------------------------------------------- */

export function ServiceForm({
  service,
  images,
}: {
  service?: ServiceRecord;
  images: string[];
}) {
  const [state, formAction] = useActionState(saveServiceAction, EMPTY);
  const errors = state.fieldErrors ?? {};
  const key = service?.id ?? "new";

  return (
    <article className="admin-record">
      <RecordHead
        title={service ? `${service.number} · ${service.title}` : "Add a service"}
        note={
          service
            ? undefined
            : "New services appear after the existing ones, as long as they stay published."
        }
        onDelete={Boolean(service)}
        action={deleteServiceAction}
        id={service?.id}
        confirm={{
          title: "Delete this service?",
          body: "It disappears from the home page immediately. This cannot be undone.",
          confirmLabel: "Delete service",
        }}
      />

      <form action={formAction} className="admin-grid" noValidate>
        {service ? <input type="hidden" name="id" value={service.id} /> : null}
        <Feedback state={state} />

        <div className="admin-grid admin-grid--two">
          <CharField
            name="title"
            label="Service title"
            max={120}
            defaultValue={service?.title}
            error={errors.title}
            required
          />
          <StatusField prefix={key} value={service?.status} />
        </div>

        <CharField
          name="blurb"
          label="Short description"
          max={400}
          multiline
          rows={2}
          defaultValue={service?.blurb}
          error={errors.blurb}
          hint="Two sentences at most — this is what the card says."
          required
        />

        <ImageField
          name="image"
          label="Card image"
          images={images}
          defaultValue={service?.image}
          error={errors.image}
          hint="Sports or clinic photograph, shown on the left half of the card."
        />

        <CharField
          name="care"
          label="Care included"
          max={500}
          multiline
          rows={3}
          defaultValue={service?.care.join("\n")}
          error={errors.care}
          hint="One item per line, or separate with commas. Up to 8 chips."
        />

        <div className="admin-grid admin-grid--two">
          <CharField
            name="review-name"
            label="Reviewer name"
            max={80}
            defaultValue={service?.review.name}
            hint="Optional. Taken from a real Google review."
          />
          <CharField
            name="review-href"
            label="Review link"
            max={400}
            defaultValue={service?.review.href}
            hint="The Google permalink, if you have it."
          />
        </div>

        <CharField
          name="review-quote"
          label="Review quote"
          max={600}
          multiline
          rows={2}
          defaultValue={service?.review.quote}
          error={errors["review-quote"]}
          hint="Leave both the name and the quote blank to hide the review on this card."
        />

        <div className="admin-btn-row">
          <SubmitButton pendingLabel="Saving…">
            {service ? "Save service" : "Add service"}
          </SubmitButton>
        </div>
      </form>
    </article>
  );
}

/* -------------------------------------------------------------------------- */
/*                                testimonials                                */
/* -------------------------------------------------------------------------- */

export function TestimonialForm({
  testimonial,
}: {
  testimonial?: TestimonialRecord;
}) {
  const [state, formAction] = useActionState(saveTestimonialAction, EMPTY);
  const errors = state.fieldErrors ?? {};
  const key = testimonial?.id ?? "new";

  return (
    <article className="admin-record">
      <RecordHead
        title={testimonial ? testimonial.name : "Add a testimonial"}
        note={
          testimonial
            ? testimonial.featured
              ? "This is the review the section leads with."
              : undefined
            : "Paste a real Google review, word for word."
        }
        onDelete={Boolean(testimonial)}
        action={deleteTestimonialAction}
        id={testimonial?.id}
        confirm={{
          title: "Delete this testimonial?",
          body: "It disappears from the patient-stories section immediately.",
          confirmLabel: "Delete testimonial",
        }}
      />

      <form action={formAction} className="admin-grid" noValidate>
        {testimonial ? (
          <input type="hidden" name="id" value={testimonial.id} />
        ) : null}
        <Feedback state={state} />

        <div className="admin-grid admin-grid--two">
          <CharField
            name="name"
            label="Patient name"
            max={80}
            defaultValue={testimonial?.name}
            error={errors.name}
            required
          />
          <CharField
            name="date"
            label="Google date"
            max={40}
            defaultValue={testimonial?.date}
            hint="Exactly as Google shows it, for example “2 months ago”."
          />
        </div>

        <CharField
          name="quote"
          label="Review text"
          max={1200}
          multiline
          rows={4}
          defaultValue={testimonial?.quote}
          error={errors.quote}
          hint="Word for word. The card shortens long reviews with an ellipsis."
          required
        />

        <CharField
          name="href"
          label="Review link"
          max={400}
          defaultValue={testimonial?.href}
          hint="The Google permalink, so the card can link to the full review."
        />

        <div className="admin-grid admin-grid--two">
          <StatusField prefix={key} value={testimonial?.status} />
          <div className="admin-field">
            <span className="admin-label">
              <span>Lead review</span>
            </span>
            <label className="admin-check">
              <input
                type="checkbox"
                name="featured"
                value="true"
                defaultChecked={testimonial?.featured}
              />
              <span>Show this one in the big panel</span>
            </label>
            <span className="admin-hint">
              Only one review can lead. Turning this on clears the other.
            </span>
          </div>
        </div>

        <div className="admin-btn-row">
          <SubmitButton pendingLabel="Saving…">
            {testimonial ? "Save testimonial" : "Add testimonial"}
          </SubmitButton>
        </div>
      </form>
    </article>
  );
}

/* -------------------------------------------------------------------------- */
/*                                   videos                                   */
/* -------------------------------------------------------------------------- */

export function VideoForm({
  video,
  images,
}: {
  video?: VideoRecord;
  images: string[];
}) {
  const [state, formAction] = useActionState(saveVideoAction, EMPTY);
  const errors = state.fieldErrors ?? {};
  const key = video?.id ?? "new";

  return (
    <article className="admin-record">
      <RecordHead
        title={video ? video.title : "Add a video"}
        note={video ? `${video.tag} · youtu.be/${video.youtubeId}` : undefined}
        onDelete={Boolean(video)}
        action={deleteVideoAction}
        id={video?.id}
        confirm={{
          title: "Delete this video?",
          body: "It disappears from the video library immediately.",
          confirmLabel: "Delete video",
        }}
      />

      <form action={formAction} className="admin-grid" noValidate>
        {video ? <input type="hidden" name="id" value={video.id} /> : null}
        <Feedback state={state} />

        <div className="admin-grid admin-grid--two">
          <CharField
            name="youtubeId"
            label="YouTube video id"
            max={40}
            defaultValue={video?.youtubeId}
            error={errors.youtubeId}
            hint="The part after v= or youtu.be/, for example u6ibN6o3dXA."
            required
          />
          <CharField
            name="tag"
            label="Tag"
            max={40}
            defaultValue={video?.tag}
            error={errors.tag}
            hint="A short label such as ACL Surgery or Media Feature."
            required
          />
        </div>

        <CharField
          name="title"
          label="Title"
          max={160}
          defaultValue={video?.title}
          error={errors.title}
          required
        />

        <ImageField
          name="thumbnail"
          label="Poster image"
          images={images}
          defaultValue={video?.thumbnail}
          error={errors.thumbnail}
          hint="Usually the YouTube still for that video."
        />

        <div className="admin-grid admin-grid--two">
          <StatusField prefix={key} value={video?.status} />
        </div>

        <div className="admin-btn-row">
          <SubmitButton pendingLabel="Saving…">
            {video ? "Save video" : "Add video"}
          </SubmitButton>
        </div>
      </form>
    </article>
  );
}
