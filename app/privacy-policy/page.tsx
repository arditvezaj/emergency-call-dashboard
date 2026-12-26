import Link from "next/link";
import { Shield, ArrowLeft } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function PrivacyPolicyPage() {
  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b border-border bg-background/95 backdrop-blur supports-backdrop-filter:bg-background/60">
        <div className="container max-w-4xl mx-auto px-4 py-4 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-2">
            <div className="flex items-center justify-center w-9 h-9 rounded-lg bg-primary text-primary-foreground">
              <Shield className="w-5 h-5" />
            </div>
            <span className="font-semibold">EmergencyHub</span>
          </Link>
          <Button variant="ghost" size="sm" asChild>
            <Link href="/dashboard">
              <ArrowLeft className="w-4 h-4 mr-2" />
              Back to Dashboard
            </Link>
          </Button>
        </div>
      </header>

      {/* Content */}
      <main className="container max-w-4xl mx-auto px-4 py-12">
        <div className="prose prose-neutral dark:prose-invert max-w-none">
          <h1 className="text-3xl font-bold tracking-tight text-foreground">
            Privacy Policy
          </h1>
          <p className="text-muted-foreground text-lg mt-2">
            Last updated:{" "}
            {new Date().toLocaleDateString("en-US", {
              month: "long",
              day: "numeric",
              year: "numeric",
            })}
          </p>

          <div className="mt-8 space-y-8">
            <section>
              <h2 className="text-xl font-semibold text-foreground">
                1. Introduction
              </h2>
              <p className="text-muted-foreground mt-2 leading-relaxed">
                EmergencyHub (&quot;we,&quot; &quot;our,&quot; or
                &quot;us&quot;) is committed to protecting the privacy and
                security of your personal information. This Privacy Policy
                describes how we collect, use, disclose, and safeguard
                information when you use our emergency reporting and response
                management platform.
              </p>
            </section>

            <section>
              <h2 className="text-xl font-semibold text-foreground">
                2. Information We Collect
              </h2>
              <p className="text-muted-foreground mt-2 leading-relaxed">
                We collect information that you provide directly to us,
                including:
              </p>
              <ul className="list-disc pl-6 mt-3 space-y-2 text-muted-foreground">
                <li>
                  Emergency center registration information (name, email, phone,
                  address)
                </li>
                <li>
                  Emergency reports submitted through the mobile application
                </li>
                <li>Location data when emergency reports are submitted</li>
                <li>Communication records between responders and reporters</li>
                <li>Images and media attached to emergency reports</li>
              </ul>
            </section>

            <section>
              <h2 className="text-xl font-semibold text-foreground">
                3. How We Use Your Information
              </h2>
              <p className="text-muted-foreground mt-2 leading-relaxed">
                We use the information we collect to:
              </p>
              <ul className="list-disc pl-6 mt-3 space-y-2 text-muted-foreground">
                <li>Process and respond to emergency reports</li>
                <li>
                  Facilitate communication between emergency centers and
                  reporters
                </li>
                <li>Improve our services and develop new features</li>
                <li>Generate anonymized statistics and analytics</li>
                <li>Comply with legal obligations and protect public safety</li>
              </ul>
            </section>

            <section>
              <h2 className="text-xl font-semibold text-foreground">
                4. Data Sharing and Disclosure
              </h2>
              <p className="text-muted-foreground mt-2 leading-relaxed">
                We may share your information with:
              </p>
              <ul className="list-disc pl-6 mt-3 space-y-2 text-muted-foreground">
                <li>
                  Emergency response personnel and authorized government
                  agencies
                </li>
                <li>
                  Law enforcement when required by law or in emergency
                  situations
                </li>
                <li>Service providers who assist in operating our platform</li>
                <li>Other parties with your consent or as directed by you</li>
              </ul>
            </section>

            <section>
              <h2 className="text-xl font-semibold text-foreground">
                5. Data Security
              </h2>
              <p className="text-muted-foreground mt-2 leading-relaxed">
                We implement appropriate technical and organizational measures
                to protect your personal information against unauthorized
                access, alteration, disclosure, or destruction. This includes
                encryption, access controls, and regular security assessments.
              </p>
            </section>

            <section>
              <h2 className="text-xl font-semibold text-foreground">
                6. Data Retention
              </h2>
              <p className="text-muted-foreground mt-2 leading-relaxed">
                We retain emergency report data and associated information for
                the period necessary to fulfill the purposes outlined in this
                policy, comply with legal obligations, resolve disputes, and
                enforce our agreements. Historical data may be anonymized for
                statistical purposes.
              </p>
            </section>

            <section>
              <h2 className="text-xl font-semibold text-foreground">
                7. Your Rights
              </h2>
              <p className="text-muted-foreground mt-2 leading-relaxed">
                Depending on your location, you may have the right to:
              </p>
              <ul className="list-disc pl-6 mt-3 space-y-2 text-muted-foreground">
                <li>Access the personal information we hold about you</li>
                <li>Request correction of inaccurate information</li>
                <li>
                  Request deletion of your information (subject to legal
                  retention requirements)
                </li>
                <li>Object to certain processing of your information</li>
                <li>Request data portability</li>
              </ul>
            </section>

            <section>
              <h2 className="text-xl font-semibold text-foreground">
                8. Contact Us
              </h2>
              <p className="text-muted-foreground mt-2 leading-relaxed">
                If you have any questions about this Privacy Policy or our data
                practices, please contact us at:
              </p>
              <div className="mt-3 p-4 bg-muted/50 rounded-lg text-muted-foreground">
                <p>EmergencyHub Support</p>
                <p>Email: privacy@emergencyhub.app</p>
                <p>Phone: +1 (555) 123-4567</p>
              </div>
            </section>

            <section>
              <h2 className="text-xl font-semibold text-foreground">
                9. Changes to This Policy
              </h2>
              <p className="text-muted-foreground mt-2 leading-relaxed">
                We may update this Privacy Policy from time to time. We will
                notify you of any changes by posting the new Privacy Policy on
                this page and updating the &quot;Last updated&quot; date. Your
                continued use of our services after any changes indicates your
                acceptance of the updated policy.
              </p>
            </section>
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="border-t border-border py-8 mt-12">
        <div className="container max-w-4xl mx-auto px-4 text-center text-sm text-muted-foreground">
          <p>
            &copy; {new Date().getFullYear()} EmergencyHub. All rights reserved.
          </p>
        </div>
      </footer>
    </div>
  );
}
