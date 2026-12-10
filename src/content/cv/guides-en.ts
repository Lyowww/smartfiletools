import type { GuideCopy, GuideSlug } from "./guides";

export const guidesEn: Record<GuideSlug, GuideCopy> = {
  "write-cv-in-armenian": {
    metaTitle: "How to Write a CV in Armenian",
    metaDescription: "The sections an Armenian CV needs, their Armenian names, how to phrase your experience and the mistakes to avoid. Step-by-step guide.",
    h1: "How to Write a CV in Armenian",
    answer: "An Armenian CV follows this order: name and contacts, a short profile, work experience, education, skills and languages. Keep it to one or two pages and send it as a PDF.",
    sections: [
      { h: "Section names in Armenian", table: { head: ["Section", "In Armenian", "What to write"], rows: [
        ["Contact", "Կոնտակտներ", "Name, phone, email, city"],
        ["Profile", "Ամփոփում", "2 or 3 sentences: who you are, your experience, what you want"],
        ["Work experience", "Աշխատանքային փորձ", "Role, company, years, 2 to 4 results"],
        ["Education", "Կրթություն", "Degree, subject, institution, years"],
        ["Skills", "Հմտություններ", "Software, tools, professional skills"],
        ["Languages", "Լեզուներ", "Language and level, for example Անգլերեն (B2)"],
      ] } },
      { h: "How to phrase your experience", paras: ["Start with the action and end with the result. In Armenian it is natural to write in the first person: «Մշակել եմ» (I developed), «Ղեկավարել եմ» (I led). Use the same form throughout."], bullets: [
        "Weak: “Was responsible for sales.”",
        "Strong: “Managed 60 business accounts and reached 110% of the annual target.”",
      ] },
      { h: "If you are not fluent in Armenian", bullets: [
        "Write the CV in English or Russian and ask the AI assistant in CV Studio to translate it.",
        "Switch the CV language to ՀԱՅ so the section headings are in Armenian.",
        "Have a native speaker read it before you send it.",
      ] },
      { h: "Common mistakes", bullets: ["A CV longer than three pages.", "Passport numbers or other sensitive data.", "The same CV for every advert.", "Mixing Armenian and Russian in one sentence."] },
    ],
  },
  "first-job-cv": {
    metaTitle: "CV for Your First Job: A Student Guide",
    metaDescription: "What to put on a CV with no work experience: structure, what counts as experience, an example profile and tips for students.",
    h1: "How to Write a CV for Your First Job",
    answer: "With no work experience, lead with education, then projects, internships and volunteering. One page is plenty.",
    sections: [
      { h: "Structure", bullets: ["Name and contacts", "Profile: what you study and what job you want", "Education", "Projects, internships, volunteering", "Skills and languages"] },
      { h: "What counts as experience", bullets: [
        "A course or thesis project with a result you can show.",
        "Volunteering at events or with organisations.",
        "Summer or part-time work, even in another field.",
        "Olympiads, hackathons and student clubs.",
        "Things you made yourself: a website, blog, design or translation.",
      ] },
      { h: "Example profile", paras: ["“Third-year economics student looking for a finance internship. Confident with Excel, analysed a small business budget in a course project, and available 20 hours a week.”"] },
      { h: "Tips", bullets: ["Mention your grade average only if it is high.", "Have an example ready for every skill you list.", "Pick a template with education first (Scholar or Starter).", "Name the file after yourself, for example “Nare-Grigoryan-CV.pdf”."] },
    ],
  },
  "translate-cv": {
    metaTitle: "How to Translate Your CV Into Armenian or English",
    metaDescription: "Translate a CV into Armenian, or from Armenian into English, with AI help, and learn what you must check by hand afterwards.",
    h1: "How to Translate Your CV Into Armenian, or From Armenian Into English",
    answer: "The quickest way is to open your CV in CV Studio, ask the AI assistant to translate it and switch the CV language. Then check names, job titles and technical terms by hand.",
    sections: [
      { h: "Steps in CV Studio", bullets: [
        "Open the CV builder and upload your current CV (PDF, Word or a photo).",
        "Tell the AI assistant “Translate my CV into Armenian” or “Translate my CV into English”.",
        "Set the CV language to ՀԱՅ or EN so the section headings change too.",
        "Check every line and download the PDF.",
      ] },
      { h: "Another option: translate the whole file", paras: ["To keep the layout of your own Word file, use the AI File Translator: it returns the same kind of file with the text translated. If your Armenian CV is a scan or a photo, Armenian OCR can pull the text out first."] },
      { h: "What to check by hand", bullets: ["Spell your name in Latin letters exactly as in your passport.", "Take official names of universities and companies from their own websites.", "Translate job titles by meaning, not word for word.", "Keep dates and numbers in one format."] },
      { h: "About privacy", paras: ["AI translation sends the text of your CV to a third-party AI provider, which may store it. If that is not acceptable, remove sensitive details first or translate by hand."] },
    ],
  },
  "cv-vs-resume-armenia": {
    metaTitle: "CV vs Resume: What Employers in Armenia Expect",
    metaDescription: "The difference between a CV and a resume, which one to send to an employer in Armenia, in what language and in what format.",
    h1: "CV vs Resume: What Employers in Armenia Expect",
    answer: "In everyday use in Armenia, “CV” and “resume” usually mean the same thing: a one or two page summary of your experience, education and skills. Always follow what the advert asks for.",
    sections: [
      { h: "How the terms differ", table: { head: ["", "Resume", "Academic CV"], rows: [
        ["Length", "1 or 2 pages", "Can be much longer"],
        ["Content", "Experience relevant to this job", "Your full research record and publications"],
        ["When to use", "Most job applications", "Research and academic applications"],
      ] } },
      { h: "Which language to use", bullets: ["The language of the advert, unless it says otherwise.", "International and tech companies often ask for English.", "Armenian usually suits public and local organisations.", "If unsure, prepare two versions."] },
      { h: "Photo and personal details", paras: ["A photo is optional unless the advert asks for one. Date of birth, marital status and passport details can normally be left out."] },
      { h: "Format", bullets: ["PDF unless another format is requested.", "A simple structure and readable font.", "Your name in the file name."] },
    ],
  },
};
