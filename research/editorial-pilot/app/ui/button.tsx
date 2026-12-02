"use client"
import { Button as BaseButton } from "@base-ui/react/button"
import type { ComponentProps } from "react"
export function Button({variant = "ghost", size = "icon-xs", ...props}: ComponentProps<typeof BaseButton> & {variant?: string;size?: string}) {
  return <BaseButton data-variant={variant} data-size={size} {...props} />
}
