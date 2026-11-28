import { ecosystem, siteConfig, sites } from "@/lib/ecosystem";
import { PageHero, SectionHeading, JoinCTA } from "@/components/ui";
import { AuthorProfile } from "@/components/publication";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { metadata as meta } from "@/lib/seo";
export const metadata = meta(
  "关于FDE Club",
  siteConfig("club").description,
  "/about",
);
export default function About() {
  return (
    <>
      <PageHero
        eyebrow="ABOUT FDE CLUB"
        title="连接人与产业，让AI走进真实世界。"
        description={siteConfig("club").description}
      />
      <section className="section wrap">
        <div className="manifesto reveal">
          <span className="eyebrow">OUR CONVICTION</span>
          <h2>
            真正的转型，
            <br />
            发生在业务现场。
          </h2>
          <p>{ecosystem.brand.positioning}</p>
        </div>
      </section>
      <AuthorProfile />
      <section className="section-soft">
        <div className="wrap">
          <SectionHeading
            eyebrow="ONE ECOSYSTEM, CLEAR RESPONSIBILITIES"
            title="各有专注，彼此连接"
          />
          <div className="grid-4">
            {sites.map(({ url: href, domain, name, role: desc }) => (
              <a
                href={href}
                key={domain}
                className="feature-card"
                target="_blank"
                rel="noopener noreferrer"
              >
                <span className="eyebrow">{domain}</span>
                <h3>
                  {name}
                  <ArrowUpRight size={18} />
                </h3>
                <p>{desc}</p>
              </a>
            ))}
          </div>
          <p className="section-note">
            各站按职责协作。企业线索、专家身份与项目记录以授权的统一业务记录为准，跨站使用前另行确认授权。
          </p>
        </div>
      </section>
      <section className="section wrap">
        <SectionHeading
          eyebrow="GET IN TOUCH"
          title="用一个具体想法，开启对话"
        />
        <div className="grid-3">
          {[
            ["/enterprise#apply", "我有企业AI需求"],
            ["/cities#apply", "我想参与城市共建"],
            ["/partners#apply", "我代表产业机构"],
          ].map(([href, text]) => (
            <Link key={href} className="contact-link" href={href}>
              {text}
              <ArrowUpRight size={20} />
            </Link>
          ))}
        </div>
        {process.env.CONTACT_EMAIL && (
          <p className="section-note">
            业务联系：
            <a href={`mailto:${process.env.CONTACT_EMAIL}`}>
              {process.env.CONTACT_EMAIL}
            </a>
          </p>
        )}
      </section>
      <JoinCTA />
    </>
  );
}
