describe('Guest browsing', () => {
  const search = 'input[placeholder="Search recipes, ingredients..."]'

  it('opens the homepage and shows recipe search', () => {
    cy.visit('/')

    cy.contains(/the happy plate/i).should('be.visible')
    cy.get(search).should('be.visible').and('be.enabled')
  })

  it('opens the sign-in screen', () => {
    cy.visit('/')

    cy.contains('button', /sign[\s-]*in/i).click()
    cy.get('input[name="email"]').should('be.visible')
    cy.get('input[name="password"]').should('be.visible')
  })

  it('shows a no-results message when no recipes match', () => {
    cy.visit('/')

    cy.get(search).type('zz-no-matching-recipe-619')
    cy.contains('Try another search or category.').should('be.visible')

    cy.get(search).clear()
    cy.contains('Try another search or category.').should('not.exist')
  })

    it.skip('lets a guest find a recipe and view its ingredients', () => {
    const recipeTitle = 'YOUR PUBLIC RECIPE TITLE'

    cy.visit('/')
    cy.get('input[placeholder="Search recipes, ingredients..."]')
      .type(recipeTitle)
    cy.contains(recipeTitle).should('be.visible').click()
    cy.contains(/^Ingredients$/i).should('be.visible')
  })
  
})