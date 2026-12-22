// Test fonctionnel 2 : le panier
// Pourquoi ce test ? Le panier est le cœur des ventes : un bug sur le stock ou les quantités
// a un impact financier direct (vendre un produit indisponible, quantités absurdes...).

const apiUrl = "http://localhost:8081";

const utilisateur = {
  username: "test2@test.fr",
  password: "testtest",
};

// À vérifier : ouvrez une fiche produit sur le site et regardez l'adresse dans la barre du navigateur
const pageProduitDisponible = "/#/products/5"; // "Poussière de lune", stock positif
const pageProduitEnRupture = "/#/products/3"; // "Sentiments printaniers", stock négatif
const idProduitDisponible = 5;

// Se connecter en passant par le formulaire du site
function seConnecter() {
  cy.visit("/");
  cy.get('[data-cy="nav-link-login"]').click();
  cy.get('[data-cy="login-input-username"]').type(utilisateur.username);
  cy.get('[data-cy="login-input-password"]').type(utilisateur.password);
  cy.get('[data-cy="login-submit"]').click();
  cy.get('[data-cy="nav-link-cart"]').should("be.visible");
}

// Lire le stock affiché sur la fiche produit (ex. "20 en stock" → 20)
// Le ".should" fait patienter Cypress jusqu'à ce que le texte contienne un nombre :
// la page affiche d'abord l'élément vide, puis le stock une fois les données chargées.
function lireStock() {
  return cy
    .get('[data-cy="detail-product-stock"]')
    .invoke("text")
    .should("match", /-?\d+/)
    .then((texte) => parseInt(texte.match(/-?\d+/)[0], 10));
}

// Quantité d'un produit dans le panier, lue via l'API (0 si absent ou panier vide)
function quantiteDansPanierApi(idProduit) {
  return cy
    .request("POST", `${apiUrl}/login`, utilisateur)
    .then((login) =>
      cy.request({
        method: "GET",
        url: `${apiUrl}/orders`,
        headers: { Authorization: `Bearer ${login.body.token}` },
        failOnStatusCode: false,
      })
    )
    .then((response) => {
      if (response.status !== 200 || !response.body.orderLines) {
        return 0;
      }
      const ligne = response.body.orderLines.find(
        (l) => l.product.id === idProduit
      );
      return ligne ? ligne.quantity : 0;
    });
}

describe("Fonctionnel - Panier", () => {
  beforeEach(() => {
    seConnecter();
  });

  it("Ajouter un produit disponible : il apparaît dans le panier et le stock diminue", () => {
    cy.visit(pageProduitDisponible);

    lireStock().then((stockAvant) => {
      cy.get('[data-cy="detail-product-quantity"]').clear().type("1");
      cy.get('[data-cy="detail-product-add"]').click();

      // Le produit apparaît dans le panier
      cy.get('[data-cy="cart-line"]').should("contain", "Poussière de lune");

      // Retour sur la fiche produit : le stock a diminué de 1
      cy.visit(pageProduitDisponible);
      lireStock().should("eq", stockAvant - 1);
    });
  });

  it("Le contenu du panier affiché correspond à celui de l'API", () => {
    quantiteDansPanierApi(idProduitDisponible).then((quantiteAvant) => {
      cy.visit(pageProduitDisponible);
      cy.get('[data-cy="detail-product-quantity"]').clear().type("2");
      cy.get('[data-cy="detail-product-add"]').click();
      cy.get('[data-cy="cart-line"]').should("contain", "Poussière de lune");

      quantiteDansPanierApi(idProduitDisponible).should("eq", quantiteAvant + 2);
    });
  });

  it("Un produit en rupture de stock ne peut pas être ajouté au panier", () => {
    cy.visit(pageProduitEnRupture);

    lireStock().should("be.lte", 0);
    // Le bouton d'ajout doit être désactivé (ou absent) pour un produit indisponible
    cy.get("body").then(($body) => {
      const bouton = $body.find('[data-cy="detail-product-add"]');
      if (bouton.length > 0) {
        cy.wrap(bouton).should("be.disabled");
      }
    });
  });

  it("Une quantité négative est refusée", () => {
    quantiteDansPanierApi(idProduitDisponible).then((quantiteAvant) => {
      cy.visit(pageProduitDisponible);
      cy.get('[data-cy="detail-product-quantity"]').clear().type("-1");
      cy.get('[data-cy="detail-product-add"]').click();
      cy.wait(1000);

      quantiteDansPanierApi(idProduitDisponible).should("eq", quantiteAvant);
    });
  });

  it("Une quantité supérieure à 20 est refusée", () => {
    quantiteDansPanierApi(idProduitDisponible).then((quantiteAvant) => {
      cy.visit(pageProduitDisponible);
      cy.get('[data-cy="detail-product-quantity"]').clear().type("21");
      cy.get('[data-cy="detail-product-add"]').click();
      cy.wait(1000);

      quantiteDansPanierApi(idProduitDisponible).should("eq", quantiteAvant);
    });
  });
});