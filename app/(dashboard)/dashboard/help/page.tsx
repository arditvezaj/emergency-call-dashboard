"use client"

import { useState } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion"
import {
  Search,
  BookOpen,
  MessageCircle,
  Phone,
  Mail,
  FileText,
  Shield,
  Bell,
  Settings,
  Users,
} from "lucide-react"

const faqs = [
  {
    question: "How do I respond to an emergency report?",
    answer:
      "Navigate to the Reports page, click on any report to open the detail modal, review the information, and update the status to 'In Progress' or 'Resolved' as appropriate. You can also add internal notes for your team.",
  },
  {
    question: "How do real-time notifications work?",
    answer:
      "When a new emergency report is submitted through the mobile app, you will receive an instant notification via the bell icon in the header. Critical and high-priority reports will also trigger a toast notification. Make sure to keep the dashboard open to receive these alerts.",
  },
  {
    question: "How can I filter and search reports?",
    answer:
      "On the Reports page, you can use the search bar to find reports by title, description, or reporter name. Use the status and type dropdown filters to narrow down the list. All filters work together to help you find specific reports quickly.",
  },
  {
    question: "How do I update my emergency center profile?",
    answer:
      "Go to the Profile page and click the 'Edit Profile' button. You can update your center name, contact information, address, logo, timezone, and active status. All changes are saved immediately.",
  },
  {
    question: "What do the different report statuses mean?",
    answer:
      "Pending: New reports awaiting initial response. In Progress: Reports being actively handled. Resolved: Reports that have been successfully addressed. Dismissed: Reports that were invalid or no longer require action.",
  },
  {
    question: "How are report priorities determined?",
    answer:
      "Priorities are set by the reporter based on the urgency of the situation: Critical for life-threatening emergencies, High for urgent situations, Medium for standard emergencies, and Low for non-urgent reports.",
  },
]

const guides = [
  {
    title: "Getting Started",
    description: "Learn the basics of the emergency dashboard",
    icon: BookOpen,
  },
  {
    title: "Managing Reports",
    description: "How to view, filter, and respond to reports",
    icon: FileText,
  },
  {
    title: "Notifications",
    description: "Configure and manage alert settings",
    icon: Bell,
  },
  {
    title: "Team Management",
    description: "Add and manage team members",
    icon: Users,
  },
  {
    title: "Security",
    description: "Best practices for account security",
    icon: Shield,
  },
  {
    title: "Settings",
    description: "Customize your dashboard experience",
    icon: Settings,
  },
]

export default function HelpPage() {
  const [searchQuery, setSearchQuery] = useState("")

  const filteredFaqs = faqs.filter(
    (faq) =>
      faq.question.toLowerCase().includes(searchQuery.toLowerCase()) ||
      faq.answer.toLowerCase().includes(searchQuery.toLowerCase())
  )

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-foreground">Help Center</h1>
        <p className="text-muted-foreground">
          Find answers to common questions and get support
        </p>
      </div>

      {/* Search */}
      <Card className="border-border">
        <CardContent className="pt-6">
          <div className="relative max-w-xl mx-auto">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
            <Input
              placeholder="Search for help..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10 h-12 text-base"
            />
          </div>
        </CardContent>
      </Card>

      {/* Quick Guides */}
      <div>
        <h2 className="text-lg font-semibold text-foreground mb-4">Quick Guides</h2>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {guides.map((guide) => (
            <Card
              key={guide.title}
              className="border-border hover:bg-muted/50 transition-colors cursor-pointer"
            >
              <CardContent className="flex items-start gap-4 pt-6">
                <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center flex-shrink-0">
                  <guide.icon className="w-5 h-5 text-primary" />
                </div>
                <div>
                  <h3 className="font-medium text-foreground">{guide.title}</h3>
                  <p className="text-sm text-muted-foreground mt-1">
                    {guide.description}
                  </p>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>

      {/* FAQs */}
      <Card className="border-border">
        <CardHeader>
          <CardTitle className="text-lg">Frequently Asked Questions</CardTitle>
          <CardDescription>
            Quick answers to common questions about the dashboard
          </CardDescription>
        </CardHeader>
        <CardContent>
          {filteredFaqs.length === 0 ? (
            <div className="text-center py-8 text-muted-foreground">
              No results found for &quot;{searchQuery}&quot;
            </div>
          ) : (
            <Accordion type="single" collapsible className="w-full">
              {filteredFaqs.map((faq, index) => (
                <AccordionItem key={index} value={`item-${index}`}>
                  <AccordionTrigger className="text-left">
                    {faq.question}
                  </AccordionTrigger>
                  <AccordionContent className="text-muted-foreground">
                    {faq.answer}
                  </AccordionContent>
                </AccordionItem>
              ))}
            </Accordion>
          )}
        </CardContent>
      </Card>

      {/* Contact Support */}
      <Card className="border-border">
        <CardHeader>
          <CardTitle className="text-lg">Need More Help?</CardTitle>
          <CardDescription>
            Contact our support team for additional assistance
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid gap-4 sm:grid-cols-3">
            <Button variant="outline" className="h-auto py-4 flex-col gap-2">
              <MessageCircle className="w-5 h-5" />
              <span>Live Chat</span>
            </Button>
            <Button variant="outline" className="h-auto py-4 flex-col gap-2">
              <Mail className="w-5 h-5" />
              <span>Email Support</span>
            </Button>
            <Button variant="outline" className="h-auto py-4 flex-col gap-2">
              <Phone className="w-5 h-5" />
              <span>Phone Support</span>
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
