function registerAndSignIn(name) {
  const email = `cypress-recipes-${Date.now()}-${Math.random().toString(16).slice(2)}@example.com`
  const password = 'TestPass123!'

  cy.request('POST', '/api/auth/register', {
    name,
    email,
    password,
  }).its('status').should('eq', 201)

  cy.request('POST', '/api/auth/login', { email, password })
    .its('status')
    .should('eq', 200)
}

describe('Recipe management', () => {
  it('creates, opens, updates, and deletes a recipe', () => {
    const recipeName = `Cypress Banana Bread ${Date.now()}`
    const updatedRecipeName = `${recipeName} Updated`
    const authorName = `Cypress Recipe Tester ${Date.now()}`

    registerAndSignIn(authorName)
    cy.intercept('POST', '**/api/recipes').as('createRecipe')
    cy.intercept('PUT', '**/api/recipes/*').as('updateRecipe')
    cy.intercept('DELETE', '**/api/recipes/*').as('deleteRecipe')

    cy.visit('/')
    cy.get('button[aria-label="Open profile"]').should('be.visible')
    cy.contains('button', /^Share recipe$/i).click()

    cy.get('input[name="recipeName"]').type(recipeName)
    cy.get('select[name="category"]').select('Breakfast')
    cy.get('input[name="prepTime"]').type('25')
    cy.get('input[placeholder="Ingredient"]').type('Banana')
    cy.get('input[placeholder="Qty"]').type('2')
    cy.get('fieldset select').first().select('pcs')
    cy.get('textarea[name="instructions"]').type('Mash the bananas.\nBake until golden.')
    cy.contains('button', /^Publish recipe$/i).click()

    cy.wait('@createRecipe').its('response.statusCode').should('eq', 201)
    cy.contains('article', recipeName).should('contain.text', authorName)
    cy.get(`button[aria-label="Open ${recipeName}"]`).should('be.visible').click()
    cy.contains(/^Ingredients$/i).should('be.visible')
    cy.contains('2 pcs Banana').should('be.visible')
    cy.contains(/^Steps$/i).should('be.visible')
    cy.contains('Mash the bananas.').should('be.visible')

    cy.contains('button', /Back to recipes/i).click()
    cy.get(`button[aria-label="Edit recipe"]`).click()
    cy.get('input[name="recipeName"]').clear().type(updatedRecipeName)
    cy.contains('button', /^Save changes$/i).click()
    cy.wait('@updateRecipe').its('response.statusCode').should('eq', 200)
    cy.get(`button[aria-label="Open ${updatedRecipeName}"]`).should('be.visible')

    cy.contains('article', updatedRecipeName)
      .find('button[aria-label="Delete recipe"]')
      .click()
    cy.wait('@deleteRecipe').its('response.statusCode').should('eq', 200)
    cy.contains(updatedRecipeName).should('not.exist')
  })
})
