const items = document.querySelectorAll("[data-filter], [data-hide-specialized]");
const { jsPDF } = window.jspdf;
let curCategory = "general";
const profiles = {
    general: {
        title: "Informaticien – Développement et intégration de solutions numériques",
        summary: "Informaticien polyvalent, fort d’une expérience en développement logiciel et en informatique industrielle. Je conçois et intègre des outils adaptés aux besoins des utilisateurs, avec une spécialisation récente en intelligence artificielle."
    },
    development: {
        title: "Développeur logiciel – Applications et outils métiers",
        summary: "Mon parcours associe développement d’applications, gestion des données et intégration de systèmes. Je privilégie les solutions utiles aux utilisateurs, de l’analyse des besoins à la réalisation."
    },
    industrial: {
        title: "Informaticien industriel – Logiciels et intégration IT/OT",
        summary: "Fort d’une expérience des environnements industriels, j’interviens sur les logiciels métiers, la supervision, les réseaux et la communication entre systèmes de production."
    },
    ai: {
        title: "Développeur – Intégration de solutions IA",
        summary: "Informaticien expérimenté, récemment formé à la conception d’applications intégrant l’intelligence artificielle. Je souhaite mettre ces compétences au service de l’automatisation des processus et des besoins métiers."
    }
};

function download(blob, filename)
{
    // Créer une URL temporaire
    const url = URL.createObjectURL(blob);

    // Créer un lien invisible
    const a = document.createElement("a");
    a.href = url;
    a.download = filename;

    // Déclencher le téléchargement
    a.click();

    // Nettoyage
    URL.revokeObjectURL(url);
}

function showHiddenData()
{
    document.body.click();
}

function getData()
{
    showHiddenData();

    return {
        name: document.querySelector("#name").innerText,
        title: document.querySelector("#title").innerText,
        summary: document.querySelector("#profile-summary").innerText,
        email: document.querySelector("#email").innerText,
        phone: document.querySelector("#phone").innerText,
        location: document.querySelector("#location").innerText,
        links: Array.from(document.querySelectorAll(".coordonnees a")).map(a => a.href),
        certifications: Array.from(document.querySelectorAll("#certificats p")).map(p => p.innerText.trim()),
        languages: Array.from(document.querySelectorAll("#langues > div")).filter(el => el.querySelector("h2")).map(el => ({ language: el.querySelector("h2").innerText, level: el.querySelector("p").innerText })),

        hardkills: Array.from(document.querySelectorAll("#hardkills li:not(.hidden)")).map(span => span.innerText.trim()),
        softkills: Array.from(document.querySelectorAll("#softkills li:not(.hidden)")).map(span => span.innerText.trim()),

        projects: Array.from(document.querySelectorAll("#projects:not(.hidden) .project:not(.hidden)")).map(elm => ({
            title: elm.querySelector("h2").innerText,
            context: elm.querySelector("p").innerText,
            date: elm.querySelector(".date")?.innerText ?? "",
            bullets: Array.from(elm.querySelectorAll("li:not(.hidden)")).map(li => li.innerText.trim()),
            technologies: elm.querySelector(".technologies")?.innerText ?? "",
            links: Array.from(elm.querySelectorAll(".project-links a")).map(a => ({label: a.innerText.trim(), url: a.href}))
        })),
        experience: Array.from(document.querySelectorAll(".experience:not(.hidden)")).map(elm =>
            ({
            role: elm.querySelector("h2").innerText,
            company: elm.querySelector("p").innerText,
            date: elm.querySelector(".date").innerText,
            technologies: elm.querySelector(".technologies")?.innerText ?? "",
            bullets: Array.from(elm.querySelectorAll("li:not(.hidden)")).map(span => span.innerText.trim())
            })
        ),

        education:  Array.from(document.querySelectorAll(".etude:not(.hidden)")).map(elm =>
            ({
            diploma: elm.querySelector("h2").innerText,
            school: elm.querySelector("p").innerText,
            year: elm.querySelector(".date").innerText,
            technologies: elm.querySelector(".technologies")?.innerText ?? "",
            bullets: Array.from(elm.querySelectorAll("li:not(.hidden)")).map(span => span.innerText.trim())
            })
        ),
    }
}

function filter(category)
{
    if (!Object.hasOwn(profiles, category)) return;
    document.querySelector(`#btn-filter-${curCategory}`).classList.remove("button--selected");
    document.querySelector(`#btn-filter-${category}`).classList.add("button--selected");
    curCategory = category;
    document.querySelector("#title").textContent = profiles[category].title;
    document.querySelector("#profile-summary").textContent = profiles[category].summary;
    items.forEach(el => {
        const hidden = category === "general"
            ? false
            : el.dataset.hideSpecialized === "true" || (Boolean(el.dataset.filter) && !el.dataset.filter.split(/\s+/).includes(category));
        el.classList.toggle("hidden", hidden);
    });
}

document.addEventListener("click", (e)=>{
    document.querySelector("#email").innerText  ="thomas.auguey@hotmail.com";
    document.querySelector("#phone").innerText  ="06.61.74.57.79";
    document.querySelectorAll(".masked") .forEach((e)=>e.classList.remove("masked"));
})

// Move the existing nodes, preserving filters and restoring screen layout after print.
let printLayout = null;
window.addEventListener("beforeprint", () => {
    if (printLayout) return;
    showHiddenData();
    const page = document.querySelector("#page");
    const main = page.querySelector("main");
    const header = page.querySelector("header");
    const aside = page.querySelector("aside");
    const experiences = document.querySelector("#experiences");
    const projects = document.querySelector("#projects");
    const studies = document.querySelector("#studies");
    const first = document.createElement("div");
    first.className = "print-first";
    const experienceColumn = document.createElement("main");
    experienceColumn.append(experiences);
    const columns = document.createElement("div");
    columns.className = "print-columns";
    columns.append(aside, experienceColumn);
    first.append(header, columns);
    const second = document.createElement("main");
    second.className = "print-second";
    second.append(projects, studies);
    page.append(first, second);
    main.hidden = true;
    printLayout = { page, main, header, aside, experiences, projects, studies, first, second, title: document.title };
    document.title = "CV_Thomas_AUGUEY_" + curCategory;
    document.body.classList.add("print");
});
window.addEventListener("afterprint", () => {
    if (!printLayout) return;
    const { page, main, header, aside, experiences, projects, studies, first, second, title } = printLayout;
    main.append(experiences, projects, studies);
    page.prepend(header, aside);
    first.remove();
    second.remove();
    main.hidden = false;
    document.title = title;
    document.body.classList.remove("print");
    printLayout = null;
});

Object.keys(profiles).forEach(category => {
    document.querySelector(`#btn-filter-${category}`).addEventListener("click", () => filter(category));
});
filter("general");

document.querySelector("#btn-to-json").addEventListener("click", (e)=>{
    const data = getData();

    // Convertir en JSON texte
    const json = JSON.stringify(data, null, 2);

    // Créer un Blob
    const blob = new Blob([json], { type: "application/json" });

    download(blob, `CV_Thomas_AUGUEY_${curCategory}.json`);
})

document.querySelector("#btn-to-pdf").addEventListener("click", async () => {
    showHiddenData();
    await document.fonts.ready;
    window.print();
});

document.querySelector("#btn-to-pdf-ats").addEventListener("click", (e)=>{
    const data = getData();

    const doc = new jsPDF({ unit: "mm", format: "a4", compress: true });

    doc.setProperties({
        title: 'CV Thomas Auguey',
        subject: 'curriculum vitae',
        author: 'Thomas Auguey',
        keywords: `cv, ${curCategory}`,
        creator: 'https://ace4team.github.io/'
    });

    let y = 12;
    const lineHeight = 4.8;
    const sectionSpacing = 3;
    const bulletIndent = 4;
    const pageHeight = 297; // A4 en mm

    function addLine(text, indent = 0, fontStyle = "normal") {
        if (y + lineHeight > pageHeight - 10) {
        doc.addPage();
        y = 10;
        }
        doc.setFont(undefined, fontStyle);
        for (const line of doc.splitTextToSize(text, 190 - indent)) {
            if (y + lineHeight > pageHeight - 10) {
                doc.addPage();
                y = 10;
            }
            doc.text(line, 10 + indent, y);
            y += lineHeight;
        }
    }

    // Nom et titre
    doc.setFontSize(18);
    addLine(data.name, 0, "bold");
    doc.setFontSize(14);
    addLine(data.title);
    doc.setFontSize(11);
    addLine(data.summary);
    y += sectionSpacing;

    // Contact
    doc.setFontSize(10);
    addLine(`Email: ${data.email}`);
    addLine(`Téléphone: ${data.phone}`);
    addLine(`Adresse: ${data.location}`);
    data.links.forEach(link => addLine(link));
    y += sectionSpacing;

    // Hard Skills
    addLine("Compétences techniques :", 0, "bold");
    data.hardkills.forEach(skill => addLine(`- ${skill}`, bulletIndent));
    y += sectionSpacing;

    // Soft Skills
    addLine("Compétences comportementales :", 0, "bold");
    data.softkills.forEach(skill => addLine(`- ${skill}`, bulletIndent));
    y += sectionSpacing;

    // Expérience
    addLine("Expériences professionnelles :", 0, "bold");
    data.experience.forEach(exp => {
        addLine(`${exp.role}`, 0, "bold");
        addLine(`${exp.company}`, 0, "bold");
        addLine(exp.date.replace(/\s+/g, " "));
        exp.bullets.forEach(b => addLine(`- ${b}`, bulletIndent));
        if (exp.technologies) addLine(exp.technologies);
        y += sectionSpacing;
    });

    if (data.projects.length) {
        addLine("Projets de formation :", 0, "bold");
        data.projects.forEach(project => {
            addLine(project.title, 0, "bold");
            addLine(project.context);
            if (project.date) addLine(project.date);
            project.bullets.forEach(b => addLine(`- ${b}`, bulletIndent));
            if (project.technologies) addLine(project.technologies);
            project.links?.forEach(link => addLine(`${link.label} : ${link.url}`));
            y += sectionSpacing;
        });
    }

    // Education
    addLine("Formation :", 0, "bold");
    data.education.forEach(ed => {
        addLine(`${ed.diploma}`, 0, "bold");
        addLine(`${ed.school}`, 0, "bold");
        addLine(ed.year.replace(/\s+/g, " "));
        ed.bullets.forEach(b => addLine(`- ${b}`, bulletIndent));
        if (ed.technologies) addLine(ed.technologies);
        y += sectionSpacing;
    });

    addLine("Certifications :", 0, "bold");
    data.certifications.forEach(cert => addLine(cert.replace(/\s+/g, " "), bulletIndent));
    y += sectionSpacing;
    addLine("Langues :", 0, "bold");
    data.languages.forEach(lang => addLine(`${lang.language} : ${lang.level}`, bulletIndent));

    const blob = doc.output("blob");

    download(blob, `CV_Thomas_AUGUEY_ATS_${curCategory}.pdf`);
})

// Download the pre-generated PDF for the currently selected profile.
document.querySelector("#btn-download-pdf").addEventListener("click", async () => {
    const filename = "CV_Thomas_AUGUEY_" + curCategory + ".pdf";
    try {
        const response = await fetch("./pdf/" + filename, { cache: "no-cache" });
        if (!response.ok) throw new Error("PDF indisponible");
        const blob = await response.blob();
        if (blob.type !== "application/pdf" && await blob.slice(0, 5).text() !== "%PDF-") throw new Error("Fichier invalide");
        download(blob, filename);
    } catch (error) {
        alert("Le PDF automatique est indisponible. Utiliser le bouton PDF (imprimer).");
    }
});
