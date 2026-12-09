describe('Admin API access', () => {
  it('rejects unauthenticated and regular-user access', () => {
    cy.request({
      url: '/api/admin/dashboard',
      failOnStatusCode: false,
    }).its('status').should('eq', 401)

    const email = `cypress-admin-check-${Date.now()}@example.com`
    const password = 'TestPass123!'

    cy.request('POST', '/api/auth/register', {
      name: 'Cypress Member',
      email,
      password,
    }).its('status').should('eq', 201)

    cy.request('POST', '/api/auth/login', { email, password })
      .its('status')
      .should('eq', 200)

    cy.request({
      url: '/api/admin/dashboard',
      failOnStatusCode: false,
    }).its('status').should('eq', 403)
  })
})
