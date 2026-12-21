const utilisateur = {
  username: "test2@test.fr",
  password: "testtest",
};

describe("Fonctionnel - Connexion", () => {
  beforeEach(() => {
    cy.visit("/");
    cy.get('[data-cy="nav-link-login"]').click();
  });

  it("Un utilisateur avec des identifiants valides peut se connecter", () => {
    cy.get('[data-cy="login-input-username"]').type(utilisateur.username);
    cy.get('[data-cy="login-input-password"]').type(utilisateur.password);
    cy.get('[data-cy="login-submit"]').click();

    // Une fois connecté : le lien "Mon panier" apparaît, le lien "Connexion" disparaît
    cy.get('[data-cy="nav-link-cart"]').should("be.visible");
    cy.get('[data-cy="nav-link-login"]').should("not.exist");
  });

  it("Un utilisateur avec un mauvais mot de passe ne peut pas se connecter", () => {
    cy.get('[data-cy="login-input-username"]').type(utilisateur.username);
    cy.get('[data-cy="login-input-password"]').type("mauvaisMotDePasse");
    cy.get('[data-cy="login-submit"]').click();

    // L'utilisateur ne doit pas être connecté : pas de lien "Mon panier"
    cy.get('[data-cy="nav-link-cart"]').should("not.exist");
    // Le formulaire de connexion est toujours affiché
    cy.get('[data-cy="login-submit"]').should("be.visible");
  });

  it("Un utilisateur connecté peut se déconnecter", () => {
    cy.get('[data-cy="login-input-username"]').type(utilisateur.username);
    cy.get('[data-cy="login-input-password"]').type(utilisateur.password);
    cy.get('[data-cy="login-submit"]').click();
    cy.get('[data-cy="nav-link-cart"]').should("be.visible");

    cy.get('[data-cy="nav-link-logout"]').click();

    cy.get('[data-cy="nav-link-login"]').should("be.visible");
    cy.get('[data-cy="nav-link-cart"]').should("not.exist");
  });
});