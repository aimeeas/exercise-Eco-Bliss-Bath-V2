
const apiUrl = "http://localhost:8081";

const utilisateur = {
  username: "test2@test.fr",
  password: "testtest",
};

// Liste des codes malveillants à tester (chacun déclenche une alerte s'il s'exécute)
const payloads = [
  { nom: "balise script", code: "<script>alert('XSS1')</script>" },
  { nom: "balise script en majuscules", code: "<SCRIPT>alert('XSS2')</SCRIPT>" },
  { nom: "image avec onerror", code: "<img src=\"x\" onerror=\"alert('XSS3')\">" },
  { nom: "svg avec onload", code: "<svg onload=\"alert('XSS4')\">" },
  { nom: "sortie d'attribut + image", code: "'><img src=x onerror=alert('XSS9')>" },
  { nom: "iframe javascript", code: "<iframe src=\"javascript:alert('XSS10')\"></iframe>" },
];

// Publier un avis via l'API
function publierAvis(token, titre, commentaire) {
  return cy.request({
    method: "POST",
    url: `${apiUrl}/reviews`,
    headers: { Authorization: `Bearer ${token}` },
    body: { title: titre, comment: commentaire, rating: 5 },
    failOnStatusCode: false,
  });
}

// Ouvrir la page des avis en "espionnant" les alertes
function ouvrirPageAvisAvecEspion() {
  const alerte = cy.stub().as("alerte");
  cy.on("window:alert", alerte);
  cy.visit("/");
  cy.contains("a", "Avis").click();
}

describe("Sécurité - Failles XSS dans les avis", () => {
  let token;

  before(() => {
    cy.request("POST", `${apiUrl}/login`, utilisateur).then((response) => {
      token = response.body.token;
    });
  });

  // Un test est créé automatiquement pour chaque payload de la liste
  payloads.forEach((payload, index) => {
    it(`Le code n'est pas exécuté : ${payload.nom}`, () => {
      const marqueur = `XSS-${Date.now()}-${index}`;

      publierAvis(token, `${marqueur} ${payload.code}`, `${marqueur} ${payload.code}`);

      ouvrirPageAvisAvecEspion();
      cy.contains(marqueur).should("exist");

      cy.wait(1000);
      cy.get("@alerte").should("not.have.been.called");
    });
  });

  it("Le code n'est pas exécuté au survol de la souris : div avec onmouseover", () => {
    const marqueur = `XSS-${Date.now()}-survol`;
    const code = `<div onmouseover="alert('XSS6')">${marqueur} survol</div>`;

    publierAvis(token, `${marqueur} titre`, code);

    ouvrirPageAvisAvecEspion();
    // Simuler le passage de la souris sur le texte
    cy.contains(`${marqueur} survol`).trigger("mouseover");

    cy.wait(1000);
    cy.get("@alerte").should("not.have.been.called");
  });
});

describe("Sécurité - Injection HTML dans les avis", () => {
  let token;

  before(() => {
    cy.request("POST", `${apiUrl}/login`, utilisateur).then((response) => {
      token = response.body.token;
    });
  });

  it("Le HTML saisi dans le titre est affiché comme du texte, pas interprété", () => {
    const marqueur = `HTML-${Date.now()}-titre`;

    publierAvis(token, `<b>${marqueur}</b>`, "Test injection HTML titre");

    cy.visit("/");
    cy.contains("a", "Avis").click();

    // Si le HTML était interprété, une vraie balise <b> existerait dans la page
    cy.contains(marqueur).should("exist");
    cy.contains("b", marqueur).should("not.exist");
  });

  it("Le HTML saisi dans le commentaire est affiché comme du texte, pas interprété", () => {
    const marqueur = `HTML-${Date.now()}-commentaire`;

    publierAvis(token, "Test injection HTML commentaire", `<b>${marqueur}</b>`);

    cy.visit("/");
    cy.contains("a", "Avis").click();

    cy.contains(marqueur).should("exist");
    cy.contains("b", marqueur).should("not.exist");
  });
});