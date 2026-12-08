import type { Meta, StoryObj } from '@storybook/react-vite'
import AdminPage from './AdminPage'

const meta: Meta<typeof AdminPage> = {
  title: 'Admin/Admin Page',
  component: AdminPage,
  args: {
    adminName: 'Admin',
    onOpenMainPage: () => {},
    onSignOut: () => {},
  },
}

export default meta

type Story = StoryObj<typeof AdminPage>

const data = {
  totalRecipes: 10,
  totalUsers: 5,
  totalReviews: 3,
  recentRecipes: [],
  recentUsers: [],
  recentComments: [],
  updatedAt: '2026-12-05',
}

export const Default: Story = {
  args: { storyData: data },
}

export const Empty: Story = {
  args: {
    storyData: {
      ...data,
      totalRecipes: 0,
      totalUsers: 0,
      totalReviews: 0,
    },
  },
}

export const Error: Story = {
  args: { storyMode: 'error' },
}

