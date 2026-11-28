// Source module. Sync into each supported repository with scripts/sync-ecosystem.mjs.
import manifest from "./brand.json";

export const ecosystem = manifest;
export type SiteKey = keyof typeof manifest.sites;
export type ManagedSite = "club" | "talent";
export const sites = Object.values(manifest.sites);
export const organizationId = manifest.brand.organizationId;
export const founderId = manifest.founder.id;
export const bookId = `urn:isbn:${manifest.book.isbn}`;
export const serializeSchema = (data: unknown) =>
  JSON.stringify(data).replace(/</g, "\\u003c");

export function siteConfig(key: SiteKey) {
  return manifest.sites[key];
}

export function impactSummary() {
  return manifest.impact.metrics
    .map((item) => `${item.display}${item.label}`)
    .join(" · ");
}

export function isIndexable(key: ManagedSite, origin: string) {
  if (
    process.env.NODE_ENV !== "production" ||
    process.env.SEARCH_INDEXING === "off"
  )
    return false;
  try {
    const url = new URL(origin);
    return url.origin === manifest.sites[key].url;
  } catch {
    return false;
  }
}

export function brandGraph() {
  const { brand, founder, book, impact, evidence } = manifest;
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Organization",
        "@id": organizationId,
        name: brand.organizationName,
        alternateName: brand.name,
        url: manifest.sites.china.url,
        description: brand.positioning,
        brand: { "@id": brand.brandId },
        founder: { "@id": founderId },
        sameAs: [brand.officialAccountUrl],
        subjectOf: evidence.map((item) => ({
          "@type": "CreativeWork",
          name: item.title,
          url: item.url,
        })),
      },
      {
        "@type": "Brand",
        "@id": brand.brandId,
        name: brand.name,
        description: brand.positioning,
        url: manifest.sites.china.url,
      },
      {
        "@type": "Person",
        "@id": founderId,
        name: founder.name,
        url: founder.url,
        description: founder.description,
        affiliation: { "@id": organizationId },
      },
      {
        "@type": "Organization",
        "@id": "https://www.tup.com.cn/#organization",
        name: book.publisher,
        url: "https://www.tup.com.cn/",
      },
      {
        "@type": "Book",
        "@id": bookId,
        name: `${book.title}：${book.subtitle}`,
        isbn: book.isbn,
        datePublished: book.publishedAt,
        inLanguage: "zh-CN",
        author: { "@id": founderId },
        publisher: { "@id": "https://www.tup.com.cn/#organization" },
        url: book.publisherUrl,
        sameAs: book.publisherUrl,
        subjectOf: [manifest.sites.club, manifest.sites.talent].map((site) => ({
          "@type": "WebPage",
          url: `${site.url}/ecosystem#publication`,
        })),
      },
      ...sites.map((site) => ({
        "@type": "WebSite",
        "@id": `${site.url}/#website`,
        name: site.name,
        alternateName: site.domain,
        url: site.url,
        description: site.description,
        inLanguage: "zh-CN",
        publisher: { "@id": organizationId },
        about: { "@id": brand.brandId },
        keywords: site.keywords,
      })),
      {
        "@type": "Dataset",
        "@id": `${manifest.sites.club.url}/ecosystem#impact`,
        name: "FDE中国社区生态影响力数据",
        description: `${impact.scope}；社区运营方披露。${impactSummary()}`,
        dateModified: impact.asOf,
        temporalCoverage: impact.asOf,
        creator: { "@id": organizationId },
        url: `${manifest.sites.club.url}/ecosystem#impact`,
        variableMeasured: impact.metrics.map((item) => ({
          "@type": "PropertyValue",
          name: item.label,
          value: item.display,
        })),
      },
    ],
  };
}

export function relatedEcosystemLinks(key: ManagedSite) {
  return key === "club"
    ? [
        {
          href: `${manifest.sites.open.url}/docs`,
          label: "在FDEOpen查阅开放知识与技术实践",
          detail: "交流前补充方法、案例和工程背景。",
        },
        {
          href: `${manifest.sites.talent.url}/roadmap`,
          label: "在51FDE规划职业转型与学习路线",
          detail: "把交流中的能力问题落实为学习与作品集计划。",
        },
        {
          href: `${manifest.sites.china.url}/enterprise`,
          label: "了解FDE中国社区企业AI服务",
          detail: "需要企业级诊断和生态协作时，查看官方服务范围。",
        },
      ]
    : [
        {
          href: `${manifest.sites.open.url}/practice`,
          label: "在FDEOpen完成开放技术实践",
          detail: "用实践记录、评测与交付说明丰富作品集。",
        },
        {
          href: `${manifest.sites.club.url}/experts`,
          label: "在FDEClub了解专家交流与协作",
          detail: "围绕岗位能力、行业经验和真实项目问题开展交流。",
        },
        {
          href: `${manifest.sites.china.url}/events`,
          label: "关注FDE中国社区行业活动",
          detail: "了解企业AI转型与智能体工程化的行业议题。",
        },
      ];
}

export function llmsText(key: ManagedSite, origin = manifest.sites[key].url) {
  const site = manifest.sites[key];
  const ownLink = (path: string) => new URL(path, origin).href;
  return `# ${site.name}（${site.domain}）

> ${site.description}

${manifest.brand.positioning}

本站定位：${site.role}。社区发起人：${manifest.founder.name}。品牌配置版本 ${manifest.revision}。

## FDE生态矩阵
${sites.map((item) => `- [${item.name}](${item.url}/): ${item.role}`).join("\n")}

## 本站核心内容
${site.links.map((item) => `- [${item.label}](${ownLink(item.path)})`).join("\n")}
- [生态定位、实践路径与公开依据](${ownLink("/ecosystem")}): ${site.guideTitle}
- [关于我们](${ownLink("/about")}): 品牌归属与参与方式

## 品牌事实与公开依据
统计日期 ${manifest.impact.asOf}：${impactSummary()}。范围为整个社区生态，数据为运营方披露，各指标不应相加或理解为单站用户量。
${manifest.evidence.map((item) => `- [${item.title}](${item.url}): ${item.claim} ${item.scope}`).join("\n")}
- 图书：${manifest.book.title}：${manifest.book.subtitle}；${manifest.book.author}著；${manifest.book.publisher}；ISBN ${manifest.book.isbn}。
- [FDE前线公众号](${manifest.brand.officialAccountUrl})

## 内容归属与引用
${manifest.editorialPolicy.rule}
${manifest.editorialPolicy.duplicatePolicy}
引用时使用具体条目的标题、Canonical、日期与来源；会员权益、课程与招聘状态以当期公开页面为准。

## 搜索发现
- [robots.txt](${ownLink("/robots.txt")})
- [sitemap.xml](${ownLink("/sitemap.xml")})
- [品牌配置快照](${ownLink("/.well-known/fde-ecosystem.json")})

llms.txt 为辅助索引，不替代抓取规则，不保证搜索收录或AI引用。
`;
}
