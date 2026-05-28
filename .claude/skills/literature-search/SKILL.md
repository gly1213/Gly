---
name: literature-search
description: Search and aggregate biomedical/scientific literature across PubMed, bioRxiv/medRxiv, Semantic Scholar, Google Scholar, and Chinese databases (CNKI/WanFang). Use when the user wants to find papers, build a reference list, write a literature review, check the latest research on a topic, or export citations to BibTeX/RIS/Markdown. Supports filtering by year, study type (review / RCT / meta-analysis / original research), and language. Output formats: Markdown table, BibTeX, RIS, plain reference list (GB/T 7714, APA, Vancouver).
---

# Literature Search Skill

A multi-source literature retrieval workflow for biomedical and scientific research.

## When to invoke

Trigger this skill when the user requests any of:
- "帮我检索 / 搜文献 / 查文献 / 找论文"
- "Search PubMed for ..."
- "literature review on ..."
- "最新的 X 研究" / "X 领域研究进展"
- "导出参考文献 / BibTeX / RIS"
- "X 主题的综述大纲"

## Inputs to clarify (use AskUserQuestion if missing)

1. **Topic / keywords** — required. Accept both Chinese and English; auto-translate to MeSH terms when relevant.
2. **Time range** — default: last 5 years (current year minus 5).
3. **Study type** — review / original / RCT / meta-analysis / preprint / all (default: all).
4. **Number of results** — default: 15–20 high-relevance papers.
5. **Output format** — Markdown table (default) / BibTeX / RIS / 参考文献列表（GB/T 7714 / APA / Vancouver）.
6. **Language scope** — English only / Chinese only / both (default: both).

If the topic is clear and other parameters are missing, proceed with defaults and note them in the output.

## Workflow

### Step 1 — Query construction
- Expand keywords using MeSH/Emtree synonyms where applicable.
- Build Boolean queries: `(term1 OR synonym1) AND (term2 OR synonym2) AND year:[Y1 TO Y2]`.
- For Chinese topics, build both English and Chinese queries.

### Step 2 — Multi-source search (run in parallel)
Use `WebSearch` to query the following sources. Run independent searches in a single message with multiple parallel tool calls.

| Source | Query pattern | Notes |
|--------|---------------|-------|
| PubMed | `site:pubmed.ncbi.nlm.nih.gov <topic>` or `<topic> pubmed <year>` | Authoritative biomedical |
| PMC | `site:pmc.ncbi.nlm.nih.gov <topic>` | Full-text open access |
| bioRxiv / medRxiv | `site:biorxiv.org <topic>` / `site:medrxiv.org` | Preprints |
| Nature / Cell / Science | `site:nature.com OR site:cell.com OR site:science.org <topic>` | High-impact |
| Frontiers | `site:frontiersin.org <topic>` | Open access |
| Semantic Scholar | `site:semanticscholar.org <topic>` | Citation graph |
| Google Scholar | `scholar.google.com <topic>` | Broad |
| CNKI / WanFang | `site:cnki.net <主题>` / `site:wanfangdata.com.cn` | Chinese sources |

### Step 3 — Detail enrichment
For top candidates, use `WebFetch` against PubMed/PMC URLs to extract:
- Title, authors, journal, year, volume/issue/pages
- DOI / PMID / PMCID
- Abstract (key conclusions only)
- Study type and sample size (if clinical)

Run multiple `WebFetch` calls in parallel for independent papers.

### Step 4 — Deduplicate & rank
- Drop duplicates by DOI/PMID.
- Rank by: relevance > publication year (newer first) > journal impact > citation count.
- Tag each entry: [Review] / [Original] / [Preprint] / [Meta-analysis] / [RCT].

### Step 5 — Format output

#### Default: Markdown table
```
| # | Year | Title | Authors (first/last) | Journal | Type | Key finding | DOI / PMID |
```

#### BibTeX block (when requested)
```bibtex
@article{KeyYear,
  title   = {...},
  author  = {... and ...},
  journal = {...},
  year    = {...},
  volume  = {...},
  pages   = {...},
  doi     = {...},
  pmid    = {...}
}
```

#### GB/T 7714 (中文参考文献格式)
```
[1] 作者. 题名[J]. 期刊名, 年, 卷(期): 起止页码. DOI: xxx.
```

#### Vancouver
```
1. Author AA, Author BB. Title. Journal. Year;Volume(Issue):Pages. doi:xxx
```

### Step 6 — Summary section
After the table/list, add a short synthesis:
- **主要研究方向 / Main themes** (3–5 bullets)
- **新兴热点 / Emerging hotspots** (2–3 bullets)
- **代表性论文推荐 / Top picks** (3 papers with one-line rationale)

## Output template

```markdown
# 文献检索报告：<TOPIC>

**检索参数**：年份 <Y1>–<Y2> | 类型 <type> | 语言 <lang> | 来源 PubMed/bioRxiv/...

## 检索结果（N 篇）

| # | Year | Title | First author | Journal | Type | DOI/PMID |
|---|------|-------|--------------|---------|------|----------|

## 核心要点综述
- ...

## 推荐精读
1. **[Author Year]** — one-line reason
2. ...

## BibTeX
```bibtex
...
```

## Sources
- [Title](URL)
- ...
```

## Saving the output

If the user wants to save the result:
- Default path: `literature/<topic-slug>-<YYYYMMDD>.md` in the current repo.
- For BibTeX: `literature/<topic-slug>.bib`.
- Ask before overwriting existing files.

## Quality rules

1. **Never fabricate citations.** Only include papers that appear in real search results. If unsure about a field (e.g. page numbers), mark as `[verify]` rather than guessing.
2. **Include the DOI/PMID** whenever available — this is the user's verification anchor.
3. **Distinguish preprints from peer-reviewed papers** explicitly (tag `[Preprint]`).
4. **Cite the source URL** for every paper in the "Sources" section using markdown hyperlinks.
5. **Respect the requested number of results** — quality over quantity. Better to return 10 strong matches than 30 weak ones.
6. **For Chinese topics**, search both English (international) and Chinese (CNKI/WanFang) databases unless the user restricts language.

## Examples

### Example 1 — Basic English query
> User: "Search PubMed for ferroptosis in myocardial ischemia-reperfusion, last 3 years, reviews only"

→ Build query: `(ferroptosis) AND (myocardial ischemia reperfusion OR MIRI) AND review[pt] AND ("2023"[dp] : "2026"[dp])`
→ Search PubMed + PMC + Frontiers in parallel
→ Return top 15 reviews as Markdown table + BibTeX

### Example 2 — Chinese query with export
> 用户："帮我查 2024-2026 心肌缺血再灌注损伤铁死亡的最新研究，导出 GB/T 7714 参考文献"

→ 同时检索 PubMed（英文）+ CNKI/WanFang（中文）
→ 输出 Markdown 表 + GB/T 7714 列表
→ 询问是否保存到 `literature/MIRI-ferroptosis-<date>.md`

### Example 3 — Research gap analysis
> User: "What's missing in current research on gut-heart axis and MIRI?"

→ Standard search workflow
→ Add a "Research gaps" section: identify topics with few/no papers, contradictory findings, unaddressed populations

## Tools used

- `WebSearch` — primary discovery (run multiple sources in parallel)
- `WebFetch` — abstract & metadata enrichment (parallel for independent URLs)
- `Write` / `Edit` — save reports and bibliography files
- `AskUserQuestion` — only when essential parameters are missing
