const utilisateur = {
  username: "test2@test.fr",
  password: "testtest",
};

// Fonction réutilisable : se connecter en passant par le formulaire du site
function seConnecter() {
  cy.visit("/");
  cy.get('[data-cy="nav-link-login"]').click();
  cy.get('[data-cy="login-input-username"]').type(utilisateur.username);
  cy.get('[data-cy="login-input-password"]').type(utilisateur.password);
  cy.get('[data-cy="login-submit"]').click();
  // Une fois connecté, le lien "Mon panier" doit apparaître
  cy.get('[data-cy="nav-link-cart"]').should("be.visible");
}

describe("Smoke tests", () => {
  it("Le formulaire de connexion contient les champs et le bouton", () => {
    cy.visit("/");
    cy.get('[data-cy="nav-link-login"]').click();

    cy.get('[data-cy="login-input-username"]').should("be.visible");
    cy.get('[data-cy="login-input-password"]').should("be.visible");
    cy.get('[data-cy="login-submit"]').should("be.visible");
  });

  it("Les boutons d'ajout au panier sont présents quand l'utilisateur est connecté", () => {
    seConnecter();

    // Ouvrir la fiche du premier produit de la page d'accueil
    cy.get('[data-cy="product-home-link"]').first().click();

    cy.get('[data-cy="detail-product-quantity"]').should("be.visible");
    cy.get('[data-cy="detail-product-add"]').should("be.visible");
  });

  it("Le champ de disponibilité du produit est présent", () => {
    cy.visit("/");
    cy.get('[data-cy="product-home-link"]').first().click();

    cy.get('[data-cy="detail-product-stock"]').should("be.visible");
  });
});