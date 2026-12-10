describe('Recipe details', () => {
  it('shows comments saved for the opened recipe', () => {
    const email = `recipe-details-${Date.now()}@example.com`
    const password = 'TestPass123!'
    const recipeName = `Cypress Comment Recipe ${Date.now()}`
    const commentText = 'This is a real saved recipe comment.'

    cy.request('POST', '/api/auth/register', {
      name: 'Cypress Commenter',
      email,
      password,
    }).its('status').should('eq', 201)

    cy.request('POST', '/api/auth/login', { email, password })
      .its('status').should('eq', 200)

    cy.request('POST', '/api/recipes', {
      recipeName,
      category: 'Dinner',
      prepTime: 30,
      ingredients: [{ name: 'Tomato', quantity: 2, unit: 'pcs' }],
      instructions: 'Slice the tomatoes.',
      visibility: 'public',
    }).then(({ status, body }) => {
      expect(status).to.eq(201)

      return cy.request('POST', `/api/recipes/${body.recipe._id}/comments`, {
        text: commentText,
        rating: 5,
      }).its('status').should('eq', 201)
    })

    cy.visit('/')
    cy.get('button[aria-label="Open profile"]').should('be.visible')
    cy.get(`button[aria-label="Open ${recipeName}"]`).click()
    cy.contains('Comments (1)').should('be.visible')
    cy.contains('Cypress Commenter').should('be.visible')
    cy.contains(commentText).should('be.visible')
  })
})