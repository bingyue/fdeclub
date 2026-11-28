# 两站品牌与内容维护

本轮只维护 **FDEClub 与 51FDE**。配置中的 FDEChina、FDEOpen 用于说明生态关系和提供外链，不代表对这两个网站做了代码或部署改动。

## 配置来源

- 唯一编辑源：本仓库 `ecosystem/brand.json` 与 `ecosystem/index.ts`。
- 两站运行时使用各自的 `src/lib/ecosystem/` 快照，无跨仓库运行时依赖。
- 公开核对入口：`/.well-known/fde-ecosystem.json`，仅包含公开品牌资料，不含账号和密钥。
- 更新品牌介绍、影响力数据、图书与来源时，一并更新 `revision`、`reviewedAt`；统计日期 `impact.asOf` 使用实际统计日期，不能随每次构建自动变化。
- 影响力数字属于整个社区生态，不能表述成某个网站的独立用户数。来源类型在配置中保留为 `owner-reported`。

从 FDEClub 仓库执行（目标路径按实际 checkout 调整）：

```sh
node scripts/sync-ecosystem.mjs --talent-root /path/to/51fde
node scripts/sync-ecosystem.mjs --talent-root /path/to/51fde --check
```

脚本校验两个项目的 package 名称，只写 FDEClub、51FDE 的配置快照。更新后分别提交两个仓库；不要手工修改生成快照。

## 内容分工与引用

| 站点 | 应承担的内容 | 在本轮两站如何引用 |
| --- | --- | --- |
| FDEChina | 社区总介绍、生态动态、行业活动、企业服务入口 | 简短说明用途并链接官方对应页面 |
| FDEOpen | 开放知识、技术实践、可复核案例与工程方法 | 链接已有开放文档与实践页 |
| FDEClub | 会员参与、专家交流、城市伙伴、活动与专业协作 | 新增独立的会员与协作指南 `/ecosystem` |
| 51FDE | 职业转型、能力成长、课程、作品集、人才与招聘 | 新增独立的职业成长指南 `/ecosystem` |

可共享品牌事实、书目与数字，专题正文只在负责的站点首发。其他站点提供摘要、实际用途与原文链接。授权全文转载时使用原文 Canonical；独立的新内容使用自身 Canonical，不能把四站首页 Canonical 全部指向 FDEChina。

图书信息优先使用出版社书目。行业活动使用主办方议程；个人履历不能扩大解释为社区签约客户或官方认证。新增企业合作成果时，补充可公开的项目/合作公告、适用范围及核对日期。

## 索引与验证

正式构建及运行设置：FDEClub 使用 `NEXT_PUBLIC_SITE_URL=https://fdeclub.net`，51FDE 使用 `APP_URL=https://51fde.net`。预发布环境在**构建和运行时**都设置 `SEARCH_INDEXING=off`，并使用自身预览地址。开发模式默认 noindex、robots 禁止抓取、sitemap 为空。

正式公开页面由 `User-Agent: *` 允许抓取；后台、认证、申请、私有报告等不进入 Sitemap，并使用 noindex。robots 不是访问控制，原有鉴权继续生效。

验证脚本仅允许 localhost 目标，不会请求线上业务数据库：

```sh
node scripts/verify-ecosystem.mjs club http://127.0.0.1:3217 http://127.0.0.1:3217 preview
node scripts/verify-ecosystem.mjs talent http://127.0.0.1:3218 http://127.0.0.1:3218 preview
# 使用已启动的本地生产构建，验证生产索引策略和 Sitemap 全部链接
node scripts/verify-ecosystem.mjs club http://127.0.0.1:3219 https://fdeclub.net production
node scripts/verify-ecosystem.mjs talent http://127.0.0.1:3220 https://51fde.net production
```

脚本检查禁用 JavaScript 的正文、Title/Description/H1/Canonical、JSON-LD、Footer 与首页矩阵、移动端溢出、robots/llms/Sitemap、404、私有入口 noindex 及多种 User-Agent。结果写入 `docs/ecosystem-verification/`。

上线后仍需在真实域名复核 CDN/WAF/robots，再用已验证所有权的搜索站长平台提交 Sitemap。`llms.txt` 是辅助发现入口，结构化数据、爬虫可访问和提交 Sitemap 都不代表已经收录或获得 AI 引用。
