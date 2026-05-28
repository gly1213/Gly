# literature-search skill

A Claude Code skill for biomedical/scientific literature retrieval across PubMed, bioRxiv, Semantic Scholar, Frontiers, CNKI/WanFang, and more. Outputs structured Markdown tables, BibTeX, RIS, and Chinese GB/T 7714 references.

## Installation

### Option A — User-level (recommended, available in all projects)

```bash
mkdir -p ~/.claude/skills
cp -r .claude/skills/literature-search ~/.claude/skills/
```

### Option B — Project-level (only in this repo)

Already installed at `.claude/skills/literature-search/`. It will be auto-loaded when you launch Claude Code in this repo.

### Option C — Symlink (stay in sync with the repo version)

```bash
mkdir -p ~/.claude/skills
ln -s "$(pwd)/.claude/skills/literature-search" ~/.claude/skills/literature-search
```

## Verification

After installation, start a new Claude Code session and type:

```
/literature-search
```

Or invoke naturally:

```
帮我检索 2024-2026 心肌缺血再灌注损伤铁死亡的综述，导出 BibTeX
```

## Usage examples

```
检索 PubMed 关于 NLRP3 炎症小体在心梗中的研究，最近 3 年，输出 Markdown 表
Find recent reviews on gut-heart axis in MIRI, export as GB/T 7714
查一下间充质干细胞外泌体治疗心肌缺血再灌注损伤的最新进展
```

## What it does

1. Expands keywords (English + Chinese, with MeSH synonyms)
2. Searches multiple sources in parallel: PubMed, PMC, bioRxiv/medRxiv, Nature/Cell/Science, Frontiers, Semantic Scholar, Google Scholar, CNKI, WanFang
3. Enriches metadata via WebFetch (title, authors, journal, DOI, abstract)
4. Deduplicates and ranks by relevance + recency + impact
5. Outputs a structured report with synthesis section and citation export

## Customization

Edit `SKILL.md` to:
- Add/remove databases
- Change default time range (currently last 5 years)
- Adjust default number of results (currently 15–20)
- Add your favorite journal whitelist
- Change default citation style
