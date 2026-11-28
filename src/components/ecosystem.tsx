import Link from "next/link";
import { ecosystem, sites, relatedEcosystemLinks } from "@/lib/ecosystem";
import { SectionHeading } from "@/components/ui";

export function EcosystemMatrix() {
  return (
    <section
      className="section wrap"
      aria-labelledby="ecosystem-matrix-title"
      data-ecosystem-matrix
    >
      <div className="section-heading">
        <div>
          <span className="eyebrow">FDE ECOSYSTEM</span>
          <h2 id="ecosystem-matrix-title">FDE生态矩阵</h2>
        </div>
        <p>{ecosystem.brand.positioning}</p>
      </div>
      <div className="grid-4">
        {sites.map((site) => (
          <a className="feature-card" href={site.url + "/"} key={site.url}>
            <span className="eyebrow">{site.domain}</span>
            <h3>{site.name}</h3>
            <p>{site.role}</p>
          </a>
        ))}
      </div>
      <p className="section-note">
        <Link href="/ecosystem">查看平台分工、专业协作路径与公开资料 →</Link>
      </p>
    </section>
  );
}

export function EcosystemContext() {
  return (
    <section className="section wrap" aria-label="相关生态资源">
      <SectionHeading
        eyebrow="CONTINUE THE CONVERSATION"
        title="把交流连接到知识与成长"
      />
      <div className="grid-3">
        {relatedEcosystemLinks("club").map((link) => (
          <a className="feature-card" href={link.href} key={link.href}>
            <h3>{link.label}</h3>
            <p>{link.detail}</p>
          </a>
        ))}
      </div>
    </section>
  );
}
