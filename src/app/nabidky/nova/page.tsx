"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Plus, ArrowLeft, Save, AlertTriangle, X } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import Link from "next/link";

interface Client {
  id: string;
  name: string;
  company: string;
}

const emptyClientForm = {
  name: "",
  email: "",
  phone: "",
  address: "",
  company: "",
  ico: "",
  notes: "",
};

export default function NovaPage() {
  const router = useRouter();
  const [clients, setClients] = useState<Client[]>([]);
  const [clientId, setClientId] = useState("");
  const [buildAddress, setBuildAddress] = useState("");
  const [description, setDescription] = useState("");
  const [saving, setSaving] = useState(false);
  const [loading, setLoading] = useState(true);
  const [newClientOpen, setNewClientOpen] = useState(false);
  const [clientForm, setClientForm] = useState(emptyClientForm);
  const [error, setError] = useState<string | null>(null);

  function showError(message: string) {
    setError(message);
    setTimeout(() => setError(null), 5000);
  }

  useEffect(() => {
    fetch("/api/clients")
      .then((r) => {
        if (!r.ok) throw new Error("Chyba při načítání klientů");
        return r.json();
      })
      .then((data) => {
        setClients(data);
        setLoading(false);
      })
      .catch((err) => {
        showError(err.message);
        setLoading(false);
      });
  }, []);

  async function handleCreateClient() {
    if (!clientForm.name) return;
    try {
      const res = await fetch("/api/clients", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(clientForm),
      });
      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.error || "Chyba při vytváření klienta");
      }
      const newClient = await res.json();
      setClients((prev) => [...prev, newClient]);
      setClientId(newClient.id);
      setNewClientOpen(false);
      setClientForm(emptyClientForm);
    } catch (err) {
      showError(err instanceof Error ? err.message : "Chyba při vytváření klienta");
    }
  }

  async function handleCreate() {
    if (!clientId) return;
    setSaving(true);

    try {
      const res = await fetch("/api/quotes", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ clientId, buildAddress, description }),
      });
      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.error || "Chyba při vytváření nabídky");
      }
      const quote = await res.json();
      router.push(`/nabidky/${quote.id}`);
    } catch (err) {
      showError(err instanceof Error ? err.message : "Chyba při vytváření nabídky");
      setSaving(false);
    }
  }

  if (loading) {
    return (
      <div className="p-6 md:p-8 max-w-2xl">
        <div className="h-8 bg-gray-200 rounded w-48 animate-pulse" />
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

      <div className="flex items-center gap-3 mb-6">
        <Button asChild variant="ghost" size="icon" aria-label="Zpět na seznam nabídek">
          <Link href="/nabidky">
            <ArrowLeft className="h-5 w-5" />
          </Link>
        </Button>
        <div>
          <h1 className="text-2xl font-bold">Nová nabídka</h1>
          <p className="text-muted-foreground">
            Vyplňte základní údaje a pokračujte k položkám
          </p>
        </div>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Základní údaje</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div>
            <Label>Klient *</Label>
            <div className="flex gap-2">
              <Select value={clientId} onValueChange={setClientId}>
                <SelectTrigger className="flex-1">
                  <SelectValue placeholder="Vyberte klienta" />
                </SelectTrigger>
                <SelectContent>
                  {clients.map((c) => (
                    <SelectItem key={c.id} value={c.id}>
                      {c.name}
                      {c.company ? ` (${c.company})` : ""}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <Button variant="outline" onClick={() => setNewClientOpen(true)} aria-label="Přidat nového klienta">
                <Plus className="h-4 w-4" />
              </Button>
            </div>
          </div>

          <div>
            <Label>Adresa stavby</Label>
            <Input
              value={buildAddress}
              onChange={(e) => setBuildAddress(e.target.value)}
              placeholder="Ulice 1, Město"
            />
          </div>

          <div>
            <Label>Popis nabídky</Label>
            <Textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Rekonstrukce koupelny, podlah..."
              rows={3}
            />
          </div>

          <Button
            onClick={handleCreate}
            disabled={saving || !clientId}
            size="lg"
            className="w-full"
          >
            <Save className="h-5 w-5" />
            {saving ? "Vytvářím..." : "Vytvořit nabídku a přidat položky"}
          </Button>
        </CardContent>
      </Card>

      <Dialog open={newClientOpen} onOpenChange={setNewClientOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Rychlé vytvoření klienta</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div>
              <Label>Jméno / Název *</Label>
              <Input
                value={clientForm.name}
                onChange={(e) =>
                  setClientForm({ ...clientForm, name: e.target.value })
                }
                placeholder="Jan Novák"
              />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label>Telefon</Label>
                <Input
                  value={clientForm.phone}
                  onChange={(e) =>
                    setClientForm({ ...clientForm, phone: e.target.value })
                  }
                  placeholder="+420..."
                />
              </div>
              <div>
                <Label>E-mail</Label>
                <Input
                  value={clientForm.email}
                  onChange={(e) =>
                    setClientForm({ ...clientForm, email: e.target.value })
                  }
                  placeholder="email@example.cz"
                />
              </div>
            </div>
            <div>
              <Label>Adresa</Label>
              <Input
                value={clientForm.address}
                onChange={(e) =>
                  setClientForm({ ...clientForm, address: e.target.value })
                }
                placeholder="Ulice 1, Město"
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setNewClientOpen(false)}>
              Zrušit
            </Button>
            <Button
              onClick={handleCreateClient}
              disabled={!clientForm.name}
            >
              <Save className="h-4 w-4 mr-1" />
              Vytvořit
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
