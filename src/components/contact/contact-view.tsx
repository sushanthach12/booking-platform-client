"use client";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  COMPANY_ADDRESS,
  SUPPORT_EMAIL,
  SUPPORT_HOURS,
  SUPPORT_PHONE,
} from "@/constant/app.constant";
import { CheckCircle2, Clock, Mail, MapPin, Phone } from "lucide-react";
import { useState } from "react";

interface ContactMethod {
  icon: typeof Mail;
  label: string;
  value: string;
  href?: string;
}

const CONTACT_METHODS: ContactMethod[] = [
  {
    icon: Mail,
    label: "Email us",
    value: SUPPORT_EMAIL,
    href: `mailto:${SUPPORT_EMAIL}`,
  },
  {
    icon: Phone,
    label: "Call us",
    value: SUPPORT_PHONE,
    href: `tel:${SUPPORT_PHONE.replace(/\s+/g, "")}`,
  },
  { icon: Clock, label: "Support hours", value: SUPPORT_HOURS },
  { icon: MapPin, label: "Visit us", value: COMPANY_ADDRESS },
];

const labelClass = "text-sm font-medium text-foreground";
const fieldClass =
  "h-11 rounded-xl border-input bg-card focus-visible:ring-ring/40";

/** /contact — contact details plus a message form that hands off to the user's email client. */
export function ContactView() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [subject, setSubject] = useState("");
  const [message, setMessage] = useState("");
  const [sent, setSent] = useState(false);

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const body = `From: ${name} <${email}>\n\n${message}`;
    window.location.href = `mailto:${SUPPORT_EMAIL}?subject=${encodeURIComponent(
      subject || "Stayly enquiry",
    )}&body=${encodeURIComponent(body)}`;
    setSent(true);
  };

  return (
    <div className="grid gap-10 md:gap-14 lg:grid-cols-[0.8fr_1fr] items-start">
      {/* Contact methods */}
      <div className="flex flex-col gap-3">
        {CONTACT_METHODS.map(({ icon: Icon, label, value, href }) => {
          const content = (
            <div
              className={`flex items-start gap-4 rounded-2xl border border-border bg-card p-4 ${href ? "transition-colors hover:border-foreground/20" : ""}`}
            >
              <span className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-background-muted">
                <Icon className="size-4.5 text-foreground/70" aria-hidden />
              </span>
              <div className="min-w-0 pt-0.5">
                <p className="mb-0.5 text-sm text-muted-foreground">{label}</p>
                <p className="wrap-break-word text-[15px] font-medium leading-normal text-foreground">
                  {value}
                </p>
              </div>
            </div>
          );

          return href ? (
            <a
              key={label}
              href={href}
              className="block rounded-2xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/40"
            >
              {content}
            </a>
          ) : (
            <div key={label}>{content}</div>
          );
        })}
      </div>

      {/* Message form */}
      <div className="bg-card border border-border rounded-3xl p-6 md:p-8">
        {sent ? (
          <div className="flex flex-col items-center text-center py-12">
            <CheckCircle2 className="mb-4 size-10 text-primary" aria-hidden />
            <h2 className="mb-2 font-display text-[22px] font-medium tracking-[-0.02em] text-foreground">
              Thanks for reaching out
            </h2>
            <p className="max-w-85 text-pretty text-[15px] leading-relaxed text-muted-foreground">
              Your email client should have opened with your message ready to
              send. We typically reply within one business day.
            </p>
            <Button
              variant="outline"
              className="mt-6 rounded-xl"
              onClick={() => setSent(false)}
            >
              Send another message
            </Button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="flex flex-col gap-5">
            <div className="grid gap-5 sm:grid-cols-2">
              <div className="flex flex-col gap-2">
                <Label htmlFor="name" className={labelClass}>
                  Name
                </Label>
                <Input
                  id="name"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Your name"
                  className={fieldClass}
                />
              </div>
              <div className="flex flex-col gap-2">
                <Label htmlFor="email" className={labelClass}>
                  Email
                </Label>
                <Input
                  id="email"
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  className={fieldClass}
                />
              </div>
            </div>

            <div className="flex flex-col gap-2">
              <Label htmlFor="subject" className={labelClass}>
                Subject
              </Label>
              <Input
                id="subject"
                required
                value={subject}
                onChange={(e) => setSubject(e.target.value)}
                placeholder="How can we help?"
                className={fieldClass}
              />
            </div>

            <div className="flex flex-col gap-2">
              <Label htmlFor="message" className={labelClass}>
                Message
              </Label>
              <Textarea
                id="message"
                required
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder="Tell us a little more…"
                className="min-h-32 resize-none rounded-xl border-input bg-card focus-visible:ring-ring/40"
              />
            </div>

            <Button
              type="submit"
              size="lg"
              className="mt-1 h-12 rounded-xl bg-primary font-semibold text-primary-foreground hover:bg-primary-dark"
            >
              Send message
            </Button>
          </form>
        )}
      </div>
    </div>
  );
}
