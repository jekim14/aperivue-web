import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getDictionary, hasLocale, type Locale } from "../../dictionaries";
import {
  formatLectureDate,
  getAllLectures,
  type LectureMeta,
} from "@/lib/lectures";

export const metadata: Metadata = {
  title: "Lectures & Workshops — AI Vibe Coding for Physicians | Aperivue",
  description:
    "Hands-on workshops that help physicians use AI in their own practice and research. Run by a radiologist who codes.",
  keywords: [
    "AI vibe coding",
    "physician workshop",
    "medical AI lecture",
    "Claude Code for doctors",
    "radiology AI",
    "medical research AI",
  ],
  openGraph: {
    title: "Lectures & Workshops — AI Vibe Coding for Physicians",
    description:
      "Hands-on workshops that help physicians use AI in their own practice and research.",
    url: "https://aperivue.com/lectures",
    siteName: "Aperivue",
  },
};

function participantsLabel(
  count: number,
  lang: string,
  label: string
): string {
  return lang === "ko" ? `${count}${label}` : `${count} ${label}`;
}

function LectureCard({
  lecture,
  lang,
  linkLabel,
  participantsText,
}: {
  lecture: LectureMeta;
  lang: string;
  linkLabel: string;
  participantsText: string;
}) {
  const metaParts = [
    formatLectureDate(lecture.date, lang as "en" | "ko"),
    lecture.venue,
    lecture.audience,
    lecture.participants !== null
      ? participantsLabel(lecture.participants, lang, participantsText)
      : null,
  ].filter(Boolean);

  return (
    <article className="flex flex-col rounded-2xl border border-border bg-surface p-6 transition-shadow hover:shadow-lg">
      <Link href={`/${lang}/lectures/${lecture.slug}`}>
        <h3 className="text-lg font-semibold hover:text-primary">
          {lecture.title}
        </h3>
      </Link>
      <p className="mt-2 text-xs text-foreground/50">{metaParts.join(" · ")}</p>
      {lecture.description && (
        <p className="mt-3 flex-1 text-sm leading-relaxed text-foreground/70">
          {lecture.description}
        </p>
      )}
      <Link
        href={`/${lang}/lectures/${lecture.slug}`}
        className="mt-4 text-sm font-semibold text-primary hover:underline"
      >
        {linkLabel} &rarr;
      </Link>
    </article>
  );
}

export default async function LecturesPage({
  params,
}: {
  params: Promise<{ lang: string }>;
}) {
  const { lang } = await params;
  if (!hasLocale(lang)) notFound();
  const t = (await getDictionary(lang as Locale)).lectures;

  const lectures = getAllLectures(lang as Locale);
  const upcoming = lectures.filter((l) => l.upcoming);
  const past = lectures.filter((l) => !l.upcoming);
  const testimonials = lectures.flatMap((l) => l.testimonials).slice(0, 6);

  const learnItems = [
    { title: t.learn1Title, desc: t.learn1Desc },
    { title: t.learn2Title, desc: t.learn2Desc },
    { title: t.learn3Title, desc: t.learn3Desc },
  ];

  const mailto = `mailto:contact@aperivue.com?subject=${encodeURIComponent(
    lang === "ko" ? "[Aperivue] 강의 제안" : "[Aperivue] Lecture proposal"
  )}`;

  return (
    <main className="mx-auto flex max-w-5xl flex-1 flex-col px-6 py-16">
      {/* Hero */}
      <section className="text-center">
        <p className="text-xs font-medium uppercase tracking-widest text-accent">
          {t.tagline}
        </p>
        <h1 className="mt-2 text-3xl font-bold tracking-tight md:text-4xl">
          {t.title}
        </h1>
        <p className="mx-auto mt-4 max-w-2xl text-foreground/60">
          {t.description}
        </p>
      </section>

      {/* What You'll Learn */}
      <section className="mt-16">
        <h2 className="text-xl font-bold">{t.whatYouLearn}</h2>
        <div className="mt-6 grid gap-6 md:grid-cols-3">
          {learnItems.map((item, i) => (
            <div
              key={item.title}
              className="rounded-2xl border border-border bg-surface p-6"
            >
              <div className="flex h-8 w-8 items-center justify-center rounded-full bg-primary/10 text-sm font-bold text-primary">
                {i + 1}
              </div>
              <h3 className="mt-4 font-semibold">{item.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-foreground/60">
                {item.desc}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* Format */}
      <section className="mt-12 rounded-2xl border border-primary/20 bg-primary/5 p-8">
        <h2 className="text-lg font-bold">{t.format}</h2>
        <p className="mt-3 max-w-3xl text-sm leading-relaxed text-foreground/70">
          {t.formatDesc}
        </p>
      </section>

      {/* Upcoming */}
      {upcoming.length > 0 && (
        <section className="mt-16">
          <h2 className="text-xl font-bold">{t.upcomingLectures}</h2>
          <div className="mt-6 grid gap-6 md:grid-cols-2">
            {upcoming.map((lecture) => (
              <LectureCard
                key={lecture.slug}
                lecture={lecture}
                lang={lang}
                linkLabel={t.lectureDetails}
                participantsText={t.participants}
              />
            ))}
          </div>
        </section>
      )}

      {/* Past Lectures */}
      <section className="mt-16">
        <h2 className="text-xl font-bold">{t.pastLectures}</h2>
        {past.length === 0 ? (
          <p className="mt-6 text-sm text-foreground/40">{t.empty}</p>
        ) : (
          <div className="mt-6 grid gap-6 md:grid-cols-2">
            {past.map((lecture) => (
              <LectureCard
                key={lecture.slug}
                lecture={lecture}
                lang={lang}
                linkLabel={t.readRecap}
                participantsText={t.participants}
              />
            ))}
          </div>
        )}
      </section>

      {/* Testimonials */}
      {testimonials.length > 0 && (
        <section className="mt-16">
          <h2 className="text-xl font-bold">{t.testimonials}</h2>
          <div className="mt-6 grid gap-6 md:grid-cols-2">
            {testimonials.map((item) => (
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

      {/* Propose CTA */}
      <section className="mt-16 rounded-2xl border border-border bg-muted p-8 text-center">
        <h2 className="text-xl font-bold">{t.proposeTitle}</h2>
        <p className="mx-auto mt-3 max-w-2xl text-sm leading-relaxed text-foreground/60">
          {t.proposeDesc}
        </p>
        <a
          href={mailto}
          className="mt-6 inline-block rounded-full bg-gradient-to-r from-primary to-primary-dark px-7 py-3 text-sm font-semibold text-white transition-opacity hover:opacity-90"
        >
          {t.proposeContact}
        </a>
      </section>
    </main>
  );
}
