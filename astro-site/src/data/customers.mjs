// Customer stories: one entry per /customers/<slug>/ page. Written for a general reader, with
// technical links last. Every result names its source and date. No quotes, logos or
// testimonials (000-docs/081). Money figures are labeled estimates with their assumptions;
// customer logos are each company's own published mark, used with the owner's approval. Naming each customer was approved by the owner, who obtained
// each customer's agreement (2026-12-17, recorded in 000-docs/100 section 7). Facts and their
// sources: intent-os research of 2026-12-17; recount the public figures before changing them.

export const customers = [
  {
    slug: 'kobiton',
    location: 'Atlanta, Georgia',
    published: true,
    glance: {
      who: 'Kobiton, Atlanta, Georgia. Companies use it to test their phone apps on real phones over the internet.',
      problem: 'Kobiton launched a tool that lets AI assistants run those tests. It needed to know where the AI would go wrong.',
      did: 'We tested it like a demanding customer, reported 25 problems and sent fixes.',
      result: 'Kobiton accepted 10 of our fixes into its product, and its engineers wrote 5 more from our reports.',
    },
    highlight: '10 fixes accepted into Kobiton’s product, from 25 problems we found.',
    name: 'Kobiton',
    logo: { src: '/images/customers/kobiton.svg', width: 149, height: 45 },
    industry: 'Mobile app testing',
    track: 'Engineering',
    period: 'April to June 2026',
    card: 'Atlanta company that lets businesses test phone apps on real phones. We found 25 problems in its new AI testing tool. Kobiton accepted 10 of our fixes.',
    title: 'Kobiton: Making an AI Testing Tool Dependable',
    heading: 'Helping a mobile testing company make its AI tool dependable.',
    standfirst: 'Kobiton, based in Atlanta, runs a cloud of real phones and tablets that companies use to test their apps. In 2026 it released a tool that lets AI assistants, such as Claude, run those tests on their own. Kobiton hired Intent Solutions to find where the AI would trip up before Kobiton’s customers did.',
    description: 'How Intent Solutions tested Kobiton’s AI testing tool, reported 25 problems in public and had 10 fixes accepted into the product.',
    challenge: [
      ['New tools get judged fast.', 'The tool was public from its first day. Every rough edge a customer hit would be a bad first impression.'],
      ['AI makes different mistakes than people.', 'An AI assistant follows instructions literally. A vague instruction or an unclear error message sends it the wrong way, with no one watching.'],
    ],
    work: [
      'We tested the tool three times, from three angles: the instructions it gives the AI, how it behaves on real devices, and whether it follows the industry standard it is built on.',
      'We wrote up 25 problems in public, each with what we saw and how to reproduce it.',
      'Where we could fix a problem ourselves, we sent Kobiton the fix to review.',
    ],
    results: [
      ['10 of our fixes accepted.', 'Kobiton reviewed them and added them to its product.'],
      ['5 more fixes from Kobiton’s own engineers,', 'each written in response to one of our reports.'],
      ['The tool kept shipping.', '18 releases since June 2, 2026, the latest on December 8, 2026.'],
    ],
    source: 'Counted from Kobiton’s public code history on December 17, 2026. We do not publish fees.',
    estimate: {
      lines: [
        ['About $6,500 to $13,000 of engineering time.', 'Finding, reproducing and writing up a problem like these takes an engineer half a day to a day. For 25 problems that is 100 to 200 hours, at about $65 an hour.'],
        ['For any company shipping an AI tool:', 'every problem found before release is one your customers never hit, and one your support team never has to answer.'],
      ],
      basis: 'Our estimate. The hours per problem are our assumption; the hourly rate is the US median software developer wage (BLS, May 2025). Not a measured result.',
      sources: [{ label: 'US Bureau of Labor Statistics: software developer pay', href: 'https://www.bls.gov/ooh/computer-and-information-technology/software-developers.htm' }],
    },
    proof: [
      { label: 'Our accepted fixes', href: 'https://github.com/kobiton/automate/pulls?q=is%3Apr+author%3Ajeremylongshore+is%3Amerged', note: 'Kobiton’s public code history. Technical: each entry shows the change and Kobiton’s review.' },
      { label: 'Our problem reports', href: 'https://github.com/kobiton/automate/issues/20', note: 'Where the first round of reports starts, with a reading guide. Technical.' },
      { label: 'Kobiton on reliable AI testing', href: 'https://kobiton.com/blog/make-agents-reliable-on-real-cloud-devices/', note: 'An article on Kobiton’s own blog about the problems this work addressed.' },
    ],
    services: ['ai-coding-agent-enablement', 'ai-governance-and-roi'],
  },
  {
    slug: 'gotham-city-limit',
    location: 'Jacksonville, Florida',
    published: true,
    glance: {
      who: 'Gotham City Limit, Jacksonville, Florida. A comic book and collectibles shop.',
      problem: 'About 5,000 back issues sat in the back room because listing each one online by hand was too slow.',
      did: 'We built Longbox: snap a photo of a comic and it drafts the store listing.',
      result: 'Staff list 4 to 5 comics an hour instead of 1 to 2. About 1,200 are listed so far.',
    },
    highlight: '4 to 5 comics listed an hour, up from 1 to 2 by hand.',
    name: 'Gotham City Limit',
    industry: 'Comic and collectibles shop',
    track: 'Small business',
    period: 'Since September 2026',
    card: 'Comic shop in Jacksonville, Florida. We built an app that turns a photo of a comic into a store listing. Staff list 4 to 5 comics an hour instead of 1 to 2.',
    title: 'Gotham City Limit: Getting a Comic Shop’s Back Room Online',
    heading: 'Getting a comic shop’s back room online.',
    standfirst: 'Gotham City Limit is a comic and collectibles shop in Jacksonville, Florida. About 5,000 back issues sat in the back room because putting each one in the online store by hand took too long. Intent Solutions built Longbox to make that quick.',
    description: 'How Intent Solutions built Longbox, a phone app that turns a photo of a comic into a draft store listing, for Gotham City Limit in Jacksonville.',
    challenge: [
      ['Listing by hand is slow.', 'Every comic needs the right title, issue, condition and price before it can go online.'],
      ['Unlisted stock cannot sell online.', 'Thousands of books were money sitting on a shelf.'],
    ],
    work: [
      'Staff take a photo of a comic with their phone.',
      'Longbox reads the barcode, and an AI model suggests which comic it is.',
      'Staff confirm the comic and its condition, and Longbox suggests a price.',
      'The listing goes to the shop’s online store as a draft. Only the owner can publish it, so nothing goes live without a person checking it.',
    ],
    results: [
      ['About 1,200 comics', 'turned into draft listings.'],
      ['4 to 5 comics an hour', 'per staff member, up from 1 to 2 by hand.'],
      ['First version built in about three weeks,', 'with the code published openly.'],
    ],
    source: 'The comic count and listing speeds were reported by the shop owner in September 2026 and were not independently measured. Gotham City Limit is the first shop on Longbox, as a pilot.',
    estimate: {
      lines: [
        ['At Gotham City Limit: $4,500 to $14,400 of staff time.', 'By hand, 1,200 comics take 600 to 1,200 staff hours. At 4 to 5 an hour they take 240 to 300. The difference, at $15 an hour, is the saving.'],
        ['For any shop that lists stock from photos: $3,750 to $12,000 per 1,000 items.', 'Comic shops, antique dealers, card and collectible sellers, anyone putting stock on Shopify one photo at a time. At the same speeds, every 1,000 items saves 250 to 800 staff hours.'],
        ['And stock that is listed can sell.', 'Items on a back shelf earn nothing online. We do not estimate sales, because they depend on the shop.'],
      ],
      basis: 'Our arithmetic on the owner-reported speeds, priced at Florida’s $15 minimum wage. A shop that pays more saves more. These are estimates, not measured results.',
      sources: [{ label: 'Florida minimum wage', href: 'https://floridajobs.org/florida-minimum-wage' }],
    },
    proof: [
      { label: 'Try the Longbox demo', href: 'https://demos.intentsolutions.io/longbox/', note: 'A working demo with sample data, not the shop’s own stock.' },
      { label: 'How Longbox reads a comic', href: '/field-notes/barcode-first-vision-model-second/', note: 'Our field note on why it reads the barcode first and uses AI second.' },
      { label: 'The Longbox code', href: 'https://github.com/jeremylongshore/intent-longbox', note: 'The full source and its tests, in public. Technical.' },
    ],
    services: ['ai-workflows', 'own-your-software'],
  },
  {
    slug: 'nixtla',
    location: 'San Francisco, California',
    published: true,
    glance: {
      who: 'Nixtla, San Francisco, California. It makes software that predicts future numbers, like next month’s sales.',
      problem: 'AI coding assistants did not know how to use Nixtla’s software properly.',
      did: 'Its CEO sponsored us to build add-ons that teach AI assistants to run Nixtla’s forecasts.',
      result: '13 add-ons and 30 skills released, open for any developer to use.',
    },
    highlight: '13 plugins and 30 skills released for Nixtla’s software.',
    name: 'Nixtla',
    logo: { src: '/images/customers/nixtla.svg', width: 450, height: 64 },
    industry: 'Forecasting software',
    track: 'Engineering',
    period: 'November 2025 to 2026',
    card: 'San Francisco company whose software predicts future numbers, like sales. We built 13 add-ons and 30 skills so AI assistants can use it.',
    title: 'Nixtla: AI Tools for Forecasting Software',
    heading: 'Building AI tools for a forecasting software company.',
    standfirst: 'Nixtla, based in San Francisco, makes forecasting software that companies use to predict demand, sales and other numbers over time. Its CEO sponsored Intent Solutions to build tools that let AI coding assistants, such as Claude, use Nixtla’s software directly.',
    description: 'How Intent Solutions built open-source plugins and skills that let AI coding assistants run Nixtla’s forecasting software.',
    challenge: [
      ['AI assistants did not know the software.', 'A developer asking an AI assistant for a forecast got generic code, not Nixtla’s tools used properly.'],
      ['Every developer started from zero.', 'Setting up a forecast the right way took reading and trial and error.'],
    ],
    work: [
      'We worked directly with Nixtla’s CEO on what to build first.',
      'We built plugins and skills that teach AI assistants to run Nixtla’s forecasting tools correctly, from a quick baseline to larger data jobs.',
      'Each one is tested automatically, and the source code is published openly.',
    ],
    results: [
      ['13 plugins and 30 skills', 'released, with more in progress.'],
      ['Most of it built in two months,', 'November and December 2025.'],
      ['Source code published openly,', 'with automated tests on every change.'],
    ],
    source: 'Counted from the public code repository on December 17, 2026. Nixtla’s own use of the tools is not measured here.',
    estimate: {
      lines: [
        ['About $6,500 for every 100 developers.', 'If a ready-made skill saves a developer one hour of reading and trial and error the first time they set up a forecast, 100 developers save 100 hours, at about $65 an hour.'],
        ['For any software company:', 'when AI assistants already know how to use your product, new users get to a working result faster, and fewer of them give up.'],
      ],
      basis: 'Our estimate. The hour saved per developer is our assumption; the hourly rate is the US median software developer wage (BLS, May 2025). Not a measured result.',
      sources: [{ label: 'US Bureau of Labor Statistics: software developer pay', href: 'https://www.bls.gov/ooh/computer-and-information-technology/software-developers.htm' }],
    },
    proof: [
      { label: 'The Nixtla plugins', href: 'https://github.com/jeremylongshore/plugins-nixtla', note: 'The full source, tests and release history, in public. Technical.' },
    ],
    services: ['ai-coding-agent-enablement', 'agentic-engineering'],
  },
  {
    slug: 'sap-transport',
    location: 'Foley, Alabama',
    // Owner confirmed SAP's owner approves naming the company and its numbers (2026-12-17).
    published: true,
    glance: {
      who: 'SAP Transport, Foley, Alabama. A three-truck flatbed trucking company with one person in the office.',
      problem: 'Loads, pay and expenses were spread across paper, texts and phone bills, with no view of cost per mile.',
      did: 'We moved its back office to Microsoft 365, with Claude doing the typing and one workbook for every truck.',
      result: 'Every truck’s numbers in one place, and a known break-even of $2.78 a mile so losing loads get turned down.',
    },
    highlight: 'Every truck’s money and miles in one place, and a known break-even of $2.78 a loaded mile.',
    name: 'SAP Transport',
    industry: 'Flatbed trucking',
    track: 'Small business',
    period: 'Since October 2026',
    card: 'Three-truck flatbed carrier in Foley, Alabama. We moved its back office from paper and texts to Microsoft 365 with Claude. Now every truck has its numbers, and dispatch knows its break-even rate.',
    title: 'SAP Transport: A Trucking Back Office on Microsoft 365 and Claude',
    heading: 'Giving a small trucking company the numbers big carriers have.',
    standfirst: 'SAP Transport is an owner-run flatbed carrier in Foley, Alabama, hauling nationwide with three trucks and one person in the office. Intent Solutions moved its back office from paper, texts and phone bills to Microsoft 365, with Claude doing the typing.',
    description: 'How Intent Solutions moved a three-truck flatbed carrier in Foley, Alabama, to a Claude-powered back office on Microsoft 365, with per-truck books and a known break-even rate.',
    challenge: [
      ['No single place for the numbers.', 'Loads, driver pay and expenses lived in different inboxes, texts and spreadsheets. Pay was worked out by hand.'],
      ['Paperwork everywhere.', 'Rate confirmations, receipts and company documents were scattered, which slows down billing and signing up with new brokers.'],
      ['No view of cost per mile.', 'Trucking margins are thin. Without a budget or a cost-per-mile figure, there is no way to tell a good load from a losing one.'],
    ],
    work: [
      'Built a books site in the company’s own Microsoft 365, with one workbook that tracks revenue, miles and expenses for each truck, monthly folders for the paperwork, and a step-by-step guide a new hire can follow.',
      'Connected Claude to the company’s Microsoft 365, so the office can hand it the paperwork and check what it enters instead of typing it all.',
      'Set up a weekly routine: two 15-minute slots on the office calendar, one for invoices and one for expenses, with a clear owner and reviewer.',
      'Filed paperwork by load and put together the documents brokers ask for, ready to send.',
      'Worked out the dispatch math: cost per mile, a minimum rate and the break-even point, then built a 2027 budget on industry cost benchmarks.',
    ],
    results: [
      ['The weekly routine is running.', 'The office enters loads and expenses itself, with Claude doing the typing, in two 15-minute slots a week.'],
      ['One source of truth', 'for every truck’s revenue, miles and expenses.'],
      ['October, the first month on the new system:', '7 loads and $24,300 gross for the first truck, at $3.04 a mile all-in, tracked per truck.'],
      ['A known break-even of about $2.78 a loaded mile,', 'so dispatch can turn down loads that would lose money.'],
      ['An early warning.', 'The 2027 budget showed a projected shortfall while there is still time to act on it.'],
      ['SAP owns everything.', 'Every account and file is the company’s own, so it can carry on without us.'],
    ],
    source: 'Figures from SAP Transport’s own books, December 2026. The routine is reported by SAP’s office. We leave out driver names and pay.',
    estimate: {
      lines: [
        ['Example: $280 on one load.', 'A 1,000-mile load offered at $2.50 a mile pays $280 less than it costs to run at a $2.78 break-even. Knowing that number turns the load into an easy no.'],
        ['For any small carrier:', 'once each truck’s cost per mile is known, every rate offer can be checked against it before the truck rolls.'],
      ],
      basis: 'An illustration using SAP’s break-even, not a load SAP took. Not a measured result.',
      sources: [],
    },
    proof: [
      { label: 'SAP Transport', href: 'https://sapcarrier.com', note: 'The company’s own website. Its books are private, so the figures above come from its owner.' },
    ],
    services: ['claude-cowork-setup', 'ai-team-setup'],
  },
];

export const customerPath = (slug) => `/customers/${slug}/`;

// Only stories the customer has cleared for public view get a page, a card or a link.
export const publishedCustomers = customers.filter((c) => c.published);
