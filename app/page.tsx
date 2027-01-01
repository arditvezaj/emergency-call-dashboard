import Link from "next/link";
import { Button } from "@/components/ui/button";
import {
  Shield,
  Bell,
  MapPin,
  BarChart3,
  Clock,
  Users,
  ArrowRight,
  CheckCircle,
} from "lucide-react";
import Image from "next/image";
import { redirect } from "next/navigation";
import { isDemo } from "@/lib/demo";

const features = [
  {
    icon: Bell,
    title: "Real-time Notifications",
    description:
      "Receive instant alerts when new emergency reports are submitted through the mobile app.",
  },
  {
    icon: MapPin,
    title: "Location Tracking",
    description:
      "View precise GPS coordinates and addresses of reported emergencies on an interactive map.",
  },
  {
    icon: BarChart3,
    title: "Analytics Dashboard",
    description:
      "Monitor trends, response times, and key metrics with comprehensive data visualization.",
  },
  {
    icon: Clock,
    title: "Fast Response",
    description:
      "Streamlined workflow to quickly triage, assign, and resolve emergency reports.",
  },
  {
    icon: Users,
    title: "Team Collaboration",
    description:
      "Coordinate with your response team through shared notes and status updates.",
  },
  {
    icon: Shield,
    title: "Secure Platform",
    description:
      "Enterprise-grade security with role-based access control and data encryption.",
  },
];

export default function HomePage() {
  // The landing page describes a product, so the demo skips it
  if (isDemo) redirect("/login");
  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b border-border">
        <div className="container max-w-6xl mx-auto px-4 py-4 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-3">
            <Image
              src="/icon.png"
              alt="Logo"
              width={40}
              height={40}
              style={{ borderRadius: 5 }}
            />
            <span className="font-bold text-xl text-foreground">
              EmergencyHub
            </span>
          </Link>
          <div className="flex items-center gap-3">
            <Button variant="ghost" asChild>
              <Link href="/privacy-policy">Privacy</Link>
            </Button>
            <Button asChild>
              <Link href="/login">Sign In</Link>
            </Button>
          </div>
        </div>
      </header>

      {/* Hero */}
      <section className="py-20 lg:py-32">
        <div className="container max-w-6xl mx-auto px-4">
          <div className="max-w-3xl mx-auto text-center">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-primary/10 text-primary text-sm font-medium mb-6">
              <span className="relative flex h-2 w-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-primary opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2 w-2 bg-primary"></span>
              </span>
              Real-time Emergency Response
            </div>
            <h1 className="text-4xl lg:text-6xl font-bold tracking-tight text-foreground text-balance">
              Emergency Response Management Made Simple
            </h1>
            <p className="mt-6 text-lg lg:text-xl text-muted-foreground max-w-2xl mx-auto text-pretty">
              A powerful dashboard for emergency centers to receive, manage, and
              respond to emergency reports in real-time. Connected to our mobile
              app for seamless citizen reporting.
            </p>
            <div className="mt-10 flex flex-col sm:flex-row items-center justify-center gap-4">
              <Button size="lg" className="h-12 px-8" asChild>
                <Link href="/login">
                  Access Dashboard
                  <ArrowRight className="ml-2 h-4 w-4" />
                </Link>
              </Button>
              <Button size="lg" variant="outline" className="h-12 px-8" asChild>
                <Link href="#features">Learn More</Link>
              </Button>
            </div>
          </div>
        </div>
      </section>

      {/* Stats */}
      <section className="py-12 border-y border-border bg-muted/30">
        <div className="container max-w-6xl mx-auto px-4">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-8">
            {[
              { value: "99.9%", label: "Uptime" },
              { value: "<30s", label: "Alert Delivery" },
              { value: "24/7", label: "Support" },
              { value: "256-bit", label: "Encryption" },
            ].map((stat) => (
              <div key={stat.label} className="text-center">
                <p className="text-3xl lg:text-4xl font-bold text-foreground">
                  {stat.value}
                </p>
                <p className="text-sm text-muted-foreground mt-1">
                  {stat.label}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Features */}
      <section id="features" className="py-20 lg:py-32">
        <div className="container max-w-6xl mx-auto px-4">
          <div className="text-center mb-16">
            <h2 className="text-3xl lg:text-4xl font-bold tracking-tight text-foreground">
              Everything You Need to Respond Faster
            </h2>
            <p className="mt-4 text-lg text-muted-foreground max-w-2xl mx-auto">
              Built for emergency response centers that need reliable, real-time
              communication with citizens.
            </p>
          </div>
          <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
            {features.map((feature) => (
              <div
                key={feature.title}
                className="p-6 rounded-2xl border border-border bg-card hover:bg-muted/50 transition-colors"
              >
                <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center mb-4">
                  <feature.icon className="w-6 h-6 text-primary" />
                </div>
                <h3 className="text-lg font-semibold text-foreground">
                  {feature.title}
                </h3>
                <p className="mt-2 text-muted-foreground">
                  {feature.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-20 lg:py-32 bg-primary">
        <div className="container max-w-6xl mx-auto px-4 text-center">
          <h2 className="text-3xl lg:text-4xl font-bold tracking-tight text-primary-foreground">
            Ready to Improve Your Response Time?
          </h2>
          <p className="mt-4 text-lg text-primary-foreground/80 max-w-2xl mx-auto">
            Join emergency centers worldwide using EmergencyHub to protect their
            communities.
          </p>
          <div className="mt-8 flex flex-col sm:flex-row items-center justify-center gap-4">
            <Button size="lg" variant="secondary" className="h-12 px-8" asChild>
              <Link href="/login">
                Get Started Now
                <ArrowRight className="ml-2 h-4 w-4" />
              </Link>
            </Button>
          </div>
          <div className="mt-8 flex items-center justify-center gap-6 text-primary-foreground/80 text-sm">
            <span className="flex items-center gap-2">
              <CheckCircle className="w-4 h-4" />
              Free setup
            </span>
            <span className="flex items-center gap-2">
              <CheckCircle className="w-4 h-4" />
              24/7 support
            </span>
            <span className="flex items-center gap-2">
              <CheckCircle className="w-4 h-4" />
              No credit card required
            </span>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-border py-12">
        <div className="container max-w-6xl mx-auto px-4">
          <div className="flex flex-col md:flex-row items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className="flex items-center justify-center w-9 h-9 rounded-lg bg-primary text-primary-foreground">
                <Shield className="w-5 h-5" />
              </div>
              <span className="font-semibold text-foreground">
                EmergencyHub
              </span>
            </div>
            <div className="flex items-center gap-6 text-sm text-muted-foreground">
              <Link
                href="/privacy-policy"
                className="hover:text-foreground transition-colors"
              >
                Privacy Policy
              </Link>
              <Link
                href="/login"
                className="hover:text-foreground transition-colors"
              >
                Sign In
              </Link>
            </div>
            <p className="text-sm text-muted-foreground">
              &copy; {new Date().getFullYear()} EmergencyHub. All rights
              reserved.
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
}
