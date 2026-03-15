"use client";

import { useEffect, useState } from "react";
import { Save, Building2, AlertTriangle, X } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import { Separator } from "@/components/ui/separator";

interface Settings {
  companyName: string;
  ico: string;
  dic: string;
  address: string;
  bankAccount: string;
  phone: string;
  email: string;
  defaultValidity: number;
  defaultNotes: string;
  vatPayer: boolean;
}

export default function NastaveniPage() {
  const [settings, setSettings] = useState<Settings>({
    companyName: "",
    ico: "",
    dic: "",
    address: "",
    bankAccount: "",
    phone: "",
    email: "",
    defaultValidity: 30,
    defaultNotes: "",
    vatPayer: true,
  });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState<string | null>(null);

  function showError(message: string) {
    setError(message);
    setTimeout(() => setError(null), 5000);
  }

  useEffect(() => {
    fetch("/api/settings")
      .then((r) => {
        if (!r.ok) throw new Error("Chyba při načítání nastavení");
        return r.json();
      })
      .then((data) => {
        setSettings(data);
        setLoading(false);
      })
      .catch((err) => {
        showError(err.message);
        setLoading(false);
      });
  }, []);

  async function handleSave() {
    setSaving(true);
    try {
      const res = await fetch("/api/settings", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(settings),
      });
      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.error || "Chyba při ukládání nastavení");
      }
      setSaved(true);
      setTimeout(() => setSaved(false), 3000);
    } catch (err) {
      showError(err instanceof Error ? err.message : "Chyba při ukládání nastavení");
    } finally {
      setSaving(false);
    }
  }

  if (loading) {
    return (
      <div className="p-6 md:p-8 max-w-2xl">
        <div className="animate-pulse space-y-4">
          <div className="h-8 bg-gray-200 rounded w-48" />
          <div className="h-64 bg-gray-200 rounded-xl" />
        </div>
      </div>
    );
  }

  return (
    <div className="p-6 md:p-8 max-w-2xl">
      {/* UX-1: Error toast */}
      {error && (
        <div className="fixed top-4 right-4 z-50 bg-red-100 border border-red-300 text-red-800 px-4 py-3 rounded-lg shadow-lg flex items-center gap-2 max-w-md">
          <AlertTriangle className="h-4 w-4 flex-shrink-0" />
          <span className="text-sm">{error}</span>
          <button
            onClick={() => setError(null)}
            className="ml-2 text-red-600 hover:text-red-800"
            aria-label="Zavřít chybovou zprávu"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      )}

      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold">Nastavení</h1>
          <p className="text-muted-foreground">
            Nastavení firmy a výchozí hodnoty pro nabídky
          </p>
        </div>
        <Button onClick={handleSave} disabled={saving} size="lg">
          <Save className="h-5 w-5" />
          {saving ? "Ukládám..." : saved ? "Uloženo!" : "Uložit"}
        </Button>
      </div>

      <div className="space-y-6">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Building2 className="h-5 w-5" />
              Firemní údaje
            </CardTitle>
            <CardDescription>
              Tyto údaje se zobrazí na všech nabídkách a PDF dokumentech
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <Label>Název firmy</Label>
              <Input
                value={settings.companyName}
                onChange={(e) =>
                  setSettings({ ...settings, companyName: e.target.value })
                }
                placeholder="Stavby Novák s.r.o."
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label>IČO</Label>
                <Input
                  value={settings.ico}
                  onChange={(e) =>
                    setSettings({ ...settings, ico: e.target.value })
                  }
                  placeholder="12345678"
                />
              </div>
              <div>
                <Label>DIČ</Label>
                <Input
                  value={settings.dic}
                  onChange={(e) =>
                    setSettings({ ...settings, dic: e.target.value })
                  }
                  placeholder="CZ12345678"
                />
              </div>
            </div>

            <div>
              <Label>Adresa</Label>
              <Input
                value={settings.address}
                onChange={(e) =>
                  setSettings({ ...settings, address: e.target.value })
                }
                placeholder="Stavební 42, 110 00 Praha 1"
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label>Telefon</Label>
                <Input
                  value={settings.phone}
                  onChange={(e) =>
                    setSettings({ ...settings, phone: e.target.value })
                  }
                  placeholder="+420 123 456 789"
                />
              </div>
              <div>
                <Label>E-mail</Label>
                <Input
                  type="email"
                  value={settings.email}
                  onChange={(e) =>
                    setSettings({ ...settings, email: e.target.value })
                  }
                  placeholder="info@firma.cz"
                />
              </div>
            </div>

            <div>
              <Label>Číslo bankovního účtu</Label>
              <Input
                value={settings.bankAccount}
                onChange={(e) =>
                  setSettings({ ...settings, bankAccount: e.target.value })
                }
                placeholder="123456789/0100"
              />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Nastavení nabídek</CardTitle>
            <CardDescription>
              Výchozí hodnoty pro nově vytvořené nabídky
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <Label>Plátce DPH</Label>
                <p className="text-sm text-muted-foreground">
                  {settings.vatPayer
                    ? "DPH bude automaticky přidáno k nabídkám (21 %)"
                    : "Nabídky budou bez DPH"}
                </p>
              </div>
              <Switch
                checked={settings.vatPayer}
                onCheckedChange={(checked) =>
                  setSettings({ ...settings, vatPayer: checked })
                }
              />
            </div>

            <Separator />

            <div>
              <Label>Výchozí platnost nabídky (dní)</Label>
              <Input
                type="number"
                value={settings.defaultValidity}
                onChange={(e) =>
                  setSettings({
                    ...settings,
                    defaultValidity: parseInt(e.target.value) || 30,
                  })
                }
                min="1"
                max="365"
                className="max-w-[120px]"
              />
            </div>

            <div>
              <Label>Výchozí poznámky / podmínky</Label>
              <Textarea
                value={settings.defaultNotes}
                onChange={(e) =>
                  setSettings({ ...settings, defaultNotes: e.target.value })
                }
                rows={5}
                placeholder="Text, který se automaticky vloží do každé nové nabídky..."
              />
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
