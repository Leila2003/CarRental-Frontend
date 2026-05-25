
export default function Loader({ fullscreen = false, size = 'md' }) {
  const sizes = { sm: 'w-5 h-5', md: 'w-8 h-8', lg: 'w-12 h-12' }

  const spinner = (
    <div className={`${sizes[size]} relative`}>
      <div className={`${sizes[size]} rounded-full border-2 border-slate-700`} />
      <div
        className={`${sizes[size]} rounded-full border-2 border-transparent border-t-brand-500 absolute inset-0 animate-spin`}
      />
    </div>
  )

  if (fullscreen) {
    return (
      <div className="fixed inset-0 bg-slate-950 flex items-center justify-center z-50">
        <div className="flex flex-col items-center gap-4">
          {spinner}
          <span className="text-slate-500 text-sm font-mono">Loading…</span>
        </div>
      </div>
    )
  }

  return (
    <div className="flex items-center justify-center p-12">
      {spinner}
    </div>
  )
}
