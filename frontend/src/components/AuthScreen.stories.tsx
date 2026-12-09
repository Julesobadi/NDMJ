import type { Meta, StoryObj } from '@storybook/react-vite'
import AuthScreen from './AuthScreen'

const meta: Meta<typeof AuthScreen> = {
  title: 'Authentication/Auth Screen',
  component: AuthScreen,
  args: {
    onEnter: () => {},
    onGuest: () => {},
  },
}

export default meta

type Story = StoryObj<typeof AuthScreen>

// Login and signup screen
export const Default: Story = {}
