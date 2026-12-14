import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { getCVEntries } from "@/lib/notion";
import { FadeUp, StaggerList, StaggerItem } from "@/components/ui/Animate";
import {
  RESUME_PDF_FILENAME,
  RESUME_PDF_PATH,
  boldsResults,
  bulletsOf,
  competencies,
  contact,
  educationFallback,
  formatPeriod,
  groupEntries,
  intro,
  splitResult,
} from "@/lib/resume";

export const metadata: Metadata = {
  title: "CV",
  description: "Austin Armstrong — curriculum vitae.",
};

// Bold a bullet's first result.
function WithResult({ text }: { text: string }) {
  const parts = splitResult(text);
  if (!parts) return <>{text}</>;
  return (
    <>
      {parts.before}
      <strong>{parts.result}</strong>
      {parts.after}
    </>
  );
}

// A real PDF file, so it works on phones and in-app browsers where window.print() does not.
function DownloadPdf({ className }: { className: string }) {
  return (
    <a href={RESUME_PDF_PATH} download={RESUME_PDF_FILENAME} className={className}>
      Download PDF
    </a>
  );
}

const sectionStyle = { paddingTop: "3.5rem" };

function SectionHeading({ children }: { children: React.ReactNode }) {
  return (
    <FadeUp>
      <h2 className="text-label" style={{ marginBottom: "0.5rem" }}>
        {children}
      </h2>
      <hr className="rule rule-thick" />
    </FadeUp>
  );
}

// The dark title bar every card shares.
function CardHead({
  title,
  organization,
  period,
  place,
}: {
  title: string;
  organization?: string;
  period?: string;
  place?: string;
}) {
  return (
    <div className="resume-card-head">
      <div>
        <h3 className="resume-card-title">{title}</h3>
        {organization && <p className="resume-card-org">{organization}</p>}
      </div>
      {(period || place) && (
        <div className="resume-card-meta">
          {period && <span className="resume-card-date">{period}</span>}
          {place && <span className="resume-card-place">{place}</span>}
        </div>
      )}
    </div>
  );
}

export default async function ResumePage() {
  const { work, education, awards, projects } = groupEntries(await getCVEntries());

  return (
    <>
      {/* ── Header ─────────────────────────────────────────────── */}
      <div style={{ background: "var(--color-yellow)", height: "4px" }} />
      <section className="resume-section" style={{ paddingTop: "4rem", paddingBottom: "3.5rem" }}>
        <div className="container-editorial">
          <div className="resume-pdf no-print">
            <DownloadPdf className="resume-pdf-btn" />
          </div>
          <div className="resume-hero">
            <div>
              <FadeUp>
                <h1
                  className="resume-name"
                  style={{
                    fontFamily: "var(--font-display)",
                    fontWeight: 700,
                    fontStyle: "italic",
                    fontSize: "clamp(3rem, 8vw, 6.5rem)",
                    lineHeight: 1,
                    letterSpacing: "-0.025em",
                    color: "var(--color-ink)",
                    marginBottom: "1.75rem",
                  }}
                >
                  <span style={{ display: "block" }}>Austin</span>
                  <span style={{ display: "inline-block", position: "relative" }}>
                    <span
                      aria-hidden
                      style={{
                        position: "absolute",
                        left: 0,
                        right: 0,
                        bottom: "0.06em",
                        height: "0.4em",
                        background: "var(--color-yellow)",
                        zIndex: 0,
                      }}
                    />
                    <span style={{ position: "relative", zIndex: 1 }}>Armstrong.</span>
                  </span>
                </h1>
              </FadeUp>

              <FadeUp delay={0.1}>
                <p
                  className="resume-intro"
                  style={{
                    fontFamily: "var(--font-display)",
                    fontStyle: "italic",
                    fontSize: "clamp(1.15rem, 2.2vw, 1.45rem)",
                    lineHeight: 1.5,
                    color: "var(--color-ink-soft)",
                    maxWidth: "48ch",
                    marginBottom: "1.75rem",
                  }}
                >
                  {intro}
                </p>
                <div style={{ display: "flex", gap: "0.75rem 2rem", flexWrap: "wrap" }}>
                  <a
                    href={`mailto:${contact.email}`}
                    className="folio"
                    style={{ textDecoration: "none" }}
                  >
                    {contact.email}
                  </a>
                  <a
                    href={contact.linkedinUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="folio"
                    style={{ textDecoration: "none" }}
                  >
                    {contact.linkedinLabel}
                  </a>
                  <span
                    className="folio"
                    style={{
                      color: "var(--color-ink)",
                      borderBottom: "2px solid var(--color-yellow)",
                      paddingBottom: "1px",
                    }}
                  >
                    {contact.availability}
                  </span>
                </div>
              </FadeUp>
            </div>
            <FadeUp delay={0.1} className="resume-photo no-print">
              <Image
                src="/images/Groom_601246435.jpg"
                alt="Austin Armstrong"
                width={600}
                height={800}
                sizes="300px"
                priority
              />
            </FadeUp>
          </div>
        </div>
      </section>

      <div className="resume-body">
        <div className="container-editorial">
          {/* ── Experience ─────────────────────────────────────────── */}
          {work.length > 0 && (
            <section className="resume-section" style={sectionStyle}>
              <SectionHeading>Experience</SectionHeading>
              <StaggerList>
                {work.map((job) => {
                  const bullets = bulletsOf(job.description);
                  return (
                    <StaggerItem key={job.id} as="article" className="resume-card">
                      <CardHead
                        title={job.role}
                        organization={job.organization}
                        period={formatPeriod(job.startDate, job.endDate, job.current)}
                        place={job.location}
                      />
                      {bullets.length > 0 && (
                        <ul className="resume-bullets">
                          {bullets.map((bullet) => (
                            <li key={bullet}>
                              <span>
                                {boldsResults(job.organization) ? (
                                  <WithResult text={bullet} />
                                ) : (
                                  bullet
                                )}
                              </span>
                            </li>
                          ))}
                        </ul>
                      )}
                    </StaggerItem>
                  );
                })}
              </StaggerList>
            </section>
          )}

          {/* ── Skills ─────────────────────────────────────────────── */}
          <section className="resume-section" style={sectionStyle}>
            <SectionHeading>Core Competencies</SectionHeading>
            <div className="resume-card">
              {competencies.map(({ group, skills }) => (
                <div key={group} className="resume-skill-row">
                  <h3 className="folio" style={{ color: "var(--color-ink)" }}>
                    {group}
                  </h3>
                  <p
                    style={{
                      fontFamily: "var(--font-sans)",
                      fontSize: "0.95rem",
                      lineHeight: 1.6,
                      color: "var(--color-ink-soft)",
                    }}
                  >
                    {skills.join(", ")}
                  </p>
                </div>
              ))}
            </div>
          </section>

          {/* ── Projects ───────────────────────────────────────────── */}
          {projects.length > 0 && (
            <section className="resume-section" style={sectionStyle}>
              <SectionHeading>Projects &amp; Initiatives</SectionHeading>
              {projects.map((proj) => (
                <article key={proj.id} className="resume-card">
                  <CardHead
                    title={proj.role}
                    organization={proj.organization}
                    period={formatPeriod(proj.startDate, proj.endDate, proj.current)}
                  />
                  {proj.description && <p className="resume-card-note">{proj.description}</p>}
                </article>
              ))}
            </section>
          )}

          {/* ── Education ──────────────────────────────────────────── */}
          <section className="resume-section" style={sectionStyle}>
            <SectionHeading>Education</SectionHeading>
            {education.length > 0 ? (
              education.map((edu) => (
                <div key={edu.id} className="resume-card">
                  <CardHead
                    title={edu.role}
                    organization={edu.organization}
                    period={formatPeriod(edu.startDate, edu.endDate, edu.current)}
                    place={edu.location}
                  />
                  {edu.description && <p className="resume-card-note">{edu.description}</p>}
                </div>
              ))
            ) : (
              <div className="resume-card">
                <CardHead
                  title={educationFallback.role}
                  organization={educationFallback.organization}
                />
              </div>
            )}
          </section>

          {/* ── Certifications ─────────────────────────────────────── */}
          {awards.length > 0 && (
            <section className="resume-section" style={sectionStyle}>
              <SectionHeading>Certifications</SectionHeading>
              {awards.map((award) => (
                <div key={award.id} className="resume-card">
                  <CardHead title={award.role} organization={award.organization} />
                  {award.description && <p className="resume-card-note">{award.description}</p>}
                </div>
              ))}
            </section>
          )}
        </div>
      </div>

      {/* ── Close ──────────────────────────────────────────────── */}
      <section
        className="no-print"
        style={{ background: "var(--color-ink)", paddingTop: "3.5rem", paddingBottom: "3.5rem" }}
      >
        <div
          className="container-editorial"
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            gap: "1.5rem",
            flexWrap: "wrap",
          }}
        >
          <p
            style={{
              fontFamily: "var(--font-display)",
              fontWeight: 700,
              fontStyle: "italic",
              fontSize: "clamp(1.4rem, 3vw, 2rem)",
              color: "#f9f9f9",
            }}
          >
            Let&rsquo;s talk.
          </p>
          <div style={{ display: "flex", alignItems: "center", gap: "1.5rem", flexWrap: "wrap" }}>
            <a href={`mailto:${contact.email}`} className="btn-yellow">
              Email me
            </a>
            <DownloadPdf className="btn-yellow" />
            <Link href="/projects" className="folio" style={{ color: "#f9f9f9" }}>
              See my projects
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
