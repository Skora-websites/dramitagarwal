export const clinic = {
  name: "Noida Orthopaedic Clinic",
  doctor: "Dr. Amit Aggrawal",
  credentials: "M.B.B.S, M.S (Orthopaedic Surgeon)",
  phone: "+91 965 408 5326",
  phoneHref: "tel:+919654085326",
  whatsapp: "919654085326",
  email: "dramitaggrawal@gmail.com",
  address: "Ground Floor, B2, Sector 26, Noida, Uttar Pradesh 201301",
  hours: "Monday – Saturday · 9:00 am – 10:00 pm",
  maps: "https://g.co/kgs/uKUKSGM",
  socials: [
    { label: "Instagram", href: "https://www.instagram.com/dramitaggrawal/" },
    { label: "Facebook", href: "https://www.facebook.com/noidaorthopediccenter" },
    { label: "YouTube", href: "https://www.youtube.com/@noidaorthopaediccenter" },
  ],
};

export const stats = [
  { value: "18+", label: "Years of orthopaedic experience" },
  { value: "2", label: "Gold medals — MBBS & MS (Ortho)" },
  { value: "2", label: "Fellowships in arthroplasty & arthroscopy" },
  { value: "3", label: "Joints replaced — hip, knee & shoulder" },
];

export type Specialty = {
  n: string;
  title: string;
  blurb: string;
  care: string[];
  image: string;
};

export const specialties: Specialty[] = [
  {
    n: "01",
    title: "Joint Replacement",
    blurb:
      "Hip, knee and shoulder replacement using modern implant systems and tissue-sparing approaches, with a structured rehabilitation plan that begins from day one.",
    care: [
      "Total knee replacement",
      "Hip replacement",
      "Shoulder replacement",
      "Implant selection",
      "Post-operative rehabilitation",
    ],
    image: "/images/stock/or-surgery-closeup.jpg",
  },
  {
    n: "02",
    title: "Spine Surgery",
    blurb:
      "Care for disc disease, spinal instability and nerve compression — from conservative management through minimally invasive procedures and spinal fusions.",
    care: [
      "Slip disc & sciatica",
      "Minimally invasive spine surgery",
      "Spinal fusion",
      "Nerve decompression",
      "Post-operative recovery",
    ],
    image: "/images/stock/mri-radiologist.jpg",
  },
  {
    n: "03",
    title: "Sports Injury",
    blurb:
      "ACL tears, rotator cuff injuries, meniscal tears and shoulder instability — treated with a return-to-play mindset and a clear milestones-based recovery.",
    care: [
      "ACL reconstruction",
      "Meniscal repair",
      "Rotator cuff repair",
      "Shoulder instability",
      "Return-to-sport rehabilitation",
    ],
    image: "/images/stock/runner-legs.jpg",
  },
  {
    n: "04",
    title: "Arthroscopy",
    blurb:
      "Keyhole surgery for accurate diagnosis and faster recovery, using high-definition arthroscopic systems to treat joints with minimal disruption to surrounding tissue.",
    care: [
      "Knee arthroscopy",
      "Shoulder arthroscopy",
      "Meniscal surgery",
      "Loose body removal",
      "Diagnostic arthroscopy",
    ],
    image: "/images/stock/knee-arthroscopy.jpg",
  },
  {
    n: "05",
    title: "Complex Trauma",
    blurb:
      "Fracture fixation and reconstruction for high-energy injuries, with careful attention to alignment, soft tissue and early mobilisation.",
    care: [
      "Fracture fixation",
      "Complex limb trauma",
      "Non-union revision",
      "Plaster & bracing",
      "Polytrauma care",
    ],
    image: "/images/stock/trauma-or-team.jpg",
  },
  {
    n: "06",
    title: "Regenerative & PRP Care",
    blurb:
      "Non-surgical options for early joint wear, tendon pain and sports injuries — used selectively alongside physiotherapy and activity modification.",
    care: [
      "PRP injections",
      "Osteoarthritis care",
      "Tendon pain management",
      "Activity modification",
      "Guided rehabilitation",
    ],
    image: "/images/stock/kinesio-knee.jpg",
  },
];

export const procedures = [
  {
    tag: "Joint Replacement",
    title: "Total Knee Replacement",
    text: "Precision alignment, modern implants and a rehabilitation plan that starts the day after surgery.",
    image: "/images/stock/or-surgery-closeup.jpg",
  },
  {
    tag: "Sports Injury",
    title: "Arthroscopic ACL Reconstruction",
    text: "Keyhole reconstruction for a stable knee and a confident, measured return to sport.",
    image: "/images/stock/knee-arthroscopy.jpg",
  },
  {
    tag: "Spine Care",
    title: "Minimally Invasive Spine Surgery",
    text: "Targeted decompression for nerve pain, with less tissue trauma and a quicker recovery.",
    image: "/images/stock/mri-radiologist.jpg",
  },
];

export const testimonials = [
  {
    name: "Shailendra Kumar",
    tag: "Knee pain · Long-term care",
    quote:
      "My mother had joint pain for many years. We visited many hospitals and doctors without relief. After years of suffering I consulted Dr Amit — though I did not believe this could be cured. After a month of treatment there was a miraculous improvement. She has been on treatment for three years and is now well.",
  },
  {
    name: "Pankaj Bharti",
    tag: "Collar bone & ligament fracture",
    quote:
      "I went for my collar bone and left ligament fracture. He discussed my problem very politely and treated me very well. He solved my collar bone issue with medicines and supporting belts, and operated my ligament very well. He is one of the best doctors I have met.",
  },
  {
    name: "Shivam Upadhyay",
    tag: "MPFL reconstruction",
    quote:
      "I was operated on at SJM Hospital for an MPFL injury and a dislocated patella. The operation was done arthroscopically and I am now in a normal condition — back to my job and daily routine. Thank you, Amit sir, for making my life normal again.",
  },
  {
    name: "Anoop Kumar Tripathi",
    tag: "Meniscal tear · PRP",
    quote:
      "Good experience. I was injected with GFC in the knee for a grade 1 meniscus tear. I got relief in just five days and almost complete relief within a week. A very seasoned doctor.",
  },
  {
    name: "Harsh Kumar",
    tag: "PCL / LCL treatment",
    quote:
      "The best orthopaedic doctor in Noida. I took PCL and LCL treatment with Dr Amit Agarwal and saw the best improvement. Well satisfied from the treatment.",
  },
  {
    name: "Rohit Singh",
    tag: "Orthopaedic consultation",
    quote:
      "Dr. Amit Aggrawal is one of the best and most trusted orthopaedic doctors in Noida.",
  },
];

/* ------------------------------------------------------------------
   Dr. Arden-style home sections (About / Services / Case studies /
   Reviews / Appointment / Articles / FAQ)
   ------------------------------------------------------------------ */

export const aboutStats = [
  {
    value: "10k+",
    text: "Patients treated across bone, joint and spine conditions",
  },
  {
    value: "18+",
    text: "Combined years of orthopaedic practice",
  },
  {
    value: "2",
    text: "Gold medals — MBBS & MS (Orthopaedics)",
  },
];

export const aboutMainCard = {
  associatedLabel: "Associated with",
  associatedName: "Fortis Hospital, Noida",
  description:
    "Board-certified orthopaedic surgeon with extensive clinical experience, focused on accurate diagnosis, clear treatment planning and evidence-based bone and joint care.",
};

export const aboutLead =
  "Dr. Amit Aggrawal is a board-certified orthopaedic surgeon with eighteen years of clinical practice across joint replacement, spine and sports injuries — trained at JLN Medical College, Ajmer, and now consulting at Fortis Hospital and the Noida Orthopaedic Clinic, Sector 26.";

export const aboutPoints = [
  {
    title: "Listen first",
    text: "Every consult begins with your history, your work and your goals — before any scan is ordered.",
  },
  {
    title: "Explain plainly",
    text: "You leave with the diagnosis in plain language, the reasoning behind it, and what happens next.",
  },
  {
    title: "Operate only when needed",
    text: "Surgery is recommended when it is the best answer — never the easiest one.",
  },
  {
    title: "Rehabilitate properly",
    text: "A written recovery plan from day one, because the operation is only half the treatment.",
  },
];

export const serviceReviews: Record<
  string,
  { quote: string; name: string; tag: string; initials: string }
> = {
  "Joint Replacement": {
    quote:
      "After years of joint pain, my mother finally walked comfortably again.",
    name: "Shailendra Kumar",
    tag: "Long-term patient",
    initials: "SK",
  },
  "Spine Surgery": {
    quote:
      "My back pain was explained clearly, and the recovery plan was realistic.",
    name: "Deepak Verma",
    tag: "IT Professional",
    initials: "DV",
  },
  "Sports Injury": {
    quote:
      "I was back on the field within months of my ACL reconstruction.",
    name: "Shivam Upadhyay",
    tag: "State-level Footballer",
    initials: "SU",
  },
  Arthroscopy: {
    quote:
      "Keyhole surgery, small scars, and I was walking the very next day.",
    name: "Rohit Singh",
    tag: "Teacher",
    initials: "RS",
  },
  "Complex Trauma": {
    quote:
      "A bad road accident fracture fixed perfectly — no complications since.",
    name: "Pankaj Bharti",
    tag: "Warehouse Supervisor",
    initials: "PB",
  },
};

export const caseStudies = [
  {
    date: "April 25, 2026",
    title: "Early Detection of Avascular Necrosis of the Hip",
    image: "/images/stock/xray-explaining.jpg",
  },
  {
    date: "April 20, 2026",
    title: "Outcomes After Total Knee Replacement in Young Adults",
    image: "/images/stock/mri-patient.jpg",
  },
  {
    date: "April 15, 2026",
    title: "Return to Play After Arthroscopic ACL Reconstruction",
    image: "/images/stock/kinesio-knee.jpg",
  },
  {
    date: "April 10, 2026",
    title: "Minimally Invasive Spine Fusion for Slip Disc",
    image: "/images/stock/xray-doctors.jpg",
  },
  {
    date: "April 8, 2026",
    title: "Reconstruction of High-Energy Complex Trauma Fractures",
    image: "/images/stock/orthopedist-band.jpg",
  },
  {
    date: "April 2, 2026",
    title: "PRP Therapy for Early Osteoarthritis of the Knee",
    image: "/images/stock/physio-instructing.jpg",
  },
];

export const reviewMarquee = [
  {
    size: "small" as const,
    quote:
      "From the first consultation, I felt understood. The experience was calm, professional and reassuring.",
    name: "Rohit Singh",
    tag: "Teacher",
    initials: "RS",
  },
  {
    size: "large" as const,
    quote:
      "I went for my collar bone and left ligament fracture. He discussed my problem very politely and treated me very well. One of the best doctors I have met.",
    name: "Pankaj Bharti",
    tag: "Warehouse Supervisor",
    initials: "PB",
  },
  {
    size: "small" as const,
    quote:
      "I was injected with GFC in the knee for a grade 1 meniscus tear. Relief within a week. A very seasoned doctor.",
    name: "Anoop Kumar Tripathi",
    tag: "Meniscal tear · PRP",
    initials: "AT",
  },
  {
    size: "large" as const,
    quote:
      "The operation was done arthroscopically and I am now in a normal condition — back to my job and daily routine. Thank you, Amit sir.",
    name: "Shivam Upadhyay",
    tag: "MPFL reconstruction",
    initials: "SU",
  },
];

export const reviewHero = {
  quote:
    "My mother had joint pain for many years. We visited many hospitals and doctors without relief. After a month of treatment with Dr. Amit there was a miraculous improvement — she has been well for three years now.",
  name: "Shailendra Kumar",
  tag: "Knee pain · Long-term care",
  initials: "SK",
  rating: "4.8",
};

/* ------------------------------------------------------------------
   Blog
   ------------------------------------------------------------------ */

export type BlogPost = {
  title: string;
  excerpt: string;
  category: string;
  date: string;
  image: string;
  readTime: string;
};

export const blogPosts: BlogPost[] = [
  {
    title: "Advanced Knee Replacement: Minimally Invasive Techniques",
    excerpt:
      "How modern approaches reduce tissue trauma, shorten hospital stays and support a smoother return to walking — and what to realistically expect from your new knee in the first year.",
    category: "Joint Replacement",
    date: "April 18, 2026",
    image: "/images/stock/or-surgery-closeup.jpg",
    readTime: "6 min read",
  },
  {
    title: "Sports Injury Prevention and Recovery: Expert Guidelines",
    excerpt:
      "Practical warm-up, load management and rehabilitation principles for athletes at every level.",
    category: "Sports Medicine",
    date: "April 12, 2026",
    image: "/images/stock/runner-legs.jpg",
    readTime: "5 min read",
  },
  {
    title: "Sciatica or a Slipped Disc: Causes and Solutions",
    excerpt:
      "Understanding nerve pain that travels down the leg — and when it is time to see a specialist.",
    category: "Spine Care",
    date: "April 5, 2026",
    image: "/images/stock/mri-radiologist.jpg",
    readTime: "4 min read",
  },
  {
    title: "Physiotherapy After Surgery: Why It Decides Your Outcome",
    excerpt:
      "The operation fixes the structure; physiotherapy restores the function. What a good rehabilitation programme actually looks like.",
    category: "Recovery & Rehab",
    date: "March 14, 2026",
    image: "/images/stock/physio-instructing.jpg",
    readTime: "5 min read",
  },
  {
    title: "Frozen Shoulder: Why It Takes a Year and What Shortens It",
    excerpt:
      "The three stages of adhesive capsulitis, what actually helps in each stage, and when a hydrodilatation or release is worth considering.",
    category: "Bone Health",
    date: "January 23, 2026",
    image: "/images/stock/physio-exercise.jpg",
    readTime: "5 min read",
  },
];

export type PathwayStep = {
  title: string;
  text: string;
};

/** The care journey, in order — replaces the case-study slider. */
export const carePathway: PathwayStep[] = [
  {
    title: "Consultation",
    text: "Your history comes first: when it hurts, what it stops you doing, what you have already tried. No scan is ordered before that conversation.",
  },
  {
    title: "Examination & imaging",
    text: "A focused clinical examination, then an X-ray or MRI only if the result would change the plan — not as a matter of routine.",
  },
  {
    title: "Diagnosis, explained",
    text: "The problem is named in plain language, and every option is laid out — including doing nothing yet, and what happens if you wait.",
  },
  {
    title: "The treatment plan",
    text: "Physiotherapy, medication, an injection or an operation, with the expected timeline and the outcome you should realistically expect.",
  },
  {
    title: "The procedure, if needed",
    text: "When surgery is the answer, it is the smallest operation that solves the problem — planned around your anatomy, not a template.",
  },
  {
    title: "Rehabilitation",
    text: "A written recovery plan from week one, with strength and movement milestones you and your physiotherapist can check off.",
  },
  {
    title: "Follow-up",
    text: "Reviews at set intervals until the joint is doing its job. Discharge is decided on function, not on a date in the calendar.",
  },
];

export type GalleryItem = {
  image: string;
  alt: string;
  caption: string;
};

export const galleryItems: GalleryItem[] = [
  {
    image: "/images/stock/or-surgery-closeup.jpg",
    alt: "Orthopaedic surgeon working in a joint replacement theatre",
    caption: "Joint replacement theatre",
  },
  {
    image: "/images/stock/knee-arthroscopy.jpg",
    alt: "Keyhole instruments prepared for knee arthroscopy",
    caption: "Arthroscopic knee repair",
  },
  {
    image: "/images/stock/xray-explaining.jpg",
    alt: "A doctor pointing out findings on an X-ray",
    caption: "Reading the scan together",
  },
  {
    image: "/images/stock/physio-instructing.jpg",
    alt: "Physiotherapist guiding a patient through a leg exercise",
    caption: "Guided rehabilitation",
  },
  {
    image: "/images/stock/mri-patient.jpg",
    alt: "Patient being prepared for an MRI scan",
    caption: "MRI review",
  },
  {
    image: "/images/stock/trauma-or-team.jpg",
    alt: "Trauma team at work in the operating room",
    caption: "Trauma team, on call",
  },
  {
    image: "/images/stock/consult-laptop.jpg",
    alt: "Consultation with a knee scan on screen",
    caption: "Consultation, Sector 26",
  },
  {
    image: "/images/stock/senior-stretch.jpg",
    alt: "Older patient stretching during rehabilitation",
    caption: "Post-operative mobility",
  },
  {
    image: "/images/stock/runner-legs.jpg",
    alt: "Runner's legs mid-stride on a track",
    caption: "Return to running",
  },
];

export const faqTabs = [
  {
    label: "General",
    items: [
      {
        q: "What does an orthopaedic surgeon treat?",
        a: "An orthopaedic surgeon specializes in diagnosing and treating disorders of bones, joints, ligaments, tendons and the spine — including arthritis, fractures, sports injuries, deformities and degenerative conditions.",
      },
      {
        q: "When should I see an orthopaedic surgeon?",
        a: "See a specialist if joint pain, swelling or stiffness lasts more than a few weeks, if an injury causes instability or an inability to bear weight, or if pain is limiting your sleep, work or daily activity.",
      },
      {
        q: "Do I always need surgery for knee pain?",
        a: "No. Most knee pain — including early arthritis, tendon pain and many meniscal injuries — responds to physiotherapy, activity modification, medication or injections. Surgery is considered only when symptoms persist despite structured non-surgical care.",
      },
      {
        q: "Do I need a referral to visit the clinic?",
        a: "No referral is needed. You can book directly by phone, WhatsApp or the appointment form. Bring any previous reports and scans if you have them.",
      },
      {
        q: "What should I bring to my first visit?",
        a: "Bring previous reports, X-rays or MRI scans, a list of current medications, your ID, insurance details if any, and notes about your symptoms and questions you want discussed.",
      },
    ],
  },
  {
    label: "Conditions",
    items: [
      {
        q: "What conditions does an orthopaedic surgeon commonly treat?",
        a: "Osteoarthritis, ACL and meniscal tears, rotator cuff injuries, slipped disc and sciatica, spinal stenosis, fractures, frozen shoulder, sports injuries, and degenerative joint disease of the hip, knee and shoulder.",
      },
      {
        q: "What are the signs of an ACL tear?",
        a: "A pop at the time of injury, rapid swelling within a few hours, a feeling of instability, and difficulty turning or pivoting are common. Examination and an MRI confirm the diagnosis and guide treatment.",
      },
      {
        q: "Can a slipped disc heal without surgery?",
        a: "Yes — a large majority of slipped discs improve with physiotherapy, medication, activity modification and time. Surgery is reserved for persistent nerve weakness, uncontrolled pain or bladder and bowel symptoms, which need urgent attention.",
      },
      {
        q: "What causes knee pain in young adults?",
        a: "Injuries such as ACL or meniscal tears, patellofemoral pain, malalignment, overuse and early cartilage wear are the most common causes. An examination and imaging pinpoint the source.",
      },
      {
        q: "Is clicking or cracking in joints normal?",
        a: "Painless clicking is common and usually harmless. Clicking with pain, swelling, locking or a feeling of giving way should be evaluated by a specialist.",
      },
    ],
  },
  {
    label: "Appointments",
    items: [
      {
        q: "How do I book an appointment?",
        a: "Call the clinic on +91 965 408 5326, send a WhatsApp message, or use the appointment form on this page. The clinic is open Monday to Saturday, 9:00 am to 10:00 pm.",
      },
      {
        q: "What are the clinic timings?",
        a: "The clinic runs Monday to Saturday, 9:00 am to 10:00 pm. Sundays are by appointment for urgent reviews only.",
      },
      {
        q: "How early should I arrive?",
        a: "Arrive fifteen minutes early to complete registration, verify details and prepare comfortably before your consultation starts.",
      },
      {
        q: "Can I consult online or over WhatsApp?",
        a: "Yes — follow-ups, report reviews and medication adjustments can often be handled over a video or WhatsApp consultation. New injuries are best assessed in person.",
      },
      {
        q: "Can I reschedule my appointment?",
        a: "Yes. Contact the clinic as early as you can — advance notice helps availability and reduces waiting time for other patients.",
      },
    ],
  },
  {
    label: "Treatment",
    items: [
      {
        q: "What is recovery like after knee replacement?",
        a: "Patients usually begin walking with support within a day or two. A structured physiotherapy programme over the following weeks restores strength, movement and confidence, with most people returning to everyday activities within six to twelve weeks.",
      },
      {
        q: "How are sports injuries treated?",
        a: "Treatment depends on the injury: bracing and physiotherapy for sprains, and keyhole reconstruction for tears such as ACL, meniscus or rotator cuff — always with a structured return-to-play plan.",
      },
      {
        q: "Is physiotherapy important after surgery?",
        a: "Yes. Physiotherapy restores range of motion, strength and balance, and is the single biggest factor in how quickly and confidently patients return to their normal routine.",
      },
      {
        q: "Are injections like PRP helpful?",
        a: "PRP and similar injections can help selected patients with early arthritis or tendon problems, used alongside physiotherapy and activity modification rather than as a stand-alone fix.",
      },
      {
        q: "How long does treatment usually take?",
        a: "Duration depends on the diagnosis, severity and your response to therapy. Some problems settle in weeks; reconstructive procedures need a rehabilitation programme of several months.",
      },
    ],
  },
];

export const faqs = [
  {
    q: "When should I see an orthopaedic surgeon?",
    a: "See a specialist if joint pain, swelling or stiffness lasts more than a few weeks, if an injury causes instability or an inability to bear weight, or if pain is limiting your sleep, work or daily activity.",
  },
  {
    q: "Do I always need surgery for knee pain?",
    a: "No. Most knee pain — including early arthritis, tendon pain and many meniscal injuries — responds to physiotherapy, activity modification, medication or injections. Surgery is considered when symptoms persist despite structured non-surgical care.",
  },
  {
    q: "What is recovery like after knee replacement?",
    a: "Patients usually begin walking with support within a day or two. A structured physiotherapy programme over the following weeks restores strength, movement and confidence, with most people returning to everyday activities within six to twelve weeks.",
  },
  {
    q: "What are the signs of an ACL tear?",
    a: "A pop at the time of injury, rapid swelling within a few hours, a feeling of instability, and difficulty turning or pivoting are common. Examination and an MRI confirm the diagnosis and guide treatment.",
  },
  {
    q: "Can a slipped disc heal without surgery?",
    a: "Yes — a large majority of slipped discs improve with physiotherapy, medication, activity modification and time. Surgery is reserved for persistent nerve weakness, uncontrolled pain or bladder and bowel symptoms, which need urgent attention.",
  },
  {
    q: "How do I book an appointment?",
    a: "Call the clinic on +91 965 408 5326, send a WhatsApp message, or use the appointment form on this page. The clinic is open Monday to Saturday, 9:00 am to 10:00 pm.",
  },
];
