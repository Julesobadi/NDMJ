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

  it('requires guests to sign in before opening a recipe', () => {
    const email = `guest-browse-${Date.now()}@example.com`
    const password = 'TestPass123!'

    cy.request('POST', '/api/auth/register', {
      name: 'Cypress Guest Setup',
      email,
      password,
    }).its('status').should('eq', 201)
    cy.request('POST', '/api/auth/login', { email, password })
      .its('status').should('eq', 200)
    cy.request('POST', '/api/recipes', {
      recipeName: `Cypress Guest Recipe ${Date.now()}`,
      category: 'Breakfast',
      prepTime: 10,
      ingredients: [{ name: 'Bread', quantity: 1, unit: 'pcs' }],
      instructions: 'Toast the bread.',
      visibility: 'public',
    }).its('status').should('eq', 201)
    cy.request('POST', '/api/auth/logout').its('status').should('eq', 200)

    cy.visit('/')
    cy.get('button[aria-label^="Open "]').first().click()
    cy.get('input[name="email"]').should('be.visible')
    cy.get('input[name="password"]').should('be.visible')
  })
})