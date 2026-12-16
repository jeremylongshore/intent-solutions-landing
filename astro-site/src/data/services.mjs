// Service catalog: one entry per /services/<slug>/ page. Positioning and claims: 000-docs/100.
// Three buyer tracks share one method. Every page ends in proof a visitor can inspect, with a line
// on what that proof does and does not show. No prices, durations or customer names until the
// owner approves them (100, section 7).

export const tracks = [
  {
    id: 'small-business',
    label: 'For small and mid-sized businesses',
    summary: 'You run the business. You know AI should be helping, and you don’t have an IT department to figure it out. We set it up on the tools you already use, build it around your real work, and teach your team to run it.',
  },
  {
    id: 'operations',
    label: 'For growing companies',
    summary: 'CEOs, COOs and operators of growing companies with real work running on rented, aging or disconnected software, and no engineering team to fix it.',
  },
  {
    id: 'engineering',
    label: 'For engineering leaders',
    summary: 'CIOs, CTOs and VPs of Engineering whose roadmap outruns the team, whose legacy systems eat senior time, or whose AI tools have not moved a delivery metric.',
  },
];

const proof = {
  tonsOfSkills: {
    label: 'Tons of Skills',
    href: 'https://tonsofskills.com/',
    note: 'Our open-source marketplace of plugins and agent skills for AI coding agents. Shows how we configure and extend agents; it is not your codebase.',
  },
  tonsOfSkillsSource: {
    label: 'Tons of Skills source on GitHub',
    href: 'https://github.com/jeremylongshore/tons-of-skills-marketplace',
    note: 'The code, change history and review trail, in public. Judge how we work before we work for you.',
  },
  labs: {
    label: 'Intent Labs',
    href: 'https://labs.intentsolutions.io/',
    note: 'Published evaluation results, including the ones that failed. Shows our testing discipline, not a promise about your result.',
  },
  evals: {
    label: 'Evals',
    href: 'https://evals.intentsolutions.io/',
    note: 'The versioned definitions behind each verdict, so a pass means the same thing every time.',
  },
  receipts: {
    label: 'Bob’s Big Brain receipts',
    href: '/bbb/receipts/',
    note: 'How a governed system records what it did and how you can verify it yourself.',
  },
  demos: {
    label: 'Working demos',
    href: 'https://demos.intentsolutions.io/',
    note: 'Business tools and industry workflows you can try, each with a note on what it shows and what data it uses. A demo is not a production system.',
  },
  fieldNotes: {
    label: 'Field notes',
    href: '/field-notes/',
    note: 'Engineering notes from real builds: what we tried, what broke and what we changed.',
  },
};

export const services = [
  {
    slug: 'agentic-engineering',
    track: 'engineering',
    label: 'Agentic engineering delivery',
    title: 'Agentic Engineering Services',
    heading: 'Your backlog grows faster than your team. Add capacity, not headcount.',
    standfirst: 'Senior engineers direct AI coding agents on your real backlog: migrations, test coverage, documentation, routine tickets and new features running in parallel. You see working software and the numbers every sprint.',
    description: 'Agentic engineering services: senior engineers directing AI coding agents on your real backlog, with working software and delivery metrics every sprint.',
    pains: [
      ['The backlog outruns the team.', 'Critical work waits behind maintenance, incidents and tickets that never stop arriving.'],
      ['Hiring is slow and expensive.', 'Every new engineer adds months of ramp-up and more coordination.'],
      ['AI tools did not change delivery.', 'Individuals got faster; the team’s throughput did not.'],
    ],
    deliver: [
      'A senior core that owns architecture, review and the merge.',
      'Agent workstreams on your backlog, in your repositories, under your review rules.',
      'A baseline before we start, then a sprint report: what shipped, cycle time, quality and cost.',
      'Handover materials so your team can keep running the model after we leave.',
    ],
    proof: [proof.tonsOfSkillsSource, proof.labs, proof.fieldNotes],
    faq: [
      ['How is this different from outsourcing?', 'Capacity comes from agents working in parallel under senior direction, not from adding people. You are measured on what shipped, not hours billed.'],
      ['Which agents do you use?', 'The one that fits the task and your constraints: Claude Code, Codex, Devin, Cursor, Copilot or open models. We are model-agnostic.'],
      ['Is AI-written code safe to merge?', 'Only through review. Senior engineers own every merge, and the tests the code must pass are agreed before work starts.'],
      ['Who owns the code?', 'You do. It lives in your repositories from the first commit.'],
    ],
  },
  {
    slug: 'ai-coding-agent-enablement',
    track: 'engineering',
    label: 'AI coding agent enablement',
    title: 'AI Coding Agent Enablement: Claude Code, Codex, Devin, Cursor',
    heading: 'Your team has AI coding tools. Now make them pay off.',
    standfirst: 'Licences went out, usage is uneven, and nobody can tell leadership what it returned. We set up Claude Code, Codex, Devin or Cursor the way a production team needs it, train your engineers on your own backlog, and measure the change.',
    description: 'AI coding agent enablement for engineering teams: Claude Code, Codex, Devin and Cursor configured with standards, permissions, skills and review rules, plus training and metrics.',
    pains: [
      ['Adoption is uneven.', 'A few engineers are fast; most use the tool as autocomplete or not at all.'],
      ['There is no shared way of working.', 'Every engineer has their own prompts, settings and habits, so nothing compounds.'],
      ['Nobody can show the return.', 'The tool bill is rising and leadership is asking what it bought.'],
    ],
    deliver: [
      'A working configuration in your repositories: project instructions, permissions, hooks and reusable skills.',
      'Review rules for AI-written code, agreed with your senior engineers.',
      'Hands-on sessions on your real tickets, not toy examples.',
      'A metrics baseline and a report: cycle time, throughput, quality and tool cost.',
    ],
    proof: [proof.tonsOfSkills, proof.tonsOfSkillsSource, proof.labs],
    faq: [
      ['Do we have to pick one tool?', 'No. Many teams run more than one. We set each up for the work it does best.'],
      ['Will this slow the team down?', 'The sessions run on real tickets, so the work ships while people learn.'],
      ['How do you measure it?', 'Against a baseline taken before we start, using delivery metrics your team already trusts.'],
      ['Who maintains the configuration?', 'Your team. It lives in your repositories and we hand over how to change it.'],
    ],
  },
  {
    slug: 'legacy-modernization',
    track: 'engineering',
    label: 'Legacy modernization',
    title: 'Legacy Application Modernization with AI Agents',
    heading: 'Modernize the legacy system without betting the company on a rewrite.',
    standfirst: 'Agents map the old system, write the documentation nobody wrote and build the test coverage it never had. Then we change it in small, verifiable steps, with your team in charge of each one.',
    description: 'Legacy application modernization with AI agents: system mapping, documentation, test coverage and incremental refactoring without a big-bang rewrite.',
    pains: [
      ['Legacy eats senior time.', 'Your best engineers spend their days understanding old code instead of building.'],
      ['Nobody trusts a change.', 'There are no tests, so every change is a risk and every release is slow.'],
      ['The rewrite keeps failing.', 'Big-bang replacements run long, over budget, and stop the business while they do.'],
    ],
    deliver: [
      'A map of the system: dependencies, data flows and the paths that matter most.',
      'Documentation and test coverage on the critical paths before anything changes.',
      'Incremental refactoring and migration, one verifiable step at a time.',
      'A plan your team can continue without us.',
    ],
    proof: [proof.fieldNotes, proof.labs, proof.tonsOfSkillsSource],
    faq: [
      ['Do we have to stop the system?', 'No. Changes ship in small steps alongside the running system.'],
      ['What languages and platforms?', 'Agents read most codebases. Tell us what you run and we will say plainly whether it fits.'],
      ['How do we know a step is safe?', 'Each one passes the tests written around the old behaviour before it ships.'],
    ],
  },
  {
    slug: 'ai-governance-and-roi',
    track: 'engineering',
    label: 'AI governance, evaluation and ROI',
    title: 'AI Governance, Evaluation and ROI Measurement',
    heading: 'Prove what your AI spend returns, and trust what it ships.',
    standfirst: 'We put evaluation before release, review gates on AI-written code, and a measurement baseline under every AI initiative. Leadership gets numbers; engineering gets rules it can work with.',
    description: 'AI governance, evaluation and ROI measurement: evaluation suites before release, review gates for AI-written code, and delivery metrics leadership can defend.',
    pains: [
      ['The return is invisible.', 'Spend is rising and nobody can show what it bought.'],
      ['AI output is not checked.', 'Code and answers ship without a test that says they are right.'],
      ['Policy is vague or missing.', 'Teams do not know what is allowed, so they either stall or improvise.'],
    ],
    deliver: [
      'Evaluation suites that run before a change reaches production, with failures recorded, not hidden.',
      'Review gates and policy for AI-written code and AI-driven workflows.',
      'A baseline and dashboard: cycle time, cost per outcome, quality and adoption.',
      'Receipts: a record of what each system did that you can verify.',
    ],
    proof: [proof.labs, proof.evals, proof.receipts],
    faq: [
      ['Do you only measure your own work?', 'No. We can baseline and evaluate AI work your team or another vendor built.'],
      ['Will governance slow us down?', 'Clear rules usually speed teams up, because people stop guessing what is allowed.'],
      ['Do you publish our results?', 'Only with your permission. Our own results are public, including the failures.'],
    ],
  },
  {
    slug: 'grok-bot-systems',
    track: 'small-business',
    label: 'Grok Bot systems',
    title: 'Grok Bot Systems: Setup, Routines and Team Bots',
    heading: 'You have Grok. Now make it run part of the business.',
    standfirst: 'Grok Bot can read your email, work in your documents, run routines on a schedule and act in the apps your team already uses. We design and build the bots, connect them to your tools, set what they may do without asking, and hand your team a system that keeps running.',
    description: 'Grok Bot systems for businesses: bots and Team Bots designed, connected to email, documents and chat, given scheduled routines and approval rules, and handed over with training.',
    pains: [
      ['Everyone knows it exists. Nobody has built with it.', 'Someone tried a few prompts, and nothing runs on its own yet.'],
      ['One person’s bot is not a team system.', 'Bots live in personal accounts, with no shared rules, owner or audit trail.'],
      ['Letting it act feels risky.', 'Sending email, posting or buying on your behalf needs limits you trust.'],
    ],
    deliver: [
      'The bots your work needs, designed first: what each one does, what it reads and what it may do on its own.',
      'Connections to your email, documents, chat and business apps, with an approval rule on every action.',
      'Routines that run on a schedule or when something happens, such as a new email, a form or a message.',
      'Team Bots with an owner, sharing and spending limits, so the system does not depend on one person.',
      'Training for the people who use it, and a written playbook for changing it.',
    ],
    proof: [proof.demos, proof.fieldNotes, proof.labs],
    faq: [
      ['Do we need a Grok plan?', 'Yes. Grok Bot runs on your own Grok account. We recommend the plan that fits your team before we build.'],
      ['Can it send email or post without us?', 'Only where you say so. Every action is set to run, ask first or stay blocked.'],
      ['What kind of work fits?', 'Content production, follow-ups, inbox triage, reports, scheduling and research: repeated work with a clear result.'],
      ['Who owns the bots?', 'You do. They live in your account, and your team can change them after handover.'],
      ['What if Grok is not the right tool?', 'We say so. We are not tied to any AI vendor and will set you up on what fits.'],
    ],
  },
  {
    slug: 'claude-cowork-setup',
    track: 'small-business',
    label: 'Claude Cowork setup',
    title: 'Claude Cowork Setup for Teams: Rollout, Connectors and Governance',
    heading: 'Claude Cowork does real work. Roll it out so your whole team does.',
    standfirst: 'Claude Cowork works through documents, files and the apps your team uses. We switch it on for the right people, connect it to your tools, build the first workflows around your real work, and set the budgets and monitoring your leadership will ask about.',
    description: 'Claude Cowork setup for Team and Enterprise plans: access by team, connectors to Slack, Google Workspace and Microsoft 365, first workflows built on real work, budgets, monitoring and training.',
    pains: [
      ['A few people love it. Most never open it.', 'Without workflows built for their jobs, Cowork stays a power-user tool.'],
      ['Nobody has decided who gets what.', 'Access, connectors and spending are set once, by whoever got there first.'],
      ['Leadership wants to know what it is doing.', 'There is no view of usage, cost or which work it actually moved.'],
    ],
    deliver: [
      'An access plan: who gets Cowork first, which teams pilot it, and who champions it inside each team.',
      'Connectors to the tools your team works in, such as Slack, Google Workspace or Microsoft 365, with rules on what each may touch.',
      'The first workflows built and tested on your real work, saved as skills the whole team can reuse.',
      'Budgets, usage reporting and monitoring wired into what your IT team already watches.',
      'Hands-on training, and a playbook for adding the next workflow yourselves.',
    ],
    proof: [proof.tonsOfSkills, proof.labs, proof.fieldNotes],
    faq: [
      ['Which Claude plan do we need?', 'Cowork runs on Claude Team and Enterprise plans. Enterprise adds per-team access and budgets; we recommend the plan that fits before we start.'],
      ['What about Claude Duet?', 'Duet is Anthropic’s personal assistant that messages you first. It is in research preview, so we set it up for individuals where it fits and keep team work in Cowork.'],
      ['Is our data safe?', 'We agree which connectors Cowork may use, and what goes into them, before anyone starts.'],
      ['Do you work with Anthropic?', 'Intent Solutions is a Select Services Partner in the Claude Partner Network. We are not tied to any one AI vendor.'],
      ['Who maintains it?', 'Your team. The skills and settings live in your organization, and we hand over how to change them.'],
    ],
  },
  {
    slug: 'chatgpt-workspace-agents',
    track: 'small-business',
    label: 'ChatGPT workspace agents',
    title: 'ChatGPT Workspace Agents Setup: Build, Connect and Govern',
    heading: 'Your team has ChatGPT. Give it agents that do the work.',
    standfirst: 'Workspace agents are shared agents in ChatGPT Business and Enterprise. They connect to your apps, start on their own when work arrives, and follow rules your admins set. We design them, build them, connect them and hand them to your team.',
    description: 'ChatGPT workspace agents setup for Business and Enterprise: shared agents designed and built, connected to your apps, started by triggers, governed by admin rules, with training and handover.',
    pains: [
      ['Everyone has their own GPT.', 'Useful prompts and custom GPTs live in personal accounts and never become a team system.'],
      ['Agents that act need limits.', 'Connecting ChatGPT to your apps is powerful only if you trust what it may change.'],
      ['Nobody knows which agent to build first.', 'The list of ideas is long; nothing has shipped.'],
    ],
    deliver: [
      'The first agents chosen and designed: what each one does, what it reads and what it may do on its own.',
      'Agents built and connected to your apps, with a rule on every action they can take.',
      'Triggers so work starts when it arrives, not when someone remembers.',
      'Admin settings for who may build, run and publish agents.',
      'Existing custom GPTs reviewed and moved over where they earn it, plus training and a playbook.',
    ],
    proof: [proof.demos, proof.labs, proof.fieldNotes],
    faq: [
      ['Which ChatGPT plan do we need?', 'Workspace agents run on ChatGPT Business and Enterprise. Usage is billed by OpenAI in credits; we estimate it with you before we build.'],
      ['We already have custom GPTs. Are they wasted?', 'No. We review them and move the ones worth keeping into workspace agents.'],
      ['Can it change records in our systems?', 'Only where you allow it. Every action is set to run, ask first or stay blocked.'],
      ['Who owns the agents?', 'You do. They live in your workspace, and your team can change them after handover.'],
      ['What if ChatGPT is not the right tool?', 'We say so. We are not tied to any AI vendor and will set you up on what fits.'],
    ],
  },
  {
    slug: 'ai-team-setup',
    track: 'small-business',
    label: 'AI setup for your team',
    title: 'AI Setup for Teams: ChatGPT, Claude, Grok and Copilot',
    heading: 'You know AI matters. You don’t know where to start.',
    standfirst: 'We set your team up on the AI tools you already pay for, whether that is ChatGPT, Claude, Grok or Copilot, and build the first assistants around the work you actually do. Your people use it every day, and you know where it pays.',
    description: 'AI setup for teams: ChatGPT, Claude, Grok or Copilot configured with shared instructions, document connections and data rules, first assistants built for real tasks, and hands-on training.',
    pains: [
      ['“We’re behind on AI and nobody here owns it.”', 'Everyone agrees it matters; nobody has time to work out what to do first.'],
      ['The licences are paid for. Nobody uses them.', 'A few people experiment; most of the team never opens it.'],
      ['Company data is going into personal accounts.', 'People use whatever tool they like, with no rules on what goes in.'],
    ],
    deliver: [
      'A short review of where AI saves your team time, ranked by payoff.',
      'Your workspace set up: shared instructions, projects, connections to your documents and tools, and rules on what data goes in.',
      'The first two or three assistants or agents, built for real tasks such as proposals, customer replies or content.',
      'Hands-on training for the people who use them, and a one-page playbook.',
      'A recommendation on what to automate next, and what not to.',
    ],
    proof: [proof.demos, proof.fieldNotes, proof.labs],
    faq: [
      ['Which AI should we use?', 'The one that fits your work and the tools you already have. We do not sell any of them.'],
      ['We’re not a tech company. Is this for us?', 'Yes. We start from your team’s day, not from the tool.'],
      ['Do we need an IT team?', 'No. We set it up so the people who use it can run it.'],
      ['Is our data safe?', 'We agree what may go into the tools, and which accounts they use, before anyone starts.'],
      ['What happens after?', 'You run it yourselves, or the best candidate becomes a production workflow we build and operate.'],
    ],
  },
  {
    slug: 'ai-workflows',
    track: 'operations',
    label: 'AI workflows in production',
    title: 'AI Workflow Automation for Operations',
    heading: 'Stop paying people to re-type, chase and reconcile.',
    standfirst: 'We take the manual work your team does every day, the re-keying, approvals and spreadsheet reconciliation, and run it with AI in production. People stay in charge of the decisions that matter.',
    description: 'AI workflow automation for operations teams: manual re-keying, approvals and reconciliation run in production with AI, with people in charge of key decisions.',
    pains: [
      ['Skilled people do clerical work.', 'Orders, invoices and approvals move by email and copy-paste.'],
      ['Mistakes are expensive.', 'Every re-typed number is a chance to get it wrong.'],
      ['“Do something with AI” has no owner.', 'Everyone agrees it should help; nobody can say what is real.'],
    ],
    deliver: [
      'One workflow mapped, with the decisions people must keep.',
      'The workflow running in production, with exception paths for what the AI should not decide.',
      'Monitoring, a failure response and an owner on your side.',
      'Training for the team that runs it.',
    ],
    proof: [proof.demos, proof.labs, proof.fieldNotes],
    faq: [
      ['Do we need an IT team?', 'No. We build systems to be operated, not babysat, and we can stay on to run them.'],
      ['Is our data safe?', 'We agree what data the system may touch and where it runs before we build anything.'],
      ['How fast do we see something real?', 'The first result is a working workflow your team uses, not a slide deck.'],
    ],
  },
  {
    slug: 'systems-integration',
    track: 'operations',
    label: 'Systems that talk',
    title: 'Business Systems Integration',
    heading: 'Make your systems talk to each other.',
    standfirst: 'ERP, CRM, warehouse and e-commerce connected by people re-typing between screens is a tax on every order. We connect them so data moves on its own, and give you one current view of the business.',
    description: 'Business systems integration: ERP, CRM, warehouse and e-commerce connected so data flows without re-typing, with one current view of the business.',
    pains: [
      ['Data lives in islands.', 'Each system has its own version of the truth.'],
      ['Reports arrive stale.', 'Answers take a week of exports and spreadsheets.'],
      ['Growth breaks the glue.', 'What worked at your last size fails at this one.'],
    ],
    deliver: [
      'A map of your systems and the data that has to move between them.',
      'Integrations built and tested against real records.',
      'One current view of the numbers you run the business on.',
      'Monitoring so a broken connection is caught, not discovered.',
    ],
    proof: [proof.demos, proof.fieldNotes, proof.labs],
    faq: [
      ['Do we have to replace our systems?', 'No. We connect what you have and replace only what is not worth connecting.'],
      ['What if a vendor has no API?', 'There is usually a way in. We will tell you plainly if there is not.'],
    ],
  },
  {
    slug: 'own-your-software',
    track: 'operations',
    label: 'Own, don’t rent',
    title: 'Replace SaaS With Software You Own',
    heading: 'Cut the SaaS bill. Own the software you run on.',
    standfirst: 'Dozens of subscriptions, a price rise at every renewal, and nothing to show for it. AI changed the cost of building, so owning the tools that matter is now within reach of growing companies.',
    description: 'Replace rented SaaS with custom software you own: subscriptions mapped, overlap removed and key tools rebuilt, sequenced to your renewal dates.',
    pains: [
      ['The bill keeps growing.', 'Per-seat prices rise every renewal while the product stays the same.'],
      ['Tools overlap.', 'You pay three vendors for the same feature and still work around all of them.'],
      ['You own nothing.', 'Your data and your process live in someone else’s product.'],
    ],
    deliver: [
      'A map of your subscriptions, renewal dates and what each one really does for you.',
      'A plain comparison of the cost to build against what you pay to rent.',
      'Replacements built for how your business works, released as each renewal comes up.',
      'The source code and the knowledge to run it.',
    ],
    proof: [proof.demos, proof.tonsOfSkillsSource, proof.fieldNotes],
    faq: [
      ['What happens to our existing contracts?', 'Nothing until the replacement is live and proven. We sequence work to renewal dates.'],
      ['What if renting is cheaper?', 'Then we tell you. The comparison comes before any build.'],
      ['Are we locked in to you?', 'No. You own the software and the source either way.'],
    ],
  },
  {
    slug: 'legacy-rescue',
    track: 'operations',
    label: 'Legacy rescue',
    title: 'Legacy Software Rescue',
    heading: 'Take back the system only one person understands.',
    standfirst: 'The application everything depends on, known by one veteran or by a vendor that no longer exists. We recover the source and the knowledge, document it and make it safe to change before it becomes an outage.',
    description: 'Legacy software rescue: recover source and knowledge from the system only one person understands, document it and make it safe to change.',
    pains: [
      ['One person holds the keys.', 'If they leave, the business stops.'],
      ['The vendor is gone.', 'Nobody can fix it, and nobody wants to touch it.'],
      ['Insurers and customers are asking.', 'Security reviews get harder to pass every year.'],
    ],
    deliver: [
      'The source code and running environment recovered and secured.',
      'Documentation written from the code and from the people who know it.',
      'Tests around the behaviour that matters, so changes are safe.',
      'A modernization plan in small, verifiable steps.',
    ],
    proof: [proof.fieldNotes, proof.labs, proof.tonsOfSkillsSource],
    faq: [
      ['We do not have the source code. Can you help?', 'Often, yes. Tell us what you have and we will say what is recoverable.'],
      ['Do we need to rewrite it?', 'Usually not first. Making it understood and safe to change comes before any rewrite.'],
    ],
  },
];

export const waysToStart = [
  // An optional third item is a follow-on link: [href, text].
  ['Readiness review · 2 weeks', 'A fixed-scope look at your work: where AI saves time and cost, what it should not touch, and a ranked plan. Yours to keep whether or not you hire us.', ['/assessment/', 'Or start with the 5-minute self-assessment']],
  ['Production pilot · 4 to 6 weeks', 'One workflow or backlog slice, a test agreed up front, and a first result in production.'],
  ['Enablement program · up to 12 weeks', 'Your team learns to run agents with standards, review and metrics, on its own work.'],
  ['Embedded team · ongoing', 'Engineers from our bench inside your organization, under a written agreement.'],
];

export const bench = '100+ full-stack agentic engineers, 20+ of them Claude Certified Architects (CCA)';

export const servicePath = (slug) => `/services/${slug}/`;
export const servicesFor = (track) => services.filter((service) => service.track === track);
