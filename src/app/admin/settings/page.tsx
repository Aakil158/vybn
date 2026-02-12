import { SettingsForm } from "@/components/admin/settings-form"
import { getSettings } from "@/lib/services/settings"

export default async function AdminSettingsPage() {
  const settings = await getSettings()

  return (
    <div className="container mx-auto py-10 space-y-8">
      <div>
        <h2 className="text-3xl font-bold tracking-tight">Settings</h2>
        <p className="text-muted-foreground">Manage your store preferences</p>
      </div>
      <SettingsForm defaultValues={settings} />
    </div>
  )
}
