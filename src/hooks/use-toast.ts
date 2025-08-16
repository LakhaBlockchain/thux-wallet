"use client"

import { toast as sonnerToast } from "sonner"

export function useToast() {
  const toast = ({
    title,
    description,
    variant = "default",
    action,
  }: {
    title: string
    description?: string
    variant?: "default" | "destructive"
    action?: {
      label: string
      onClick: () => void
    }
  }) => {
    if (variant === "destructive") {
      sonnerToast.error(title, {
        description,
        action: action
          ? {
              label: action.label,
              onClick: action.onClick,
            }
          : undefined,
      })
    } else {
      sonnerToast.success(title, {
        description,
        action: action
          ? {
              label: action.label,
              onClick: action.onClick,
            }
          : undefined,
      })
    }
  }

  return {
    toast,
  }
}

// Export direct toast functions for convenience
export const toast = {
  success: (message: string, options?: { description?: string; action?: { label: string; onClick: () => void } }) =>
    sonnerToast.success(message, options),
  error: (message: string, options?: { description?: string; action?: { label: string; onClick: () => void } }) =>
    sonnerToast.error(message, options),
  info: (message: string, options?: { description?: string; action?: { label: string; onClick: () => void } }) =>
    sonnerToast.info(message, options),
  warning: (message: string, options?: { description?: string; action?: { label: string; onClick: () => void } }) =>
    sonnerToast.warning(message, options),
}
