
const apiUrl = "http://localhost:8081";

const utilisateur = {
  username: "test2@test.fr",
  password: "testtest",
};

// Code malveillant : s'il s'exécute, une fenêtre "alert" s'ouvre dans le navigateur
const scriptXss = '<script>alert("XSS")</script>';
const imageXss = '<img src="x" onerror="alert(\'XSS\')">';

describe("Sécurité - Faille XSS dans les avis", () => {
  let token;

  before(() => {
    cy.request("POST", `${apiUrl}/login`, utilisateur).then((response) => {
      token = response.body.token;
    });
  });

  it("Un avis contenant du code JavaScript ne doit pas être exécuté sur la page des avis", () => {
    // 1. Publier un avis piégé via l'API
    cy.request({
      method: "POST",
      url: `${apiUrl}/reviews`,
      headers: { Authorization: `Bearer ${token}` },
      body: {
        title: `Test XSS ${imageXss}`,
        comment: `Test XSS ${scriptXss}`,
        rating: 5,
      },
      failOnStatusCode: false,
    }).then((response) => {
      cy.log(`Code de réponse de l'API : ${response.status}`);
    });

    // 2. "Espionner" les fenêtres alert : si une alerte s'ouvre, le code a été exécuté
    const alerte = cy.stub().as("alerte");
    cy.on("window:alert", alerte);

    // 3. Ouvrir la page des avis
    cy.visit("/");
    cy.contains("a", "Avis").click();
    cy.contains("Test XSS").should("exist");

    // 4. Vérifier qu'aucune alerte ne s'est ouverte
    cy.wait(1000);
    cy.get("@alerte").should("not.have.been.called");
  });
});