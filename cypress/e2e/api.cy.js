const apiUrl = "http://localhost:8081";

// À adapter : vérifier les IDs et les stocks sur http://localhost:8081/products
const produitDisponible = 5; // produit avec un stock positif
const produitEnRupture = 3; // produit avec un stock ≤ 0
const produitFiche = 3; // produit utilisé pour le test de la fiche produit

const utilisateur = {
  username: "test2@test.fr",
  password: "testtest",
};

describe("Tests API - utilisateur non connecté", () => {
  it("GET /orders sans être connecté doit être refusé (403)", () => {
    cy.request({
      method: "GET",
      url: `${apiUrl}/orders`,
      failOnStatusCode: false,
    }).then((response) => {
      expect(response.status).to.eq(403);
    });
  });

  it("POST /login avec un utilisateur inconnu renvoie 401", () => {
    cy.request({
      method: "POST",
      url: `${apiUrl}/login`,
      body: { username: "inconnu@test.fr", password: "faux" },
      failOnStatusCode: false,
    }).then((response) => {
      expect(response.status).to.eq(401);
    });
  });

  it("POST /login avec un utilisateur connu renvoie 200 et un token", () => {
    cy.request("POST", `${apiUrl}/login`, utilisateur).then((response) => {
      expect(response.status).to.eq(200);
      expect(response.body).to.have.property("token");
    });
  });

  it("GET /products/{id} renvoie la fiche produit", () => {
    cy.request(`${apiUrl}/products/${produitFiche}`).then((response) => {
      expect(response.status).to.eq(200);
      expect(response.body).to.have.property("id", produitFiche);
      expect(response.body).to.have.property("name");
      expect(response.body).to.have.property("price");
    });
  });
});

describe("Tests API - utilisateur connecté", () => {
  let token;

  before(() => {
    cy.request("POST", `${apiUrl}/login`, utilisateur).then((response) => {
      token = response.body.token;
    });
  });

  // Ordre important : on ajoute d'abord un produit pour que le panier ne soit pas vide,
  // puis on consulte le panier. La validation de commande (POST /orders) est faite en dernier,
  // car elle vide le panier.
  it("PUT /orders/add ajoute un produit disponible au panier", () => {
    cy.request({
      method: "PUT",
      url: `${apiUrl}/orders/add`,
      headers: { Authorization: `Bearer ${token}` },
      body: { product: produitDisponible, quantity: 1 },
      failOnStatusCode: false,
    }).then((response) => {
      expect(response.status).to.eq(200);
    });
  });

  it("GET /orders renvoie le contenu du panier", () => {
    cy.request({
      method: "GET",
      url: `${apiUrl}/orders`,
      headers: { Authorization: `Bearer ${token}` },
      failOnStatusCode: false,
    }).then((response) => {
      expect(response.status).to.eq(200);
      cy.log(JSON.stringify(response.body));
    });
  });

  it("PUT /orders/add refuse un produit en rupture de stock", () => {
    cy.request({
      method: "PUT",
      url: `${apiUrl}/orders/add`,
      headers: { Authorization: `Bearer ${token}` },
      body: { product: produitEnRupture, quantity: 1 },
      failOnStatusCode: false,
    }).then((response) => {
      expect(response.status).to.not.eq(200);
    });
  });

  it("POST /reviews ajoute un avis", () => {
    cy.request({
      method: "POST",
      url: `${apiUrl}/reviews`,
      headers: { Authorization: `Bearer ${token}` },
      body: { title: "Super savon", comment: "Très bon produit", rating: 5 },
      failOnStatusCode: false,
    }).then((response) => {
      expect(response.status).to.eq(200);
    });
  });

  it("POST /orders valide la commande", () => {
    cy.request({
      method: "POST",
      url: `${apiUrl}/orders`,
      headers: { Authorization: `Bearer ${token}` },
      body: {
        firstname: "Test",
        lastname: "User",
        address: "1 rue de Paris",
        zipCode: "75001",
        city: "Paris",
      },
      failOnStatusCode: false,
    }).then((response) => {
      expect(response.status).to.eq(200);
    });
  });
});