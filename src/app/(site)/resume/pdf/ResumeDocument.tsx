/**
 * The resume as a real PDF, laid out to match the page's print styles:
 * yellow top rule, name on a yellow bar, role headers with dates on the right,
 * square yellow bullets. Rendered on the server by route.tsx.
 */

import path from "node:path";
import { Document, Font, Link, Page, StyleSheet, Text, View } from "@react-pdf/renderer";
import {
  boldsResults,
  bulletsOf,
  competencies,
  contact,
  educationFallback,
  formatPeriod,
  intro,
  splitResult,
  type ResumeGroups,
} from "@/lib/resume";

// Fonts are read from disk at request time; next.config.ts traces them into the function.
const fontDir = path.join(process.cwd(), "public", "fonts");
const basilia = (folder: string, file: string) => path.join(fontDir, "Web Fonts", folder, file);

Font.register({
  family: "Basilia",
  fonts: [
    { src: basilia("Basilia Italic", "Basilia-RegIta.ttf"), fontStyle: "italic" },
    {
      src: basilia("Basilia Bold Italic", "Basilia-BolIta.ttf"),
      fontStyle: "italic",
      fontWeight: 700,
    },
  ],
});
Font.register({
  family: "DM Sans",
  fonts: [
    { src: path.join(fontDir, "pdf", "DMSans-Regular.ttf") },
    { src: path.join(fontDir, "pdf", "DMSans-Bold.ttf"), fontWeight: 700 },
  ],
});
Font.register({
  family: "JetBrains Mono",
  fonts: [{ src: path.join(fontDir, "pdf", "JetBrainsMono-Medium.ttf"), fontWeight: 500 }],
});
// Never split words with hyphens.
Font.registerHyphenationCallback((word) => [word]);

// Design tokens from globals.css.
const color = {
  yellow: "#fbd601",
  ink: "#231f20",
  inkSoft: "#4a4547",
  inkMuted: "#7a7577",
};

const s = StyleSheet.create({
  page: {
    paddingTop: 40,
    paddingBottom: 36,
    paddingHorizontal: 44,
    fontFamily: "DM Sans",
    fontSize: 8.5,
    lineHeight: 1.35,
    color: color.inkSoft,
  },
  topRule: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    height: 4,
    backgroundColor: color.yellow,
  },
  nameRow: { flexDirection: "row", alignItems: "flex-end", marginBottom: 6 },
  name: {
    fontFamily: "Basilia",
    fontStyle: "italic",
    fontWeight: 700,
    fontSize: 28,
    lineHeight: 1,
    color: color.ink,
  },
  nameBar: {
    position: "absolute",
    left: 0,
    right: 0,
    bottom: 7,
    height: 11,
    backgroundColor: color.yellow,
  },
  intro: {
    fontFamily: "Basilia",
    fontStyle: "italic",
    fontSize: 10.5,
    lineHeight: 1.4,
    marginBottom: 6,
  },
  contactRow: { flexDirection: "row", flexWrap: "wrap", columnGap: 14, rowGap: 6 },
  folio: {
    fontFamily: "JetBrains Mono",
    fontWeight: 500,
    fontSize: 6.5,
    letterSpacing: 0.8,
    textTransform: "uppercase",
    color: color.inkMuted,
    textDecoration: "none",
  },
  availability: {
    color: color.ink,
    borderBottomWidth: 1.5,
    borderBottomColor: color.yellow,
    paddingBottom: 1,
  },
  section: { marginTop: 12 },
  sectionLabel: {
    fontFamily: "JetBrains Mono",
    fontWeight: 500,
    fontSize: 6.5,
    letterSpacing: 0.9,
    textTransform: "uppercase",
    color: color.inkMuted,
    marginBottom: 3,
  },
  sectionRule: { borderTopWidth: 2, borderTopColor: color.ink },
  card: { marginTop: 7 },
  cardHead: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-end",
    gap: 16,
    paddingBottom: 2.5,
    borderBottomWidth: 2,
    borderBottomColor: color.yellow,
  },
  cardTitle: {
    fontFamily: "Basilia",
    fontStyle: "italic",
    fontWeight: 700,
    fontSize: 10.5,
    lineHeight: 1.15,
    color: color.ink,
  },
  // Basilia has no arrow, so it is set in DM Sans.
  arrow: { fontFamily: "DM Sans", fontStyle: "normal", fontWeight: 400 },
  cardOrg: { fontFamily: "Basilia", fontStyle: "italic", fontSize: 9, lineHeight: 1.2 },
  cardMeta: { alignItems: "flex-end", gap: 1 },
  cardDate: {
    fontFamily: "JetBrains Mono",
    fontWeight: 500,
    fontSize: 7.5,
    letterSpacing: 0.6,
    textTransform: "uppercase",
    color: color.ink,
  },
  cardPlace: {
    fontFamily: "JetBrains Mono",
    fontWeight: 500,
    fontSize: 6.5,
    letterSpacing: 0.5,
    textTransform: "uppercase",
  },
  bullets: { paddingTop: 3, gap: 1.5 },
  bullet: { flexDirection: "row", gap: 6 },
  bulletMark: { width: 3.5, height: 3.5, marginTop: 3.6, backgroundColor: color.yellow },
  bulletText: { flex: 1 },
  bold: { fontWeight: 700, color: color.ink },
  note: { paddingTop: 3 },
  skillRow: { flexDirection: "row", gap: 10, paddingTop: 3 },
  skillGroup: {
    width: 88,
    fontFamily: "JetBrains Mono",
    fontWeight: 500,
    fontSize: 6.5,
    letterSpacing: 0.8,
    textTransform: "uppercase",
    color: color.ink,
    paddingTop: 1,
  },
  skillList: { flex: 1 },
});

function Title({ text }: { text: string }) {
  const pieces = text.split("→");
  return (
    <Text style={s.cardTitle}>
      {pieces.map((piece, i) => (
        <Text key={i}>
          {i > 0 && <Text style={s.arrow}>→</Text>}
          {piece}
        </Text>
      ))}
    </Text>
  );
}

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
    <View style={s.cardHead}>
      <View style={{ flex: 1 }}>
        <Title text={title} />
        {organization ? <Text style={s.cardOrg}>{organization}</Text> : null}
      </View>
      {period || place ? (
        <View style={s.cardMeta}>
          {period ? <Text style={s.cardDate}>{period}</Text> : null}
          {place ? <Text style={s.cardPlace}>{place}</Text> : null}
        </View>
      ) : null}
    </View>
  );
}

function Bullet({ text, bold }: { text: string; bold: boolean }) {
  const parts = bold ? splitResult(text) : null;
  return (
    <View style={s.bullet} wrap={false}>
      <View style={s.bulletMark} />
      <Text style={s.bulletText}>
        {parts ? (
          <>
            {parts.before}
            <Text style={s.bold}>{parts.result}</Text>
            {parts.after}
          </>
        ) : (
          text
        )}
      </Text>
    </View>
  );
}

// The label stays with at least the start of its first card across a page break.
function Section({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <View style={s.section}>
      <View minPresenceAhead={60} wrap={false}>
        <Text style={s.sectionLabel}>{label}</Text>
        <View style={s.sectionRule} />
      </View>
      {children}
    </View>
  );
}

export function ResumeDocument({ work, education, awards, projects }: ResumeGroups) {
  return (
    <Document
      title="Austin Armstrong — Resume"
      author="Austin Armstrong"
      subject="Resume"
      creator="austin-armstrong.me"
      producer="austin-armstrong.me"
    >
      <Page size="LETTER" style={s.page}>
        {/* Yellow rule across the top of page one, as on the site. */}
        <View style={s.topRule} />

        {/* ── Header ── */}
        <View style={s.nameRow}>
          <Text style={s.name}>Austin </Text>
          <View>
            <View style={s.nameBar} />
            <Text style={s.name}>Armstrong.</Text>
          </View>
        </View>
        <Text style={s.intro}>{intro}</Text>
        <View style={s.contactRow}>
          <Link src={`mailto:${contact.email}`} style={s.folio}>
            {contact.email}
          </Link>
          <Link src={contact.linkedinUrl} style={s.folio}>
            {contact.linkedinLabel}
          </Link>
          <Text style={[s.folio, s.availability]}>{contact.availability}</Text>
        </View>

        {/* ── Experience ── */}
        {work.length > 0 && (
          <Section label="Experience">
            {work.map((job) => (
              <View key={job.id} style={s.card} wrap={false}>
                <CardHead
                  title={job.role}
                  organization={job.organization}
                  period={formatPeriod(job.startDate, job.endDate, job.current)}
                  place={job.location}
                />
                <View style={s.bullets}>
                  {bulletsOf(job.description).map((bullet) => (
                    <Bullet key={bullet} text={bullet} bold={boldsResults(job.organization)} />
                  ))}
                </View>
              </View>
            ))}
          </Section>
        )}

        {/* ── Skills ── */}
        <Section label="Core Competencies">
          <View style={s.card} wrap={false}>
            {competencies.map(({ group, skills }) => (
              <View key={group} style={s.skillRow}>
                <Text style={s.skillGroup}>{group}</Text>
                <Text style={s.skillList}>{skills.join(", ")}</Text>
              </View>
            ))}
          </View>
        </Section>

        {/* ── Projects ── */}
        {projects.length > 0 && (
          <Section label="Projects & Initiatives">
            {projects.map((proj) => (
              <View key={proj.id} style={s.card} wrap={false}>
                <CardHead
                  title={proj.role}
                  organization={proj.organization}
                  period={formatPeriod(proj.startDate, proj.endDate, proj.current)}
                />
                {proj.description ? <Text style={s.note}>{proj.description}</Text> : null}
              </View>
            ))}
          </Section>
        )}

        {/* ── Education ── */}
        <Section label="Education">
          {education.length > 0 ? (
            education.map((edu) => (
              <View key={edu.id} style={s.card} wrap={false}>
                <CardHead
                  title={edu.role}
                  organization={edu.organization}
                  period={formatPeriod(edu.startDate, edu.endDate, edu.current)}
                  place={edu.location}
                />
                {edu.description ? <Text style={s.note}>{edu.description}</Text> : null}
              </View>
            ))
          ) : (
            <View style={s.card}>
              <CardHead
                title={educationFallback.role}
                organization={educationFallback.organization}
              />
            </View>
          )}
        </Section>

        {/* ── Certifications ── */}
        {awards.length > 0 && (
          <Section label="Certifications">
            {awards.map((award) => (
              <View key={award.id} style={s.card} wrap={false}>
                <CardHead title={award.role} organization={award.organization} />
                {award.description ? <Text style={s.note}>{award.description}</Text> : null}
              </View>
            ))}
          </Section>
        )}
      </Page>
    </Document>
  );
}
