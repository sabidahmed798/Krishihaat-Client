"use client"

import { useEffect, useRef, useState, type ReactNode } from "react"
import {
  Check,
  Copy,
  Info,
  MapPin,
  Send,
  Sparkles,
  Sprout,
  TrendingDown,
} from "lucide-react"

import { Button } from "@/components/ui/button"
import { askAssistant, type ChatTurn } from "@/lib/ai"

interface ChatMessage extends ChatTurn {
  id: number
}

const SUGGESTIONS = [
  { text: "Open batches under ৳200/kg", icon: TrendingDown },
  { text: "Which crops are in season?", icon: Sprout },
  { text: "Open batches in Rajshahi", icon: MapPin },
] as const

// ---------------------------------------------------------------------------
// Tiny Markdown-ish renderer — the assistant answers with **bold**, bullets
// and headings, so we render those instead of showing raw markup.
// ---------------------------------------------------------------------------

function inline(text: string): ReactNode[] {
  return text.split(/(\*\*[^*]+\*\*|`[^`]+`)/g).map((part, i) => {
    if (part.startsWith("**") && part.endsWith("**") && part.length > 4) {
      return (
        <strong key={i} className="font-semibold">
          {part.slice(2, -2)}
        </strong>
      )
    }
    if (part.startsWith("`") && part.endsWith("`") && part.length > 2) {
      return (
        <code
          key={i}
          className="rounded bg-background/70 px-1 py-0.5 font-mono text-xs"
        >
          {part.slice(1, -1)}
        </code>
      )
    }
    return part
  })
}

function RichText({ text }: { text: string }) {
  const blocks: ReactNode[] = []
  let list: string[] = []
  let ordered = false

  const flushList = (key: string) => {
    if (!list.length) return
    const items = list.map((item, i) => <li key={i}>{inline(item)}</li>)
    blocks.push(
      ordered ? (
        <ol key={key} className="my-1.5 list-decimal space-y-1 pl-5">
          {items}
        </ol>
      ) : (
        <ul key={key} className="my-1.5 list-disc space-y-1 pl-5">
          {items}
        </ul>
      )
    )
    list = []
  }

  text.split("\n").forEach((line, i) => {
    const trimmed = line.trim()
    const bullet = trimmed.match(/^[-*•]\s+(.*)/)
    const numbered = trimmed.match(/^\d+\.\s+(.*)/)

    if (bullet || numbered) {
      if (list.length && ordered !== !!numbered) flushList(`l${i}-swap`)
      ordered = !!numbered
      list.push((bullet ?? numbered)![1])
      return
    }

    flushList(`l${i}`)
    if (!trimmed) return

    const heading = trimmed.match(/^#{1,4}\s+(.*)/)
    if (heading) {
      blocks.push(
        <p key={i} className="mt-2 font-semibold first:mt-0">
          {inline(heading[1])}
        </p>
      )
      return
    }

    blocks.push(
      <p key={i} className="my-1.5 first:mt-0 last:mb-0">
        {inline(trimmed)}
      </p>
    )
  })
  flushList("end")

  return <div className="text-sm leading-relaxed">{blocks}</div>
}

// ---------------------------------------------------------------------------

// Public chat page body for /ai-assistant. Grounded in live open batches and
// the crop list (see modules/ai on the server); loading, error and offline
// notice states are all rendered inline.
export function AiAssistant() {
  const [messages, setMessages] = useState<ChatMessage[]>([])
  const [input, setInput] = useState("")
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [notice, setNotice] = useState<string | null>(null)
  const [copiedId, setCopiedId] = useState<number | null>(null)
  const scrollRef = useRef<HTMLDivElement>(null)
  const inputRef = useRef<HTMLTextAreaElement>(null)

  useEffect(() => {
    scrollRef.current?.scrollTo({
      top: scrollRef.current.scrollHeight,
      behavior: "smooth",
    })
  }, [messages, loading])

  // Auto-grow the textarea (capped so the chat keeps its height).
  useEffect(() => {
    const el = inputRef.current
    if (!el) return
    el.style.height = "0px"
    el.style.height = `${Math.min(el.scrollHeight, 160)}px`
  }, [input])

  async function requestReply(message: string, history: ChatTurn[]) {
    setError(null)
    setNotice(null)
    setLoading(true)

    try {
      const { reply, notice: serverNotice } = await askAssistant(
        message,
        history
      )
      setMessages((current) => [
        ...current,
        { id: Date.now() + 1, role: "assistant", content: reply },
      ])
      setNotice(serverNotice ?? null)
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Something went wrong. Please try again."
      )
    } finally {
      setLoading(false)
    }
  }

  function send(text: string) {
    const message = text.trim()
    if (!message || loading) return

    setInput("")
    const history: ChatTurn[] = messages.map(({ role, content }) => ({
      role,
      content,
    }))
    setMessages((current) => [
      ...current,
      { id: Date.now(), role: "user", content: message },
    ])
    void requestReply(message, history)
  }

  // Re-asks the last question after a failure, without duplicating the bubble.
  function retry() {
    if (loading) return
    const lastUser = [...messages].reverse().find((m) => m.role === "user")
    if (!lastUser) return

    const history: ChatTurn[] = messages
      .filter((m) => m.id !== lastUser.id)
      .map(({ role, content }) => ({ role, content }))
    void requestReply(lastUser.content, history)
  }

  async function copyMessage(message: ChatMessage) {
    try {
      await navigator.clipboard.writeText(message.content)
      setCopiedId(message.id)
      setTimeout(() => setCopiedId(null), 1500)
    } catch {
      // Clipboard unavailable (http, permissions) — silently ignore.
    }
  }

  return (
    <div className="mx-auto flex max-w-2xl flex-col px-4 py-10 sm:px-6">
      <div className="text-center">
        <span className="inline-flex items-center gap-2 rounded-full bg-brand-teal/10 px-3 py-1 text-xs font-medium text-brand-teal">
          <Sparkles className="size-3.5" aria-hidden="true" />
          KrishiHaat AI
        </span>
        <h1 className="mt-4 font-serif text-3xl font-bold tracking-tight text-foreground">
          AI Harvest Assistant
        </h1>
        <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
          Ask about open harvest batches, prices per kg, districts or
          what&apos;s in season — answers come straight from the live
          marketplace data.
        </p>
      </div>

      <div className="mt-8 flex flex-col overflow-hidden rounded-3xl border border-border bg-card shadow-sm">
        <div
          ref={scrollRef}
          className="flex h-[55vh] flex-col gap-4 overflow-y-auto p-4 sm:p-5"
          aria-live="polite"
        >
          {messages.length === 0 && !loading && (
            <div className="flex flex-1 flex-col items-center justify-center gap-5 px-2 text-center">
              <span className="flex size-14 items-center justify-center rounded-2xl bg-gradient-to-br from-brand-teal to-brand-forest text-white shadow-lg">
                <Sparkles className="size-6" aria-hidden="true" />
              </span>
              <div>
                <p className="font-serif text-lg font-semibold text-foreground">
                  Ask the harvest assistant
                </p>
                <p className="mt-1 text-sm text-muted-foreground">
                  Grounded in today&apos;s open batches and crop list.
                </p>
              </div>
              <div className="flex flex-wrap justify-center gap-2">
                {SUGGESTIONS.map(({ text, icon: Icon }) => (
                  <button
                    key={text}
                    type="button"
                    onClick={() => send(text)}
                    className="flex items-center gap-1.5 rounded-full border border-border bg-background px-3.5 py-2 text-xs text-foreground transition-colors hover:border-brand-teal hover:bg-brand-teal/5"
                  >
                    <Icon
                      className="size-3.5 text-brand-teal"
                      aria-hidden="true"
                    />
                    {text}
                  </button>
                ))}
              </div>
            </div>
          )}

          {messages.map((message) =>
            message.role === "user" ? (
              <div
                key={message.id}
                className="max-w-[85%] animate-in self-end rounded-2xl rounded-br-sm bg-brand-teal px-4 py-2.5 text-sm leading-relaxed text-white fade-in-0 slide-in-from-bottom-1"
              >
                {message.content}
              </div>
            ) : (
              <div
                key={message.id}
                className="group flex animate-in items-start gap-2.5 fade-in-0 slide-in-from-bottom-1"
              >
                <span
                  className="mt-0.5 flex size-7 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-brand-teal to-brand-forest text-white"
                  aria-hidden="true"
                >
                  <Sparkles className="size-3.5" />
                </span>
                <div className="min-w-0 rounded-2xl rounded-tl-sm bg-muted px-4 py-2.5 text-foreground">
                  <RichText text={message.content} />
                </div>
                <button
                  type="button"
                  onClick={() => copyMessage(message)}
                  aria-label="Copy reply"
                  className="mt-1 shrink-0 rounded-md p-1.5 text-muted-foreground opacity-60 transition-all hover:bg-muted hover:text-foreground hover:opacity-100 sm:opacity-0 sm:group-hover:opacity-100"
                >
                  {copiedId === message.id ? (
                    <Check
                      className="size-3.5 text-brand-green"
                      aria-hidden="true"
                    />
                  ) : (
                    <Copy className="size-3.5" aria-hidden="true" />
                  )}
                </button>
              </div>
            )
          )}

          {loading && (
            <div className="flex animate-in items-center gap-3 self-start rounded-2xl rounded-tl-sm bg-muted px-4 py-2.5 text-sm text-muted-foreground fade-in-0">
              <span className="flex gap-1" aria-hidden="true">
                {[0, 1, 2].map((i) => (
                  <span
                    key={i}
                    className="size-1.5 animate-bounce rounded-full bg-brand-teal"
                    style={{ animationDelay: `${i * 150}ms` }}
                  />
                ))}
              </span>
              Thinking about open batches…
            </div>
          )}
        </div>

        {notice && (
          <div className="flex items-start gap-2 border-t border-border bg-brand-gold/10 px-4 py-2.5 text-xs leading-relaxed text-foreground/80">
            <Info
              className="mt-0.5 size-3.5 shrink-0 text-brand-gold"
              aria-hidden="true"
            />
            <span>{notice}</span>
          </div>
        )}

        {error && (
          <div
            role="alert"
            className="flex flex-wrap items-center justify-between gap-2 border-t border-destructive/30 bg-destructive/10 px-4 py-2.5 text-sm text-destructive"
          >
            <span>{error}</span>
            <button
              type="button"
              onClick={retry}
              className="shrink-0 rounded-full border border-destructive/40 px-3 py-1 text-xs font-medium transition-colors hover:bg-destructive/15"
            >
              Try again
            </button>
          </div>
        )}

        <form
          onSubmit={(event) => {
            event.preventDefault()
            send(input)
          }}
          className="flex items-end gap-2 border-t border-border p-3"
        >
          <textarea
            ref={inputRef}
            rows={1}
            value={input}
            onChange={(event) => setInput(event.target.value)}
            onKeyDown={(event) => {
              if (event.key === "Enter" && !event.shiftKey) {
                event.preventDefault()
                send(input)
              }
            }}
            placeholder="Ask about batches, prices, crops… (Enter to send)"
            aria-label="Your question"
            maxLength={2000}
            autoFocus
            className="max-h-40 min-h-10 flex-1 resize-none rounded-2xl border border-input bg-background px-4 py-2.5 text-sm leading-relaxed text-foreground transition-colors outline-none placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50"
          />
          <Button
            type="submit"
            disabled={loading || !input.trim()}
            aria-label="Send"
            className="size-10 shrink-0 rounded-full bg-brand-teal text-white hover:bg-brand-teal/90"
          >
            <Send className="size-4" aria-hidden="true" />
          </Button>
        </form>
      </div>
    </div>
  )
}
