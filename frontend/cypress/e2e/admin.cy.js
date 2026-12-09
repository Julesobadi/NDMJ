describe('Admin dashboard', () => {
  beforeEach(() => {
    cy.intercept('GET', '**/api/auth/me', {
      statusCode: 401,
      body: { error: 'Not signed in.' },
    })
    cy.intercept('GET', '**/api/recipes', {
      statusCode: 200,
      body: { recipes: [] },
    })
    cy.intercept('GET', '**/api/auth/profile', {
      statusCode: 200,
      body: { profile: { profilePictureUrl: '' } },
    })

    cy.visit('/')
    cy.contains('button', /^Sign in$/i).first().click()
  })

  it('shows the dashboard and supports navigation and sign-out', () => {
    cy.intercept('POST', '**/api/auth/login', {
      statusCode: 200,
      body: {
        user: {
          id: 'cypress-admin',
          name: 'Cypress Admin',
          email: 'cypress-admin@example.com',
          role: 'admin',
        },
      },
    }).as('adminLogin')
    cy.intercept('POST', '**/api/auth/logout', {
      statusCode: 200,
      body: { message: 'Signed out.' },
    }).as('logout')
    cy.intercept('GET', '**/api/admin/dashboard', {
      statusCode: 200,
      body: {
        totalRecipes: 12,
        totalUsers: 7,
        totalReviews: 3,
        recentRecipes: [{
          id: 'recipe-1',
          name: 'Cypress Test Tart',
          author: 'Cypress Member',
          status: 'Published',
        }],
        recentUsers: [{
          id: 'user-1',
          name: 'Cypress Member',
          joined: '2026-12-01',
          role: 'Member',
        }],
        recentComments: [{
          id: 'comment-1',
          author: 'Cypress Member',
          recipeName: 'Cypress Test Tart',
          rating: 5,
          text: 'Lovely!',
          createdAt: '2026-12-01T12:00:00.000Z',
        }],
        updatedAt: '2026-12-01T12:00:00.000Z',
      },
    }).as('dashboard')

    cy.get('input[name="email"]').type('cypress-admin@example.com')
    cy.get('input[name="password"]').type('TestPass123!', { log: false })
    cy.get('form').within(() => {
      cy.contains('button', /^Sign in$/i).click()
    })

    cy.wait('@adminLogin').its('response.statusCode').should('eq', 200)
    cy.wait('@dashboard').its('response.statusCode').should('eq', 200)
    cy.contains('h1', 'Welcome back, Cypress Admin.').should('be.visible')
    cy.contains('article', 'Total recipes').should('contain', '12')
    cy.contains('h2', 'Manage recipes').parent().parent()
      .should('contain', 'Cypress Test Tart')

    cy.contains('button', /^Main page$/i).click()
    cy.contains('What are we cooking today?').should('be.visible')
    cy.contains('button', /^Admin$/i).click()
    cy.contains('button', /Sign out|Exit/i).click()
    cy.wait('@logout').its('response.statusCode').should('eq', 200)
    cy.get('input[name="email"]').should('be.visible')
  })

  it('does not show the admin dashboard to a regular user', () => {
    cy.intercept('POST', '**/api/auth/login', {
      statusCode: 200,
      body: {
        user: {
          id: 'cypress-member',
          name: 'Cypress Member',
          email: 'cypress-member@example.com',
          role: 'user',
        },
      },
    }).as('memberLogin')

    cy.get('input[name="email"]').type('cypress-member@example.com')
    cy.get('input[name="password"]').type('TestPass123!', { log: false })
    cy.get('form').within(() => {
      cy.contains('button', /^Sign in$/i).click()
    })

    cy.wait('@memberLogin').its('response.statusCode').should('eq', 200)
    cy.contains('What are we cooking today?').should('be.visible')
    cy.contains('button', /^Admin$/i).should('not.exist')
  })

})
