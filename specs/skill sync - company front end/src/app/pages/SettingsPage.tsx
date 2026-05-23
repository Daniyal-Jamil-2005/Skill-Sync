import { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "../components/ui/card";
import { Button } from "../components/ui/button";
import { Input } from "../components/ui/input";
import { Label } from "../components/ui/label";
import { Switch } from "../components/ui/switch";
import { Separator } from "../components/ui/separator";
import { Building2, CreditCard, Bell, Shield, Zap } from "lucide-react";
import { toast } from "sonner";

export function SettingsPage() {
  const [autoAssignEnabled, setAutoAssignEnabled] = useState(true);
  const [autoAssignHours, setAutoAssignHours] = useState("4");
  const [emailNotifications, setEmailNotifications] = useState(true);
  const [slackNotifications, setSlackNotifications] = useState(false);

  const handleSaveSettings = () => {
    toast.success("Settings saved successfully!");
  };

  return (
    <div className="p-8 max-w-4xl">
      <div className="mb-8">
        <h1 className="text-3xl font-bold mb-2">Settings</h1>
        <p className="text-gray-600">
          Manage your organization settings, billing, and preferences
        </p>
      </div>

      <div className="space-y-6">
        {/* Organization Details */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Building2 size={20} />
              Organization Details
            </CardTitle>
            <CardDescription>
              Your company information and branding
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="org-name">Organization Name</Label>
                <Input id="org-name" defaultValue="SkillSync HQ" />
              </div>
              <div className="space-y-2">
                <Label htmlFor="org-code">Company Code</Label>
                <Input id="org-code" defaultValue="SYNC-HQ-992" disabled />
              </div>
            </div>
            <div className="space-y-2">
              <Label htmlFor="org-email">Contact Email</Label>
              <Input id="org-email" type="email" defaultValue="admin@skillsync.com" />
            </div>
            <Button onClick={handleSaveSettings}>Save Organization Details</Button>
          </CardContent>
        </Card>

        {/* AI Agent Configuration */}
        <Card className="border-purple-200">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Zap size={20} className="text-purple-600" />
              AI Agent Configuration
            </CardTitle>
            <CardDescription>
              Configure how the Bedrock AI agent assigns tasks
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="flex items-center justify-between">
              <div className="space-y-0.5">
                <Label className="text-base">Enable Auto-Assignment</Label>
                <p className="text-sm text-gray-600">
                  Allow AI to automatically assign unclaimed tasks
                </p>
              </div>
              <Switch
                checked={autoAssignEnabled}
                onCheckedChange={setAutoAssignEnabled}
              />
            </div>

            <Separator />

            <div className="space-y-2">
              <Label htmlFor="auto-hours">Default Auto-Assign Timer (hours)</Label>
              <p className="text-sm text-gray-600 mb-2">
                How long to wait before AI assigns an unclaimed task
              </p>
              <Input
                id="auto-hours"
                type="number"
                value={autoAssignHours}
                onChange={(e) => setAutoAssignHours(e.target.value)}
                className="w-32"
                disabled={!autoAssignEnabled}
              />
            </div>

            <Separator />

            <div className="space-y-2">
              <Label>Minimum Feasibility Score</Label>
              <p className="text-sm text-gray-600 mb-2">
                AI will only assign tasks with a feasibility score above this threshold
              </p>
              <Input type="number" defaultValue="75" className="w-32" />
            </div>

            <Button onClick={handleSaveSettings}>Save AI Configuration</Button>
          </CardContent>
        </Card>

        {/* Notifications */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Bell size={20} />
              Notification Preferences
            </CardTitle>
            <CardDescription>
              Choose how you want to be notified about important events
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center justify-between">
              <div className="space-y-0.5">
                <Label className="text-base">Email Notifications</Label>
                <p className="text-sm text-gray-600">
                  Receive updates via email
                </p>
              </div>
              <Switch
                checked={emailNotifications}
                onCheckedChange={setEmailNotifications}
              />
            </div>

            <Separator />

            <div className="flex items-center justify-between">
              <div className="space-y-0.5">
                <Label className="text-base">Slack Notifications</Label>
                <p className="text-sm text-gray-600">
                  Get notified in your Slack workspace
                </p>
              </div>
              <Switch
                checked={slackNotifications}
                onCheckedChange={setSlackNotifications}
              />
            </div>

            <Button onClick={handleSaveSettings}>Save Notification Settings</Button>
          </CardContent>
        </Card>

        {/* Billing */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <CreditCard size={20} />
              Billing & Subscription
            </CardTitle>
            <CardDescription>
              Manage your subscription and payment methods
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
              <div>
                <p className="font-semibold">Enterprise Plan</p>
                <p className="text-sm text-gray-600">Unlimited employees and AI assignments</p>
              </div>
              <p className="text-2xl font-bold">$499<span className="text-sm text-gray-600">/mo</span></p>
            </div>

            <div className="flex gap-2">
              <Button variant="outline">Update Payment Method</Button>
              <Button variant="outline">View Invoices</Button>
            </div>
          </CardContent>
        </Card>

        {/* Security */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Shield size={20} />
              Security
            </CardTitle>
            <CardDescription>
              Manage authentication and access control
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center justify-between">
              <div className="space-y-0.5">
                <Label className="text-base">Two-Factor Authentication</Label>
                <p className="text-sm text-gray-600">
                  Add an extra layer of security to your account
                </p>
              </div>
              <Button variant="outline">Enable 2FA</Button>
            </div>

            <Separator />

            <div className="flex items-center justify-between">
              <div className="space-y-0.5">
                <Label className="text-base">SSO Integration</Label>
                <p className="text-sm text-gray-600">
                  Configure single sign-on for your organization
                </p>
              </div>
              <Button variant="outline">Configure SSO</Button>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
