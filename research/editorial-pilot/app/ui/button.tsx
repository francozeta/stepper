"use client"
import { Button as BaseButton } from "@base-ui/react/button"
import type { ComponentProps } from "react"

type ButtonProps = ComponentProps<typeof BaseButton> & {
  variant?: "ghost" | "light" | "quiet"
  size?: "icon-xs" | "action"
}

export function Button({ variant = "ghost", size = "icon-xs", ...props }: ButtonProps) {
  return <BaseButton data-variant={variant} data-size={size} {...props} />
}
