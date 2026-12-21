import { Download } from "lucide-react";
import { buttonClasses } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";

const EXPORTS = [
  { type: "members", label: "Members" },
  { type: "payments", label: "Fee payments" },
  { type: "attendance", label: "Attendance" },
  { type: "expenses", label: "Expenses" },
  { type: "salaries", label: "Staff salaries" },
];

export default function ExportSection() {
  return (
    <Card className="space-y-4">
      <div>
        <h2 className="font-semibold">Download your data</h2>
        <p className="text-sm text-muted-foreground">
          Your data always belongs to you. Download any list as a spreadsheet file (CSV) that opens in Excel or Google Sheets.
        </p>
      </div>
      <div className="flex flex-wrap gap-2">
        {EXPORTS.map((e) => (
          // A plain link: the browser downloads the file straight from the server
          <a key={e.type} href={`/export/${e.type}`} download className={buttonClasses({ variant: "secondary", className: "h-9" })}>
            <Download className="size-4" /> {e.label}
          </a>
        ))}
      </div>
    </Card>
  );
}
