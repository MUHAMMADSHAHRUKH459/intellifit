import type { Metadata } from "next";
import { LegalPage, List, Section } from "@/components/legal/LegalPage";
import { BRAND } from "@/lib/brand";

export const metadata: Metadata = { title: "Terms of Service" };

export default function TermsPage() {
  return (
    <LegalPage title="Terms of Service" updated="21 December 2026">
      <p>
        These terms are an agreement between you (the gym owner or the business you represent) and {BRAND.company} ({BRAND.country}),
        the maker of {BRAND.name}. By creating an account or using {BRAND.name} you accept them.
      </p>

      <Section title="1. The service">
        <p>
          {BRAND.name} is an online gym management service: members, fee collection and receipts, attendance, expenses, staff, reminders and
          reports. It is provided as a hosted service. The source code is not sold or handed over.
        </p>
      </Section>

      <Section title="2. Your account">
        <List
          items={[
            "You must give correct information and keep your password private.",
            "You are responsible for everything done through your account and the team logins you create.",
            "You decide which of your staff get a login and what role they have.",
          ]}
        />
      </Section>

      <Section title="3. Free trial, fees and renewal">
        <List
          items={[
            "New gyms start with a free trial. Its length is shown inside the app.",
            "After the trial, use of the service needs an active subscription, agreed with " + BRAND.company + " (a one-time setup fee and a yearly hosting and support fee, unless we agree otherwise in writing).",
            "Fees already paid are not refundable, except where the law requires it or we agree otherwise.",
          ]}
        />
      </Section>

      <Section title="4. When a subscription ends">
        <p>
          If a subscription expires or an account is suspended, the app becomes read-only: you can still view your data, but you cannot add or
          change records until the subscription is renewed. You can download your data at any time from Settings.
        </p>
      </Section>

      <Section title="5. Your data">
        <List
          items={[
            "The data you enter (members, payments, attendance and so on) belongs to you.",
            "You confirm that you are allowed to store your members' information and that you will use it lawfully, including keeping their details accurate.",
            "We only use your data to run the service for you. See the Privacy Policy.",
          ]}
        />
      </Section>

      <Section title="6. Acceptable use">
        <List
          items={[
            "Do not try to access another gym's data, break the security of the service, or overload it.",
            "Do not use the service for anything unlawful.",
            "We may suspend an account that breaks these rules, after notice where that is reasonable.",
          ]}
        />
      </Section>

      <Section title="7. Availability and backups">
        <p>
          We work to keep the service running and your data safe, but we cannot promise it will always be available or free of errors. Keep your
          own copy of important records by using the download options in Settings.
        </p>
      </Section>

      <Section title="8. Liability">
        <p>
          The service is provided &quot;as is&quot;. To the extent the law allows, {BRAND.company} is not liable for indirect losses, lost
          profits or lost business, and our total liability for any claim is limited to the fees you paid in the 12 months before it.
        </p>
      </Section>

      <Section title="9. Ending your account">
        <p>
          You can stop using the service at any time. You can ask us to delete your gym&apos;s data by writing to {BRAND.contactEmail}; we will
          do so within a reasonable time after confirming the request comes from the owner.
        </p>
      </Section>

      <Section title="10. Changes and governing law">
        <p>
          We may update these terms and will show the new date above. Continued use after a change means you accept it. These terms are
          governed by the laws of {BRAND.country}.
        </p>
      </Section>
    </LegalPage>
  );
}
