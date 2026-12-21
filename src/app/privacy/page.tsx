import type { Metadata } from "next";
import { LegalPage, List, Section } from "@/components/legal/LegalPage";
import { BRAND } from "@/lib/brand";

export const metadata: Metadata = { title: "Privacy Policy" };

export default function PrivacyPage() {
  return (
    <LegalPage title="Privacy Policy" updated="21 December 2026">
      <p>
        This policy explains what information {BRAND.name}, a product of {BRAND.company}, collects and how it is used. We keep it short and
        plain.
      </p>

      <Section title="1. Who is responsible for what">
        <p>
          Each gym decides what member information it stores in {BRAND.name} and why. {BRAND.company} stores and processes that information on the
          gym&apos;s behalf, only to provide the service. If you are a gym member and have a question about your information, please ask your gym.
        </p>
      </Section>

      <Section title="2. What we store">
        <List
          items={[
            "Account information: the email and name of gym owners and their team, and the gym's name, logo, phone, address and fee settings.",
            "Gym records entered by the gym: member names, phone numbers, optional photos and notes, fee payments and receipts, attendance, expenses, staff and salary records.",
            "Basic technical information needed to keep the service secure and working, such as sign-in and error logs.",
          ]}
        />
        <p>We do not ask for card or bank account numbers. Fees are collected by the gym itself; we only record the amounts.</p>
      </Section>

      <Section title="3. How it is used">
        <List
          items={[
            "To run the service for the gym: show records, produce receipts and reports, send nothing on your behalf unless you start it (for example a WhatsApp reminder that you open and send yourself).",
            "To keep the service secure, fix problems and support the gym that contacted us.",
            "We do not sell personal information and we do not use it for advertising.",
          ]}
        />
      </Section>

      <Section title="4. Who can see it">
        <List
          items={[
            "Each gym can only see its own data. Gyms are separated from each other by the database itself.",
            "Within a gym, what a person sees depends on their role (owner, reception or trainer). Salaries and expenses are visible to the owner only.",
            BRAND.company + " can see overall usage figures for each gym (such as the number of members and recent activity) to manage subscriptions. Our admin console does not show member names or phone numbers.",
            "Our hosting and database providers process data for us under their own security commitments. We may also disclose information if the law requires it.",
          ]}
        />
      </Section>

      <Section title="5. Security">
        <p>
          Data is sent over encrypted connections and stored with a managed database provider. Access is controlled by sign-in and role-based
          rules. No system is perfectly secure, so please use a strong password and give team logins only to people you trust.
        </p>
      </Section>

      <Section title="6. Keeping and deleting data">
        <p>
          We keep a gym&apos;s data while its account exists. Gym owners can download their data from Settings at any time. To delete a gym&apos;s
          data, the owner can write to {BRAND.contactEmail}. Archived members stay in the records (so payment history stays correct) until the
          gym asks for deletion.
        </p>
      </Section>

      <Section title="7. Your choices">
        <p>
          You can ask to see, correct or delete your information by contacting us (or your gym, for member information). Account holders can
          reset their password at any time from the sign-in page.
        </p>
      </Section>

      <Section title="8. Changes">
        <p>If we change this policy we will update the date above.</p>
      </Section>
    </LegalPage>
  );
}
