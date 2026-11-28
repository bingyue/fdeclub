import { PageHero, SectionHeading } from "@/components/ui";
import { EcosystemMatrix, EcosystemContext } from "@/components/ecosystem";
import {
  ecosystem,
  siteConfig,
  organizationId,
  serializeSchema,
} from "@/lib/ecosystem";
import { metadata as meta, siteUrl } from "@/lib/seo";
const site = siteConfig("club");
export const metadata = meta(
  "FDE生态矩阵｜会员与专业协作指南",
  site.description,
  "/ecosystem",
);

export default function EcosystemPage() {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: serializeSchema({
            "@context": "https://schema.org",
            "@type": "Article",
            "@id": `${siteUrl}/ecosystem#guide`,
            headline: site.guideTitle,
            description: site.description,
            url: `${siteUrl}/ecosystem`,
            mainEntityOfPage: `${siteUrl}/ecosystem`,
            author: { "@id": organizationId },
            publisher: { "@id": organizationId },
            datePublished: "2026-11-28",
            dateModified: ecosystem.reviewedAt,
            inLanguage: "zh-CN",
            citation: ecosystem.evidence.map((item) => item.url),
          }),
        }}
      />
      <PageHero
        eyebrow="FDE CLUB · 生态协作"
        title={site.guideTitle}
        description={site.description}
      />
      <section className="section wrap">
        <div className="grid-3">
          {site.guide.map((item) => (
            <article className="feature-card" key={item.title}>
              <h2>{item.title}</h2>
              <p>{item.text}</p>
            </article>
          ))}
        </div>
      </section>
      <EcosystemMatrix />
      <section className="section wrap" id="impact">
        <SectionHeading
          eyebrow="COMMUNITY IMPACT"
          title="FDE中国社区整体生态影响力"
        />
        <div className="grid-3">
          {ecosystem.impact.metrics.map((item) => (
            <div className="feature-card" key={item.key}>
              <strong>{item.display}</strong>
              <p>{item.label}</p>
            </div>
          ))}
        </div>
        <p className="section-note">
          社区整体生态数据 ·{" "}
          <time dateTime={ecosystem.impact.asOf}>{ecosystem.impact.asOf}</time>
        </p>
      </section>
      <section className="section wrap" id="publication">
        <SectionHeading
          eyebrow="PUBLIC REFERENCES"
          title="专业出版与行业实践依据"
        />
        <div className="grid-3">
          {ecosystem.evidence.map((item) => (
            <article className="feature-card" key={item.id}>
              <h3>{item.title}</h3>
              <p>{item.claim}</p>
              <p>{item.scope}</p>
              <a className="text-link" href={item.url}>
                查看{item.publisher}原始资料 →
              </a>
            </article>
          ))}
        </div>
      </section>
      <EcosystemContext />
    </>
  );
}
