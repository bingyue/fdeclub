# FDEClub / 51FDE 品牌生态、SEO 与 GEO 改造验证报告

日期：2026-11-28。状态：**本地完成，未推送、未部署线上**。

## 1. 范围与撤回

按最新要求，本轮只推进 FDEClub、51FDE。FDEOpen 与 FDEChina 的本轮新增准备文件已从原路径撤回，迁入 FDEClub 保留工作记录：

- FDEChina 的 `ecosystem/brand.json` → FDEClub 的 `ecosystem/brand.json`。
- FDEOpen 的 `docs/ecosystem-verification/online-before.json` → FDEClub 同路径。

未撤销此前已经确认的功能，也未修改这两个网站的页面、数据或部署。没有执行全仓库 reset。FDEClub 开始本轮前已有的 `public/icon.svg`、`src/app/theme.css`、`src/components/header.tsx` 修改保留。

证据：[范围与样式核对](./scope-and-styles.json)、[样式原始哈希](./styles-before.json)。13 个现有 CSS 文件哈希均未改变。新增内容复用两站原有组件和样式。

## 2. 已完成改造

| 项目 | FDEClub | 51FDE |
| --- | --- | --- |
| 站点定位 | 会员、专家人脉与行业交流 | 人才发展、职业转型与招聘服务 |
| 品牌资料 | 统一品牌介绍、创始人、影响力、图书及公开来源配置 | 与 FDEClub 使用一致配置快照 |
| 首页与 Footer | FDE生态矩阵四站链接、定位和指南入口 | FDE生态矩阵四站链接、定位和指南入口 |
| 差异化内容 | `/ecosystem`：专业交流、协作边界、资源衔接 | `/ecosystem`：能力差距、作品集、岗位与成长 |
| 关联引用 | 图书、专家、会员、活动详情 | 知识、课程、前线、人才、岗位、项目、案例详情 |
| 元数据 | 首页定位、About 描述、独立 Canonical | 首页定位、About 描述、列表及详情 Canonical、隐私页 Canonical |
| 结构化数据 | Organization、Brand、Person、Book、四个 WebSite、Dataset；指南 Article；现有 Event 增加稳定标识和安全序列化 | 同一品牌实体图；指南、知识与前线 Article；课程 Course 关联组织 |
| 搜索发现 | 新增纯文本 llms.txt 与公开配置快照；更新 robots、Sitemap | 同左，并从 Sitemap 排除搜索、发布及入驻表单 |
| 非公开页面 | 管理页面 noindex，保留既有认证规则 | 管理、认证、申请、私人报告等 noindex，保留既有鉴权 |

品牌实体通过稳定 `@id` 关联，四个 WebSite 保留独立身份，没有将四个不同网站错误合并成同一个 `sameAs` 实体。Book 使用 ISBN 标识，并指向出版社、作者与本站可见资料。

影响力数据使用用户提供的社区整体数据：10万+ 社媒粉丝、1万+ 社群成员、12 个城市合伙人、100 位专家、5000+ 图书销量；统计日期保留为 **2026-11-27**，配置标记 `owner-reported`。这些数字未解释为任一单站用户量。

## 3. 排查中修复的问题

1. FDEClub 全局 `loading.tsx` 会先输出骨架，再依赖浏览器脚本替换正文。不执行 JavaScript 时实测只显示“正在连接共创网络…”。已移除该全局边界，正文和 H1 直接可见，最终样式保持不变。
2. 51FDE 四类公共列表原先在客户端加载，原始首屏只有加载提示。现由服务端提供已审核公开记录的首屏摘要，浏览器继续负责筛选和加载更多；服务端与 API 共用筛选函数，继续复用审核、公开同意和字段投影规则。
3. FDEClub 活动页原 JSON-LD 的 `<` 替换没有真正转义。现统一安全序列化，阻止内容中的 `</script>` 结束脚本标签。
4. 补齐 51FDE 多类详情与隐私页的 Canonical，移除人才 Sitemap 中每次请求生成的虚假更新时间。
5. 线上 FDEOpen `/knowledge` 返回 HTML，但没有可读取的 H1 和正文。跨站知识推荐因此链接已有 `/docs`，没有改动 FDEOpen 来适配本轮任务。

## 4. 验证结果

| 检查 | 结果 | 证据 |
| --- | --- | --- |
| 生产构建与 TypeScript | 两站通过；使用各自 Next.js standalone 产物启动本地验证 | [Club 构建](./club-build.log)、[51FDE 构建](./talent-build.log) |
| 单元测试 | Club 全量 24 项通过；51FDE 全量 251 项通过，随后新增 2 项公开字段保护测试通过；最终定向检查 3 文件 29 项全部通过 | `tests/ecosystem.test.ts`、51FDE `tests/catalog-query.test.ts`、`tests/catalog-public-html.test.ts` |
| ESLint / diff | 本轮修改的 TS/TSX/MJS 文件 lint 无错误或警告；两仓库 `git diff --check` 通过 | 本地检查 |
| 无 JavaScript 阅读 | Club 8 页、51FDE 10 页；Title、Description、单个可见 H1、正文、自身 Canonical、品牌 JSON-LD 均通过 | [Club 生产报告](./club-production.json)、[51FDE 生产报告](./talent-production.json) |
| Sitemap 全量链接 | 本地测试数据下 Club 18 个、51FDE 55 个；均 HTTP 200、无 noindex、Canonical 与 Sitemap 一致 | 同上 `sitemapRoutes` |
| 生产抓取策略 | 两站公开路径允许抓取，Sitemap 指向本域，私有入口 noindex，未知路径返回 404 | 同上 `discovery` / `privatePage` |
| 开发预览隔离 | noindex；robots 禁止抓取；Sitemap 为空；llms 使用正确纯文本类型 | [Club 预览报告](./club-preview.json)、[51FDE 预览报告](./talent-preview.json) |
| User-Agent 模拟 | 两站分别对 9 种标识返回 HTTP 200 和正文 | 生产报告 `userAgents` |
| 移动端与交互 | 320px、390px 首页/生态页无横向溢出；启用 JS 后无页面异常；51FDE 筛选正常 | [交互检查](./browser-interaction.json) |
| 配置与样式 | 两站配置快照一致；13 个 CSS 文件哈希未变 | [范围与样式核对](./scope-and-styles.json) |

User-Agent 模拟覆盖 Googlebot、bingbot、Baiduspider、GPTBot、OAI-SearchBot、ChatGPT-User、ClaudeBot、PerplexityBot、Google-Extended。最后一项是控制标识模拟，不代表存在同名独立 HTTP 爬虫；这些结果也不等于真实爬虫已经访问或收录。

桌面截图：[FDEClub](./club-matrix-desktop.png)、[51FDE](./talent-matrix-desktop.png)。移动端截图：[FDEClub](./club-ecosystem-mobile.png)、[51FDE](./talent-ecosystem-mobile.png)。

## 5. 品牌依据与边界

- [清华大学出版社书目](https://www.tup.com.cn/booksCenter/book_11842501.html)：核对书名、作者、ISBN 9787302729556 和出版信息，不能据此核实销量。
- [腾讯云开发者社区公开沙龙议程](https://developer.cloud.tencent.com/salon/salon-2572)：支持邴越作为 FDE中国社区发起人参与 FDE 企业 AI 交付主题交流；不扩大为战略合作或官方认证。
- [CCF 技术前线第 189 期公告](https://www.ccf.org.cn/Focus/2026-11-19/950144.shtml)：通过官方页面的搜索索引内容核对主理人、社区发起人及企业服务经历。直接 HTTP 抓取受反爬页影响，未将返回 200 当作正文验证成功。该公告支持个人履历和公开议程，不替代企业项目合同或成果审计。

外链检查记录见 [external-links.json](./external-links.json)，线上改造前基线见 [online-before.json](./online-before.json)。公众号使用已确认的官方二维码目标链接，放入统一配置、组织实体和 llms.txt；未编辑公众号文章或第三方出版社页面。

## 6. 交付与使用

本地预览：FDEClub `http://127.0.0.1:3217`，51FDE `http://127.0.0.1:3218`；新增页面均为 `/ecosystem`。生产测试临时端口仅用于验证。

维护方法见 [ECOSYSTEM-MAINTENANCE.md](../ECOSYSTEM-MAINTENANCE.md)。统一源位于 FDEClub `ecosystem/`，同步脚本只允许写两个获授权的项目；两站运行时独立，不依赖另一仓库。

本地验证隔离了线上数据库和外部通知。Sitemap 数量反映本地可公开数据，不是线上内容统计；未凭空新增活动、岗位或人才来填充数据。动态活动 Event 模板通过编译检查，但本地没有真实活动记录，未声称完成活动详情的数据库端到端验证。

本轮没有推送代码、部署服务、修改 CDN/WAF 或提交搜索站长平台。FDEChina、FDEOpen 保持现状，因此本报告只认定**两站侧改造完成**，不认定四站线上双向改造已经完成。真实域名收录和 AI 引用效果需要部署后再核验。
