import { Settings } from "lucide-react";
import PagePlaceholder from "@/components/ui/PagePlaceholder";

export default function SettingsPage() {
  return (
    <PagePlaceholder
      icon={Settings}
      title="Settings"
      description="Manage workspace preferences, default currency display and configuration options for your CloudWise environment."
      plannedNote="Workspace preferences and configurable defaults will be implemented in a later development step."
    />
  );
}
