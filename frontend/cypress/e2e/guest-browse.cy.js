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

  it('lets guests view recipe details and comments without social actions', () => {
    const email = `guest-browse-${Date.now()}@example.com`
    const password = 'TestPass123!'
    const recipeName = `Cypress Guest Recipe ${Date.now()}`
    const commentText = 'A public comment that guests can read.'

    cy.request('POST', '/api/auth/register', {
      name: 'Cypress Guest Setup',
      email,
      password,
    }).its('status').should('eq', 201)
    cy.request('POST', '/api/auth/login', { email, password })
      .its('status').should('eq', 200)
    cy.request('POST', '/api/recipes', {
      recipeName,
      category: 'Breakfast',
      prepTime: 10,
      ingredients: [{ name: 'Bread', quantity: 1, unit: 'pcs' }],
      instructions: 'Toast the bread.',
      visibility: 'public',
    }).then(({ status, body }) => {
      expect(status).to.eq(201)

      return cy.request('POST', `/api/recipes/${body.recipe._id}/comments`, {
        text: commentText,
        rating: 5,
      }).its('status').should('eq', 201)
    })
    cy.request('POST', '/api/auth/logout').its('status').should('eq', 200)

    cy.visit('/')
    cy.get('button[aria-label^="Like "]').should('not.exist')
    cy.get('button[aria-label="Save recipe"]').should('not.exist')
    cy.get('button[aria-label^="View comments for "]').should('not.exist')
    cy.get(`button[aria-label="Open ${recipeName}"]`).click()
    cy.get('h1').should('contain.text', recipeName)
    cy.get(`img[alt="${recipeName}"]`).should('be.visible')
    cy.contains('Ingredients').should('be.visible')
    cy.contains('1 pcs Bread').should('be.visible')
    cy.contains('Steps').should('be.visible')
    cy.contains('Toast the bread.').should('be.visible')
    cy.contains('Comments (1)').should('be.visible')
    cy.contains('Cypress Guest Setup').should('be.visible')
    cy.contains(commentText).should('be.visible')
    cy.get('button[aria-label^="Like "]').should('not.exist')
    cy.get('button[aria-label="Save recipe"]').should('not.exist')
    cy.contains('button', /^Post review$/).should('not.exist')
    cy.contains('button', /Back to recipes/).click()
    cy.get(search).should('be.visible')
  })
})