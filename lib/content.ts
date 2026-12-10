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

/* ------------------------------------------------------------------
   Patient reviews

   Transcribed word for word from the clinic's public Google reviews — no
   invented copy and no invented occupations. Every card links to that
   review's own Google permalink, where the full text can be read; the
   cards themselves clamp long reviews with an ellipsis.
   ------------------------------------------------------------------ */

export type ClinicReview = {
  /** Google display name, exactly as published. */
  name: string;
  /** The review itself, as written. */
  quote: string;
  /** Google's own timestamp for it, as shown on the listing. */
  date: string;
  /** Permalink to this review on Google. */
  href: string;
};

export const clinicReviews: ClinicReview[] = [
  {
    name: "Tahir Zafar",
    date: "2 weeks ago",
    href: "https://share.google/U2QqE2UzjBmWQqRSY",
    quote:
      "Dr. Amit Agarwal is a very good orthopedic doctor. Having more than 18 plus years of experience. Doctor sahab is friendly, approachable and listens to his patients carefully. His way of explaining things is excellent. Truly a great doctor. Doctor sahab done more than 8000 plus successful surgeries. Highly recommended. ",
  },
  {
    name: "archana singh",
    date: "2 months ago",
    href: "https://share.google/LkWFDPWoN75k1QDrM",
    quote:
      "I am extremely happy and grateful with the treatment I received. I had been suffering from osteomalacia for more than two years, and within just two months of starting the treatment, I saw remarkable improvement and was able to recover. I am truly thankful to the doctor for the proper diagnosis, effective treatment, and medicines prescribed. I highly appreciate the doctor’s care and guidance throughout my treatment. ",
  },
  {
    name: "Sumit Kumar",
    date: "8 months ago",
    href: "https://share.google/19bURqsixiquiH8ST",
    quote:
      "Excellent experience with Dr. Amit Agrawal for my ACL ligament reconstruction and Miniscus repair surgery. The procedure was smooth, and he explained everything clearly. Very professional and supportive throughout my recovery. Highly recommended.” ⭐ ",
  },
  {
    name: "Aarti Seshadri",
    date: "a month ago",
    href: "https://share.google/afqiwLtN9YEfzRFA0",
    quote:
      "I took my mother to Dr Amit for knee pain, and the treatment was really effective. The doctor gave her an injection, and she experienced relief almost immediately. We are very satisfied with the treatment and grateful for the doctor’s care. ",
  },
  {
    name: "Khushi Sharma",
    date: "a month ago",
    href: "https://share.google/fMeCWw8vKiWwptPs9",
    quote:
      "My acl reconstruction done by dr amit Aggrawal Just after 20 days I am quite ok Physio ongoing ",
  },
  {
    name: "Moni Rithik",
    date: "4 months ago",
    href: "https://share.google/VJNb63EHMGyTw2tOH",
    quote:
      "I am deeply grateful to Dr. Amit Aggrawal for giving me a new lease on life. After my initial femur nailing surgery failed, I suffered for almost a year with persistent pain and delayed healing. Dr. Aggrawal carefully evaluated my case and performed a revision surgery using a nail and plate fixation. The results were remarkable. My fracture achieved solid union within just 3 months, ending the one-year agony I had been living with. His expertise in handling complex revision fracture cases, clear communication, and compassionate care made a huge difference throughout my recovery. I highly recommend Dr. Amit Aggrawal to anyone dealing with difficult orthopedic problems, especially failed fracture surgeries. Thank you, doctor, for restoring my mobility and confidence. ",
  },
  {
    name: "Ashutosh Kumar",
    date: "6 months ago",
    href: "https://share.google/AdBtrAGNMKhKlR98w",
    quote:
      "I, Ashutosh Kumar, was admitted with a fracture of the right calcaneus and underwent Essex Lopresti reduction with C.C. screw fixation, bone grafting, and arthroscopy on 25/03/2026 under spinal anesthesia. The surgery was performed by Dr. Amit Aggrawal, and I am extremely satisfied with the entire course of treatment and care provided. Dr. Amit Aggrawal demonstrated exceptional surgical skill, precision, and professionalism. He explained the procedure clearly, addressed all my concerns patiently, and ensured I was comfortable and confident before the surgery. The operation was conducted smoothly, and my recovery in the hospital was well monitored with clear post-operative guidance. His expertise, calm approach, and commitment to patient care truly stood out. I am grateful for his dedication and highly recommend Dr. Amit Aggrawal to anyone seeking expert orthopedic treatment. He is a highly skilled surgeon and a compassionate doctor. Thank you, Doctor, for your excellent work and support throughout my treatment. ",
  },
  {
    name: "BALKARAN SINGH",
    date: "2 months ago",
    href: "https://share.google/CfYdgi1AjdAlUFTr6",
    quote:
      "Just want to share my experience of arthroscopic acl reconstruction with Dr Amit Agrawal by far the most calm, humble dr I met... My acl was reconstruction with all inside technique using button on both side, Dr Amit showed me and shared me all video of graft and infact shown me the live surgery in between.... Just i would recommend any one suffering from sports injury should meet him.. ",
  },
  {
    name: "Guruji Ka Shukrana",
    date: "Edited a year ago",
    href: "https://share.google/4nIr4W9NehuzSN6Jz",
    quote:
      "I recently underwent surgery for a wrist fracture, and I couldn’t be more grateful for the excellent care I received. From the moment I arrived, the entire team was attentive, supportive, and highly professional. My surgeon Dr Amit Aggarwal clearly explained the procedure, risks, and expected recovery timeline, which helped ease my anxiety. The operation itself went smoothly, and the post-operative care was exceptional. The nursing staff regularly checked on my comfort, ensured my pain was well-managed, and provided clear instructions for home care. My follow-up appointments have been thorough, and my recovery has progressed before the predicted time. Overall, I feel confident and well taken care of. I highly recommend Dr Amit Aggarwal to anyone needing orthopedic surgery or fracture management. ",
  },
  {
    name: "cbgautam azm",
    date: "2 months ago",
    href: "https://share.google/AVOk0jdKaTuQ1fXoF",
    quote:
      "Dr.Amit Agrawal is the best, love this man, he gave me back my life, he and his staff are so professional and organized everything went like clockwork... Results of the operation were better than I expected. My mobility is back. — for ACL surgery, same technique used for joint replacement rehab. ",
  },
  {
    name: "Ashok Kumar",
    date: "3 weeks ago",
    href: "https://share.google/FpjbvFbCoH064HjuZ",
    quote:
      "I was having shoulder pain for 6 months and after mri it was diagnosed complete rotator cuff tear, which got operated by arthroscopic double row cuff repair method by best sports surgeon, dr amit aggrwal, in kailash noida 71 and in two months all movements achieved, kailash 71 is a good hospital with smooth process of tpa approval and surgery and discharge along with dr amit whome I know from long back who is a gem of a person, humble and skilled ",
  },
];

/** The clinic's standing on Google, as shown on the listing header. */
export const reviewRating = { score: "4.9", count: "420" };

/** The review the section leads with: the freshest five-star story. */
export const reviewHero = clinicReviews[0];

/** Everything else rides the marquee strip. */
export const reviewMarquee = clinicReviews.slice(1);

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

/**
 * A short excerpt of a real Google review for each service, keyed by the
 * service title. Spine Surgery has no matching review yet, so that card
 * simply shows its photograph — better a gap than a borrowed quote.
 */
export const serviceReviews: Record<
  string,
  { quote: string; name: string; href: string }
> = {
  "Joint Replacement": {
    quote: "I took my mother to Dr Amit for knee pain, and the treatment was really effective. The doctor gave her an injection, and she experienced relief almost immediately. We are very satisfied…",
    name: "Aarti Seshadri",
    href: "https://share.google/afqiwLtN9YEfzRFA0",
  },
  "Sports Injury": {
    quote: "Excellent experience with Dr. Amit Agrawal for my ACL ligament reconstruction and Miniscus repair surgery. The procedure was smooth, and he explained everything clearly. Very professional…",
    name: "Sumit Kumar",
    href: "https://share.google/19bURqsixiquiH8ST",
  },
  "Arthroscopy": {
    quote: "I was having shoulder pain for 6 months and after mri it was diagnosed complete rotator cuff tear, which got operated by arthroscopic double row cuff repair method by best sports surgeon…",
    name: "Ashok Kumar",
    href: "https://share.google/FpjbvFbCoH064HjuZ",
  },
  "Complex Trauma": {
    quote: "I am deeply grateful to Dr. Amit Aggrawal for giving me a new lease on life. After my initial femur nailing surgery failed, I suffered for almost a year with persistent pain and delayed…",
    name: "Moni Rithik",
    href: "https://share.google/VJNb63EHMGyTw2tOH",
  },
  "Regenerative & PRP Care": {
    quote: "I am extremely happy and grateful with the treatment I received. I had been suffering from osteomalacia for more than two years, and within just two months of starting the treatment, I saw…",
    name: "archana singh",
    href: "https://share.google/LkWFDPWoN75k1QDrM",
  },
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

export type ClinicVideo = {
  id: string;
  title: string;
  tag: string;
  href: string;
  thumbnail: string;
};

export const youtubeChannelUrl =
  "https://www.youtube.com/@noidaorthopaediccenter/videos";

export const clinicVideos: ClinicVideo[] = [
  {
    id: "u6ibN6o3dXA",
    title:
      "Full recovery after knee dislocation and arthroscopic multiligament reconstruction",
    tag: "Knee Recovery",
    href: "https://youtu.be/u6ibN6o3dXA",
    thumbnail: "/images/videos/u6ibN6o3dXA.jpg",
  },
  {
    id: "czxcCHCho7U",
    title: "Aaj Tak feature on Rishabh Pant's knee injury",
    tag: "Media Feature",
    href: "https://youtu.be/czxcCHCho7U",
    thumbnail: "/images/videos/czxcCHCho7U.jpg",
  },
  {
    id: "FVdBCH_mGFI",
    title: "Every injection is not dope",
    tag: "Sports Medicine",
    href: "https://youtu.be/FVdBCH_mGFI",
    thumbnail: "/images/videos/FVdBCH_mGFI.jpg",
  },
];

export type GalleryItem = {
  image: string;
  alt: string;
  caption: string;
};

export const galleryItems: GalleryItem[] = [
  {
    image: "/images/gallery/davinci-robotic-console.jpg",
    alt: "Dr. Amit Aggrawal seated at the da Vinci robotic surgical console in green scrubs",
    caption: "At the robotic surgery console",
  },
  {
    image: "/images/gallery/hip-replacement-theatre.jpg",
    alt: "Dr. Amit Aggrawal holding a hip prosthesis stem during joint replacement surgery",
    caption: "Hip replacement in the OR",
  },
  {
    image: "/images/gallery/prosthetic-implant-theatre.jpg",
    alt: "Dr. Amit Aggrawal preparing a femoral implant in the operating theatre",
    caption: "Preparing a hip stem implant",
  },
  {
    image: "/images/gallery/clinic-colleague-visit.jpg",
    alt: "Dr. Amit Aggrawal with a senior colleague inside his Noida clinic",
    caption: "With a colleague at the clinic",
  },
  {
    image: "/images/gallery/clinical-foot-exam.jpg",
    alt: "Dr. Amit Aggrawal examining a patient's ankle and foot during consultation",
    caption: "Bedside joint examination",
  },
  {
    image: "/images/gallery/patient-recovery-thumbsup.jpg",
    alt: "Dr. Amit Aggrawal with a recovering wrist-injury patient giving a thumbs up",
    caption: "Recovery after wrist care",
  },
  {
    image: "/images/gallery/patient-follow-up-clinic.jpg",
    alt: "Dr. Amit Aggrawal with recovered patients during a follow-up visit",
    caption: "Follow-up visit at Sector 26",
  },
  {
    image: "/images/gallery/clinic-portrait-jacket.jpg",
    alt: "Portrait of Dr. Amit Aggrawal in a black waistcoat at the clinic",
    caption: "Consultation rounds",
  },
  {
    image: "/images/gallery/scrubs-portrait.jpg",
    alt: "Dr. Amit Aggrawal in dark surgical scrubs with arms crossed",
    caption: "Ready for theatre",
  },
  {
    image: "/images/gallery/clinic-consultation-duo.jpg",
    alt: "Dr. Amit Aggrawal alongside a colleague in the clinic consultation room",
    caption: "After a clinic consultation",
  },
  {
    image: "/images/gallery/itbp-hospital-visit.jpg",
    alt: "Dr. Amit Aggrawal visiting an ITBP unit hall",
    caption: "Visiting the ITBP unit",
  },
  {
    image: "/images/gallery/sports-badminton-recovery.jpg",
    alt: "Dr. Amit Aggrawal seated courtside in sportswear with a friend",
    caption: "Back on court",
  },
  {
    image: "/images/gallery/conference-evening-duo.jpg",
    alt: "Dr. Amit Aggrawal with a colleague at an evening medical conference",
    caption: "Medical conference evening",
  },
  {
    image: "/images/gallery/fellows-group-gather.jpg",
    alt: "Dr. Amit Aggrawal smiling with medical colleagues and friends",
    caption: "With colleagues & fellows",
  },
  {
    image: "/images/gallery/aaj-tak-media-feature.jpg",
    alt: "Dr. Amit Aggrawal speaking as a sports and orthopaedic specialist on Aaj Tak",
    caption: "Featured on Aaj Tak",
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
