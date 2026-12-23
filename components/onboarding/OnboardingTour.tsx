"use client"

import React, { useCallback, useEffect, useId, useLayoutEffect, useRef, useState } from 'react'
import { ArrowLeft, ArrowRight, Check, Compass, X } from 'lucide-react'
import { cn } from '@/lib/utils'
import { tourStorageKey, type TourStep } from '@/lib/onboarding'
import { Button } from '@/components/ui/button'

const useIsoLayoutEffect = typeof window === 'undefined' ? useEffect : useLayoutEffect

type Side = 'top' | 'bottom' | 'left' | 'right'

interface TargetRect {
  top: number
  left: number
  width: number
  height: number
  bottom: number
  right: number
}

interface CardPosition {
  top: number
  left: number
  side?: Side
}

const VIEWPORT_MARGIN = 16
const TARGET_GAP = 18
const SPOTLIGHT_PADDING = 6

function findVisibleTarget(step: TourStep): HTMLElement | null {
  for (const selector of step.targets) {
    const nodes = Array.from(document.querySelectorAll<HTMLElement>(selector))
    for (const node of nodes) {
      const style = window.getComputedStyle(node)
      if (style.display === 'none' || style.visibility === 'hidden' || Number(style.opacity) === 0) continue
      const rect = node.getBoundingClientRect()
      if (rect.width < 1 || rect.height < 1) continue
      return node
    }
  }
  return null
}

function computeCardPosition(
  rect: TargetRect,
  card: { width: number; height: number },
  viewport: { width: number; height: number },
  preferred: TourStep['placement']
): CardPosition {
  const clamp = (value: number, min: number, max: number) => Math.min(Math.max(value, min), Math.max(min, max))
  const maxLeft = viewport.width - card.width - VIEWPORT_MARGIN
  const maxTop = viewport.height - card.height - VIEWPORT_MARGIN

  const baseOrder: Side[] = ['right', 'left', 'bottom', 'top']
  const order: Side[] =
    preferred && preferred !== 'auto'
      ? [preferred, ...baseOrder.filter((side) => side !== preferred)]
      : baseOrder

  const candidates = order.map((side) => {
    let top = 0
    let left = 0

    if (side === 'right') {
      left = rect.right + TARGET_GAP
      top = clamp(rect.top + rect.height / 2 - card.height / 2, VIEWPORT_MARGIN, maxTop)
    } else if (side === 'left') {
      left = rect.left - TARGET_GAP - card.width
      top = clamp(rect.top + rect.height / 2 - card.height / 2, VIEWPORT_MARGIN, maxTop)
    } else if (side === 'bottom') {
      top = rect.bottom + TARGET_GAP
      left = clamp(rect.left + rect.width / 2 - card.width / 2, VIEWPORT_MARGIN, maxLeft)
    } else {
      top = rect.top - TARGET_GAP - card.height
      left = clamp(rect.left + rect.width / 2 - card.width / 2, VIEWPORT_MARGIN, maxLeft)
    }

    const fits =
      left >= VIEWPORT_MARGIN &&
      top >= VIEWPORT_MARGIN &&
      left <= maxLeft + 0.5 &&
      top <= maxTop + 0.5

    return {
      side,
      top: clamp(top, VIEWPORT_MARGIN, maxTop),
      left: clamp(left, VIEWPORT_MARGIN, maxLeft),
      fits,
    }
  })

  return candidates.find((candidate) => candidate.fits) ?? candidates[0]
}

export interface OnboardingTourProps {
  portal: 'admin' | 'student'
  userId?: string
  steps: TourStep[]
  /** Increment to replay the tour from the first step. */
  startSignal?: number
}

export function OnboardingTour({ portal, userId, steps, startSignal = 0 }: OnboardingTourProps) {
  const [open, setOpen] = useState(false)
  const [stepIndex, setStepIndex] = useState(0)
  const [rect, setRect] = useState<TargetRect | null>(null)
  const [cardSize, setCardSize] = useState({ width: 0, height: 0 })
  const [viewport, setViewport] = useState({ width: 0, height: 0 })

  const cardRef = useRef<HTMLDivElement>(null)
  const restoreFocusRef = useRef<HTMLElement | null>(null)
  const lastSignalRef = useRef(startSignal)
  const titleId = useId()
  const descriptionId = useId()

  const step = steps[stepIndex]
  const isLastStep = stepIndex === steps.length - 1

  // Play once automatically for a user who has not completed this portal's tour.
  useEffect(() => {
    if (!userId) return
    let seen = false
    try {
      seen = window.localStorage.getItem(tourStorageKey(portal, userId)) === '1'
    } catch {
      seen = false
    }
    if (seen) return

    const timer = window.setTimeout(() => {
      setStepIndex(0)
      setOpen(true)
    }, 600)
    return () => window.clearTimeout(timer)
  }, [portal, userId])

  // Replay requests from the header button.
  useEffect(() => {
    if (startSignal === lastSignalRef.current) return
    lastSignalRef.current = startSignal
    setStepIndex(0)
    setOpen(true)
  }, [startSignal])

  const finish = useCallback(() => {
    setOpen(false)
    setRect(null)
    if (!userId) return
    try {
      window.localStorage.setItem(tourStorageKey(portal, userId), '1')
    } catch {
      // Storage may be unavailable in private mode; the tour still works for this visit.
    }
  }, [portal, userId])

  const goNext = useCallback(() => {
    if (!step) return
    if (stepIndex >= steps.length - 1) {
      finish()
      return
    }
    setStepIndex((index) => Math.min(index + 1, steps.length - 1))
  }, [finish, step, stepIndex, steps.length])

  const goBack = useCallback(() => {
    setStepIndex((index) => Math.max(index - 1, 0))
  }, [])

  // Track the highlighted element across scroll, resize and smooth scrolling.
  useIsoLayoutEffect(() => {
    if (!open || !step) return
    let cancelled = false

    const target = findVisibleTarget(step)
    if (target) {
      const bounds = target.getBoundingClientRect()
      const margin = 16
      const isInView = bounds.top >= margin && bounds.bottom <= window.innerHeight - margin
      if (!isInView) {
        const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
        const absoluteTop = window.scrollY + bounds.top
        const centeredTop = Math.max(0, absoluteTop - Math.max(24, (window.innerHeight - bounds.height) / 2))
        const maxScroll = Math.max(0, document.documentElement.scrollHeight - window.innerHeight)
        window.scrollTo({
          top: Math.min(centeredTop, maxScroll),
          behavior: reduceMotion ? 'auto' : 'smooth',
        })
      }
    }

    const update = () => {
      if (cancelled) return
      const current = findVisibleTarget(step)
      if (current) {
        const next = current.getBoundingClientRect()
        setRect((previous) => {
          if (
            previous &&
            Math.abs(previous.top - next.top) < 0.5 &&
            Math.abs(previous.left - next.left) < 0.5 &&
            Math.abs(previous.width - next.width) < 0.5 &&
            Math.abs(previous.height - next.height) < 0.5
          ) {
            return previous
          }
          return {
            top: next.top,
            left: next.left,
            width: next.width,
            height: next.height,
            bottom: next.bottom,
            right: next.right,
          }
        })
      } else {
        setRect(null)
      }

      setViewport((previous) => {
        if (previous.width === window.innerWidth && previous.height === window.innerHeight) return previous
        return { width: window.innerWidth, height: window.innerHeight }
      })
    }

    update()
    let frame = window.requestAnimationFrame(function loop() {
      if (cancelled) return
      update()
      frame = window.requestAnimationFrame(loop)
    })

    return () => {
      cancelled = true
      window.cancelAnimationFrame(frame)
    }
  }, [open, step, stepIndex])

  // Measure the card before painting so the tooltip lands next to its target immediately.
  useIsoLayoutEffect(() => {
    if (!open) return
    const element = cardRef.current
    if (!element) return

    const measure = () => {
      const next = element.getBoundingClientRect()
      setCardSize((previous) =>
        Math.abs(previous.width - next.width) < 0.5 && Math.abs(previous.height - next.height) < 0.5
          ? previous
          : { width: next.width, height: next.height }
      )
    }

    measure()
    const observer = new ResizeObserver(measure)
    observer.observe(element)
    window.addEventListener('resize', measure)
    return () => {
      observer.disconnect()
      window.removeEventListener('resize', measure)
    }
  }, [open, stepIndex])

  // Stop the page from scrolling behind the tour.
  useEffect(() => {
    if (!open) return
    const preventScroll = (event: Event) => event.preventDefault()
    window.addEventListener('wheel', preventScroll, { passive: false })
    window.addEventListener('touchmove', preventScroll, { passive: false })
    return () => {
      window.removeEventListener('wheel', preventScroll)
      window.removeEventListener('touchmove', preventScroll)
    }
  }, [open])

  // Remember where focus came from and restore it on close.
  useEffect(() => {
    if (open) {
      restoreFocusRef.current = document.activeElement as HTMLElement | null
      return
    }
    restoreFocusRef.current?.focus?.({ preventScroll: true })
    restoreFocusRef.current = null
  }, [open])

  useEffect(() => {
    if (!open) return
    cardRef.current?.focus({ preventScroll: true })
  }, [open, stepIndex])

  // Keyboard navigation and a simple focus trap inside the tooltip.
  useEffect(() => {
    if (!open) return
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault()
        finish()
        return
      }
      if (event.key === 'ArrowRight') {
        event.preventDefault()
        goNext()
        return
      }
      if (event.key === 'ArrowLeft') {
        event.preventDefault()
        goBack()
        return
      }
      if (event.key !== 'Tab' || !cardRef.current) return

      const focusable = Array.from(
        cardRef.current.querySelectorAll<HTMLElement>(
          'a[href], button:not([disabled]), textarea, input, select, [tabindex]:not([tabindex="-1"])'
        )
      )
      if (focusable.length === 0) {
        event.preventDefault()
        return
      }
      const first = focusable[0]
      const last = focusable[focusable.length - 1]
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault()
        last.focus()
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault()
        first.focus()
      }
    }

    document.addEventListener('keydown', onKeyDown)
    return () => document.removeEventListener('keydown', onKeyDown)
  }, [open, finish, goNext, goBack])

  if (!open || !step) return null

  const cardPosition: CardPosition = rect
    ? computeCardPosition(rect, cardSize, viewport, step.placement)
    : {
        top: Math.max(VIEWPORT_MARGIN, (viewport.height - cardSize.height) / 2),
        left: Math.max(VIEWPORT_MARGIN, (viewport.width - cardSize.width) / 2),
      }

  const spotlightStyle = rect
    ? {
        top: rect.top - SPOTLIGHT_PADDING,
        left: rect.left - SPOTLIGHT_PADDING,
        width: rect.width + SPOTLIGHT_PADDING * 2,
        height: rect.height + SPOTLIGHT_PADDING * 2,
      }
    : null

  return (
    <div data-portal={portal}>
      <div
        className={cn('fixed inset-0 z-[100]', rect ? 'bg-transparent' : 'bg-ink/70')}
        aria-hidden="true"
      />

      {spotlightStyle && (
        <div
          className="pointer-events-none fixed z-[101] rounded-lg border-2 border-[var(--house-soft)]"
          style={{
            ...spotlightStyle,
            boxShadow: '0 0 0 9999px rgba(20, 18, 15, 0.7), 0 0 0 1px rgba(20, 18, 15, 0.28)',
          }}
          aria-hidden="true"
        />
      )}

      <div
        ref={cardRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        aria-describedby={descriptionId}
        tabIndex={-1}
        className={cn(
          'tour-card fixed z-[102] w-[min(360px,calc(100vw-2rem))] overflow-y-auto rounded-md border border-ink/15 bg-surface p-5 text-ink shadow-float outline-none'
        )}
        style={{
          top: cardPosition.top,
          left: cardPosition.left,
          maxHeight: 'calc(100dvh - 2rem)',
          visibility: cardSize.width > 0 && viewport.width > 0 ? 'visible' : 'hidden',
        }}
      >
        <div className="flex items-start justify-between gap-3">
          <span className="inline-flex items-center gap-1.5 font-mono text-[10px] font-medium uppercase tracking-[0.12em] text-[var(--house)]">
            <Compass className="h-3.5 w-3.5" />
            {portal === 'admin' ? 'Admin tour' : 'Student tour'}
          </span>
          <div className="flex items-center gap-1">
            <span className="font-mono text-[10px] tabular-nums text-slate-500" aria-live="polite">
              {stepIndex + 1} / {steps.length}
            </span>
            <button
              type="button"
              onClick={finish}
              className="-mr-2 -mt-2 flex h-11 w-11 items-center justify-center rounded-md text-slate-500 transition-colors duration-150 hover:bg-paper hover:text-ink"
              aria-label="Close tour"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        <h2 id={titleId} className="mt-1 font-display text-xl font-semibold leading-snug tracking-tight text-ink">
          {step.title}
        </h2>
        <p id={descriptionId} className="mt-2 text-sm leading-6 text-slate-600">
          {step.description}
        </p>

        <div className="mt-4 flex gap-1" aria-hidden="true">
          {steps.map((entry, index) => (
            <span
              key={entry.id}
              className={cn(
                'h-1 flex-1 rounded-full transition-colors duration-200',
                index <= stepIndex ? 'bg-[var(--house)]' : 'bg-rule'
              )}
            />
          ))}
        </div>

        <div className="mt-4 flex items-center justify-between gap-3 border-t border-slate-100 pt-4">
          <button
            type="button"
            onClick={finish}
            className="min-h-11 rounded-md px-1 text-xs font-medium text-slate-500 transition-colors duration-150 hover:text-ink"
          >
            Skip tour
          </button>
          <div className="flex items-center gap-2">
            {stepIndex > 0 && (
              <Button variant="outline" size="sm" onClick={goBack}>
                <ArrowLeft className="h-3.5 w-3.5" />
                Back
              </Button>
            )}
            <Button size="sm" onClick={goNext}>
              {isLastStep ? (
                <>
                  Finish
                  <Check className="h-3.5 w-3.5" />
                </>
              ) : (
                <>
                  Next
                  <ArrowRight className="h-3.5 w-3.5" />
                </>
              )}
            </Button>
          </div>
        </div>
      </div>
    </div>
  )
}
