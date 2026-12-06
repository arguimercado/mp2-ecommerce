/**
 * Minimum 44×44 px touch targets on phones, relaxing to the compact shadcn sizes
 * from the `sm` breakpoint up (AC-19). `min-*` wins over the components' fixed
 * heights regardless of class order.
 */
export const TAP_TARGET = 'min-h-11 sm:min-h-9'

/** Same, for square icon-only buttons. */
export const TAP_TARGET_ICON = 'min-h-11 min-w-11 sm:min-h-9 sm:min-w-9'
