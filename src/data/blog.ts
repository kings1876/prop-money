import { BlogPost } from '../types';

// Blog posts. Keyword targets (primary / supporting / body-only) live in src/data/keywords.ts
// (BLOG_KEYWORDS) and are enforced by scripts/seo-check.ts. Inline links use [anchor](/path).
// Images live in public/blog (WebP + AVIF, 1600x900) with 1200x630 social cards in public/blog/og;
// sources and licences are recorded in docs/blog-images.md.
export const BLOG_POSTS: BlogPost[] = [
  {
    id: 'post-rba-legal-guide',
    slug: 'legal-guide-prop-money-australia-rba-compliance',
    title: 'Is Prop Money Legal in Australia? The Complete Guide for Productions',
    excerpt: `Yes, when it is made and used as a prop. What the Crimes (Currency) Act 1981 and RBA guidance mean for film, theatre and training, how legal prop notes differ from real money, and a safe-handling checklist for set.`,
    image: 'prop-money-legal-australia-parliament-house',
    imageAlt: 'Parliament House in Canberra, where the Commonwealth laws that decide whether prop money is legal in Australia are made',
    author: 'Australia Prop Money',
    authorRole: 'Production & Compliance Desk',
    date: '14 May 2026',
    updated: '8 December 2026',
    category: 'Legal & Compliance',
    blocks: [
      { type: 'p', text: `Yes, prop money is legal in Australia when it is made and used as a prop: clearly marked as not legal tender, visibly different from real banknotes, and never spent or passed off as cash. What turns a prop into a crime is how it looks up close and what someone does with it, not owning a marked stack for a shoot.` },
      { type: 'p', text: `This guide is for producers, prop masters, theatre companies and trainers who need cash on set or in a classroom and want to stay on the right side of Commonwealth law. It explains what the law covers, how legal prop notes differ from the real thing, when prop money becomes illegal, and how to handle it safely from delivery to wrap.` },
      { type: 'h2', text: 'Is prop money legal in Australia? The short answer' },
      { type: 'p', text: `Buying, owning and using prop money for a film, TV show, music video, stage production, photo shoot or training course is legal. Australian law targets counterfeit money: notes made, or used, so that someone takes them as genuine. A legitimate prop is built to do the opposite. It reads as cash at camera or stage distance, but anyone holding one can see immediately that it is not money.` },
      { type: 'p', text: `So the useful question is not "is prop money illegal?" but "is this particular prop clearly a prop, and am I using it as one?" If both answers are yes, you are in safe territory.` },
      { type: 'h2', text: 'What the Crimes (Currency) Act 1981 covers' },
      { type: 'p', text: `The Crimes (Currency) Act 1981 is the Commonwealth law that deals with counterfeit money. Its offences centre on:` },
      { type: 'ul', items: [
        'making counterfeit money',
        'uttering (passing or trying to spend) counterfeit money',
        'buying, selling or possessing counterfeit money',
        'making or issuing articles that resemble current money closely enough to be mistaken for it'
      ] },
      { type: 'p', text: `The common thread is deception. The law is aimed at notes that could pass as real, and at people who try to use them that way. A prop note that is undersized, printed on one side and branded "PROP COPY" across its face is designed so that it cannot be mistaken for currency by anyone who handles it.` },
      { type: 'img', src: 'prop-money-law-australia-scales-of-justice', alt: 'Scales of justice statue and gavel on an open law book, representing the Australian law on prop money', caption: 'Australian law targets notes that can pass as real. Legitimate props are made so they cannot.' },
      { type: 'h2', text: 'Is it illegal to have prop money?' },
      { type: 'p', text: `No. It is not illegal to have prop money that is clearly marked and made as a prop. Productions keep it in their prop stores, schools keep it for lessons and training providers keep it in their kits. The things that matter are whether the notes could be mistaken for genuine currency, and what you do with them.` },
      { type: 'p', text: `Problems start when a "prop" is really a copy of a real banknote: full size, double-sided, carrying no clear marking, or having had its marking cut or covered. Those are not props in any meaningful sense, and we do not make or sell them.` },
      { type: 'h2', text: 'Prop money vs real money: how legal prop notes differ' },
      { type: 'p', text: `Every note we supply is built around the same visible differences, so that it works on camera without ever passing as cash in the hand:` },
      { type: 'ul', items: [
        'Scale: notes are printed at 75% of the size of a real banknote, so they read correctly on camera but are obviously small in the hand.',
        'One-sided print: the reverse is blank. Fan a stack and it shows immediately.',
        'Marking: "PROP COPY - NOT LEGAL TENDER" is printed large across the face of every note, not hidden in a corner.',
        'Original artwork: our Australian designs use an original Sydney Harbour scene, not a copy of a current banknote design.',
        'No security features: no clear windows, holograms, raised print or other features from genuine notes.',
        'Material: synthetic polymer paper with a matte finish, chosen for handling and camera work, not to imitate real polymer notes.'
      ] },
      { type: 'p', text: `You can see these markings on every product page, for example the [$100 AUD prop money stack](/product/100-aud-prop-stack-10000), and across our full range of [Australian prop money](/shop/australian-dollars).` },
      { type: 'products', heading: 'Marked, one-sided Australian prop notes', slugs: ['100-aud-prop-stack-10000', '50-aud-prop-stack-5000', '20-aud-prop-stack-2000'] },
      { type: 'h2', text: 'What the RBA says about reproducing banknotes' },
      { type: 'p', text: `The Reserve Bank of Australia issues Australia's banknotes and publishes guidance on reproducing them. That guidance covers things like the size of a reproduction, printing on one side only, and making it clear that an image is not genuine. Read the RBA's current guidance before you print anything yourself, such as posters, packaging or on-screen graphics that show real notes. If a production needs something outside it, the RBA can consider written requests.` },
      { type: 'p', text: `Buying ready-made prop notes removes most of that work, because the size, one-sided print and marking are already built in. You can read how we approach this on our [prop money compliance page](/compliance).` },
      { type: 'h2', text: 'When prop money becomes illegal' },
      { type: 'p', text: `Prop money becomes a legal problem the moment it is used to deceive. That includes:` },
      { type: 'ul', items: [
        'trying to spend it, or handing it to anyone who might think it is real',
        'using it in a scam, prank or "flash" photo intended to mislead people about real money',
        'cutting off, covering or editing out the marking on the physical notes',
        'leaving loose notes in public places where they could be picked up and misused'
      ] },
      { type: 'p', text: `If you have searched "what happens if caught with fake money", the answer in Australia is serious. Trying to pass prop money as cash can lead to criminal charges, including currency and fraud offences that carry heavy fines and prison terms. The rule is simple: prop money stays on set, on stage or in the classroom.` },
      { type: 'img', src: 'is-prop-money-illegal-gavel', alt: 'Judge’s gavel on a dark desk, a reminder that prop money is illegal to spend or pass as real cash', caption: 'Using prop money to deceive anyone is where legal trouble starts.' },
      { type: 'h2', text: 'Safe handling on set: a checklist for productions' },
      { type: 'ul', items: [
        'Store prop money in a labelled, closed case with the production name on it.',
        'Keep a prop register: count stacks out at call time and back in at wrap.',
        'Brief cast and extras that the notes are props and must be handed back after every take.',
        'For public locations, include cash scenes in your location agreement and permit, and tell the location manager and local police where needed so a scene is not mistaken for a real incident.',
        'Transport notes with your call sheet or production paperwork.',
        'Return damaged notes to the prop store for disposal; never throw loose notes in public bins.'
      ] },
      { type: 'p', text: `Planning the cash shots themselves? Our guide to [staging cash stacks on camera](/blog/how-directors-stage-million-dollar-cash-stacks-camera) covers note counts, lighting and continuity.` },
      { type: 'quote', heading: 'Get a free quote for your production', text: 'Tell us the scene, the currency and roughly how much cash needs to be on screen. We will send a stack plan and a quote, with production invoicing available.' },
      { type: 'callout', text: 'This guide is general information for productions in Australia, not legal advice. For a specific situation, speak to a lawyer or check the current Reserve Bank of Australia guidance on reproducing banknotes.' }
    ],
    faqs: [
      { q: 'Is it legal to buy prop money online in Australia?', a: 'Yes. Buying prop money online in Australia is legal when the notes are made as props: undersized, one-sided and clearly marked as not legal tender, as all of ours are. You must still use them only as props and never try to spend them.' },
      { q: 'Do I need permission to use prop money in a film?', a: 'You do not need special permission to use clearly marked prop money in a film or stage production. You will still need the usual location permits for public filming. If you plan to reproduce real banknote designs yourself, check the Reserve Bank of Australia guidance first.' },
      { q: 'Can I use prop money in a public place?', a: 'Yes, as part of a permitted shoot or performance. Include the cash scene in your location permit, tell the location manager, keep the notes under supervision, and collect every note after each take so none are left behind.' },
      { q: 'Is prop money in US dollars or euros legal in Australia?', a: 'Yes. The same principles apply to our US dollar, euro, British pound and Canadian dollar prop notes: undersized, one-sided and marked PROP COPY. They are sold for film, theatre and training use only.' }
    ]
  },
  {
    id: 'post-music-video-lighting-staging',
    slug: 'how-directors-stage-million-dollar-cash-stacks-camera',
    title: 'How Directors Stage $1,000,000 Cash Stacks on Camera',
    excerpt: `A practical guide to prop money for films: how many notes a $1,000,000 scene really needs, full stacks vs layering, lighting notes without glare, money guns, and keeping cash continuity between takes.`,
    image: 'prop-money-for-films-soundstage-crew',
    imageAlt: 'Film crew lighting a soundstage set, the kind of shoot where prop money for films is staged',
    author: 'Australia Prop Money',
    authorRole: 'Production Desk',
    date: '28 April 2026',
    updated: '8 December 2026',
    category: 'Cinematography & Staging',
    blocks: [
      { type: 'p', text: `Prop money for films works on camera when three things line up: enough notes for the frame, the right stack format, and lighting that shows the cash without showing what the lens should not see. Get those right and a modest prop budget can put a convincing $1,000,000 on screen.` },
      { type: 'p', text: `This is how productions plan cash scenes, from a single wallet insert to a briefcase hero shot, using marked, one-sided prop notes. As with all realistic movie props, the aim is simple: the audience believes it, and the crew never has to worry about it.` },
      { type: 'h2', text: 'How much prop money do you need for a $1,000,000 scene?' },
      { type: 'p', text: `Start with the maths. A stack of money prop is 100 notes. In $100 notes that is $10,000 a stack, so $1,000,000 is 100 stacks, or 10,000 notes. Very few productions need all of that fully printed, because the camera only ever sees the top layer and the edges.` },
      { type: 'ul', items: [
        'Wallet, till or envelope shot: 10 to 30 loose notes.',
        'Counting or poker scene: 1 to 3 full stacks that actors can fan and handle.',
        'Briefcase or duffel bag: 20 to 50 visible stacks, lifted on a riser so the case looks full.',
        'Vault, safe or heist table: several hundred stacks, with full stacks at the front and edges and layered bulk behind.'
      ] },
      { type: 'p', text: `For a fully printed $1,000,000 in $100 notes, ten [10x Vault Bricks](/product/100-aud-prop-stack-10000) (1,000 notes each) give you 100 real-looking stacks. Most briefcase shots need far less: a front layer of full stacks over a riser reads exactly the same on a 35mm lens.` },
      { type: 'h2', text: 'Choosing a stack of money prop: full print vs layering' },
      { type: 'p', text: `Full-print stacks are 100 individually printed notes, the classic motion picture money prop. Use them anywhere an actor touches, counts, fans or throws money, and for any close-up. Layering means using full stacks on the visible surfaces and building depth underneath with risers, boxes or packing, so you buy fewer notes for the same on-screen volume.` },
      { type: 'p', text: `A good rule: full print in hands and inserts, layering in wide shots and set dressing. If you need extra filler-style stacks for bags and bricks, ask in a quote request and we will tell you what we can supply.` },
      { type: 'h2', text: 'Lighting prop notes without glare or hotspots' },
      { type: 'p', text: `Glossy notes can flare under hard light and blow out on camera. Our notes have a matte finish to keep reflections down, but lighting still decides how real the cash looks:` },
      { type: 'ul', items: [
        'Key from the side, not straight on, so the print texture shows and the surface does not mirror the light.',
        'Diffuse hard sources and flag spill off tables and briefcase lids.',
        'A polarising filter helps when notes sit on glass, lacquer or a casino table.',
        'Avoid backlighting a single note. Light through paper flattens the print and shows the blank reverse.'
      ] },
      { type: 'img', src: 'film-cash-scene-camera-lighting', alt: 'Cinema camera on a tripod in coloured stage light, lighting a film cash scene with prop money', caption: 'Side light and diffusion keep prop notes reading as real cash on camera.' },
      { type: 'h2', text: 'Camera distance, lenses and the PROP COPY marking' },
      { type: 'p', text: `Every note carries a large "PROP COPY - NOT LEGAL TENDER" marking. At normal coverage distances it reads as part of the print. For macro inserts, plan the shot: angle the stack so you see edges and straps, keep fanned notes moving, and frame hands to the side of the marking. Remember that the reverse is blank. Fan notes face-up and keep tossed cash moving fast so the blank sides do not linger in frame.` },
      { type: 'p', text: `Some productions treat very tight inserts in post-production. The physical notes always stay marked. Never cut, cover or alter the marking on the props themselves (our [legal guide to prop money in Australia](/blog/legal-guide-prop-money-australia-rba-compliance) explains why).` },
      { type: 'h2', text: 'Money guns and cash cannons' },
      { type: 'p', text: `A money gun or cash cannon scene eats notes fast and needs paper that feeds cleanly. Run a test before the shoot day: unband the stack, fan it to break any static, load it flat and run a full magazine. Low denominations, such as our [$1 USD prop bills](/product/1-usd-prop-stack-100), are the usual choice for "make it rain" scenes because volume matters more than value. Shoot at a high frame rate with a fast shutter, around 1/500s, for crisp falling notes in slow motion.` },
      { type: 'img', src: 'prop-money-stack-studio-lighting-setup', alt: 'Studio lighting setup with softboxes and a white cyclorama, ready for a prop money stack product shot', caption: 'A white cyc and softboxes make an easy base for cash inserts and product shots.' },
      { type: 'h2', text: 'Cash continuity between takes' },
      { type: 'ul', items: [
        'Photograph the cash layout after the first good take, from camera position.',
        'Count stacks back into the case at the end of every set-up.',
        'Keep spare stacks for any that get creased, stepped on or soaked.',
        'Log which denomination and how many stacks appear in each scene so reshoots match.'
      ] },
      { type: 'h2', text: 'Choosing a currency for film cash scenes' },
      { type: 'p', text: `Match the currency to where the story is set, not where you shoot. Australian scenes use [Australian prop money](/shop/australian-dollars). An American-set heist needs [US dollar prop money](/shop/us-dollars), and European or UK stories call for [euro prop notes](/shop/euro) or [British pound prop money](/shop/british-pounds). Keep denominations realistic: crime and casino scenes skew to the largest notes, while everyday transactions use small ones.` },
      { type: 'products', heading: 'Popular stacks for film cash scenes', slugs: ['100-aud-prop-stack-10000', '100-usd-blue-ribbon-prop-stack', '1-usd-prop-stack-100'] },
      { type: 'p', text: `Working on a tight budget? See our guide to the [best prop money for indie productions](/blog/hollywood-secrets-stretching-prop-money-budget) for ways to cut the note count without losing the shot.` },
      { type: 'quote', heading: 'Get a free stack plan and quote', text: 'Send us your scene list and the cash each shot needs. We will work out the note count, suggest where layering saves money, and quote it, with production invoicing available.' }
    ],
    faqs: [
      { q: 'How many notes are in a $10,000 prop money stack?', a: 'A $10,000 prop money stack is 100 notes of $100, strapped with a printed band. One hundred stacks, or 10,000 notes, make $1,000,000, although most productions show that amount using full stacks on top and layering underneath.' },
      { q: 'Will prop money look real on camera?', a: 'Yes. Our notes are designed to read as real cash at normal shooting distances, with a matte finish to control glare. Up close they are clearly props: 75% scale, one-sided and marked PROP COPY, so plan extreme close-ups with care.' },
      { q: 'How fast can prop money be delivered to set?', a: 'Orders placed before 2:00 PM AEST on business days are dispatched the same day with tracked shipping. Metro areas usually receive them in 1 to 2 business days, and regional areas in 2 to 4.' },
      { q: 'Can I return unused prop money after the shoot?', a: 'No. Prop money that has been opened or used on set cannot be returned for change of mind, so confirm your note count before you order. You can cancel for a full refund before dispatch, and anything damaged in transit is replaced free. See our refund policy for details.' }
    ]
  },
  {
    id: 'post-hollywood-budget-strategies',
    slug: 'hollywood-secrets-stretching-prop-money-budget',
    title: 'Best Prop Money for Indie Films on a Budget',
    excerpt: `How to choose the best prop money for an indie film or stage show: what it should cost, where full-print stacks matter, when blank filler makes sense, and seven ways to stretch a small art department budget.`,
    image: 'best-prop-money-indie-film-slate',
    imageAlt: 'Clapperboard held up on an outdoor indie film shoot, where the best prop money has to fit a small budget',
    author: 'Australia Prop Money',
    authorRole: 'Production Desk',
    date: '12 March 2026',
    updated: '8 December 2026',
    category: 'Indie Production Budgeting',
    blocks: [
      { type: 'p', text: `The best prop money for an indie production is the stack that reads as cash on your lens at a price your budget can carry: full-print notes wherever hands and close-ups touch the money, and cheaper layering everywhere else. Spend on what the camera sees and save on everything it does not.` },
      { type: 'p', text: `Here is how to judge quality, what you should expect to pay, and how short films, student projects and theatre companies get big-money scenes out of small budgets.` },
      { type: 'h2', text: 'What makes the best prop money to buy?' },
      { type: 'ul', items: [
        'It is clearly marked as a prop: undersized, one-sided and printed with a visible not-legal-tender marking. Anything else is a legal risk.',
        'It reads correctly on camera: believable colours and proportions, consistent across every stack.',
        'It has a matte finish, so it does not flare under set lights.',
        'Straps and bands look like the real thing, because the bands are often what the camera sees first.',
        'You can buy it by denomination and in volume, and it arrives in time for your shoot.'
      ] },
      { type: 'p', text: `Our notes are built to that list: 75% scale, one-sided, marked PROP COPY, matte, and strapped 100 to a band. Browse every denomination in the [prop money shop](/shop).` },
      { type: 'h2', text: 'How much should prop money cost?' },
      { type: 'p', text: `Prop money is priced per pack, and the price per note drops as you buy more. Every denomination uses the same rates, and the minimum order is $250 before shipping:` },
      { type: 'ul', items: [
        'Single stack, 100 notes: $39 (39c a note)',
        'Double stack, 200 notes: $69',
        '5x pack, 500 notes: $149',
        '10x brick, 1,000 notes: $249 (about 25c a note)'
      ] },
      { type: 'p', text: `With a $250 minimum, the best-value way to buy is in bulk: a 10x brick in your hero denomination plus a few single stacks of smaller notes covers most short films, with spares for reshoots. A feature with a heist or briefcase scene usually adds a second brick. Every order ships free with tracking.` },
      { type: 'img', src: 'indie-film-props-budget-film-reels', alt: 'Film reels and loose film strips on a white table, a reminder that indie film props need to fit the budget', caption: 'Spend the prop budget where the camera looks.' },
      { type: 'h2', text: 'Prop money cheap vs cheap-looking' },
      { type: 'p', text: `"Prop money cheap" should mean a low price per note, not notes that look like toys. Play money from a toy shop is the wrong size and colour, and it reads as fake from across the room. Home-printed copies are worse: they look flat on camera and can put you on the wrong side of the law. Our [legal guide](/blog/legal-guide-prop-money-australia-rba-compliance) explains why.` },
      { type: 'h2', text: 'Blank filler prop money: when it makes sense' },
      { type: 'p', text: `Blank filler prop money is a layering technique: printed notes on the top and bottom of a stack, with plain filler paper in between. It gives the thickness of a full stack for a fraction of the print, which makes it ideal for duffel bags, bricks in a safe, or cash stacked in the background. It cannot be fanned or counted on camera, so never use it in an actor's hands. If you want filler-style stacks, mention it in a quote request and we will tell you what we can supply.` },
      { type: 'h2', text: 'Seven ways to stretch your prop money budget' },
      { type: 'ul', items: [
        'Pick one hero denomination. Buying volume in one note gets the best rate.',
        'Build depth with risers, boxes or foam under a single layer of full stacks.',
        'Reuse cash across scenes by re-banding and re-stacking between set-ups.',
        'Mix in a few lower-denomination stacks for realism in everyday scenes.',
        'Photograph your layouts so you never need extra notes for continuity.',
        'Order everything in one shipment: the $250 minimum includes free tracked shipping, so a single bulk order costs less than several small ones.',
        'Store notes flat in a closed case so they last for the next production.'
      ] },
      { type: 'img', src: 'theatre-prop-money-stage-set', alt: 'Theatre stage set with chairs and a table under blue spotlights, where theatre stage props like prop money must read from the back row', caption: 'On stage, prop money only has to read from the audience.' },
      { type: 'h2', text: 'Indie film props for theatre and stage' },
      { type: 'p', text: `Theatre stage props work at a distance. The audience may be ten or more metres away, so you can often use lower denominations, fewer notes and simple layering. A single stack can play a full wad in an actor's hand. Choose notes with strong colour so they read under stage lighting, and keep a spare stack in the prompt corner for any that end up in the stalls.` },
      { type: 'h2', text: 'Which currency and denomination should you buy?' },
      { type: 'p', text: `When you buy movie prop money, start with the currency your story is set in. Choose from [Australian prop money](/shop/australian-dollars), [US dollar prop bills](/shop/us-dollars), [euro prop notes](/shop/euro), [British pound prop money](/shop/british-pounds) and [Canadian prop money](/shop/canadian-dollars). If the script mentions an amount, work backwards: $50,000 in $50 notes is 1,000 notes, a single 10x brick.` },
      { type: 'products', heading: 'Best-value stacks for indie productions', slugs: ['50-aud-prop-stack-5000', '20-usd-prop-stack-2000', '50-eur-prop-stack-5000'] },
      { type: 'p', text: `Ready to shoot? Our guide to [staging cash stacks on camera](/blog/how-directors-stage-million-dollar-cash-stacks-camera) covers lighting and continuity.` },
      { type: 'quote', heading: 'Tell us your budget and get a free quote', text: 'Share your scenes, currency and budget. We will suggest the cheapest stack plan that still looks right on camera, and quote it, with invoicing available for production companies.' }
    ],
    faqs: [
      { q: 'What is the cheapest way to fill a briefcase with prop money?', a: 'The cheapest way to fill a briefcase is to place a riser or foam block inside and cover it with a single layer of full-print stacks. The camera sees a full case, but you only buy the notes on show, often 20 to 30 stacks instead of 100.' },
      { q: 'Do you offer bulk discounts on prop money?', a: 'Yes. The price per note drops with pack size, from 39c in a single stack to about 25c in a 1,000-note brick. The minimum order is $250 and every order ships free. For larger orders, request a free quote and we will price the whole production.' },
      { q: 'Can prop money be reused on another production?', a: 'Yes. Kept flat in a closed case, prop notes can be re-banded and reused across many shoots. Replace any notes that get creased, wet or torn so they do not stand out on camera.' },
      { q: 'How long does prop money take to arrive?', a: 'Orders placed before 2:00 PM AEST on business days are dispatched the same day. Metro areas usually receive them in 1 to 2 business days, and regional areas and WA/NT in 2 to 4.' }
    ]
  },
  {
    id: 'post-polymer-training',
    slug: 'why-security-academies-use-polymer-prop-currency',
    title: 'Why Banks and Security Academies Train with Polymer Prop Money',
    excerpt: `How trainers use polymer prop money for cash-handling, teller, retail and security courses: why it beats real cash in the classroom, the drills it suits, play money vs prop money, and how to put together a training kit.`,
    image: 'polymer-prop-money-training-workshop',
    imageAlt: 'Trainer presenting to staff around a boardroom table, a cash-handling course that could use polymer prop money',
    author: 'Australia Prop Money',
    authorRole: 'Training & Education Desk',
    date: '19 February 2026',
    updated: '8 December 2026',
    category: 'Training & Education',
    blocks: [
      { type: 'p', text: `Polymer prop money gives trainers a realistic, durable stand-in for cash. The notes count, stack, band and handle like the real thing in a classroom, without real money on the table and without the security, insurance and audit headaches that come with it.` },
      { type: 'p', text: `This guide covers why training teams use prop notes, the drills they suit, where they stop being useful, and how to build a kit for a class.` },
      { type: 'h2', text: 'Why trainers use prop money instead of real cash' },
      { type: 'ul', items: [
        'No financial risk: a dropped, lost or miscounted note costs cents, not dollars.',
        'No security overhead: no safe, no two-person counts and no cash reconciliation after class.',
        'Realistic repetition: trainees can count, band and hand over the same notes hundreds of times.',
        'Clear separation: notes are marked PROP COPY, so training cash can never get mixed into a real till.'
      ] },
      { type: 'h2', text: 'Who uses prop money for training' },
      { type: 'ul', items: [
        'Banks and credit unions running teller and branch onboarding.',
        'Retail and hospitality teams teaching till floats, change-giving and end-of-shift counts.',
        'Security and cash-in-transit courses practising bag handling, drop safes and pickup procedures.',
        'Casino cage and club cashier training.',
        'Event, festival and fundraising volunteers who will run a cash tent.',
        'Schools teaching financial literacy, business studies and market days.'
      ] },
      { type: 'img', src: 'prop-money-security-training-officer', alt: 'Security officer in a white SECURITY shirt on an escalator, the kind of role that trains with prop money for training', caption: 'Security and cash-in-transit courses practise procedures with prop cash, not real money.' },
      { type: 'h2', text: 'Cash handling training money: drills that work' },
      { type: 'ul', items: [
        'Counting by denomination: 100-note stacks teach trainees to recognise a full strap by sight and by thickness.',
        'Strapping and banding: re-band loose notes into 100s and record counts on a tally sheet.',
        'Float set-up and reconciliation: issue a float, run mock sales, then balance the till at close.',
        'Change-giving under pressure: timed transactions with a queue of "customers".',
        'Cash-in-transit procedures: bag sealing, handover paperwork and two-person rules, practised with realistic volume.',
        'Robbery-response role-play: staff rehearse the compliant, safe response with props instead of real money.'
      ] },
      { type: 'h2', text: 'Why polymer prop money suits the classroom' },
      { type: 'p', text: `Training notes get handled far more than film props. Ours are printed on 120gsm synthetic polymer paper with a matte finish. It stands up to repeated counting, does not go soft at the edges as quickly as standard paper, and can be wiped clean between groups. Every note is one-sided, 75% scale and marked "PROP COPY - NOT LEGAL TENDER", which keeps training cash clearly separate from the real thing.` },
      { type: 'h2', text: 'Bank teller training notes: what they can and cannot teach' },
      { type: 'p', text: `Bank teller training notes are ideal for teaching speed, accuracy, procedure and customer handling. They are not a tool for teaching people to authenticate banknotes. Our notes deliberately carry none of the security features of real currency. For authentication training, use the Reserve Bank of Australia's own banknote education resources, which are built for that job.` },
      { type: 'img', src: 'cash-handling-training-room', alt: 'Bright training room with tables, chairs and whiteboards set up for a cash handling training session', caption: 'A simple room setup for till-float and counting drills.' },
      { type: 'h2', text: 'Play money vs prop money for classrooms' },
      { type: 'p', text: `Play money from a toy or discount store is fine for young children. It is small, brightly coloured and clearly a toy. Older students and adult learners get more from prop notes that look and stack like real cash, so counting and change-giving feel real. If you are buying Australian play money in bulk for a business studies class, market day or financial literacy unit, [Australian prop money](/shop/australian-dollars) in mixed denominations gives a more realistic experience. Keep notes counted in and out like any other class set.` },
      { type: 'h2', text: 'Building a cash training kit' },
      { type: 'p', text: `A typical till-training kit uses the four Australian denominations:` },
      { type: 'ul', items: [
        '[$10 AUD prop notes](/product/10-aud-prop-stack-1000), double stack (200 notes): $69',
        '[$20 AUD prop notes](/product/20-aud-prop-stack-2000), double stack (200 notes): $69',
        '[$50 AUD prop notes](/product/50-aud-prop-stack-5000), double stack (200 notes): $69',
        '$100 AUD prop notes, double stack (200 notes): $69'
      ] },
      { type: 'p', text: `That is 800 notes, enough for a class of ten to run floats and transactions, for $276 with free shipping, just over the $250 minimum order. Larger academies usually order 5x packs per denomination. Organisations can pay by bank transfer, PayID or Osko, or in crypto for 5% off.` },
      { type: 'products', heading: 'Australian notes for training kits', slugs: ['10-aud-prop-stack-1000', '20-aud-prop-stack-2000', '50-aud-prop-stack-5000'] },
      { type: 'p', text: `Using prop money outside a classroom, for example in a filmed training video? Read our guide to [whether prop money is legal in Australia](/blog/legal-guide-prop-money-australia-rba-compliance) first.` },
      { type: 'quote', heading: 'Training organisation? Get a free quote for class sets', text: 'Tell us how many trainees, which denominations and how often you run courses. We will quote class sets and repeat orders, with invoices for schools, registered training organisations and businesses.' }
    ],
    faqs: [
      { q: 'Is it legal to use prop money for training in Australia?', a: 'Yes. Using clearly marked, one-sided prop money for cash-handling, retail, security or classroom training is legal. Keep the notes under supervision, collect them after each session, and never let training cash leave the room.' },
      { q: 'Can prop money be used to teach how to spot counterfeit notes?', a: 'No. Our prop notes deliberately carry none of the security features of real banknotes, so they cannot teach note authentication. For that, use the Reserve Bank of Australia’s banknote education resources.' },
      { q: 'Do you supply invoices to schools and training organisations?', a: 'Yes. Organisations can choose the invoice option at checkout and pay by EFT before dispatch. For repeat or larger orders, request a free quote and we will set it up for you.' },
      { q: 'How durable is polymer prop money for repeated training?', a: 'Our notes are printed on 120gsm synthetic polymer paper with a matte finish. They hold up to repeated counting and banding, and can be wiped clean between groups. Replace any notes that get torn or creased.' }
    ]
  }
];

// Guides linked from each currency category page ("Learn more" links, WebForge hub-and-spoke).
export const CATEGORY_GUIDES: Record<string, string[]> = {
  'Australian Dollars': ['legal-guide-prop-money-australia-rba-compliance', 'why-security-academies-use-polymer-prop-currency'],
  'US Dollars': ['how-directors-stage-million-dollar-cash-stacks-camera', 'hollywood-secrets-stretching-prop-money-budget'],
  Euro: ['hollywood-secrets-stretching-prop-money-budget', 'how-directors-stage-million-dollar-cash-stacks-camera'],
  'British Pounds': ['hollywood-secrets-stretching-prop-money-budget', 'legal-guide-prop-money-australia-rba-compliance'],
  'Canadian Dollars': ['hollywood-secrets-stretching-prop-money-budget', 'how-directors-stage-million-dollar-cash-stacks-camera'],
  'All Currencies': ['legal-guide-prop-money-australia-rba-compliance', 'hollywood-secrets-stretching-prop-money-budget']
};
