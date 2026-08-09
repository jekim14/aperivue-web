import fs from "fs";
import path from "path";
import matter from "gray-matter";

const LECTURES_DIR = path.join(process.cwd(), "src/content/lectures");

const locales = ["en", "ko"] as const;
export type LectureLocale = (typeof locales)[number];

export interface LectureTestimonial {
  quote: string;
  role: string;
}

export interface LectureMeta {
  slug: string;
  title: string;
  description: string;
  date: string;
  venue: string;
  audience: string;
  participants: number | null;
  upcoming: boolean;
  testimonials: LectureTestimonial[];
}

export interface Lecture extends LectureMeta {
  content: string;
}

function localeDir(locale: LectureLocale): string {
  return path.join(LECTURES_DIR, locale);
}

function readLectureFile(locale: LectureLocale, slug: string): Lecture | null {
  const filepath = path.join(localeDir(locale), `${slug}.mdx`);
  if (!fs.existsSync(filepath)) return null;

  const raw = fs.readFileSync(filepath, "utf-8");
  const { data, content } = matter(raw);

  return {
    slug,
    title: data.title ?? slug,
    description: data.description ?? "",
    date: data.date ?? "1970-01-01",
    venue: data.venue ?? "",
    audience: data.audience ?? "",
    participants: typeof data.participants === "number" ? data.participants : null,
    upcoming: data.upcoming === true,
    testimonials: Array.isArray(data.testimonials)
      ? data.testimonials.filter(
          (t): t is LectureTestimonial =>
            typeof t?.quote === "string" && typeof t?.role === "string"
        )
      : [],
    content,
  };
}

function allSlugs(): string[] {
  const slugs = new Set<string>();
  for (const locale of locales) {
    const dir = localeDir(locale);
    if (!fs.existsSync(dir)) continue;
    for (const file of fs.readdirSync(dir)) {
      if (file.endsWith(".mdx")) slugs.add(file.replace(/\.mdx$/, ""));
    }
  }
  return [...slugs];
}

const EN_MONTHS = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
];

export function formatLectureDate(date: string, locale: LectureLocale): string {
  const d = new Date(`${date}T00:00:00`);
  if (Number.isNaN(d.getTime())) return date;
  const year = d.getFullYear();
  const month = d.getMonth() + 1;
  const day = d.getDate();
  if (locale === "ko") return `${year}년 ${month}월 ${day}일`;
  return `${EN_MONTHS[month - 1]} ${day}, ${year}`;
}

/** Localized lecture, falling back to the other locale when a translation is missing. */
export function getLectureBySlug(
  slug: string,
  locale: LectureLocale = "en"
): Lecture | null {
  const fallback = locales.find((l) => l !== locale)!;
  return readLectureFile(locale, slug) ?? readLectureFile(fallback, slug);
}

/** All lectures for a locale (with fallback per slug), sorted by date descending. */
export function getAllLectures(locale: LectureLocale = "en"): Lecture[] {
  return allSlugs()
    .map((slug) => getLectureBySlug(slug, locale))
    .filter((l): l is Lecture => l !== null)
    .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
}
