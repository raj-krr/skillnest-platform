import { type ChangeEvent, type FormEvent, useEffect, useState } from "react";
import type {
  Course,
  CourseCategory,
  CourseFormat,
  CourseLevel,
  CoursePayload,
} from "../../types";
import { StatusBanner } from "../common/StatusBanner";

interface CourseFormState {
  title: string;
  shortDescription: string;
  description: string;
  category: CourseCategory;
  format: CourseFormat;
  level: CourseLevel;
  durationWeeks: number;
  priceInr: number;
  instructor: string;
  syllabusText: string;
  maxSeats: number;
  isPublished: boolean;
}

const EMPTY_FORM: CourseFormState = {
  title: "",
  shortDescription: "",
  description: "",
  category: "Web Development",
  format: "Course",
  level: "Beginner",
  durationWeeks: 3,
  priceInr: 999,
  instructor: "",
  syllabusText: "",
  maxSeats: 40,
  isPublished: true,
};

interface CourseFormModalProps {
  isOpen: boolean;
  initialCourse: Course | null;
  onClose: () => void;
  onSubmit: (payload: CoursePayload) => Promise<void> | void;
  submitting: boolean;
  error: string;
}

export function CourseFormModal({
  isOpen,
  initialCourse,
  onClose,
  onSubmit,
  submitting,
  error,
}: CourseFormModalProps) {
  const [form, setForm] = useState<CourseFormState>(EMPTY_FORM);

  useEffect(() => {
    if (initialCourse) {
      setForm({
        title: initialCourse.title || "",
        shortDescription: initialCourse.shortDescription || "",
        description: initialCourse.description || "",
        category: initialCourse.category || "Web Development",
        format: initialCourse.format || "Course",
        level: initialCourse.level || "Beginner",
        durationWeeks: initialCourse.durationWeeks ?? 3,
        priceInr: initialCourse.priceInr ?? 0,
        instructor: initialCourse.instructor || "",
        syllabusText: (initialCourse.syllabus || []).join("\n"),
        maxSeats: initialCourse.maxSeats ?? 40,
        isPublished: initialCourse.isPublished ?? true,
      });
    } else {
      setForm(EMPTY_FORM);
    }
  }, [initialCourse, isOpen]);

  if (!isOpen) return null;

  const handleChange = (
    e: ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>
  ) => {
    const target = e.target;
    const { name, value } = target;
    const checked = target instanceof HTMLInputElement && target.type === "checkbox" ? target.checked : undefined;
    setForm((prev) => ({
      ...prev,
      [name]: checked !== undefined ? checked : value,
    }));
  };

  const handleSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const syllabus = form.syllabusText
      .split("\n")
      .map((line) => line.trim())
      .filter(Boolean);

    onSubmit({
      title: form.title.trim(),
      shortDescription: form.shortDescription.trim(),
      description: form.description.trim(),
      category: form.category,
      format: form.format,
      level: form.level,
      durationWeeks: Number(form.durationWeeks),
      priceInr: Number(form.priceInr),
      instructor: form.instructor.trim(),
      syllabus,
      maxSeats: Number(form.maxSeats),
      isPublished: Boolean(form.isPublished),
    });
  };

  return (
    <div className="modal-backdrop" role="dialog" aria-modal="true" aria-labelledby="course-modal-title">
      <div className="modal-card">
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            marginBottom: "1rem",
          }}
        >
          <h2 id="course-modal-title" style={{ margin: 0 }}>
            {initialCourse?.isClone
              ? "Clone Course Cohort"
              : initialCourse
                ? "Edit Course"
                : "Create New Course"}
          </h2>
          <button type="button" className="btn btn-outline btn-sm" onClick={onClose}>
            Close
          </button>
        </div>

        <StatusBanner type="error" message={error} />

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label htmlFor="title">Title</label>
            <input
              id="title"
              name="title"
              className="input"
              required
              minLength={3}
              value={form.title}
              onChange={handleChange}
            />
          </div>

          <div className="form-group">
            <label htmlFor="shortDescription">Short Description</label>
            <input
              id="shortDescription"
              name="shortDescription"
              className="input"
              required
              minLength={10}
              maxLength={280}
              value={form.shortDescription}
              onChange={handleChange}
            />
          </div>

          <div className="form-group">
            <label htmlFor="description">Full Description</label>
            <textarea
              id="description"
              name="description"
              className="textarea"
              required
              minLength={20}
              value={form.description}
              onChange={handleChange}
            />
          </div>

          <div className="grid-2">
            <div className="form-group">
              <label htmlFor="category">Category</label>
              <select
                id="category"
                name="category"
                className="select"
                value={form.category}
                onChange={handleChange}
              >
                <option value="Web Development">Web Development</option>
                <option value="UI/UX Design">UI/UX Design</option>
                <option value="AI & Data">AI &amp; Data</option>
                <option value="Product & Career">Product &amp; Career</option>
                <option value="Cloud & DevOps">Cloud &amp; DevOps</option>
              </select>
            </div>

            <div className="form-group">
              <label htmlFor="format">Format</label>
              <select id="format" name="format" className="select" value={form.format} onChange={handleChange}>
                <option value="Course">Course</option>
                <option value="Workshop">Workshop</option>
              </select>
            </div>
          </div>

          <div className="grid-2">
            <div className="form-group">
              <label htmlFor="level">Level</label>
              <select id="level" name="level" className="select" value={form.level} onChange={handleChange}>
                <option value="Beginner">Beginner</option>
                <option value="Intermediate">Intermediate</option>
                <option value="Advanced">Advanced</option>
              </select>
            </div>

            <div className="form-group">
              <label htmlFor="instructor">Instructor</label>
              <input
                id="instructor"
                name="instructor"
                className="input"
                required
                minLength={2}
                value={form.instructor}
                onChange={handleChange}
              />
            </div>
          </div>

          <div className="grid-2">
            <div className="form-group">
              <label htmlFor="durationWeeks">Duration (weeks)</label>
              <input
                id="durationWeeks"
                name="durationWeeks"
                type="number"
                min={1}
                max={52}
                className="input"
                required
                value={form.durationWeeks}
                onChange={handleChange}
              />
            </div>

            <div className="form-group">
              <label htmlFor="priceInr">Price (INR)</label>
              <input
                id="priceInr"
                name="priceInr"
                type="number"
                min={0}
                className="input"
                required
                value={form.priceInr}
                onChange={handleChange}
              />
            </div>
          </div>

          <div className="grid-2">
            <div className="form-group">
              <label htmlFor="maxSeats">Max Seats</label>
              <input
                id="maxSeats"
                name="maxSeats"
                type="number"
                min={1}
                className="input"
                required
                value={form.maxSeats}
                onChange={handleChange}
              />
            </div>

            <div className="form-group" style={{ justifyContent: "center" }}>
              <label style={{ display: "flex", alignItems: "center", gap: "0.5rem", marginTop: "1.2rem" }}>
                <input
                  type="checkbox"
                  name="isPublished"
                  checked={form.isPublished}
                  onChange={handleChange}
                />
                Published in catalog
              </label>
            </div>
          </div>

          <div className="form-group">
            <label htmlFor="syllabusText">Syllabus Modules (one per line)</label>
            <textarea
              id="syllabusText"
              name="syllabusText"
              className="textarea"
              placeholder={"Week 1: Foundations\nWeek 2: Hands-on Lab"}
              value={form.syllabusText}
              onChange={handleChange}
            />
          </div>

          <div style={{ display: "flex", justifyContent: "flex-end", gap: "0.75rem" }}>
            <button type="button" className="btn btn-outline" onClick={onClose}>
              Cancel
            </button>
            <button type="submit" className="btn btn-primary" disabled={submitting}>
              {submitting
                ? "Saving..."
                : initialCourse?.isClone
                  ? "Create Cloned Course"
                  : initialCourse
                    ? "Save Changes"
                    : "Create Course"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
