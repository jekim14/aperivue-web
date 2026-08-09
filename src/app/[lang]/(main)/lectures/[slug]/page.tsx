import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getDictionary, hasLocale, type Locale } from "../../../dictionaries";
import { MDXContent } from "@/components/MDXContent";
import {
  formatLectureDate,
  getAllLectures,
  getLectureBySlug,
} from "@/lib/lectures";

interface Props {
  params: Promise<{ lang: string; slug: string }>;
}

export async function generateStaticParams() {
  return getAllLectures().map((lecture) => ({ slug: lecture.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { lang, slug } = await params;
  if (!hasLocale(lang)) return {};
  const lecture = getLectureBySlug(slug, lang as Locale);
  if (!lecture) return {};
  return {
    title: `${lecture.title} | Aperivue`,
    description: lecture.description,
    openGraph: {
      title: lecture.title,
      description: lecture.description,
      type: "article",
      siteName: "Aperivue",
      url: `https://aperivue.com/${lang}/lectures/${slug}`,
    },
  };
}

export default async function LecturePage({ params }: Props) {
  const { lang, slug } = await params;
  if (!hasLocale(lang)) notFound();
  const lecture = getLectureBySlug(slug, lang as Locale);
  if (!lecture) notFound();

  const t = (await getDictionary(lang as Locale)).lectures;
  const hasRecap = lecture.content.trim().length > 0;

  const metaParts = [
    formatLectureDate(lecture.date, lang as Locale),
    lecture.venue,
    lecture.audience,
    lecture.participants !== null
      ? lang === "ko"
        ? `${lecture.participants}${t.participants}`
        : `${lecture.participants} ${t.participants}`
      : null,
  ].filter(Boolean);

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "EducationEvent",
    name: lecture.title,
    description: lecture.description,
    startDate: lecture.date,
    ...(lecture.venue
      ? { location: { "@type": "Place", name: lecture.venue } }
      : {}),
    organizer: {
      "@type": "Organization",
      name: "Aperivue",
      url: "https://aperivue.com",
    },
  };

  return (
    <main className="mx-auto flex max-w-3xl flex-1 flex-col px-6 py-16">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <Link
        href={`/${lang}/lectures`}
        className="text-sm text-foreground/50 hover:text-primary"
      >
        &larr; {t.backToLectures}
      </Link>

      <article className="mt-8">
        <header>
          {lecture.upcoming && (
            <span className="inline-block rounded-full bg-accent/10 px-3 py-1 text-xs font-medium text-accent">
              {t.upcomingLectures}
            </span>
          )}
          <h1 className="mt-3 text-3xl font-bold tracking-tight md:text-4xl">
            {lecture.title}
          </h1>
          <p className="mt-3 text-sm text-foreground/50">
            {metaParts.join(" · ")}
          </p>
          {lecture.description && (
            <p className="mt-4 text-foreground/70">{lecture.description}</p>
          )}
        </header>

        {hasRecap && (
          <div className="prose prose-zinc mt-10 max-w-none dark:prose-invert">
            <MDXContent source={lecture.content} />
          </div>
        )}

        {lecture.testimonials.length > 0 && (
          <section className="mt-12">
            <h2 className="text-xl font-bold">{t.testimonials}</h2>
            <div className="mt-6 space-y-4">
              {lecture.testimonials.map((item) => (
                <figure
                  key={`${item.role}-${item.quote.slice(0, 24)}`}
                  className="rounded-2xl border border-border bg-muted p-6"
                >
                  <blockquote className="text-sm leading-relaxed text-foreground/80">
                    &ldquo;{item.quote}&rdquo;
                  </blockquote>
                  <figcaption className="mt-3 text-xs text-foreground/50">
                    — {item.role}
                  </figcaption>
                </figure>
              ))}
            </div>
          </section>
        )}
      </article>
    </main>
  );
}
