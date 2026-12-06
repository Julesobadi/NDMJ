describe('Authentication flow', () => {
  it('creates an account, signs in, saves a bio, and signs out', () => {
    const name = 'Cypress Test User'
    const email = `cypress-${Date.now()}@example.com`
    const password = 'TestPass123!'

    cy.intercept('POST', '**/api/auth/register').as('register')
    cy.intercept('POST', '**/api/auth/login').as('login')
    cy.intercept('POST', '**/api/auth/logout').as('logout')

    cy.visit('/')
    cy.contains('button', /sign[\s-]*in/i).click()
    cy.contains('button', /^Create account$/i).click()

    cy.get('input[name="name"]').type(name)
    cy.get('input[name="email"]').type(email)
    cy.get('input[name="password"]').type(password, { log: false })
    cy.get('form button[type="submit"]').click()
    cy.wait('@register').its('response.statusCode').should('eq', 201)

    cy.get('input[name="name"]').should('not.exist')
    cy.get('input[name="email"]').clear().type(email)
    cy.get('input[name="password"]').clear().type(password, { log: false })
    cy.get('form button[type="submit"]').click()
    cy.wait('@login').its('response.statusCode').should('eq', 200)

    cy.get('button[aria-label="Open profile"]').click()
    const bio = 'Updated by the Cypress profile test'

    cy.intercept('PATCH', '**/api/auth/profile').as('saveProfile')
    cy.contains('button', /^Edit profile$/i).click()
    cy.get('textarea').should('be.visible').clear().type(bio)
    cy.contains('button', /^Save profile$/i).click()
    cy.wait('@saveProfile').its('response.statusCode').should('eq', 200)

    cy.reload()
    cy.get('button[aria-label="Open profile"]').click()
    cy.contains(bio).should('be.visible')
    cy.contains('button', /^Sign out$/i).click()
    cy.wait('@logout').its('response.statusCode').should('eq', 200)
    cy.get('button[aria-label="Open profile"]').should('not.exist')
  })

    it('rejects an incorrect password', () => {
    const email = `cypress-wrong-password-${Date.now()}@example.com`

    cy.request('POST', '/api/auth/register', {
      name: 'Cypress Test User',
      email,
      password: 'TestPass123!',
    }).its('status').should('eq', 201)

    cy.intercept('POST', '**/api/auth/login').as('login')
    cy.visit('/')
    cy.contains('button', /sign[\s-]*in/i).click()
    cy.get('input[name="email"]').type(email)
    cy.get('input[name="password"]').type('WrongPass123!', { log: false })
    cy.get('form button[type="submit"]').click()

    cy.wait('@login').its('response.statusCode').should('eq', 401)
    cy.contains('Email or password is incorrect.').should('be.visible')
    cy.get('button[aria-label="Open profile"]').should('not.exist')
  })
  
})