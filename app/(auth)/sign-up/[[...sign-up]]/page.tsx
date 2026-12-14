import { SignUp } from "@clerk/nextjs"

export default function SignUpPage() {
  return (
    <div
      className="min-h-screen flex flex-col items-center justify-center"
      style={{ background: "var(--bg)" }}
    >
      <div className="mb-8 text-center">
        <h1 className="text-3xl font-semibold tracking-tight mb-1">
          <span style={{ color: "var(--accent-text)" }}>AI</span>
          <span style={{ color: "var(--text)" }}>-Group.nl</span>
        </h1>
        <p className="text-sm" style={{ color: "var(--muted)" }}>
          AI-first · We ship fast
        </p>
      </div>
      <SignUp />
    </div>
  )
}
