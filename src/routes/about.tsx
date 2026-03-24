import { createFileRoute, Outlet } from '@tanstack/react-router'

export const Route = createFileRoute('/about')({
  component: AboutLayout,
})

export default function AboutLayout() {
  return (
    <div className="bg-white">
      {/* Hero Section - This stays visible on ALL /about/ sub-pages */}
      <section className="bg-slate-50 border-b border-slate-200 py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 text-center">
          <Badge className="mb-4 bg-primary/10 text-primary border-none uppercase tracking-widest font-bold px-4">
            Our Story
          </Badge>
          <h1 className="text-4xl font-bold tracking-tight text-slate-900 sm:text-5xl">
            Chorale La Voix Des Anges
          </h1>
          <p className="mt-6 text-xl text-slate-600 max-w-3xl mx-auto leading-relaxed">
            A sanctuary for sacred music and spiritual growth at RP Huye College.
          </p>
        </div>
      </section>

      {/* The "Magic Window" where /about/index or /about/committee appears */}
      <main>
        <Outlet />
      </main>
    </div>
  )
}

// Keep the Badge helper here so all child routes can use it if needed
export function Badge({ children, className }: { children: React.ReactNode, className?: string }) {
  return (
    <span className={`inline-flex items-center rounded-full px-3 py-1 text-xs font-medium ring-1 ring-inset ${className}`}>
      {children}
    </span>
  )
}