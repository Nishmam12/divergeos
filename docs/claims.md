# Claims used in the pitch deck

Checked 2026-12-04 (UTC), by reading the sources listed. Anything not checked is labelled.

Method note: pages were read through a fetch tool that summarises pages, so full abstracts could not be copied verbatim. Quotes below are short fragments the tool returned from the source. Where a source was not read directly, it says so.

## Research

### 1. Meincke, Nave and Terwiesch (2025)
- Citation: Meincke, L., Nave, G., Terwiesch, C. "ChatGPT decreases idea diversity in brainstorming." *Nature Human Behaviour*, 2025.
- URL: https://www.nature.com/articles/s41562-025-02173-x (DOI 10.1038/s41562-025-02173-x, inferred from this URL).
- Found: across five experiments, ChatGPT-assisted brainstorming produced narrower idea sets than unassisted brainstorming or web search. The authors re-analysed existing experiment data (Lee and Chung).
- Quote (Wharton Mack Institute summary of the paper, not the Nature abstract): "In 37 of 45 statistical comparisons, this drop in diversity was significant."
- Checked: the Nature page redirected to a login and could not be read. The Wharton Mack Institute page (https://mackinstitute.wharton.upenn.edu/2025/new-in-nature-chatgpt-decreases-idea-diversity-in-brainstorming/) and Axios coverage were read. The "37 of 45" figure is NOT confirmed from the paper text.
- Deck wording (used, shortened: "across five experiments" dropped because one experiment showed no clear drop and the full text was not read): "ChatGPT-assisted brainstorming produced a narrower set of ideas than working without it (Meincke, Nave and Terwiesch, Nature Human Behaviour, 2025)."
- Status: NEEDS REWORDING. The finding is accurate; drop the "37 of 45" number unless someone checks it in the paper. It is accurate to the secondary summary only. One experiment showed no clear drop.

### 2. Kumar et al. (CHI 2025)
- Citation: Kumar, H., Vincentius, J., Jordan, E., Anderson, A. "Human Creativity in the Age of LLMs: Randomized Experiments on Divergent and Convergent Thinking." CHI '25, Yokohama, 2025.
- URL: https://arxiv.org/abs/2410.03703 (DOI https://doi.org/10.1145/3706598.3714198, as reported by search; not opened).
- Found: two pre-registered experiments, about 1,100 participants. LLM help gave short-term creativity boosts, but may undermine later unassisted performance. In the divergent-thinking experiment (section 3.2.4 of the arXiv HTML), people who received LLM-generated "strategies" produced more similar ideas, both during and after LLM use. People who received a list of ideas did not show the lasting effect.
- Quote (abstract): "short-term boosts in creativity during assisted tasks" ... may undermine "independent creative performance when users work without assistance." The abstract does not mention diversity. The homogenization result is in the body (the paper's own word: "homogenization").
- Caveat: group-level diversity was simulated by sampling ideas across participants, and did not differ across conditions during exposure.
- Deck wording (used): "People given LLM-generated strategies went on to produce more similar ideas to each other." The clause about the effect lasting after the LLM was removed is cut: it rests on a partial, summarised read, with no quote.
- Status: NEEDS REWORDING. The note was too vague and the effect depends on the kind of LLM help. Authors are Kumar, Vincentius, Jordan, Anderson (not Kreminski). Part of the paper read (first ~100k characters of the HTML), not all.

### 3. Anderson, Shah and Kreminski (2024)
- Citation: Anderson, B. R., Shah, J. H., Kreminski, M. "Homogenization Effects of Large Language Models on Human Creative Ideation." Creativity and Cognition (C&C '24), 2024.
- URL: https://arxiv.org/abs/2402.01536 (DOI 10.1145/3635636.3656204).
- Found: in a 36-participant comparison, ChatGPT users produced ideas that were less semantically distinct from one another than users of an alternative creativity tool. ChatGPT users also produced more ideas, but felt less responsible for them.
- Quote (arXiv abstract, as summarised by the fetch tool, not verbatim): "less semantically distinct ideas." Exact abstract sentence not captured.
- Deck wording: "In a 36-person study, ChatGPT users' ideas were less semantically distinct from each other than ideas from users of a non-AI tool (Anderson, Shah and Kreminski, C&C 2024)."
- Status: ACCURATE (the note's direction is right). Add the small sample size; do not generalise beyond it.

### 4. Ashkinaze et al. (2025), counterpoint
- Citation: Ashkinaze, J., Mendelsohn, J., Qiwei, L., Budak, C., Gilbert, E. "How AI Ideas Affect the Creativity, Diversity, and Evolution of Human Ideas: Evidence From a Large, Dynamic Experiment." ACM Collective Intelligence 2025.
- URL: https://arxiv.org/abs/2401.13481
- Found: 800+ participants from 40+ countries saw ideas from ChatGPT or earlier participants before brainstorming. High AI exposure did not change individual creativity but increased collective idea diversity. Low exposure had no such effect.
- Quote (arXiv abstract, as returned by search): "High AI exposure increases collective diversity but not individual creativity." The authors' own gloss: "AI made ideas different, not better."
- Deck wording: "Showing people many AI-generated ideas raised the diversity of the group's ideas without raising individual creativity (Ashkinaze et al., 2025). Effects depend on how the AI is used."
- Status: ACCURATE. Say "high exposure", since low exposure had no effect. Note the design differs: participants viewed AI ideas as examples, and did not co-write with an assistant.

## Product figures

All product figures in the deck come from the hand-written demo session and are labelled illustrative: directions represented 4 of 4 -> 2 of 4 -> 3 of 4 after the intervention; largest direction 37.5% -> 80%; inside the AI default zone 25% -> 80%; starting ideas retained 8 of 8 -> 6 of 8. They are computed by the app from hand-labelled data and asserted by tests; they are not research findings.

## Other claims in the deck (not checked in this pass)
- Slide 9 names existing approaches only: Brainwriting and the Nominal Group Technique, Miro AI and FigJam AI clustering, Directed Diversity (CHI 2021) and "research frameworks" for diversity measures. Nothing is quoted from them. Check each before the build-phase pitch.
- Claim 1 (Meincke et al.) rests on the publisher's listing and press coverage; the Nature full text was behind a login and was not read. The deck uses the cautious wording above.
- "150+ unit tests and 69 browser tests" (slide 10): observed 2026-12-04 on e8ad2a3 (live on Vercel): 159 of 160 unit tests pass (the known `src/store/remove.test.ts` Node 26 failure), e2e 69 passed, 5 skipped.

## Bangladesh, market and SDG figures (7-page deck, 2026-12-04)

Gathered by web search on 2026-12-04. The UGC annual report PDF itself was not opened, so UGC figures are second-hand via news coverage that cites it.

| Deck claim | Source | Status |
|---|---|---|
| 4.82 million university-level students (2023), including National University affiliated colleges (about 70%) | Prothom Alo, "University teachers: Over half have no higher education degrees", citing the UGC annual report. https://en.prothomalo.com/youth/education/6pij7mhk3g | Second-hand. Always say "university-level, including affiliated colleges" |
| 53 public universities in operation | Same Prothom Alo article (UGC, 2023 data) | Second-hand |
| About 110 private universities | Ittefaq, citing UGC. https://en.ittefaq.com.bd/10663/why-are-there-so-many-private-universities-in . Other outlets give 107 (Dhaka Tribune, Nov 2026) and 116 (Daily Sun, May 2025) | Count varies by date; the deck says "about" |
| 906,000 unemployed graduates (2023), up from 799,000 (2022) | Dhaka Tribune, citing the BBS Labour Force Survey 2023. https://www.dhakatribune.com/bangladesh/415371/graduate-unemployment-reaches-906-000-amid-skills | Second-hand |
| Bangladesh 67th of 81, employer alignment, QS World Future Skills Index 2025 | Same Dhaka Tribune article | Not checked at QS |
| BAETE favours a final-year capstone project | BAETE Accreditation Manual v2.1 (June 2022). https://baetebangladesh.org/v.2.1_07.06.2022-Final-2.pdf | "Preferred", not "required"; exact wording not checked |
| UGC chair called for institutional AI guidelines (2026) | The Financial Express, BRAC University integrity conclave. https://thefinancialexpress.com.bd/article/brac-university-conclave-calls-for-ethical-ai-use-and-stronger-academic-integrity-frameworks | Reported |
| Padlet for Schools from $1,000 a year | https://padlet.com/site/education | Checked on the vendor page |
| About Tk 123 per US dollar (Sept 2026) | Bank data reported by bdnews24 and The Financial Express | Check the rate on the pitch date |
| SDG Target 4.4 wording, and that indicator 4.4.1 (ICT skills, custodian ITU) is collected through national household surveys | UN Statistics Division metadata 4.4.1 (last updated 2025-03-28). https://unstats.un.org/sdgs/metadata/files/Metadata-04-04-01.pdf | Verified from the PDF text |

Our own estimates, shown as estimates on the slides: about 5 departments with group-project courses per university (so about 800 departments), the Tk 120M serviceable market, the planned prices (Tk 6,000 per course-term, Tk 150,000 per department-year), and the cost per session (under Tk 10). Test these in the 2027 pilot.

Not used, because they are unverified or conflicting: any percentage of students using AI, any "collaboration skills gap" statistic, and private-university enrolment.
