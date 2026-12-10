describe('Recipe social features', () => {
  it('lets a signed-in user like, favourite, and manage their comment', () => {
    const email = `social-${Date.now()}@example.com`
    const password = 'TestPass123!'
    const recipeName = `Cypress Social Recipe ${Date.now()}`
    const originalComment = 'I made this for dinner.'
    const updatedComment = 'I made this twice for dinner.'

    cy.request('POST', '/api/auth/register', {
      name: 'Cypress Social User',
      email,
      password,
    }).its('status').should('eq', 201)

    cy.request('POST', '/api/auth/login', { email, password })
      .its('status').should('eq', 200)

    cy.request('POST', '/api/recipes', {
      recipeName,
      category: 'Dinner',
      prepTime: 25,
      ingredients: [{ name: 'Tomato', quantity: 2, unit: 'pcs' }],
      instructions: 'Slice the tomatoes.',
      visibility: 'public',
    }).its('status').should('eq', 201)

    cy.visit('/')
    cy.get('button[aria-label="Open profile"]').should('be.visible')
    cy.get(`button[aria-label="Like ${recipeName}"]`).click()
    cy.get(`button[aria-label="Unlike ${recipeName}"]`).should('be.visible')
    cy.contains('article', recipeName).within(() => {
      cy.get('button[aria-label="Save recipe"]').click()
      cy.get('button[aria-label="Remove from favourites"]').should('be.visible')
    })

    cy.get(`button[aria-label="View comments for ${recipeName}"]`).click()
    cy.get('textarea[placeholder="What did you think of this recipe?"]')
      .type(originalComment)
    cy.contains('button', /^Post review$/).click()
    cy.contains(originalComment).should('be.visible')

    cy.contains('button', /^Edit$/).click()
    cy.get('textarea').clear().type(updatedComment)
    cy.contains('button', /^Save$/).click()
    cy.contains(updatedComment).should('be.visible')

    cy.contains('button', /^Delete$/).click()
    cy.contains(updatedComment).should('not.exist')
  })

  it('hides private recipes from other users and blocks their interactions', () => {
    const ownerEmail = `private-owner-${Date.now()}@example.com`
    const viewerEmail = `private-viewer-${Date.now()}@example.com`
    const password = 'TestPass123!'
    const recipeName = `Cypress Private Recipe ${Date.now()}`

    cy.request('POST', '/api/auth/register', {
      name: 'Recipe Owner',
      email: ownerEmail,
      password,
    }).its('status').should('eq', 201)
    cy.request('POST', '/api/auth/login', { email: ownerEmail, password })
      .its('status').should('eq', 200)

    cy.request('POST', '/api/recipes', {
      recipeName,
      category: 'Dinner',
      prepTime: 20,
      ingredients: [{ name: 'Tomato', quantity: 1, unit: 'pcs' }],
      instructions: 'Slice the tomato.',
      visibility: 'private',
    }).then(({ status, body }) => {
      expect(status).to.eq(201)
      const recipeId = body.recipe._id

      cy.request('GET', '/api/recipes').then(({ body: ownerBody }) => {
        expect(ownerBody.recipes.some((recipe) => recipe._id === recipeId)).to.eq(true)
      })

      cy.request('POST', '/api/auth/logout').its('status').should('eq', 200)
      cy.request('POST', '/api/auth/register', {
        name: 'Other User',
        email: viewerEmail,
        password,
      }).its('status').should('eq', 201)
      cy.request('POST', '/api/auth/login', { email: viewerEmail, password })
        .its('status').should('eq', 200)

      cy.request('GET', '/api/recipes').then(({ body: viewerBody }) => {
        expect(viewerBody.recipes.some((recipe) => recipe._id === recipeId)).to.eq(false)
      })
      cy.request({
        method: 'POST',
        url: `/api/recipes/${recipeId}/like`,
        failOnStatusCode: false,
      }).its('status').should('eq', 404)

      cy.visit('/')
      cy.get('button[aria-label="Open profile"]').should('be.visible')
      cy.contains(recipeName).should('not.exist')
    })
  })
})
