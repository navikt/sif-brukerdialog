---
name: deliberate-ai-use
description: "Bevisst KI-bruk i Nav: grønn og rød sone, tre-forsøks-regelen, erfaringsnivå og generer-så-forstå, med forskningen bak. Bruk når utvikleren spør om KI bør gjøre en oppgave, vil lære, eller når en oppgave skal plasseres i grønn eller rød sone."
license: "MIT"
---

# Deliberate AI Use

The always-on rules for classification, implementation and review are in `deliberate-ai-use.instructions.md`. This skill explains why the framework exists, how to classify a task, and how a developer works with generated code.

## Why

Research shows that *how* you use AI matters more than *whether* you use it. In Anthropic's 2026 study, developers using AI assistance averaged 50 % on a knowledge quiz, against 67 % for those who coded by hand. Those who delegated everything scored under 40 %. Those who asked questions to understand the code scored 65 % or more ([Anthropic](https://www.anthropic.com/research/AI-assistance-coding-skills)).

The framework makes sure AI tools strengthen developers' skills instead of weakening them.

**Sources:**

- [Anthropic: How AI assistance impacts coding skills](https://www.anthropic.com/research/AI-assistance-coding-skills) (2026)
- [INNOQ: AI Coding Patterns Through Cognitive Load Theory](https://www.innoq.com/en/blog/2026/03/ai-cognitive-lens-cognitive-load-theory/) (2026)
- [METR: AI experienced OS dev study](https://metr.org/blog/2025-07-10-early-2025-ai-experienced-os-dev-study/) (2025)
- [Stray et al.: Developer Productivity With and Without GitHub Copilot](https://arxiv.org/abs/2509.20353) (HICSS-59, 2026), a study of Nav IT
- [MIT/Microsoft: The Effects of Generative AI on High-Skilled Work](https://economics.mit.edu/sites/default/files/inline-files/draft_copilot_experiments.pdf) (2025)
- Nav developer survey 2026: 59 % are worried about losing skills

## Zones: learn × risk

Classify every plan item on two independent axes: Learn or Do, and low or high risk. When in doubt, classify up. Use what the developer says in this chat about their experience; never store it.

### 🟢 Do: suited to AI

Tasks suited to AI when the developer understands the technology:

- Boilerplate and repetitive code (Nais manifest, CRUD endpoints, Dockerfile)
- Technology the developer already knows well
- Configuration and infrastructure
- Refactoring with a known goal (rename, extract, move)
- Test data and fixtures

### 🔴 Learn: code by hand first

Tasks where coding by hand builds critical skill:

- **Debugging**: troubleshooting is the strongest learning mechanism
- **New concepts**: technology the developer has not used before (learn first, generate afterwards)
- **Core business logic**: business rules, calculations, state machines
- **Architecture decisions**: system design, data models, API contracts

For Learn items, give hints, `TODO` stubs and test skeletons, not finished code, unless the developer explicitly asks for implementation in this session. Follow the always-on exception for urgent debugging.

**Three-attempt rule:** for Learn items, try at least three approaches before asking AI for help. Each attempt builds understanding that makes you better able to judge the AI's suggestions. This does not delay an urgent fix.

**Experience level:** junior developers should keep more in Learn. Research shows they gain the most productivity from AI, but are also the most vulnerable to losing skills. Experienced developers can use Do for more technology they already know well. Experience never lowers risk.

### Risk is a separate axis

Authentication, authorization, input validation, signing, encryption, keys, secrets, network access, production, personal data, MCP servers, configuration, infrastructure, CI/CD, permissions and migrations are high risk. Medium risk counts as high: write «høy», never «middels». Tests and supporting code inherit the item's risk. A task that touches auth has no low-risk part.

Known authentication, authorization or input-validation patterns can be Do + high risk. New concepts remain Learn + high risk.

- **Do + low risk**: write the code.
- **Do + high risk**: write it in small, verified steps and end with «Krever menneskelig review før merge».
- **Learn + low risk**: give hints, stubs and test skeletons unless explicitly asked to implement.
- **Learn + high risk**: the same Learn restriction applies. Review the developer's code against the security checklist and end with «Krever menneskelig review før merge».

A classification can only move up. Follow the always-on rules for zone declarations, explicit implementation requests and review questions.

## Generate-then-understand

When AI generates code, do not just accept it. Use the generate-then-understand pattern:

1. **Generate**: let the AI write the code
2. **Understand**: ask *why* the code is written the way it is
3. **Verify**: check that you can explain every part yourself
4. **Adapt**: make deliberate changes, not just copy-paste

### Good follow-up questions

Offer these to the developer as written, in Norwegian:

```text
Hvorfor valgte du denne tilnærmingen fremfor alternativene?
Hva kan gå galt med denne koden?
Hvilke edge cases dekker den ikke?
Forklar tradeoffene i denne designbeslutningen
```
