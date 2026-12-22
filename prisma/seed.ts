import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

async function main() {
  const adminEmail = process.env.ADMIN_EMAIL || "admin@atelier-brasov.local";
  const adminPassword =
    process.env.ADMIN_INITIAL_PASSWORD || "ChangeMe_BrasovTattoo2026!";

  const existingAdmin = await prisma.adminUser.findUnique({
    where: { email: adminEmail },
  });

  if (!existingAdmin) {
    const passwordHash = await bcrypt.hash(adminPassword, 12);
    await prisma.adminUser.create({
      data: {
        email: adminEmail,
        passwordHash,
        name: "Administrator Atelier",
      },
    });
  }

  const defaultSettingsEn = {
    artistNameEn: "[Artist Name — Editable in Admin]",
    studioNameEn: "[Studio Name — Editable in Admin]",
    heroTaglineEn: "Permanent art in ink, shadow, and discipline.",
    heroSubtitleEn:
      "[Editable intro text — Realism, Black & Grey, gothic compositions, and bespoke custom pieces in Brașov. Replace this text from the admin panel.]",
    aboutShortTitleEn: "Precision, atmosphere, and respect for the skin",
    aboutShortTextEn:
      "[Short tattooing experience summary — Editable in Admin. Describe your years of practice, artistic evolution, and attention to anatomical detail.]",
    aboutPassionTextEn:
      "[Passion for art, classical drawing, and tattoo culture — Editable in Admin. Every piece starts from an idea and is built to age cleanly over time.]",
    aboutStylesSummaryEn:
      "Realism, Black & Grey, Gothic, Geometric, Dotwork, Fine Line, and Custom Designs.",
    aboutLongBioEn:
      "[Detailed artist biography — Editable in Admin. Present your background, mentorships, conventions or studios you have worked with, and how you collaborate with each client.]",
    aboutExperienceEn:
      "[Details on accumulated experience, years in the industry, specializations, and strict hygiene and sterilization standards maintained in the studio.]",
    aboutTechniquesEn:
      "[Description of techniques used: smooth black & grey shading, single-needle fine detail work, high-contrast gothic blackwork, and geometric structures calibrated to body anatomy.]",
    aboutPhilosophyEn:
      "[Artistic philosophy — Editable in Admin. A tattoo is not just an image placed on skin, but a lifelong piece of art crafted with patience, sterile discipline, and balanced composition.]",
    aboutWorkflowEn:
      "1. Consultation & reference review • 2. Custom sketch tailored to anatomy • 3. Session in a calm, sterile studio • 4. Complete aftercare guidance.",
    pricingDisclaimerEn:
      "Final pricing depends on tattoo size, design complexity, body placement, and the time required for execution.",
    addressNoteEn: "[Studio address / area in Brașov — Editable in Admin]",
  };

  const existingSettings = await prisma.siteSettings.findUnique({
    where: { id: "default" },
  });

  if (!existingSettings) {
    await prisma.siteSettings.create({
      data: {
        id: "default",
        artistName: "[Nume Artist — Editabil din Admin]",
        studioName: "[Nume Atelier — Editabil din Admin]",
        logoText: "ATELIER NOIR",
        logoUrl: "",
        heroBackgroundUrl: "/images/demo/hero-bg.jpg",
        heroTagline: "Artă permanentă în tuș, umbră și disciplină.",
        heroSubtitle:
          "[Text introductiv editabil — Realism, Black & Grey, compoziții gotice și lucrări personalizate în Brașov. Înlocuiește acest text din panoul de administrare.]",
        aboutShortTitle: "Precizie, atmosferă și respect pentru piele",
        aboutShortText:
          "[Prezentare scurtă a experienței în domeniul tatuajelor — Editabil din Admin. Descrie anii de practică, evoluția artistică și atenția acordată fiecărui detaliu anatomic.]",
        aboutPassionText:
          "[Prezentare despre pasiunea pentru artă, desen clasic și cultura tatuajelor — Editabil din Admin. Fiecare lucrare începe de la o idee și este construită pentru a rezista impecabil în timp.]",
        aboutStylesSummary:
          "Realism, Black & Grey, Gothic, Geometric, Dotwork, Fine Line și Custom Designs.",
        artistPortraitUrl: "/images/demo/artist-portrait.jpg",
        aboutLongBio:
          "[Biografie detaliată a artistului — Editabil din Admin. Aici poți prezenta parcursul profesional, mentoratele, convențiile sau studiourile în care ai lucrat și modul în care abordezi colaborarea cu fiecare client.]",
        aboutExperience:
          "[Detalii despre experiența acumulată, numărul de ani în industrie, specializările obținute și standardele de igienă și sterilizare aplicate în studio.]",
        aboutTechniques:
          "[Descrierea tehnicilor utilizate: tranziții fine de gri (smooth black & grey shading), lucru cu un singur ac (single needle) pentru detalii fine, contrast gotic intens și structuri geometrice calibrate pe anatomia corpului.]",
        aboutPhilosophy:
          "[Filosofia artistică — Editabil din Admin. Un tatuaj nu este doar o imagine aplicată pe piele, ci o piesă de artă purtată toată viața, construită cu răbdare, igienă ireproșabilă și compoziție echilibrată.]",
        aboutWorkflow:
          "1. Consultație și analiză referințe • 2. Schiță personalizată pe anatomia zonei • 3. Sesiune în mediu steril și calm • 4. Ghid complet de îngrijire post-tatuare.",
        pricingDisclaimer:
          "Prețul final depinde de dimensiunea tatuajului, complexitatea designului, zona corpului și timpul necesar execuției.",
        phone: "+40 7XX XXX XXX",
        email: "contact@exemplu-atelier.ro",
        city: "Brașov",
        addressNote: "[Adresă studio / zonă din Brașov — Editabilă din Admin]",
        instagramUrl: "https://instagram.com/exemplu-atelier-brasov",
        tiktokUrl: "https://tiktok.com/@exemplu-atelier-brasov",
        ...defaultSettingsEn,
      },
    });
  } else {
    const patch: Record<string, string> = {};
    for (const [key, val] of Object.entries(defaultSettingsEn)) {
      const current = existingSettings[key as keyof typeof existingSettings];
      if (typeof current === "string" && current.trim() === "") {
        patch[key] = val;
      }
    }
    if (Object.keys(patch).length > 0) {
      await prisma.siteSettings.update({
        where: { id: "default" },
        data: patch,
      });
    }
  }

  const categoriesData = [
    {
      name: "Realism",
      nameEn: "Realism",
      slug: "realism",
      coverImageUrl: "/images/demo/cat-realism.jpg",
      shortDescription:
        "Portrete, sculpturi clasice și compoziții fotografice redate cu profunzime tridimensională și micro-detalii.",
      shortDescriptionEn:
        "Portraits, classical sculptures, and photographic compositions rendered with three-dimensional depth and micro-detail.",
      techniquesDescription:
        "Folosim straturi succesive de tuș diluat (wash-uri de gri), ace magnum soft-edge pentru tranziții imperceptibile și iluminări albe punctuale aplicate la final pentru volum sculptural.",
      techniquesDescriptionEn:
        "We build layered grey washes, use soft-edge magnum needles for seamless transitions, and apply pinpoint white highlights at the end for sculptural volume.",
      processDescription:
        "Selectăm și edităm referințele fotografice pe contrast optim, mapăm zonele de lumină și umbră pe șablonul termic și lucrăm progresiv de la tonurile închise către semitonurile fine.",
      processDescriptionEn:
        "We curate and contrast-grade photo references, map light and shadow zones onto the stencil, and work progressively from deep blacks to delicate midtones.",
      sortOrder: 1,
      works: [
        {
          title: "Studiu sculptural clasic (Demo)",
          titleEn: "Classical Sculptural Study (Demo)",
          description: "Exemplu demonstrativ pentru categoria Realism — înlocuiește din Admin.",
          descriptionEn: "Demo example for the Realism category — replace in Admin.",
          imageUrl: "/images/demo/cat-realism.jpg",
          bodyZone: "Antebraț",
          bodyZoneEn: "Forearm",
          sessionDuration: "5–6 ore",
          sessionDurationEn: "5–6 hours",
          featured: true,
        },
        {
          title: "Compoziție realistă cu texturi (Demo)",
          titleEn: "Textured Realism Composition (Demo)",
          description: "Lucrare demonstrativă cu accent pe contrast și profunzime.",
          descriptionEn: "Demo piece focusing on contrast and depth.",
          imageUrl: "/images/demo/work-1.jpg",
          bodyZone: "Braț superior",
          bodyZoneEn: "Upper arm",
          sessionDuration: "1 sesiune extinsă",
          sessionDurationEn: "1 full-day session",
          featured: false,
        },
      ],
    },
    {
      name: "Black & Grey",
      nameEn: "Black & Grey",
      slug: "black-and-grey",
      coverImageUrl: "/images/demo/cat-black-and-grey.jpg",
      shortDescription:
        "Jocuri dramatice de lumină și umbră exclusiv în tonuri de negru și gri, cu contrast editorial atemporal.",
      shortDescriptionEn:
        "Dramatic interplay of light and shadow rendered solely in black and grey tones with timeless editorial contrast.",
      techniquesDescription:
        "Tehnică bazată pe diluții calibrate de pigment negru, whip-shading controlat și utilizarea pielii naturale ca spațiu negativ luminos.",
      techniquesDescriptionEn:
        "Technique built on calibrated black-ink dilutions, controlled whip-shading, and natural skin preserved as luminous negative space.",
      processDescription:
        "Analizăm fluxul muscular al zonei corpului pentru ca umbrele să urmărească natural mișcarea, asigurând o vindecare uniformă și contrast stabil în timp.",
      processDescriptionEn:
        "We study the anatomical flow of the area so shadows follow natural movement, ensuring even healing and lasting contrast.",
      sortOrder: 2,
      works: [
        {
          title: "Atmosferă Black & Grey (Demo)",
          titleEn: "Black & Grey Atmosphere (Demo)",
          description: "Exemplu demonstrativ — tranziții de gri și texturi organice.",
          descriptionEn: "Demo example — smooth grey transitions and organic textures.",
          imageUrl: "/images/demo/cat-black-and-grey.jpg",
          bodyZone: "Antebraț / Braț",
          bodyZoneEn: "Forearm / Arm",
          sessionDuration: "4–5 ore",
          sessionDurationEn: "4–5 hours",
          featured: true,
        },
        {
          title: "Studiu monocrom întunecat (Demo)",
          titleEn: "Dark Monochrome Study (Demo)",
          description: "Exemplu demonstrativ cu umbre profunde.",
          descriptionEn: "Demo study with deep shadows.",
          imageUrl: "/images/demo/work-1.jpg",
          bodyZone: "Umăr",
          bodyZoneEn: "Shoulder",
          sessionDuration: "5 ore",
          sessionDurationEn: "5 hours",
          featured: false,
        },
      ],
    },
    {
      name: "Gothic",
      nameEn: "Gothic",
      slug: "gothic",
      coverImageUrl: "/images/demo/cat-gothic.jpg",
      shortDescription:
        "Estetică întunecată inspirată din arhitectura catedralelor, filigran medieval, gravură și simbolism nocturnal.",
      shortDescriptionEn:
        "Dark aesthetic inspired by cathedral architecture, medieval filigree, engraving, and nocturnal symbolism.",
      techniquesDescription:
        "Combinăm linii arhitecturale ferme, texturi de gravură (woodcut / etching), negru saturat (blackwork) și detalii ornamentale simetrice.",
      techniquesDescriptionEn:
        "We combine crisp architectural lines, woodcut/etching textures, saturated blackwork, and symmetrical ornamental detail.",
      processDescription:
        "Construim compoziția plecând de la elemente gotice autentice adaptate proporțiilor corpului, calibrând densitatea negrului astfel încât ornamentația să rămână lizibilă.",
      processDescriptionEn:
        "We compose each piece from authentic gothic motifs tailored to body proportions, balancing black density so ornamentation stays sharp.",
      sortOrder: 3,
      works: [
        {
          title: "Ornamentică Gotică (Demo)",
          titleEn: "Gothic Ornamentation (Demo)",
          description: "Exemplu demonstrativ — motive arhitecturale și spini stilizați.",
          descriptionEn: "Demo example — architectural motifs and stylized thorns.",
          imageUrl: "/images/demo/cat-gothic.jpg",
          bodyZone: "Antebraț",
          bodyZoneEn: "Forearm",
          sessionDuration: "4 ore",
          sessionDurationEn: "4 hours",
          featured: true,
        },
        {
          title: "Simbolism Nocturnal & Filigran (Demo)",
          titleEn: "Nocturnal Symbolism & Filigree (Demo)",
          description: "Exemplu demonstrativ pentru compoziții gotice.",
          descriptionEn: "Demo example for gothic compositions.",
          imageUrl: "/images/demo/work-3.jpg",
          bodyZone: "Spate / Omoplat",
          bodyZoneEn: "Upper back / Shoulder blade",
          sessionDuration: "3–4 ore",
          sessionDurationEn: "3–4 hours",
          featured: false,
        },
      ],
    },
    {
      name: "Geometric",
      nameEn: "Geometric",
      slug: "geometric",
      coverImageUrl: "/images/demo/cat-geometric.jpg",
      shortDescription:
        "Simetrie riguroasă, geometrie sacră și structuri liniare de precizie, proiectate matematic pe anatomie.",
      shortDescriptionEn:
        "Rigorous symmetry, sacred geometry, and precision line structures engineered mathematically onto body anatomy.",
      techniquesDescription:
        "Execuție cu ace round liner strânse, tensiune constantă a pielii și aliniere strictă a unghiurilor pentru linii curate și intersectări impecabile.",
      techniquesDescriptionEn:
        "Executed with tight round liners, steady skin tension, and strict angular alignment for clean lines and crisp intersections.",
      processDescription:
        "Măsurăm zona în poziție neutră, realizăm designul vectorizat la scară 1:1 și verificăm poziționarea șablonului din multiple unghiuri înainte de tatuare.",
      processDescriptionEn:
        "We measure the area in neutral posture, build a 1:1 vectorized design, and verify stencil alignment from multiple angles before tattooing.",
      sortOrder: 4,
      works: [
        {
          title: "Geometrie Sacră (Demo)",
          titleEn: "Sacred Geometry (Demo)",
          description: "Exemplu demonstrativ — linii curate și simetrie precisă.",
          descriptionEn: "Demo example — clean linework and exact symmetry.",
          imageUrl: "/images/demo/cat-geometric.jpg",
          bodyZone: "Antebraț",
          bodyZoneEn: "Forearm",
          sessionDuration: "3–4 ore",
          sessionDurationEn: "3–4 hours",
          featured: true,
        },
        {
          title: "Structură Arhitecturală (Demo)",
          titleEn: "Architectural Structure (Demo)",
          description: "Exemplu demonstrativ — sleeve geometric modular.",
          descriptionEn: "Demo example — modular geometric sleeve.",
          imageUrl: "/images/demo/work-2.jpg",
          bodyZone: "Braț complet",
          bodyZoneEn: "Full sleeve",
          sessionDuration: "2 sesiuni",
          sessionDurationEn: "2 sessions",
          featured: false,
        },
      ],
    },
    {
      name: "Dotwork",
      nameEn: "Dotwork",
      slug: "dotwork",
      coverImageUrl: "/images/demo/cat-dotwork.jpg",
      shortDescription:
        "Umbre construite din mii de puncte individuale, oferind o textură catifelată și o profunzime organică aparte.",
      shortDescriptionEn:
        "Shading built from thousands of individual dots, yielding a velvety texture and distinctive organic depth.",
      techniquesDescription:
        "Punctare ritmică controlată (stippling) cu variație de densitate, fără umplere compactă agresivă, ideală pentru mandale, geometrie și motive lunare.",
      techniquesDescriptionEn:
        "Controlled rhythmic stippling with variable dot density, avoiding harsh packing—ideal for mandalas, geometry, and lunar motifs.",
      processDescription:
        "Trasăm structura de ghidaj discret, apoi construim gradienții strat cu strat prin densitatea punctelor, obținând o vindecare extrem de blândă pentru piele.",
      processDescriptionEn:
        "We lay a delicate guide structure, then build gradients layer by layer through dot density, resulting in remarkably gentle healing.",
      sortOrder: 5,
      works: [
        {
          title: "Mandala & Stippling Lunar (Demo)",
          titleEn: "Mandala & Lunar Stippling (Demo)",
          description: "Exemplu demonstrativ — gradienți realizați exclusiv din puncte.",
          descriptionEn: "Demo example — gradients built purely from dots.",
          imageUrl: "/images/demo/cat-dotwork.jpg",
          bodyZone: "Gambă / Antebraț",
          bodyZoneEn: "Calf / Forearm",
          sessionDuration: "4–5 ore",
          sessionDurationEn: "4–5 hours",
          featured: true,
        },
        {
          title: "Textură Dotwork & Geometrie (Demo)",
          titleEn: "Dotwork & Geometry Texture (Demo)",
          description: "Exemplu demonstrativ de integrare dotwork.",
          descriptionEn: "Demo example of dotwork integration.",
          imageUrl: "/images/demo/work-2.jpg",
          bodyZone: "Antebraț",
          bodyZoneEn: "Forearm",
          sessionDuration: "4 ore",
          sessionDurationEn: "4 hours",
          featured: false,
        },
      ],
    },
    {
      name: "Fine Line",
      nameEn: "Fine Line",
      slug: "fine-line",
      coverImageUrl: "/images/demo/cat-fine-line.jpg",
      shortDescription:
        "Linii ultra-fine, ilustrații botanice, micro-simboluri și detalii minimaliste cu eleganță discretă.",
      shortDescriptionEn:
        "Ultra-delicate lines, botanical illustrations, micro-symbols, and minimalist details with understated elegance.",
      techniquesDescription:
        "Lucru de înaltă finețe cu ace single-needle sau 3RL subțiri, viteză și adâncime atent calibrate pentru a preveni migrarea pigmentului.",
      techniquesDescriptionEn:
        "Precision work using single-needle or fine 3RL configurations with carefully calibrated speed and depth to prevent ink spread.",
      processDescription:
        "Ajustăm grosimea fiecărei linii la tipul de piele și zona aleasă, păstrând aerisirea compoziției pentru claritate pe termen lung.",
      processDescriptionEn:
        "We calibrate line weight to skin type and placement, maintaining open breathing room in the composition for long-term clarity.",
      sortOrder: 6,
      works: [
        {
          title: "Botanică & Pumnal Fine Line (Demo)",
          titleEn: "Fine Line Botanicals & Dagger (Demo)",
          description: "Exemplu demonstrativ — linii delicate și contrast echilibrat.",
          descriptionEn: "Demo example — delicate lines and balanced contrast.",
          imageUrl: "/images/demo/cat-fine-line.jpg",
          bodyZone: "Încheietură / Antebraț",
          bodyZoneEn: "Wrist / Forearm",
          sessionDuration: "1.5–2.5 ore",
          sessionDurationEn: "1.5–2.5 hours",
          featured: true,
        },
        {
          title: "Ilustrație Minimalistă (Demo)",
          titleEn: "Minimalist Illustration (Demo)",
          description: "Exemplu demonstrativ Fine Line pe omoplat.",
          descriptionEn: "Demo Fine Line piece on upper back.",
          imageUrl: "/images/demo/work-3.jpg",
          bodyZone: "Spate",
          bodyZoneEn: "Back",
          sessionDuration: "2–3 ore",
          sessionDurationEn: "2–3 hours",
          featured: false,
        },
      ],
    },
    {
      name: "Custom Designs",
      nameEn: "Custom Designs",
      slug: "custom-designs",
      coverImageUrl: "/images/demo/cat-custom-designs.jpg",
      shortDescription:
        "Concepte unicat desenate de la zero special pentru tine, îmbinând viziunea ta cu identitatea vizuală a atelierului.",
      shortDescriptionEn:
        "One-of-a-kind concepts drawn from scratch exclusively for you, merging your vision with the studio's visual identity.",
      techniquesDescription:
        "Abordare mixtă — fuziune între blackwork, realism, fine line sau ornamente gotice, adaptată exclusiv proiectului unic.",
      techniquesDescriptionEn:
        "Mixed-media approach fusing blackwork, realism, fine line, or gothic ornaments tailored solely to your unique project.",
      processDescription:
        "Pornim de la povestea și referințele tale, realizăm schițe conceptuale dedicate și rafinăm designul înainte de sesiune pentru un rezultat irrepetabil.",
      processDescriptionEn:
        "Starting from your story and references, we create bespoke concept sketches and refine the design prior to the session for an unrepeatable piece.",
      sortOrder: 7,
      works: [
        {
          title: "Concept Unicat Desenat Manual (Demo)",
          titleEn: "Hand-Drawn Bespoke Concept (Demo)",
          description: "Exemplu demonstrativ — schiță personalizată pe structura corpului.",
          descriptionEn: "Demo example — custom sketch tailored to body structure.",
          imageUrl: "/images/demo/cat-custom-designs.jpg",
          bodyZone: "Zonă personalizată",
          bodyZoneEn: "Custom placement",
          sessionDuration: "Variabil",
          sessionDurationEn: "Varies",
          featured: true,
        },
        {
          title: "Proiect Mixt Personalizat (Demo)",
          titleEn: "Custom Mixed-Style Project (Demo)",
          description: "Exemplu demonstrativ — fuziune gotic și blackwork.",
          descriptionEn: "Demo example — gothic & blackwork fusion.",
          imageUrl: "/images/demo/work-1.jpg",
          bodyZone: "Braț / Piept",
          bodyZoneEn: "Arm / Chest",
          sessionDuration: "Sesiune dedicată",
          sessionDurationEn: "Dedicated session",
          featured: false,
        },
      ],
    },
  ];

  const existingCategoryCount = await prisma.styleCategory.count();

  for (const cat of categoriesData) {
    const existing = await prisma.styleCategory.findUnique({
      where: { slug: cat.slug },
      include: { works: true },
    });

    if (!existing) {
      // Only seed default demo categories/works on a brand-new empty database.
      // Never resurrect demo categories or AI images deleted by the admin.
      if (existingCategoryCount > 0) continue;

      await prisma.styleCategory.create({
        data: {
          name: cat.name,
          nameEn: cat.nameEn,
          slug: cat.slug,
          coverImageUrl: cat.coverImageUrl,
          shortDescription: cat.shortDescription,
          shortDescriptionEn: cat.shortDescriptionEn,
          techniquesDescription: cat.techniquesDescription,
          techniquesDescriptionEn: cat.techniquesDescriptionEn,
          processDescription: cat.processDescription,
          processDescriptionEn: cat.processDescriptionEn,
          sortOrder: cat.sortOrder,
          isActive: true,
          isDemoPlaceholder: true,
          works: {
            create: cat.works.map((w, idx) => ({
              title: w.title,
              titleEn: w.titleEn,
              description: w.description,
              descriptionEn: w.descriptionEn,
              imageUrl: w.imageUrl,
              bodyZone: w.bodyZone,
              bodyZoneEn: w.bodyZoneEn,
              sessionDuration: w.sessionDuration,
              sessionDurationEn: w.sessionDurationEn,
              featured: w.featured,
              isDemoPlaceholder: true,
              sortOrder: idx + 1,
            })),
          },
        },
      });
    } else {
      await prisma.styleCategory.update({
        where: { id: existing.id },
        data: {
          ...(existing.nameEn ? {} : { nameEn: cat.nameEn }),
          ...(existing.shortDescriptionEn ? {} : { shortDescriptionEn: cat.shortDescriptionEn }),
          ...(existing.techniquesDescriptionEn ? {} : { techniquesDescriptionEn: cat.techniquesDescriptionEn }),
          ...(existing.processDescriptionEn ? {} : { processDescriptionEn: cat.processDescriptionEn }),
        },
      });
      for (const w of existing.works) {
        const match = cat.works.find((item) => item.title === w.title);
        if (match) {
          await prisma.tattooWork.update({
            where: { id: w.id },
            data: {
              ...(w.titleEn ? {} : { titleEn: match.titleEn }),
              ...(w.descriptionEn ? {} : { descriptionEn: match.descriptionEn }),
              ...(w.bodyZoneEn ? {} : { bodyZoneEn: match.bodyZoneEn }),
              ...(w.sessionDurationEn ? {} : { sessionDurationEn: match.sessionDurationEn }),
            },
          });
        }
      }
    }
  }

  const pricingData = [
    {
      name: "Tatuaje mici",
      nameEn: "Small Tattoos",
      priceLabel: "[Ex: de la XXX RON — Editabil]",
      priceLabelEn: "[e.g. from XXX RON — Editable]",
      durationEstimate: "1 – 2 ore",
      durationEstimateEn: "1 – 2 hours",
      description:
        "Simboluri minimaliste, lettering discret sau lucrări fine line până la aproximativ 7–8 cm.",
      descriptionEn:
        "Minimalist symbols, subtle lettering, or fine-line pieces up to roughly 7–8 cm.",
      includesText:
        "Consultație preliminară • Pregătire design & șablon • Materiale sterile de unică folosință • Ghid complet de aftercare",
      includesTextEn:
        "Initial consultation • Design & stencil prep • Single-use sterile supplies • Complete aftercare guide",
      sortOrder: 1,
    },
    {
      name: "Tatuaje medii",
      nameEn: "Medium Tattoos",
      priceLabel: "[Ex: XXX – XXX RON — Editabil]",
      priceLabelEn: "[e.g. XXX – XXX RON — Editable]",
      durationEstimate: "2 – 4 ore",
      durationEstimateEn: "2 – 4 hours",
      description:
        "Compoziții echilibrate pentru antebraț, gambă sau umăr (aprox. 10–18 cm), în stil fine line, dotwork, gothic sau black & grey.",
      descriptionEn:
        "Balanced compositions for forearm, calf, or shoulder (approx. 10–18 cm) in fine line, dotwork, gothic, or black & grey.",
      includesText:
        "Design adaptat anatomiei • Ajustări pre-sesiune • Consumabile premium • Asistență post-tatuare",
      includesTextEn:
        "Anatomy-tailored design • Pre-session refinements • Premium consumables • Post-session support",
      sortOrder: 2,
    },
    {
      name: "Tatuaje mari",
      nameEn: "Large Tattoos",
      priceLabel: "[Ex: de la XXX RON — Editabil]",
      priceLabelEn: "[e.g. from XXX RON — Editable]",
      durationEstimate: "4 – 7 ore",
      durationEstimateEn: "4 – 7 hours",
      description:
        "Piese ample cu nivel ridicat de detaliu, realism sculptural, compoziții gotice sau geometrie complexă.",
      descriptionEn:
        "Large-scale detailed pieces, sculptural realism, gothic compositions, or intricate geometry.",
      includesText:
        "Schiță detaliată dedicată • Sesiune concentrată cu pauze • Tușuri și ace profesionale • Suport pe durata vindecării",
      includesTextEn:
        "Detailed dedicated sketch • Focused session with breaks • Professional inks & needles • Healing support",
      sortOrder: 3,
    },
    {
      name: "Proiecte personalizate",
      nameEn: "Custom Projects",
      priceLabel: "[Estimare personalizată — Editabil]",
      priceLabelEn: "[Custom quote — Editable]",
      durationEstimate: "Proiect dedicat",
      durationEstimateEn: "Dedicated project",
      description:
        "Lucrări unicat concepute integral de la zero (sleeve-uri, proiecte pe spate sau piese conceptuale multi-stil).",
      descriptionEn:
        "One-of-a-kind works designed entirely from scratch (sleeves, full-back pieces, or multi-style concept projects).",
      includesText:
        "Concept art exclusiv • Planificare pe etape • Prioritizare programări succesive • Design unic nereprodus",
      includesTextEn:
        "Exclusive concept art • Staged planning • Priority follow-up bookings • Never-repeated design",
      sortOrder: 4,
    },
    {
      name: "Sesiuni extinse",
      nameEn: "Full-Day Sessions",
      priceLabel: "[Tarif / zi — Editabil]",
      priceLabelEn: "[Day rate — Editable]",
      durationEstimate: "6 – 8 ore / zi",
      durationEstimateEn: "6 – 8 hours / day",
      description:
        "Sesiuni de o zi întreagă dedicate proiectelor complexe de realism, black & grey sau acoperiri (cover-up) ce necesită continuitate.",
      descriptionEn:
        "Full-day sessions dedicated to complex realism, black & grey, or cover-up projects requiring uninterrupted progress.",
      includesText:
        "Blocare exclusivă a zilei de lucru • Ritm adaptat confortului tău • Planificare optimizată a detaliilor",
      includesTextEn:
        "Exclusive full-day booking • Pace tailored to your comfort • Optimized detail execution",
      sortOrder: 5,
    },
  ];

  const existingTiers = await prisma.pricingTier.findMany();
  if (existingTiers.length === 0) {
    await prisma.pricingTier.createMany({
      data: pricingData.map((t) => ({
        ...t,
        isActive: true,
        isDemoPlaceholder: true,
      })),
    });
  } else {
    for (const tier of existingTiers) {
      const match = pricingData.find((p) => p.name === tier.name);
      if (match) {
        await prisma.pricingTier.update({
          where: { id: tier.id },
          data: {
            ...(tier.nameEn ? {} : { nameEn: match.nameEn }),
            ...(tier.priceLabelEn ? {} : { priceLabelEn: match.priceLabelEn }),
            ...(tier.durationEstimateEn ? {} : { durationEstimateEn: match.durationEstimateEn }),
            ...(tier.descriptionEn ? {} : { descriptionEn: match.descriptionEn }),
            ...(tier.includesTextEn ? {} : { includesTextEn: match.includesTextEn }),
          },
        });
      }
    }
  }

  const aftercareData = [
    {
      stepNumber: 1,
      title: "Primele ore după tatuare",
      titleEn: "First Hours After Tattooing",
      timeframe: "Ore 0 – 24",
      timeframeEn: "Hours 0 – 24",
      iconKey: "shield",
      imageUrl: "/images/demo/cat-fine-line.jpg",
      summary:
        "Protejarea zonei proaspăt tatuate împotriva bacteriilor și frecării mecanice în primele ore critice.",
      summaryEn:
        "Protecting the freshly tattooed area against bacteria and friction during the critical first hours.",
      details:
        "Păstrează folia aplicată în studio exact durata indicată de artist (de regulă 2–4 ore pentru folia clasică sau conform indicațiilor pentru folia protectoare respirabilă).",
      detailsEn:
        "Keep the studio wrap on for the exact duration advised by the artist (typically 2–4 hours for standard wrap, or as instructed for breathable film).",
      doList:
        "Spală-te pe mâini cu săpun înainte de a atinge zona • Odihnește-te și hidratează-te • Poartă haine curate, lejere din bumbac",
      doListEn:
        "Wash hands with soap before touching the area • Rest and stay hydrated • Wear clean, loose cotton clothing",
      dontList:
        "Nu atinge tatuajul cu mâinile nespălate • Nu desface folia prematur în medii prăfuite",
      dontListEn:
        "Never touch the tattoo with unwashed hands • Do not remove the wrap early in dusty environments",
      sortOrder: 1,
    },
    {
      stepNumber: 2,
      title: "Curățarea tatuajului",
      titleEn: "Cleaning the Tattoo",
      timeframe: "Zilele 1 – 14",
      timeframeEn: "Days 1 – 14",
      iconKey: "droplets",
      imageUrl: "/images/demo/cat-dotwork.jpg",
      summary:
        "Spălare delicată de 2 ori pe zi cu apă călduță și săpun antibacterian neutru, fără parfum.",
      summaryEn:
        "Gentle washing twice daily with lukewarm water and mild fragrance-free antibacterial soap.",
      details:
        "Curăță ușor cu palma pentru a îndepărta excesul de plasmă și tuș, clătește cu apă călduță (nu fierbinte) și tamponează blând cu un prosop de hârtie curat.",
      detailsEn:
        "Wash gently with clean fingertips to remove excess plasma and ink, rinse with lukewarm water, and pat dry with a clean paper towel.",
      doList:
        "Folosește săpun blând fără alcool sau parfum • Lasă pielea să respire 10–15 minute după spălare • Tamponează ușor cu șervețel de unică folosință",
      doListEn:
        "Use alcohol-free, fragrance-free gentle soap • Let skin air dry 10–15 minutes • Pat dry with a single-use paper towel",
      dontList:
        "Nu freca pielea cu bureți sau prosoape textile refolosite • Nu folosi jet de apă fierbinte direct pe tatuaj",
      dontListEn:
        "Do not scrub with sponges or reused cloth towels • Avoid direct hot water pressure",
      sortOrder: 2,
    },
    {
      stepNumber: 3,
      title: "Hidratarea",
      titleEn: "Moisturizing",
      timeframe: "Zilele 2 – 21",
      timeframeEn: "Days 2 – 21",
      iconKey: "sparkles",
      imageUrl: "/images/demo/cat-black-and-grey.jpg",
      summary:
        "Aplicarea unui strat foarte subțire de cremă specializată pentru tatuaje, pentru elasticitatea pielii.",
      summaryEn:
        "Applying a very thin layer of dedicated tattoo aftercare balm to keep skin supple.",
      details:
        "După ce pielea este complet uscată, masează o cantitate mică de unguent dedicat recomandat în studio până la absorbție. Pielea trebuie să rămână hidratată, nu sufocată.",
      detailsEn:
        "Once skin is completely dry, massage a tiny amount of studio-recommended ointment until absorbed. Skin should stay hydrated, never suffocated.",
      doList:
        "Aplică un strat subțire de 2–3 ori pe zi • Folosește produse dedicate vindecării tatuajelor",
      doListEn:
        "Apply a thin layer 2–3 times daily • Use products formulated specifically for tattoo healing",
      dontList:
        "Nu aplica straturi groase de cremă care blochează porii • Nu folosi creme parfumate sau cu alcool",
      dontListEn:
        "Do not apply thick layers that clog pores • Avoid scented or alcohol-based lotions",
      sortOrder: 3,
    },
    {
      stepNumber: 4,
      title: "Procesul de vindecare",
      titleEn: "The Healing Process",
      timeframe: "Săptămânile 1 – 4",
      timeframeEn: "Weeks 1 – 4",
      iconKey: "clock",
      imageUrl: "/images/demo/cat-gothic.jpg",
      summary:
        "Cojirea ușoară și mâncărimea sunt etape normale ale regenerării epidermei.",
      summaryEn:
        "Light flaking and mild itching are completely normal stages of skin regeneration.",
      details:
        "Între zilele 4 și 10 tatuajul va forma o peliculă fină care se exfoliază treptat. Este absolut normal ca nuanțele să pară ușor mate până la refacerea completă a stratului superficial.",
      detailsEn:
        "Between days 4 and 10 a thin layer forms and peels naturally. It is normal for tones to look slightly milky until the top skin layer settles.",
      doList:
        "Lasă cojile să cadă natural • Aplică cremă calmantă dacă apare senzația de piele întinsă",
      doListEn:
        "Let flakes shed naturally • Apply soothing balm if skin feels tight",
      dontList:
        "Nu trage, nu rupe și nu scărpina cojile — riști pierderea pigmentului și cicatrici",
      dontListEn:
        "Never pick, peel, or scratch scabs — this risks ink loss and scarring",
      sortOrder: 4,
    },
    {
      stepNumber: 5,
      title: "Ce trebuie evitat",
      titleEn: "What to Avoid",
      timeframe: "Primele 2 – 4 săptămâni",
      timeframeEn: "First 2 – 4 weeks",
      iconKey: "ban",
      imageUrl: "/images/demo/cat-geometric.jpg",
      summary:
        "Evită înmuierea prelungită în apă, soarele direct, solarul și efortul intens cu transpirație excesivă.",
      summaryEn:
        "Avoid soaking in water, direct sunlight, tanning beds, and heavy workouts with excessive sweat.",
      details:
        "Până la vindecarea completă a pielii, micro-leziunile sunt vulnerabile la infecții și decolorare prematură cauzată de UV sau clor.",
      detailsEn:
        "Until fully healed, micro-abrasions remain vulnerable to infection and premature fading from UV rays or chlorine.",
      doList:
        "Fă doar dușuri scurte • Protejează zona cu haine lejere dacă ieși afară",
      doListEn:
        "Take short showers only • Shield the area with loose clothing outdoors",
      dontList:
        "Fără piscină, mare, cadă, saună sau jacuzzi minim 3 săptămâni • Fără expunere la soare/solar • Evită sala intensă în primele zile",
      dontListEn:
        "No pools, ocean, baths, sauna, or hot tubs for at least 3 weeks • No sun/tanning • Pause intense gym workouts for the first few days",
      sortOrder: 5,
    },
    {
      stepNumber: 6,
      title: "Menținerea tatuajului pe termen lung",
      titleEn: "Long-Term Tattoo Care",
      timeframe: "Pe viață",
      timeframeEn: "For life",
      iconKey: "sun",
      imageUrl: "/images/demo/cat-realism.jpg",
      summary:
        "Protecția solară constantă (SPF 50+) și hidratarea regulată păstrează contrastul și liniile clare ani la rând.",
      summaryEn:
        "Consistent sun protection (SPF 50+) and regular moisturizing preserve sharp lines and contrast for years.",
      details:
        "După vindecarea completă (aprox. 4–6 săptămâni), radiațiile UV rămân principalul factor de estompare a tușului. Protejează tatuajul la fiecare expunere solară.",
      detailsEn:
        "After full healing (approx. 4–6 weeks), UV exposure remains the primary cause of fading. Protect your tattoo every time it sees direct sun.",
      doList:
        "Aplică cremă cu SPF 50+ înainte de expunerea la soare • Menține pielea hidratată • Programează un retuș dacă este necesar",
      doListEn:
        "Apply SPF 50+ sunscreen before sun exposure • Keep skin moisturized • Schedule a touch-up if needed",
      dontList:
        "Nu expune tatuajele la bronz agresiv fără protecție UV",
      dontListEn:
        "Avoid aggressive tanning without UV protection",
      sortOrder: 6,
    },
  ];

  const existingAftercare = await prisma.aftercareStep.findMany();
  if (existingAftercare.length === 0) {
    await prisma.aftercareStep.createMany({ data: aftercareData });
  } else {
    for (const step of existingAftercare) {
      const match = aftercareData.find((a) => a.stepNumber === step.stepNumber);
      if (match) {
        await prisma.aftercareStep.update({
          where: { id: step.id },
          data: {
            ...(step.titleEn ? {} : { titleEn: match.titleEn }),
            ...(step.timeframeEn ? {} : { timeframeEn: match.timeframeEn }),
            ...(step.summaryEn ? {} : { summaryEn: match.summaryEn }),
            ...(step.detailsEn ? {} : { detailsEn: match.detailsEn }),
            ...(step.doListEn ? {} : { doListEn: match.doListEn }),
            ...(step.dontListEn ? {} : { dontListEn: match.dontListEn }),
          },
        });
      }
    }
  }

  const reviewsData = [
    {
      clientName: "Exemplu demonstrativ — Client #1",
      clientNameEn: "Demo Example — Client #1",
      rating: 5,
      content:
        "[Conținut demonstrativ — Aici vor fi afișate recenziile reale ale clienților după adăugarea lor din panoul de administrare. Poți include impresii despre atmosferă, igienă și rezultatul final.]",
      contentEn:
        "[Demo content — Real client testimonials will appear here once added from the admin panel. You can include feedback on studio atmosphere, hygiene, and the healed result.]",
      tattooImageUrl: "/images/demo/cat-realism.jpg",
      styleLabel: "Realism (Exemplu)",
      styleLabelEn: "Realism (Demo)",
    },
    {
      clientName: "Exemplu demonstrativ — Client #2",
      clientNameEn: "Demo Example — Client #2",
      rating: 5,
      content:
        "[Conținut demonstrativ — Text exemplu pentru evaluarea experienței de lucru, atenției la detalii și procesului de design personalizat.]",
      contentEn:
        "[Demo content — Example placeholder for sharing client feedback on session experience, precision, and custom design collaboration.]",
      tattooImageUrl: "/images/demo/cat-gothic.jpg",
      styleLabel: "Gothic (Exemplu)",
      styleLabelEn: "Gothic (Demo)",
    },
    {
      clientName: "Exemplu demonstrativ — Client #3",
      clientNameEn: "Demo Example — Client #3",
      rating: 5,
      content:
        "[Conținut demonstrativ — Înlocuiește sau șterge acest card din secțiunea Recenzii a panoului /admin imediat ce adaugi mărturii autentice.]",
      contentEn:
        "[Demo content — Replace or delete this placeholder card in /admin -> Reviews as soon as you publish authentic client reviews.]",
      tattooImageUrl: "",
      styleLabel: "Fine Line (Exemplu)",
      styleLabelEn: "Fine Line (Demo)",
    },
  ];

  const existingReviews = await prisma.review.findMany();
  if (existingReviews.length === 0) {
    await prisma.review.createMany({
      data: reviewsData.map((r) => ({
        ...r,
        isDemoPlaceholder: true,
        isPublished: true,
      })),
    });
  } else {
    for (const rev of existingReviews) {
      const match = reviewsData.find((r) => r.clientName === rev.clientName);
      if (match) {
        await prisma.review.update({
          where: { id: rev.id },
          data: {
            ...(rev.clientNameEn ? {} : { clientNameEn: match.clientNameEn }),
            ...(rev.contentEn ? {} : { contentEn: match.contentEn }),
            ...(rev.styleLabelEn ? {} : { styleLabelEn: match.styleLabelEn }),
          },
        });
      }
    }
  }

  const faqData = [
    {
      question: "Cum pot face o programare?",
      questionEn: "How can I book an appointment?",
      answer:
        "Completează formularul din secțiunea Programări cu datele tale, stilul dorit, zona corpului, dimensiunea aproximativă și imagini de referință. Solicitarea intră în analiză (nu este confirmată automat), iar artistul te contactează pentru a stabili data finală și detaliile sesiunii.",
      answerEn:
        "Fill out the booking form in the Bookings section with your details, desired style, placement, approximate size, and reference images. Requests are reviewed manually (never auto-confirmed), and the artist will contact you to confirm availability.",
      sortOrder: 1,
    },
    {
      question: "Cum se stabilește prețul unui tatuaj?",
      questionEn: "How is the price of a tattoo determined?",
      answer:
        "Prețul este calculat individual în funcție de dimensiunea finală în centimetri, complexitatea detaliilor, stilul abordat, zona corpului și timpul estimat pentru execuție. Poți solicita o estimare orientativă direct prin formularul de programare.",
      answerEn:
        "Pricing is calculated individually based on final dimensions, detail complexity, style, body placement, and estimated session time. You can request an estimate directly through the booking form.",
      sortOrder: 2,
    },
    {
      question: "Pot veni cu propriul design?",
      questionEn: "Can I bring my own design?",
      answer:
        "Da. Poți încărca imagini de referință sau schițe proprii în formularul de programare. Artistul le va adapta din punct de vedere tehnic și estetic pe anatomia zonei alese, astfel încât tatuajul să arate impecabil și să reziste bine în timp.",
      answerEn:
        "Yes. You can upload your own sketches or reference images in the booking form. The artist will refine and adapt them technically and aesthetically to your anatomy so the tattoo heals cleanly and endures.",
      sortOrder: 3,
    },
    {
      question: "Cât durează realizarea unui tatuaj?",
      questionEn: "How long does a tattoo session take?",
      answer:
        "Durata variază de la 1–2 ore pentru piese minimaliste sau fine line de mici dimensiuni, până la 4–7 ore pentru lucrări medii sau mari, ori mai multe sesiuni extinse pentru proiecte complexe (sleeve, spate complet).",
      answerEn:
        "Duration ranges from 1–2 hours for small minimalist or fine-line tattoos, up to 4–7 hours for medium/large works, or multiple full-day sessions for large custom projects (sleeves, full back).",
      sortOrder: 4,
    },
    {
      question: "Este necesar un avans?",
      questionEn: "Is a booking deposit required?",
      answer:
        "[Text editabil din Admin — De regulă, după analiza solicitării și confirmarea disponibilității, pentru blocarea datei în calendar și realizarea designului personalizat se solicită un avans care se scade din prețul final al sesiunii.]",
      answerEn:
        "[Editable in Admin — Typically, once your request is reviewed and availability is confirmed, a deposit is requested to lock your session date and begin custom design preparation; it is deducted from the final price.]",
      sortOrder: 5,
    },
    {
      question: "Cum trebuie să mă pregătesc înainte de tatuaj?",
      questionEn: "How should I prepare before my appointment?",
      answer:
        "Odihnește-te bine în noaptea dinainte, mănâncă o masă consistentă cu 1–2 ore înainte de programare, hidratează-te și evită alcoolul sau anticoagulantele cu cel puțin 24 de ore înainte. Poartă haine confortabile care permit acces ușor la zona tatuată.",
      answerEn:
        "Get a good night's sleep, eat a solid meal 1–2 hours before your session, stay hydrated, and avoid alcohol or blood thinners for at least 24 hours prior. Wear comfortable clothing allowing easy access to the placement.",
      sortOrder: 6,
    },
    {
      question: "Cum trebuie să îngrijesc tatuajul?",
      questionEn: "How should I care for my new tattoo?",
      answer:
        "Respectă cele 6 etape din ghidul nostru de Aftercare: păstrează folia conform indicațiilor, spală blând cu apă călduță și săpun neutru, aplică un strat subțire de cremă dedicată, nu rupe cojile și evită soarele, piscina sau sauna până la vindecarea completă.",
      answerEn:
        "Follow the 6 stages in our Aftercare guide: keep the wrap on as advised, wash gently with lukewarm water and mild soap, apply a thin layer of aftercare balm, never pick flakes, and avoid sun, pools, or sauna until fully healed.",
      sortOrder: 7,
    },
    {
      question: "Pot modifica un design înainte de programare?",
      questionEn: "Can I adjust a design before the session?",
      answer:
        "Da. Ajustările de compoziție, dimensiune sau detalii fine se discută împreună înainte de aplicarea șablonului și începerea tatuării, astfel încât să fii 100% mulțumit(ă) de varianta finală.",
      answerEn:
        "Yes. Adjustments to composition, sizing, or fine details are reviewed together before placing the stencil and starting the session so you feel 100% confident in the final artwork.",
      sortOrder: 8,
    },
  ];

  const existingFaqs = await prisma.faqItem.findMany();
  if (existingFaqs.length === 0) {
    await prisma.faqItem.createMany({
      data: faqData.map((f) => ({ ...f, isPublished: true })),
    });
  } else {
    for (const faq of existingFaqs) {
      const match = faqData.find((f) => f.question === faq.question);
      if (match) {
        await prisma.faqItem.update({
          where: { id: faq.id },
          data: {
            ...(faq.questionEn ? {} : { questionEn: match.questionEn }),
            ...(faq.answerEn ? {} : { answerEn: match.answerEn }),
          },
        });
      }
    }
  }

  console.log("Seed completed successfully for Tattoo Atelier Brașov.");
}

main()
  .catch((e) => {
    console.error("Seed error:", e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
