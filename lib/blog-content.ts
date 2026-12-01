import { blogPosts } from "@/lib/content";

/** URL slugs derived from titles, shared by the list and detail pages. */
export function slugifyTitle(title: string): string {
  return title
    .toLowerCase()
    .replace(/&/g, "and")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

export interface BlogSection {
  heading: string;
  paragraphs: string[];
}

export interface BlogTakeaway {
  postSlug: string;
  points: string[];
}

/**
 * Full article bodies, keyed by slug. Each post: a standfirst plus three
 * headed sections, written in the same plain-language register as the
 * excerpts. Reviewed copy for a real clinic — no invented statistics.
 */
export const postBodies: Record<string, BlogSection[]> = {
  "advanced-knee-replacement-minimally-invasive-techniques": [
    {
      heading: "What “minimally invasive” actually means",
      paragraphs: [
        "In knee replacement, minimally invasive does not mean a smaller operation in principle — it means reaching the same joint through less disruption of the soft tissues around it. Muscle and tendon are eased aside rather than cut through, and the incision is kept as short as the procedure safely allows.",
        "The implant work itself is unchanged: arthritic bone is replaced with the same proven components. What improves is everything the body has to heal afterwards — less bleeding, less swelling and fewer weeks of physiotherapy before the knee behaves like a knee again.",
      ],
    },
    {
      heading: "Who is a good candidate",
      paragraphs: [
        "These approaches suit most patients with end-stage arthritis, but the anatomy decides the final call. Significant deformity, very strong bone stock or previous surgery around the knee can make a traditional approach the wiser choice.",
        "The honest test is not which technique is fashionable — it is which one gives you a stable, well-aligned knee with the least recovery burden. That is decided in the planning, not in the marketing.",
      ],
    },
    {
      heading: "The first year, realistically",
      paragraphs: [
        "Most patients walk with support within a day or two, drive by four to six weeks and forget the knee in ordinary movement by three to six months. A dull awareness of the joint in cold weather or after long days on your feet can persist for a year — that is normal, not failure.",
        "What predicts an excellent result is boringly consistent: good pre-operative strength, a physiotherapy plan you actually follow, and follow-up checks at the intervals your surgeon sets. The operation is half the work; the twelve months after it are the other half.",
      ],
    },
  ],
  "sports-injury-prevention-and-recovery-expert-guidelines": [
    {
      heading: "Prevention is load management",
      paragraphs: [
        "Most sports injuries I see are not accidents — they are load errors. Tissue fails when demand rises faster than capacity: the extra league match, the sudden ten-kilometre week, the pre-season camp after an idle winter. Progressive, graded loading is the cheapest injury prevention there is.",
        "Two sessions a week of strength work for the legs and trunk, a warm-up that raises heart rate and takes joints through their range, and honest sleep — these three beat any gadget or supplement on the market.",
      ],
    },
    {
      heading: "The first 72 hours after injury",
      paragraphs: [
        "For a fresh soft-tissue injury, keep it simple: relative rest, ice for comfort, gentle compression and elevation, and early pain-free movement. Anti-inflammatory tablets are best taken short and early, if at all — they can blunt the very healing response you need.",
        "What you should not do is test the injury repeatedly in the same week. Each tweak re-opens the healing window and turns a two-week problem into a two-month one.",
      ],
    },
    {
      heading: "Returning to sport safely",
      paragraphs: [
        "Return-to-play is a testing decision, not a date on the calendar. Can you hop, cut, decelerate and land on the injured leg with strength and confidence symmetric to the other side? If not, the tissue — or the confidence — is not ready.",
        "Rehabilitation that stops when pain stops is half finished. The last phase, sport-specific speed and landing work, is the part that prevents the next injury.",
      ],
    },
  ],
  "sciatica-or-a-slipped-disc-causes-and-solutions": [
    {
      heading: "What is actually happening",
      paragraphs: [
        "Sciatica is not a diagnosis — it is a symptom: pain travelling from the back or buttock down the leg, usually because a disc is irritating a nerve root. Most discs do not “slip”; the soft core pushes through a weakened outer ring and presses or inflames the nerve beside it.",
        "The reassuring part is the natural history. A large majority of disc-related sciatica settles substantially within six to twelve weeks as the inflammation calms and the body resorbs the displaced material.",
      ],
    },
    {
      heading: "What helps, and what does not",
      paragraphs: [
        "Keeping reasonably active beats strict bed rest, which reliably makes back pain worse. Structured physiotherapy, sensible pain relief for short periods, and time do most of the work. Posture fads and passive gadgets rarely change the outcome.",
        "Red flags change the plan immediately: progressive weakness in the leg or foot, numbness in the saddle area, or loss of bladder and bowel control need urgent assessment the same day.",
      ],
    },
    {
      heading: "When surgery earns its place",
      paragraphs: [
        "An operation is considered when pain fails structured conservative care over six to twelve weeks, or when the nerve is showing objective signs of failing — worsening weakness, not just pain.",
        "Modern micro-discectomy through a small incision relieves leg pain quickly in the right patient. It treats the compression, though — it does not make the spine immortal, so the strengthening work afterwards still matters.",
      ],
    },
  ],
  "walking-again-the-first-12-weeks-after-hip-replacement": [
    {
      heading: "Days 1–14: the ground rules",
      paragraphs: [
        "You will stand and take steps within the first day or two — early walking protects the lungs, the bowel and the mind as much as the hip. A frame or crutches are for balance, not for carrying your weight; put as much load through the hip as comfort allows.",
        "The precautions your team gives you exist to protect the soft tissues while they heal back down. They are temporary, and they are negotiable only with your surgeon, not with a neighbour who had a different operation.",
      ],
    },
    {
      heading: "Weeks 3–8: strength returns",
      paragraphs: [
        "By the third week most people are walking outdoors with a single stick, and the work shifts from protection to strengthening: standing hip work, sit-to-stand, stationary cycling. Sleep on the operated side becomes comfortable somewhere in this window.",
        "Setbacks in this phase are usually swelling and motivation, not the implant. A bad day is not a failed hip; it is a normal Wednesday in recovery.",
      ],
    },
    {
      heading: "Weeks 9–12 and beyond",
      paragraphs: [
        "By twelve weeks the majority walk without a stick, manage stairs leg-over-leg, and return to driving and most daily activity. Impact sports and heavy lifting come later, on your surgeon's advice, and some activities never — the hip is good, not new.",
        "The hips that feel truly normal at a year are the ones whose owners did the unglamorous work: the strengthening, the walks, the follow-ups. Twelve weeks is the milestone; the habit is the prize.",
      ],
    },
  ],
  "acl-tears-in-young-athletes-repair-reconstruct-or-rehabilitate": [
    {
      heading: "First, establish the diagnosis",
      paragraphs: [
        "Not every swollen knee after a twist is an ACL tear, and not every ACL tear needs surgery. Examination by someone who does this weekly, an MRI to confirm and to look at the menisci and cartilage, and an honest conversation about your sport come before any decision.",
        "Age matters in both directions. Growing athletes have open growth plates that shape which reconstruction is safe; adults over forty with quiet lifestyles may never need a new ligament at all.",
      ],
    },
    {
      heading: "The three paths",
      paragraphs: [
        "Rehabilitation alone can succeed for partial tears and for some complete tears in low-pivot sports — and modern “bracing first” protocols give this path a fair chance before anything is cut.",
        "Reconstruction — rebuilding the ligament from your own tendon or a donor graft — remains the standard for complete tears in pivoting athletes. Repair techniques for selected fresh tears at the ligament's bone attachment are a useful newer option, but they are for specific tear patterns, not for every rupture.",
      ],
    },
    {
      heading: "The decision that matters most",
      paragraphs: [
        "Whichever path you take, the outcome is decided by rehabilitation quality: full range of motion early, strength restored to near-symmetric, and months of cutting and landing practice before match play.",
        "Returning too early is the single most common mistake — the graft is strongest after a year, and the record books are full of knees re-ruptured at month seven.",
      ],
    },
  ],
  "physiotherapy-after-surgery-why-it-decides-your-outcome": [
    {
      heading: "The operation sets the ceiling",
      paragraphs: [
        "A well-performed surgery gives you the best possible starting point — alignment, stability, and a joint that can function. But the result you actually live with is set by what happens in the months after, and that is largely physiotherapy.",
        "Muscle is lost astonishingly fast after any operation around a joint, and scar tissue forms whether you move or not. The difference between a stiffness-free knee and a lawyer-friendly one is usually the first six weeks of supervised movement.",
      ],
    },
    {
      heading: "What a good programme looks like",
      paragraphs: [
        "It is progressive and measured: milestones for range of motion, strength and function, with load added only when the current stage is met. It hurts a little, in the useful way, and it is boring in places — that is normal.",
        "It is also specific. Generic printouts do not replace a therapist who checks your gait, your swelling and your confidence, and adjusts the plan when reality disagrees with the template.",
      ],
    },
    {
      heading: "Your side of the bargain",
      paragraphs: [
        "Home exercises are the treatment; the clinic visits are the coaching. Three honest ten-minute sessions a day beat one heroic hour on Sunday.",
        "Track one number — knee straightening, step count, hip flexion — and bring it to every review. Recovery responds to attention, and so does your surgeon's ability to catch a problem early.",
      ],
    },
  ],
  "shoulder-pain-that-wont-settle-rotator-cuff-explained": [
    {
      heading: "What the rotator cuff is — and why it complains",
      paragraphs: [
        "The rotator cuff is four small muscles whose tendons wrap the shoulder joint and keep the ball centred as you lift. It is a stabiliser, not a mover — which is why cuff problems hurt with overhead activity, at night, and reaching behind the back, long before anything “gives way”.",
        "Most cuff pain is tendinopathy or a partial tear from years of ordinary wear, not from a single dramatic injury. Age changes the tendon the way it changes skin; the shoulder simply files a complaint.",
      ],
    },
    {
      heading: "Do you need a scan?",
      paragraphs: [
        "Often not, at first. A good history and examination sort most shoulders into a treatment pathway without an MRI, and early imaging can find age-related tears that were never the source of pain.",
        "Imaging earns its place when pain persists despite three months of the right exercises, when there is real weakness, or when a specific tear is suspected after an injury.",
      ],
    },
    {
      heading: "Treatment that works",
      paragraphs: [
        "Structured physiotherapy resolves the majority of cuff pain — not by “strengthening a torn tendon” magically, but by restoring the shoulder's movement patterns and load tolerance. Injections can calm things enough to begin, but they are a door-opener, not a treatment.",
        "Surgery is reserved for full-thickness tears in healthy tendon, failure of honest conservative care, or the shoulder whose weakness limits daily life. When it is done for the right reasons, it works; when it is done for the image, it often does not.",
      ],
    },
  ],
  "osteoarthritis-of-the-knee-what-actually-helps-before-surgery": [
    {
      heading: "What arthritis is — and is not",
      paragraphs: [
        "Osteoarthritis is wear in the joint's cartilage and underlying bone, seen on every X-ray of every fifty-year-old knee to some degree. The X-ray grade correlates surprisingly poorly with pain — which is why treatment starts with the person, not the picture.",
        "It is not a conveyor belt to an operation. Knees with impressive arthritis can be quiet for years, and mildly worn knees can hurt badly; the drivers are inflammation, load, strength and sleep, not just cartilage thickness.",
      ],
    },
    {
      heading: "The interventions with real evidence",
      paragraphs: [
        "Weight loss is the single most effective treatment for knee arthritis — every kilogram is multiplied several-fold at the knee with each step. Strength training for quadriceps and hip muscles is next: muscle is the joint's suspension.",
        "Walking programmes, cycling, physiotherapy, a walking stick in the opposite hand and sensible footwear all earn their place. Injections can quiet a flare for weeks to months in selected knees; they buy time, they do not buy cartilage.",
      ],
    },
    {
      heading: "When to stop delaying",
      paragraphs: [
        "Surgery is the right conversation when pain limits the life you want despite three to six months of genuine effort at the above — not when the X-ray looks dramatic.",
        "The good news: none of the conservative work is wasted. Strength and weight going into an operation improve its outcome, and if surgery never happens, you kept a life moving.",
      ],
    },
  ],
  "minimally-invasive-spine-surgery-smaller-cuts-faster-recovery": [
    {
      heading: "Smaller is not automatically better",
      paragraphs: [
        "Minimally invasive spine surgery means reaching the spine through muscle-splitting corridors and small incisions instead of stripping muscle off the bone. Done for the right lesion in the right patient, it means less blood loss, less pain and a faster discharge.",
        "Done for the wrong problem, or by the wrong hands, a smaller incision is just a smaller window onto the same mistake. The indication and the surgeon's familiarity with the technique matter more than the word “minimally”.",
      ],
    },
    {
      heading: "Where it shines",
      paragraphs: [
        "Single-level disc excisions, decompressions for stenosis and short fusions in suitable anatomy are the sweet spot. Tubular retractors and image guidance let the surgeon work through corridors barely wider than a thumb.",
        "Many patients go home the same day or the next morning, and walk the same evening. The bandage is small; the relief of leg pain is often immediate.",
      ],
    },
    {
      heading: "Recovery still has rules",
      paragraphs: [
        "Smaller cuts do not repeal biology: the fusion or healing underneath takes the same months it always did, and lifting limits apply while bone consolidates.",
        "Physiotherapy, core strengthening and sensible loading after surgery decide how good the final result is — the incision was never the treatment, the decompression was.",
      ],
    },
  ],
  "fracture-healing-food-smoking-and-the-bones-best-friends": [
    {
      heading: "What bone needs to knit",
      paragraphs: [
        "A healing fracture is a construction site, and the supply line matters: adequate calories, protein for the collagen scaffold, calcium and vitamin D for the mineral. Most Indian diets get enough calcium; vitamin D is the one we are reliably short of.",
        "Protein is the most under-rated nutrient in fracture clinics. Elderly patients eating toast and tea heal slower than the same patients eating dal, eggs, milk and paneer. This is not nutrition fashion; it is the raw material of bone.",
      ],
    },
    {
      heading: "The two great enemies",
      paragraphs: [
        "Smoking is the single worst thing a fracture can face. It constricts the tiny vessels the callus depends on, and its effect on healing — and on fusion surgery in particular — is measurable, dose-dependent and entirely reversible on quitting.",
        "Uncontrolled diabetes and thyroid disease slow healing quietly. If you have them, the fracture clinic will manage them alongside the cast, because the bone cannot out-heal the chemistry.",
      ],
    },
    {
      heading: "Movement, staged properly",
      paragraphs: [
        "Bone knits under sensible load, not in total rest. Your surgeon's staged plan — protected, then progressively loaded — is designed to give the callus the mechanical signal it needs without snapping it.",
        "Follow the plan, eat like it matters, stop smoking, and check the vitamin D. Most “slow-healing” fractures I see are missing one of those four, not a miracle supplement.",
      ],
    },
  ],
  "meniscal-tears-to-repair-or-to-trim": [
    {
      heading: "Two very different tears",
      paragraphs: [
        "The meniscus is the knee's shock absorber, and where it tears decides everything. Tears at the outer rim — the vascular “red zone” — have a blood supply and can genuinely heal when sutured. Tears deep in the inner zone have none, and no suture changes that.",
        "Age matters too. Degenerative tears in a fortysomething knee are a different disease from a twisting injury in a twenty-year-old footballer, and they follow different rules.",
      ],
    },
    {
      heading: "Repair, when it is possible",
      paragraphs: [
        "Repair preserves the meniscus, which is worth fighting for — knees that keep their meniscus age slower. But it demands a compliant patient: the repair is protected from deep squatting and twisting for months while it heals.",
        "Repair also has a real failure rate. Choosing it means accepting a longer, stricter rehabilitation for the chance of keeping living tissue.",
      ],
    },
    {
      heading: "When trimming is the honest answer",
      paragraphs: [
        "For irreparable tears — complex degenerative patterns, torn tissue with no blood supply — a careful partial meniscectomy trims the mechanical snag and relieves catching quickly.",
        "What trimming does not do is cure arthritis, and it removes some cushioning permanently. That is why the degenerative tear that causes no mechanical symptoms is usually treated with physiotherapy first, and often never sees an operating theatre.",
      ],
    },
  ],
  "prp-and-gfc-injections-hype-vs-evidence-in-2026": [
    {
      heading: "What these injections actually are",
      paragraphs: [
        "PRP — platelet-rich plasma — concentrates the platelets from your own blood and injects them where healing or inflammation needs a nudge. GFC (growth factor concentrate) is a newer refinement of the same idea. Both use your own biology; neither adds anything foreign.",
        "The honest summary of the evidence: real but modest. For knee osteoarthritis and some tendon problems, PRP can reduce pain for months in a meaningful share of patients. It is not cartilage regeneration, whatever the brochure says.",
      ],
    },
    {
      heading: "Who benefits",
      paragraphs: [
        "The best responses come in younger patients with mild-to-moderate arthritis, and in chronic tendon problems like tennis elbow where physiotherapy has plateaued. Severe “bone-on-bone” arthritis responds poorly to any injection.",
        "Injections work best as one part of a programme — alongside strength work and load management. A needle dropped into a knee that continues to overload itself is money poured into a bucket with a hole.",
      ],
    },
    {
      heading: "Paying for it with open eyes",
      paragraphs: [
        "These are out-of-pocket treatments, often repeated in courses, and the marketing has run well ahead of the trials. Ask any clinic offering them three questions: what is the evidence for my specific problem, what is the plan if it fails, and what does the full programme cost.",
        "A doctor comfortable saying “this may not help you” is the one you want holding the syringe.",
      ],
    },
  ],
  "frozen-shoulder-why-it-takes-a-year-and-what-shortens-it": [
    {
      heading: "Why it is called frozen",
      paragraphs: [
        "Frozen shoulder — adhesive capsulitis — is the joint capsule inflaming, thickening and contracting until the shoulder moves like a rusted hinge. It classically runs through freezing, frozen and thawing phases over one to three years.",
        "It favours diabetics and thyroid patients, and it can appear after trivial injury or surgery — or from nowhere. It is also spectacularly painful at night, which is the part patients remember.",
      ],
    },
    {
      heading: "Why a year",
      paragraphs: [
        "The capsule is undergoing a genuine biological process — inflammation followed by scarring followed by remodelling — and no tablet switches it off. This is why “it takes a year” is not pessimism; it is the natural history that treatment tries to shorten, not repeal.",
        "The phases cannot be skipped, but they can be steered: pain control and gentle sustained stretching in the freezing phase, more aggressive mobility work as it thaws.",
      ],
    },
    {
      heading: "What genuinely shortens it",
      paragraphs: [
        "Early diagnosis matters most — frozen shoulder misdiagnosed as rotator cuff pain gets exercises that inflame it further. Steroid injections early in the freezing phase can blunt the pain enough to keep you moving.",
        "Hydrodilatation or a short manipulation under anaesthesia, and in stubborn cases arthroscopic release, can buy back months of stiffness — best considered in the frozen phase when physiotherapy has honestly plateaued.",
      ],
    },
  ],
};

export interface BlogPostFull {
  slug: string;
  title: string;
  excerpt: string;
  category: string;
  date: string;
  image: string;
  readTime: string;
  sections: BlogSection[];
}

/** All posts enriched with slug + body, list order preserved. */
export const blogPostsFull: BlogPostFull[] = blogPosts.map((post) => {
  const slug = slugifyTitle(post.title);
  return {
    ...post,
    slug,
    sections:
      postBodies[slug] ??
      [{ heading: "Overview", paragraphs: [post.excerpt] }],
  };
});

export function getBlogPost(slug: string): BlogPostFull | undefined {
  return blogPostsFull.find((post) => post.slug === slug);
}

/** Related posts: same category first, then recency. */
export function getRelatedPosts(slug: string, count = 3): BlogPostFull[] {
  const current = getBlogPost(slug);
  if (!current) return blogPostsFull.slice(0, count);
  const sameCategory = blogPostsFull.filter(
    (p) => p.slug !== slug && p.category === current.category,
  );
  const others = blogPostsFull.filter(
    (p) => p.slug !== slug && p.category !== current.category,
  );
  return [...sameCategory, ...others].slice(0, count);
}
