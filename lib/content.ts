export const clinic = {
  name: "Sports Wala Doctor",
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
  { value: "3", label: "Sports we treat most — cricket, running & badminton" },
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
    title: "ACL & Knee Ligament Care",
    blurb:
      "Complete care for the knee after a twist, a fall or a bad landing — from the first swollen day through reconstruction and a measured return to your sport.",
    care: [
      "ACL reconstruction",
      "PCL & multi-ligament injury",
      "Meniscal repair",
      "Cartilage injury",
      "Return-to-play testing",
    ],
    image: "/images/stock/runner-legs.jpg",
  },
  {
    n: "02",
    title: "Shoulder & Rotator Cuff Care",
    blurb:
      "Overhead athletes and everyday shoulders alike: cuff tears, dislocations and labral injuries treated with the least surgery that restores a stable, strong shoulder.",
    care: [
      "Rotator cuff repair",
      "Shoulder dislocation",
      "Labral repair",
      "Impingement care",
      "Throwing-shoulder assessment",
    ],
    image: "/images/stock/or-surgery-closeup.jpg",
  },
  {
    n: "03",
    title: "Sports Arthroscopy",
    blurb:
      "Keyhole surgery for the knee, shoulder and ankle — smaller scars, less stiffness and a faster road back to training.",
    care: [
      "Knee arthroscopy",
      "Shoulder arthroscopy",
      "Ankle arthroscopy",
      "Meniscal surgery",
      "Loose body removal",
    ],
    image: "/images/stock/knee-arthroscopy.jpg",
  },
  {
    n: "04",
    title: "Return-to-Play Rehabilitation",
    blurb:
      "A written plan with strength, speed and landing milestones — so you go back to your sport when the tissue is ready, not when the pain stops.",
    care: [
      "Strength & conditioning plan",
      "Running and landing drills",
      "Agility & change of direction",
      "Gait and footwear review",
      "Sport-specific testing",
    ],
    image: "/images/stock/physio-instructing.jpg",
  },
  {
    n: "05",
    title: "Sports Trauma & Fracture Care",
    blurb:
      "Fractures, stress injuries and high-energy trauma from the field — fixed with early movement in mind and a clear plan to get you back.",
    care: [
      "Fracture fixation",
      "Stress fractures",
      "Ankle & wrist injuries",
      "Ligament avulsion injuries",
      "Plaster & bracing",
    ],
    image: "/images/stock/trauma-or-team.jpg",
  },
];

export const procedures = [
  {
    tag: "ACL & Knee",
    title: "Arthroscopic ACL Reconstruction",
    text: "Keyhole reconstruction with a graft chosen for your sport, and return-to-play testing before you train.",
    image: "/images/stock/knee-arthroscopy.jpg",
  },
  {
    tag: "Shoulder",
    title: "Arthroscopic Rotator Cuff Repair",
    text: "Double-row repair for a strong tendon-to-bone hold and a staged return to overhead sport.",
    image: "/images/stock/or-surgery-closeup.jpg",
  },
  {
    tag: "Sports Trauma",
    title: "Fracture Fixation for Athletes",
    text: "Stable fixation planned for early movement, with a training plan from the first week.",
    image: "/images/stock/trauma-or-team.jpg",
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

export const aboutStats = [
  {
    value: "10k+",
    text: "Patients treated for bone, joint and sports injuries",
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
    "Board-certified orthopaedic surgeon with a sports-injury practice — accurate diagnosis, clear treatment planning and return-to-sport decisions built on evidence.",
};

export const aboutLead =
  "Dr. Amit Aggrawal is a board-certified orthopaedic surgeon with eighteen years of clinical practice, most of it in sports injury — ACL and meniscus tears, shoulder and rotator cuff injuries, and return-to-play care. Trained at JLN Medical College, Ajmer, he now consults at Fortis Hospital and Sports Wala Doctor, Sector 26.";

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
  "ACL & Knee Ligament Care": {
    quote: "Excellent experience with Dr. Amit Agrawal for my ACL ligament reconstruction and Miniscus repair surgery. The procedure was smooth, and he explained everything clearly. Very professional…",
    name: "Sumit Kumar",
    href: "https://share.google/19bURqsixiquiH8ST",
  },
  "Shoulder & Rotator Cuff Care": {
    quote: "I was having shoulder pain for 6 months and after mri it was diagnosed complete rotator cuff tear, which got operated by arthroscopic double row cuff repair method by best sports surgeon…",
    name: "Ashok Kumar",
    href: "https://share.google/FpjbvFbCoH064HjuZ",
  },
  "Sports Arthroscopy": {
    quote: "Just want to share my experience of arthroscopic acl reconstruction with Dr Amit Agrawal by far the most calm, humble dr I met... Just i would recommend any one suffering from sports injury should meet him..",
    name: "BALKARAN SINGH",
    href: "https://share.google/CfYdgi1AjdAlUFTr6",
  },
  "Return-to-Play Rehabilitation": {
    quote: "My acl reconstruction done by dr amit Aggrawal Just after 20 days I am quite ok Physio ongoing",
    name: "Khushi Sharma",
    href: "https://share.google/fMeCWw8vKiWwptPs9",
  },
  "Sports Trauma & Fracture Care": {
    quote: "I am deeply grateful to Dr. Amit Aggrawal for giving me a new lease on life. After my initial femur nailing surgery failed, I suffered for almost a year with persistent pain and delayed…",
    name: "Moni Rithik",
    href: "https://share.google/VJNb63EHMGyTw2tOH",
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
    title: "ACL Tears in Young Athletes: Repair, Reconstruct or Rehabilitate",
    excerpt:
      "Not every torn ACL needs a new ligament. How age, sport and tear pattern decide between bracing, repair and reconstruction — and what the first season back really looks like.",
    category: "ACL & Knee",
    date: "April 18, 2026",
    image: "/images/stock/knee-arthroscopy.jpg",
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
    title: "Meniscal Tears: To Repair or to Trim",
    excerpt:
      "The knee's shock absorber matters. Where a tear sits decides whether it can be saved — and what that means for your return to sport.",
    category: "ACL & Knee",
    date: "April 5, 2026",
    image: "/images/stock/or-surgery-closeup.jpg",
    readTime: "4 min read",
  },
  {
    title: "Shoulder Pain That Won't Settle: Rotator Cuff Explained",
    excerpt:
      "Why an overhead shoulder hurts at night, when a scan actually helps, and which treatment gets you throwing again.",
    category: "Shoulder Care",
    date: "March 14, 2026",
    image: "/images/stock/physio-instructing.jpg",
    readTime: "5 min read",
  },
  {
    title: "PRP and GFC Injections: Hype vs Evidence in 2026",
    excerpt:
      "What these injections are, who they genuinely help, and the three questions to ask before you pay for a course.",
    category: "Sports Medicine",
    date: "January 23, 2026",
    image: "/images/stock/kinesio-knee.jpg",
    readTime: "6 min read",
  },
  {
    title: "Physiotherapy After Surgery: Why It Decides Your Outcome",
    excerpt:
      "The operation fixes the structure; physiotherapy restores the function. What a good rehabilitation programme actually looks like.",
    category: "Recovery & Rehab",
    date: "January 10, 2026",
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
    text: "Your sport comes first: your position, your season, and when it hurts. No scan is ordered before that conversation.",
  },
  {
    title: "Examination & imaging",
    text: "A focused joint and ligament examination, then an X-ray or MRI only if the result would change the plan — not as a matter of routine.",
  },
  {
    title: "Diagnosis, explained",
    text: "The injury is named in plain language, and every option is laid out — including resting it, and what happens if you keep playing.",
  },
  {
    title: "The treatment plan",
    text: "Physiotherapy, bracing, an injection or an operation, with the timeline and the level of sport you can realistically expect to reach.",
  },
  {
    title: "The procedure, if needed",
    text: "When surgery is the answer, it is the smallest operation that restores your game — planned around your anatomy and your sport, not a template.",
  },
  {
    title: "Rehabilitation",
    text: "A written recovery plan from week one, with strength, running and landing milestones you and your physiotherapist can check off.",
  },
  {
    title: "Return to play & follow-up",
    text: "Reviews at set intervals until you are back in training. Clearance is decided on strength and movement tests, not on a date in the calendar.",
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
    id: "1YIyb76TsLU",
    title:
      "Back to badminton after surgery for recurrent shoulder dislocation",
    tag: "Shoulder Recovery",
    href: "https://youtu.be/1YIyb76TsLU",
    thumbnail: "/images/videos/1YIyb76TsLU.jpg",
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

export const faqs = [
  {
    q: "When should I see a sports injury specialist?",
    a: "See a specialist if pain or swelling after an injury lasts more than a few days, if the joint gives way or locks, if you cannot put weight on it, or if you cannot train at your usual level.",
  },
  {
    q: "Do I always need surgery for a knee injury?",
    a: "No. Many ligament, meniscus and tendon injuries heal with bracing, physiotherapy and graded loading. Surgery is considered when the joint stays unstable, a tear will not heal, or you cannot get back to your sport without it.",
  },
  {
    q: "How long until I can play again?",
    a: "It depends on the injury. A simple sprain may settle in two to four weeks; an ACL reconstruction usually needs nine to twelve months of structured rehabilitation before match play. Clearance is based on strength and landing tests, not on the calendar.",
  },
  {
    q: "What are the signs of an ACL tear?",
    a: "A pop at the time of injury, rapid swelling within a few hours, a feeling of instability, and difficulty turning or pivoting are common. Examination and an MRI confirm the diagnosis and guide treatment.",
  },
  {
    q: "Can a meniscus or cartilage tear heal without surgery?",
    a: "Some tears settle with physiotherapy and load management. Tears at the outer rim of the meniscus can heal or be repaired. Large tears that lock or catch the knee usually need keyhole surgery.",
  },
  {
    q: "How do I book an appointment?",
    a: "Call the clinic on +91 965 408 5326, send a WhatsApp message, or use the appointment form on this page. The clinic is open Monday to Saturday, 9:00 am to 10:00 pm.",
  },
];
