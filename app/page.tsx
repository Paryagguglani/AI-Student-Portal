import Link from "next/link"
import { Button } from "@/components/ui/button"
import { BookOpen, Sparkles, ShieldCheck, FileText, ArrowRight, GraduationCap, Zap, Layers } from "lucide-react"

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="sticky top-0 z-40 w-full border-b border-border/60 bg-background/80 backdrop-blur-xl">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-6">
          <Link href="/" className="flex items-center gap-2">
            <div className="flex h-8 w-8 items-center justify-center rounded-md bg-primary text-primary-foreground">
              <GraduationCap className="h-5 w-5" />
            </div>
            <span className="font-serif text-xl">Scholar AI</span>
          </Link>
          <nav className="hidden items-center gap-8 text-sm text-muted-foreground md:flex">
            <a href="#features" className="transition-colors hover:text-foreground">
              Features
            </a>
            <a href="#how-it-works" className="transition-colors hover:text-foreground">
              How it works
            </a>
            <a href="#faq" className="transition-colors hover:text-foreground">
              FAQ
            </a>
          </nav>
          <div className="flex items-center gap-2">
            <Button variant="ghost" size="sm" asChild>
              <Link href="/auth/login">Log in</Link>
            </Button>
            <Button size="sm" asChild>
              <Link href="/auth/sign-up">Get started</Link>
            </Button>
          </div>
        </div>
      </header>

      {/* Hero */}
      <section className="relative overflow-hidden">
        <div className="pointer-events-none absolute inset-0 -z-10">
          <div className="absolute left-1/2 top-0 h-[560px] w-[1100px] -translate-x-1/2 rounded-full bg-gradient-to-b from-primary/15 via-primary/5 to-transparent blur-3xl" />
        </div>
        <div className="mx-auto max-w-6xl px-6 pb-20 pt-20 md:pt-28">
          <div className="flex flex-col items-center text-center">
            <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-border bg-card px-3 py-1 text-xs text-muted-foreground">
              <span className="inline-block h-1.5 w-1.5 rounded-full bg-primary" />
              AI-powered academic workspace
            </div>
            <h1 className="max-w-3xl text-balance text-5xl font-medium leading-[1.05] tracking-tight md:text-6xl">
              Your assignments, <span className="font-serif italic text-primary">intelligently</span> understood.
            </h1>
            <p className="mt-6 max-w-2xl text-pretty text-lg leading-relaxed text-muted-foreground">
              Scholar AI is the student portal that summarizes your work, detects plagiarism using TF-IDF similarity,
              and keeps your academic life organized in one calm, focused space.
            </p>
            <div className="mt-10 flex flex-col gap-3 sm:flex-row">
              <Button size="lg" asChild>
                <Link href="/auth/sign-up">
                  Create your account
                  <ArrowRight className="ml-2 h-4 w-4" />
                </Link>
              </Button>
              <Button size="lg" variant="outline" asChild>
                <Link href="/auth/login">I already have an account</Link>
              </Button>
            </div>
            <p className="mt-4 text-xs text-muted-foreground">Free for students. No credit card required.</p>
          </div>

          {/* Preview card */}
          <div className="mx-auto mt-16 w-full max-w-4xl">
            <div className="relative rounded-2xl border border-border bg-card p-2 shadow-[0_20px_60px_-20px_rgba(0,0,0,0.15)]">
              <div className="rounded-xl border border-border bg-background">
                <div className="flex items-center gap-2 border-b border-border px-4 py-3">
                  <div className="flex gap-1.5">
                    <span className="h-2.5 w-2.5 rounded-full bg-muted-foreground/30" />
                    <span className="h-2.5 w-2.5 rounded-full bg-muted-foreground/30" />
                    <span className="h-2.5 w-2.5 rounded-full bg-muted-foreground/30" />
                  </div>
                  <div className="ml-2 text-xs text-muted-foreground">assignment · photosynthesis.md</div>
                </div>
                <div className="grid gap-6 p-6 md:grid-cols-2">
                  <div>
                    <div className="mb-2 text-xs font-medium uppercase tracking-wider text-muted-foreground">
                      Your assignment
                    </div>
                    <div className="space-y-2 text-sm leading-relaxed text-foreground/80">
                      <p>
                        Photosynthesis is the biochemical process by which green plants, algae, and some bacteria
                        convert light energy into chemical energy stored in glucose...
                      </p>
                      <p className="text-muted-foreground">
                        The process occurs primarily in the chloroplasts and involves two main stages: the
                        light-dependent reactions and the Calvin cycle...
                      </p>
                    </div>
                  </div>
                  <div className="rounded-lg border border-primary/20 bg-primary/5 p-4">
                    <div className="mb-2 flex items-center gap-2 text-xs font-medium uppercase tracking-wider text-primary">
                      <Sparkles className="h-3.5 w-3.5" />
                      AI Summary
                    </div>
                    <p className="text-sm leading-relaxed text-foreground/90">
                      Photosynthesis converts light into chemical energy through two stages in chloroplasts:
                      light-dependent reactions produce ATP and NADPH, while the Calvin cycle fixes CO{"\u2082"} into
                      glucose.
                    </p>
                    <div className="mt-4 flex items-center gap-3 text-xs text-muted-foreground">
                      <span className="inline-flex items-center gap-1">
                        <ShieldCheck className="h-3.5 w-3.5 text-primary" />
                        3% similarity
                      </span>
                      <span className="text-border">·</span>
                      <span>248 words · 48 word summary</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Features */}
      <section id="features" className="border-t border-border bg-card/30">
        <div className="mx-auto max-w-6xl px-6 py-20">
          <div className="mx-auto max-w-2xl text-center">
            <div className="mb-4 text-sm font-medium uppercase tracking-wider text-primary">Features</div>
            <h2 className="text-balance text-4xl font-medium tracking-tight md:text-5xl">
              Everything you need for focused study
            </h2>
            <p className="mt-4 text-pretty text-lg text-muted-foreground">
              Built for students who want to spend less time organizing and more time learning.
            </p>
          </div>

          <div className="mt-16 grid gap-6 md:grid-cols-3">
            <FeatureCard
              icon={<Sparkles className="h-5 w-5" />}
              title="AI Summarization"
              description="Drop in any assignment and get a concise, accurate summary in seconds. Understand the core ideas without re-reading pages of text."
            />
            <FeatureCard
              icon={<ShieldCheck className="h-5 w-5" />}
              title="Plagiarism Detection"
              description="TF-IDF and cosine similarity compare your work against reference text to flag copied phrases and calculate a similarity score."
            />
            <FeatureCard
              icon={<FileText className="h-5 w-5" />}
              title="Assignment Library"
              description="All your work in one place. Track word counts, status, and summaries across every subject in a clean, searchable dashboard."
            />
            <FeatureCard
              icon={<Zap className="h-5 w-5" />}
              title="Instant Feedback"
              description="See your assignment analyzed in real time. No waiting, no upload queues \u2014 just fast, focused insight."
            />
            <FeatureCard
              icon={<Layers className="h-5 w-5" />}
              title="Subject Organization"
              description="Group assignments by subject, filter by status, and keep your academic life organized semester after semester."
            />
            <FeatureCard
              icon={<BookOpen className="h-5 w-5" />}
              title="Private & Secure"
              description="Row-level security means your work is yours alone. Nothing is shared, nothing is trained on \u2014 just your academic data."
            />
          </div>
        </div>
      </section>

      {/* How it works */}
      <section id="how-it-works" className="border-t border-border">
        <div className="mx-auto max-w-6xl px-6 py-20">
          <div className="mx-auto max-w-2xl text-center">
            <div className="mb-4 text-sm font-medium uppercase tracking-wider text-primary">How it works</div>
            <h2 className="text-balance text-4xl font-medium tracking-tight md:text-5xl">
              From draft to polished in three steps
            </h2>
          </div>

          <div className="mt-16 grid gap-8 md:grid-cols-3">
            <StepCard
              step="01"
              title="Paste your assignment"
              description="Drop in the full text of your essay, report, or answer. Add a title and subject to keep things organized."
            />
            <StepCard
              step="02"
              title="Get an instant summary"
              description="Our AI reads the full document and produces a concise summary of the main points, so you can review at a glance."
            />
            <StepCard
              step="03"
              title="Check for plagiarism"
              description="Compare against reference text to get a cosine-similarity score and see exactly which phrases overlap."
            />
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section id="faq" className="border-t border-border bg-card/30">
        <div className="mx-auto max-w-3xl px-6 py-20">
          <div className="text-center">
            <div className="mb-4 text-sm font-medium uppercase tracking-wider text-primary">FAQ</div>
            <h2 className="text-balance text-4xl font-medium tracking-tight md:text-5xl">Questions, answered</h2>
          </div>
          <div className="mt-12 space-y-4">
            <FaqItem
              q="Is Scholar AI free?"
              a="Yes. Scholar AI is free for students with no credit card required. Create an account and start uploading assignments immediately."
            />
            <FaqItem
              q="How does the plagiarism detector work?"
              a="We implement TF-IDF (Term Frequency-Inverse Document Frequency) vectorization on both texts and compute cosine similarity between the resulting vectors. This gives a similarity score from 0 to 1 and highlights matched phrases."
            />
            <FaqItem
              q="Is my work private?"
              a="Absolutely. Every user's assignments are protected by database-level Row Level Security policies. Only you can read your own assignments and plagiarism checks."
            />
            <FaqItem
              q="What happens to my data?"
              a="Your assignments are stored securely in your private workspace. They are never used to train AI models, and you can delete any assignment at any time."
            />
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="border-t border-border">
        <div className="mx-auto max-w-4xl px-6 py-20 text-center">
          <h2 className="text-balance text-4xl font-medium tracking-tight md:text-5xl">
            Ready to <span className="font-serif italic text-primary">study smarter</span>?
          </h2>
          <p className="mt-4 text-lg text-muted-foreground">Join students already using Scholar AI.</p>
          <div className="mt-8">
            <Button size="lg" asChild>
              <Link href="/auth/sign-up">
                Create your free account
                <ArrowRight className="ml-2 h-4 w-4" />
              </Link>
            </Button>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-border">
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-4 px-6 py-8 text-sm text-muted-foreground md:flex-row">
          <div className="flex items-center gap-2">
            <div className="flex h-6 w-6 items-center justify-center rounded bg-primary text-primary-foreground">
              <GraduationCap className="h-4 w-4" />
            </div>
            <span>Scholar AI · Built for students</span>
          </div>
          <div className="flex gap-6">
            <a href="#features" className="hover:text-foreground">
              Features
            </a>
            <a href="#faq" className="hover:text-foreground">
              FAQ
            </a>
            <Link href="/auth/login" className="hover:text-foreground">
              Log in
            </Link>
          </div>
        </div>
      </footer>
    </div>
  )
}

function FeatureCard({
  icon,
  title,
  description,
}: {
  icon: React.ReactNode
  title: string
  description: string
}) {
  return (
    <div className="group rounded-xl border border-border bg-card p-6 transition-colors hover:border-primary/40">
      <div className="mb-4 inline-flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10 text-primary">
        {icon}
      </div>
      <h3 className="mb-2 text-lg font-medium">{title}</h3>
      <p className="text-sm leading-relaxed text-muted-foreground">{description}</p>
    </div>
  )
}

function StepCard({
  step,
  title,
  description,
}: {
  step: string
  title: string
  description: string
}) {
  return (
    <div className="relative rounded-xl border border-border bg-card p-6">
      <div className="mb-4 font-serif text-3xl text-primary">{step}</div>
      <h3 className="mb-2 text-lg font-medium">{title}</h3>
      <p className="text-sm leading-relaxed text-muted-foreground">{description}</p>
    </div>
  )
}

function FaqItem({ q, a }: { q: string; a: string }) {
  return (
    <details className="group rounded-lg border border-border bg-card p-5 transition-colors hover:border-primary/30 [&_summary::-webkit-details-marker]:hidden">
      <summary className="flex cursor-pointer items-center justify-between text-left font-medium">
        {q}
        <span className="ml-4 text-muted-foreground transition-transform group-open:rotate-45">+</span>
      </summary>
      <p className="mt-3 text-sm leading-relaxed text-muted-foreground">{a}</p>
    </details>
  )
}
