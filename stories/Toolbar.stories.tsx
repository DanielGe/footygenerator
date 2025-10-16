import type { Meta, StoryObj } from "@storybook/react";
import { Toolbar } from "@/components/editor/Toolbar";
import { AppProviders } from "@/components/providers/AppProviders";
import { CanvasStoreProvider } from "@/lib/stores/useCanvasStore";

const meta: Meta<typeof Toolbar> = {
  title: "Editor/Toolbar",
  component: Toolbar,
  args: {
    mode: "design",
    onModeChange: () => {}
  },
  decorators: [
    (Story) => (
      <AppProviders>
        <CanvasStoreProvider>
          <div className="min-h-[6rem] w-full bg-slate-900 p-4">
            <Story />
          </div>
        </CanvasStoreProvider>
      </AppProviders>
    )
  ]
};

export default meta;

type Story = StoryObj<typeof Toolbar>;

export const Default: Story = {};
