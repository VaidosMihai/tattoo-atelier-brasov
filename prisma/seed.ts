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

  await prisma.siteSettings.upsert({
    where: { id: "default" },
    update: {},
    create: {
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
    },
  });

  const categoriesData = [
    {
      name: "Realism",
      slug: "realism",
      coverImageUrl: "/images/demo/cat-realism.jpg",
      shortDescription:
        "Portrete, sculpturi clasice și compoziții fotografice redate cu profunzime tridimensională și micro-detalii.",
      techniquesDescription:
        "Folosim straturi succesive de tuș diluat (wash-uri de gri), ace magnum soft-edge pentru tranziții imperceptibile și iluminări albe punctuale aplicate la final pentru volum sculptural.",
      processDescription:
        "Selectăm și edităm referințele fotografice pe contrast optim, mapăm zonele de lumină și umbră pe șablonul termic și lucrăm progresiv de la tonurile închise către semitonurile fine.",
      sortOrder: 1,
      works: [
        {
          title: "Studiu sculptural clasic (Demo)",
          description: "Exemplu demonstrativ pentru categoria Realism — înlocuiește din Admin.",
          imageUrl: "/images/demo/cat-realism.jpg",
          bodyZone: "Antebraț",
          sessionDuration: "5–6 ore",
          featured: true,
        },
        {
          title: "Compoziție realistă cu texturi (Demo)",
          description: "Lucrare demonstrativă cu accent pe contrast și profunzime.",
          imageUrl: "/images/demo/work-1.jpg",
          bodyZone: "Braț superior",
          sessionDuration: "1 sesiune extinsă",
          featured: false,
        },
      ],
    },
    {
      name: "Black & Grey",
      slug: "black-and-grey",
      coverImageUrl: "/images/demo/cat-black-and-grey.jpg",
      shortDescription:
        "Jocuri dramatice de lumină și umbră exclusiv în tonuri de negru și gri, cu contrast editorial atemporal.",
      techniquesDescription:
        "Tehnică bazată pe diluții calibrate de pigment negru, whip-shading controlat și utilizarea pielii naturale ca spațiu negativ luminos.",
      processDescription:
        "Analizăm fluxul muscular al zonei corpului pentru ca umbrele să urmărească natural mișcarea, asigurând o vindecare uniformă și contrast stabil în timp.",
      sortOrder: 2,
      works: [
        {
          title: "Atmosferă Black & Grey (Demo)",
          description: "Exemplu demonstrativ — tranziții de gri și texturi organice.",
          imageUrl: "/images/demo/cat-black-and-grey.jpg",
          bodyZone: "Antebraț / Braț",
          sessionDuration: "4–5 ore",
          featured: true,
        },
        {
          title: "Studiu monocrom întunecat (Demo)",
          description: "Exemplu demonstrativ cu umbre profunde.",
          imageUrl: "/images/demo/work-1.jpg",
          bodyZone: "Umăr",
          sessionDuration: "5 ore",
          featured: false,
        },
      ],
    },
    {
      name: "Gothic",
      slug: "gothic",
      coverImageUrl: "/images/demo/cat-gothic.jpg",
      shortDescription:
        "Estetică întunecată inspirată din arhitectura catedralelor, filigran medieval, gravură și simbolism nocturnal.",
      techniquesDescription:
        "Combinăm linii arhitecturale ferme, texturi de gravură (woodcut / etching), negru saturat (blackwork) și detalii ornamentale simetrice.",
      processDescription:
        "Construim compoziția plecând de la elemente gotice autentice adaptate proporțiilor corpului, calibrând densitatea negrului astfel încât ornamentația să rămână lizibilă.",
      sortOrder: 3,
      works: [
        {
          title: "Ornamentică Gotică (Demo)",
          description: "Exemplu demonstrativ — motive arhitecturale și spini stilizați.",
          imageUrl: "/images/demo/cat-gothic.jpg",
          bodyZone: "Antebraț",
          sessionDuration: "4 ore",
          featured: true,
        },
        {
          title: "Simbolism Nocturnal & Filigran (Demo)",
          description: "Exemplu demonstrativ pentru compoziții gotice.",
          imageUrl: "/images/demo/work-3.jpg",
          bodyZone: "Spate / Omoplat",
          sessionDuration: "3–4 ore",
          featured: false,
        },
      ],
    },
    {
      name: "Geometric",
      slug: "geometric",
      coverImageUrl: "/images/demo/cat-geometric.jpg",
      shortDescription:
        "Simetrie riguroasă, geometrie sacră și structuri liniare de precizie, proiectate matematic pe anatomie.",
      techniquesDescription:
        "Execuție cu ace round liner strânse, tensiune constantă a pielii și aliniere strictă a unghiurilor pentru linii curate și intersectări impecabile.",
      processDescription:
        "Măsurăm zona în poziție neutră, realizăm designul vectorizat la scară 1:1 și verificăm poziționarea șablonului din multiple unghiuri înainte de tatuare.",
      sortOrder: 4,
      works: [
        {
          title: "Geometrie Sacră (Demo)",
          description: "Exemplu demonstrativ — linii curate și simetrie precisă.",
          imageUrl: "/images/demo/cat-geometric.jpg",
          bodyZone: "Antebraț",
          sessionDuration: "3–4 ore",
          featured: true,
        },
        {
          title: "Structură Arhitecturală (Demo)",
          description: "Exemplu demonstrativ — sleeve geometric modular.",
          imageUrl: "/images/demo/work-2.jpg",
          bodyZone: "Braț complet",
          sessionDuration: "2 sesiuni",
          featured: false,
        },
      ],
    },
    {
      name: "Dotwork",
      slug: "dotwork",
      coverImageUrl: "/images/demo/cat-dotwork.jpg",
      shortDescription:
        "Umbre construite din mii de puncte individuale, oferind o textură catifelată și o profunzime organică aparte.",
      techniquesDescription:
        "Punctare ritmică controlată (stippling) cu variație de densitate, fără umplere compactă agresivă, ideală pentru mandale, geometrie și motive lunare.",
      processDescription:
        "Trasăm structura de ghidaj discret, apoi construim gradienții strat cu strat prin densitatea punctelor, obținând o vindecare extrem de blândă pentru piele.",
      sortOrder: 5,
      works: [
        {
          title: "Mandala & Stippling Lunar (Demo)",
          description: "Exemplu demonstrativ — gradienți realizați exclusiv din puncte.",
          imageUrl: "/images/demo/cat-dotwork.jpg",
          bodyZone: "Gambă / Antebraț",
          sessionDuration: "4–5 ore",
          featured: true,
        },
        {
          title: "Textură Dotwork & Geometrie (Demo)",
          description: "Exemplu demonstrativ de integrare dotwork.",
          imageUrl: "/images/demo/work-2.jpg",
          bodyZone: "Antebraț",
          sessionDuration: "4 ore",
          featured: false,
        },
      ],
    },
    {
      name: "Fine Line",
      slug: "fine-line",
      coverImageUrl: "/images/demo/cat-fine-line.jpg",
      shortDescription:
        "Linii ultra-fine, ilustrații botanice, micro-simboluri și detalii minimaliste cu eleganță discretă.",
      techniquesDescription:
        "Lucru de înaltă finețe cu ace single-needle sau 3RL subțiri, viteză și adâncime atent calibrate pentru a preveni migrarea pigmentului.",
      processDescription:
        "Ajustăm grosimea fiecărei linii la tipul de piele și zona aleasă, păstrând aerisirea compoziției pentru claritate pe termen lung.",
      sortOrder: 6,
      works: [
        {
          title: "Botanică & Pumnal Fine Line (Demo)",
          description: "Exemplu demonstrativ — linii delicate și contrast echilibrat.",
          imageUrl: "/images/demo/cat-fine-line.jpg",
          bodyZone: "Încheietură / Antebraț",
          sessionDuration: "1.5–2.5 ore",
          featured: true,
        },
        {
          title: "Ilustrație Minimalistă (Demo)",
          description: "Exemplu demonstrativ Fine Line pe omoplat.",
          imageUrl: "/images/demo/work-3.jpg",
          bodyZone: "Spate",
          sessionDuration: "2–3 ore",
          featured: false,
        },
      ],
    },
    {
      name: "Custom Designs",
      slug: "custom-designs",
      coverImageUrl: "/images/demo/cat-custom-designs.jpg",
      shortDescription:
        "Concepte unicat desenate de la zero special pentru tine, îmbinând viziunea ta cu identitatea vizuală a atelierului.",
      techniquesDescription:
        "Abordare mixtă — fuziune între blackwork, realism, fine line sau ornamente gotice, adaptată exclusiv proiectului unic.",
      processDescription:
        "Pornim de la povestea și referințele tale, realizăm schițe conceptuale dedicate și rafinăm designul înainte de sesiune pentru un rezultat irrepetabil.",
      sortOrder: 7,
      works: [
        {
          title: "Concept Unicat Desenat Manual (Demo)",
          description: "Exemplu demonstrativ — schiță personalizată pe structura corpului.",
          imageUrl: "/images/demo/cat-custom-designs.jpg",
          bodyZone: "Zonă personalizată",
          sessionDuration: "Variabil",
          featured: true,
        },
        {
          title: "Proiect Mixt Personalizat (Demo)",
          description: "Exemplu demonstrativ — fuziune gotic și blackwork.",
          imageUrl: "/images/demo/work-1.jpg",
          bodyZone: "Braț / Piept",
          sessionDuration: "Sesiune dedicată",
          featured: false,
        },
      ],
    },
  ];

  for (const cat of categoriesData) {
    const existing = await prisma.styleCategory.findUnique({
      where: { slug: cat.slug },
    });

    if (!existing) {
      await prisma.styleCategory.create({
        data: {
          name: cat.name,
          slug: cat.slug,
          coverImageUrl: cat.coverImageUrl,
          shortDescription: cat.shortDescription,
          techniquesDescription: cat.techniquesDescription,
          processDescription: cat.processDescription,
          sortOrder: cat.sortOrder,
          isActive: true,
          isDemoPlaceholder: true,
          works: {
            create: cat.works.map((w, idx) => ({
              title: w.title,
              description: w.description,
              imageUrl: w.imageUrl,
              bodyZone: w.bodyZone,
              sessionDuration: w.sessionDuration,
              featured: w.featured,
              isDemoPlaceholder: true,
              sortOrder: idx + 1,
            })),
          },
        },
      });
    }
  }

  const existingPricingCount = await prisma.pricingTier.count();
  if (existingPricingCount === 0) {
    await prisma.pricingTier.createMany({
      data: [
        {
          name: "Tatuaje mici",
          priceLabel: "[Ex: de la XXX RON — Editabil]",
          durationEstimate: "1 – 2 ore",
          description:
            "Simboluri minimaliste, lettering discret sau lucrări fine line până la aproximativ 7–8 cm.",
          includesText:
            "Consultație preliminară • Pregătire design & șablon • Materiale sterile de unică folosință • Ghid complet de aftercare",
          sortOrder: 1,
          isActive: true,
          isDemoPlaceholder: true,
        },
        {
          name: "Tatuaje medii",
          priceLabel: "[Ex: XXX – XXX RON — Editabil]",
          durationEstimate: "2 – 4 ore",
          description:
            "Compoziții echilibrate pentru antebraț, gambă sau umăr (aprox. 10–18 cm), în stil fine line, dotwork, gothic sau black & grey.",
          includesText:
            "Design adaptat anatomiei • Ajustări pre-sesiune • Consumabile premium • Asistență post-tatuare",
          sortOrder: 2,
          isActive: true,
          isDemoPlaceholder: true,
        },
        {
          name: "Tatuaje mari",
          priceLabel: "[Ex: de la XXX RON — Editabil]",
          durationEstimate: "4 – 7 ore",
          description:
            "Piese ample cu nivel ridicat de detaliu, realism sculptural, compoziții gotice sau geometrie complexă.",
          includesText:
            "Schiță detaliată dedicată • Sesiune concentrată cu pauze • Tușuri și ace profesionale • Suport pe durata vindecării",
          sortOrder: 3,
          isActive: true,
          isDemoPlaceholder: true,
        },
        {
          name: "Proiecte personalizate",
          priceLabel: "[Estimare personalizată — Editabil]",
          durationEstimate: "Proiect dedicat",
          description:
            "Lucrări unicat concepute integral de la zero (sleeve-uri, proiecte pe spate sau piese conceptuale multi-stil).",
          includesText:
            "Concept art exclusiv • Planificare pe etape • Prioritizare programări succesive • Design unic nereprodus",
          sortOrder: 4,
          isActive: true,
          isDemoPlaceholder: true,
        },
        {
          name: "Sesiuni extinse",
          priceLabel: "[Tarif / zi — Editabil]",
          durationEstimate: "6 – 8 ore / zi",
          description:
            "Sesiuni de o zi întreagă dedicate proiectelor complexe de realism, black & grey sau acoperiri (cover-up) ce necesită continuitate.",
          includesText:
            "Blocare exclusivă a zilei de lucru • Ritm adaptat confortului tău • Planificare optimizată a detaliilor",
          sortOrder: 5,
          isActive: true,
          isDemoPlaceholder: true,
        },
      ],
    });
  }

  const existingAftercareCount = await prisma.aftercareStep.count();
  if (existingAftercareCount === 0) {
    await prisma.aftercareStep.createMany({
      data: [
        {
          stepNumber: 1,
          title: "Primele ore după tatuare",
          timeframe: "Ore 0 – 24",
          iconKey: "shield",
          imageUrl: "/images/demo/cat-fine-line.jpg",
          summary:
            "Protejarea zonei proaspăt tatuate împotriva bacteriilor și frecării mecanice în primele ore critice.",
          details:
            "Păstrează folia aplicată în studio exact durata indicată de artist (de regulă 2–4 ore pentru folia clasică sau conform indicațiilor pentru folia protectoare respirabilă).",
          doList:
            "Spală-te pe mâini cu săpun înainte de a atinge zona • Odihnește-te și hidratează-te • Poartă haine curate, lejere din bumbac",
          dontList:
            "Nu atinge tatuajul cu mâinile nespălate • Nu desface folia prematur în medii prăfuite",
          sortOrder: 1,
        },
        {
          stepNumber: 2,
          title: "Curățarea tatuajului",
          timeframe: "Zilele 1 – 14",
          iconKey: "droplets",
          imageUrl: "/images/demo/cat-dotwork.jpg",
          summary:
            "Spălare delicată de 2 ori pe zi cu apă călduță și săpun antibacterian neutru, fără parfum.",
          details:
            "Curăță ușor cu palma pentru a îndepărta excesul de plasmă și tuș, clătește cu apă călduță (nu fierbinte) și tamponează blând cu un prosop de hârtie curat.",
          doList:
            "Folosește săpun blând fără alcool sau parfum • Lasă pielea să respire 10–15 minute după spălare • Tamponează ușor cu șervețel de unică folosință",
          dontList:
            "Nu freca pielea cu bureți sau prosoape textile refolosite • Nu folosi jet de apă fierbinte direct pe tatuaj",
          sortOrder: 2,
        },
        {
          stepNumber: 3,
          title: "Hidratarea",
          timeframe: "Zilele 2 – 21",
          iconKey: "sparkles",
          imageUrl: "/images/demo/cat-black-and-grey.jpg",
          summary:
            "Aplicarea unui strat foarte subțire de cremă specializată pentru tatuaje, pentru elasticitatea pielii.",
          details:
            "După ce pielea este complet uscată, masează o cantitate mică de unguent dedicat recomandat în studio până la absorbție. Pielea trebuie să rămână hidratată, nu sufocată.",
          doList:
            "Aplică un strat subțire de 2–3 ori pe zi • Folosește produse dedicate vindecării tatuajelor",
          dontList:
            "Nu aplica straturi groase de cremă care blochează porii • Nu folosi creme parfumate sau cu alcool",
          sortOrder: 3,
        },
        {
          stepNumber: 4,
          title: "Procesul de vindecare",
          timeframe: "Săptămânile 1 – 4",
          iconKey: "clock",
          imageUrl: "/images/demo/cat-gothic.jpg",
          summary:
            "Cojirea ușoară și mâncărimea sunt etape normale ale regenerării epidermei.",
          details:
            "Între zilele 4 și 10 tatuajul va forma o peliculă fină care se exfoliază treptat. Este absolut normal ca nuanțele să pară ușor mate până la refacerea completă a stratului superficial.",
          doList:
            "Lasă cojile să cadă natural • Aplică cremă calmantă dacă apare senzația de piele întinsă",
          dontList:
            "Nu trage, nu rupe și nu scărpina cojile — riști pierderea pigmentului și cicatrici",
          sortOrder: 4,
        },
        {
          stepNumber: 5,
          title: "Ce trebuie evitat",
          timeframe: "Primele 2 – 4 săptămâni",
          iconKey: "ban",
          imageUrl: "/images/demo/cat-geometric.jpg",
          summary:
            "Evită înmuierea prelungită în apă, soarele direct, solarul și efortul intens cu transpirație excesivă.",
          details:
            "Până la vindecarea completă a pielii, micro-leziunile sunt vulnerabile la infecții și decolorare prematură cauzată de UV sau clor.",
          doList:
            "Fă doar dușuri scurte • Protejează zona cu haine lejere dacă ieși afară",
          dontList:
            "Fără piscină, mare, cadă, saună sau jacuzzi minim 3 săptămâni • Fără expunere la soare/solar • Evită sala intensă în primele zile",
          sortOrder: 5,
        },
        {
          stepNumber: 6,
          title: "Menținerea tatuajului pe termen lung",
          timeframe: "Pe viață",
          iconKey: "sun",
          imageUrl: "/images/demo/cat-realism.jpg",
          summary:
            "Protecția solară constantă (SPF 50+) și hidratarea regulată păstrează contrastul și liniile clare ani la rând.",
          details:
            "După vindecarea completă (aprox. 4–6 săptămâni), radiațiile UV rămân principalul factor de estompare a tușului. Protejează tatuajul la fiecare expunere solară.",
          doList:
            "Aplică cremă cu SPF 50+ înainte de expunerea la soare • Menține pielea hidratată • Programează un retuș dacă este necesar",
          dontList:
            "Nu expune tatuajele la bronz agresiv fără protecție UV",
          sortOrder: 6,
        },
      ],
    });
  }

  const existingReviewsCount = await prisma.review.count();
  if (existingReviewsCount === 0) {
    await prisma.review.createMany({
      data: [
        {
          clientName: "Exemplu demonstrativ — Client #1",
          rating: 5,
          content:
            "[Conținut demonstrativ — Aici vor fi afișate recenziile reale ale clienților după adăugarea lor din panoul de administrare. Poți include impresii despre atmosferă, igienă și rezultatul final.]",
          tattooImageUrl: "/images/demo/cat-realism.jpg",
          styleLabel: "Realism (Exemplu)",
          isDemoPlaceholder: true,
          isPublished: true,
        },
        {
          clientName: "Exemplu demonstrativ — Client #2",
          rating: 5,
          content:
            "[Conținut demonstrativ — Text exemplu pentru evaluarea experienței de lucru, atenției la detalii și procesului de design personalizat.]",
          tattooImageUrl: "/images/demo/cat-gothic.jpg",
          styleLabel: "Gothic (Exemplu)",
          isDemoPlaceholder: true,
          isPublished: true,
        },
        {
          clientName: "Exemplu demonstrativ — Client #3",
          rating: 5,
          content:
            "[Conținut demonstrativ — Înlocuiește sau șterge acest card din secțiunea Recenzii a panoului /admin imediat ce adaugi mărturii autentice.]",
          tattooImageUrl: "",
          styleLabel: "Fine Line (Exemplu)",
          isDemoPlaceholder: true,
          isPublished: true,
        },
      ],
    });
  }

  const existingFaqCount = await prisma.faqItem.count();
  if (existingFaqCount === 0) {
    await prisma.faqItem.createMany({
      data: [
        {
          question: "Cum pot face o programare?",
          answer:
            "Completează formularul din secțiunea Programări cu datele tale, stilul dorit, zona corpului, dimensiunea aproximativă și imagini de referință. Solicitarea intră în analiză (nu este confirmată automat), iar artistul te contactează pentru a stabili data finală și detaliile sesiunii.",
          sortOrder: 1,
          isPublished: true,
        },
        {
          question: "Cum se stabilește prețul unui tatuaj?",
          answer:
            "Prețul este calculat individual în funcție de dimensiunea finală în centimetri, complexitatea detaliilor, stilul abordat, zona corpului și timpul estimat pentru execuție. Poți solicita o estimare orientativă direct prin formularul de programare.",
          sortOrder: 2,
          isPublished: true,
        },
        {
          question: "Pot veni cu propriul design?",
          answer:
            "Da. Poți încărca imagini de referință sau schițe proprii în formularul de programare. Artistul le va adapta din punct de vedere tehnic și estetic pe anatomia zonei alese, astfel încât tatuajul să arate impecabil și să reziste bine în timp.",
          sortOrder: 3,
          isPublished: true,
        },
        {
          question: "Cât durează realizarea unui tatuaj?",
          answer:
            "Durata variază de la 1–2 ore pentru piese minimaliste sau fine line de mici dimensiuni, până la 4–7 ore pentru lucrări medii sau mari, ori mai multe sesiuni extinse pentru proiecte complexe (sleeve, spate complet).",
          sortOrder: 4,
          isPublished: true,
        },
        {
          question: "Este necesar un avans?",
          answer:
            "[Text editabil din Admin — De regulă, după analiza solicitării și confirmarea disponibilității, pentru blocarea datei în calendar și realizarea designului personalizat se solicită un avans care se scade din prețul final al sesiunii.]",
          sortOrder: 5,
          isPublished: true,
        },
        {
          question: "Cum trebuie să mă pregătesc înainte de tatuaj?",
          answer:
            "Odihnește-te bine în noaptea dinainte, mănâncă o masă consistentă cu 1–2 ore înainte de programare, hidratează-te și evită alcoolul sau anticoagulantele cu cel puțin 24 de ore înainte. Poartă haine confortabile care permit acces ușor la zona tatuată.",
          sortOrder: 6,
          isPublished: true,
        },
        {
          question: "Cum trebuie să îngrijesc tatuajul?",
          answer:
            "Respectă cele 6 etape din ghidul nostru de Aftercare: păstrează folia conform indicațiilor, spală blând cu apă călduță și săpun neutru, aplică un strat subțire de cremă dedicată, nu rupe cojile și evită soarele, piscina sau sauna până la vindecarea completă.",
          sortOrder: 7,
          isPublished: true,
        },
        {
          question: "Pot modifica un design înainte de programare?",
          answer:
            "Da. Ajustările de compoziție, dimensiune sau detalii fine se discută împreună înainte de aplicarea șablonului și începerea tatuării, astfel încât să fii 100% mulțumit(ă) de varianta finală.",
          sortOrder: 8,
          isPublished: true,
        },
      ],
    });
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
