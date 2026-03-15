"use client";

import { useEffect, useState, useCallback } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import {
  Plus,
  FileText,
  ArrowRight,
  Trash2,
  Copy,
  AlertTriangle,
  X,
} from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { formatCZK, formatDate, STATUS_LABELS, STATUS_COLORS, calculateLineTotal } from "@/lib/utils";

interface QuoteItem {
  id: string;
  name: string;
  unit: string;
  quantity: number;
  unitPrice: number;
  discount: number;
}

interface Quote {
  id: string;
  number: string;
  client: { id: string; name: string; company: string };
  buildAddress: string;
  description: string;
  status: string;
  items: QuoteItem[];
  createdAt: string;
}

export default function NabidkyPage() {
  const searchParams = useSearchParams();
  const clientIdFilter = searchParams?.get("clientId") ?? null;

  const [quotes, setQuotes] = useState<Quote[]>([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState("all");
  const [error, setError] = useState<string | null>(null);

  function showError(message: string) {
    setError(message);
    setTimeout(() => setError(null), 5000);
  }

  const fetchQuotes = useCallback(() => {
    setLoading(true);
    const params = new URLSearchParams();
    if (clientIdFilter) params.set("clientId", clientIdFilter);
    fetch(`/api/quotes?${params}`)
      .then((r) => {
        if (!r.ok) throw new Error("Chyba při načítání nabídek");
        return r.json();
      })
      .then(setQuotes)
      .catch((err) => showError(err.message))
      .finally(() => setLoading(false));
  }, [clientIdFilter]);

  useEffect(() => {
    fetchQuotes();
  }, [fetchQuotes]);

  const filtered =
    statusFilter === "all"
      ? quotes
      : quotes.filter((q) => q.status === statusFilter);

  function getTotal(q: Quote) {
    return q.items.reduce(
      (sum, item) => sum + calculateLineTotal(item.quantity, item.unitPrice, item.discount),
      0
    );
  }

  async function handleDuplicate(id: string) {
    try {
      const res = await fetch(`/api/quotes/${id}/duplicate`, { method: "POST" });
      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.error || "Chyba při duplikování");
      }
      fetchQuotes();
    } catch (err) {
      showError(err instanceof Error ? err.message : "Chyba při duplikování nabídky");
    }
  }

  async function handleDelete(id: string) {
    if (!confirm("Opravdu smazat tuto nabídku?")) return;
    try {
      const res = await fetch(`/api/quotes/${id}`, { method: "DELETE" });
      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.error || "Chyba při mazání");
      }
      fetchQuotes();
    } catch (err) {
      showError(err instanceof Error ? err.message : "Chyba při mazání nabídky");
    }
  }

  return (
    <div className="p-6 md:p-8 max-w-7xl">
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
          <h1 className="text-2xl font-bold">Nabídky</h1>
          <p className="text-muted-foreground">{quotes.length} nabídek celkem</p>
        </div>
        <Button asChild size="lg">
          <Link href="/nabidky/nova">
            <Plus className="h-5 w-5" />
            Nová nabídka
          </Link>
        </Button>
      </div>

      <Tabs value={statusFilter} onValueChange={setStatusFilter} className="mb-6">
        <TabsList>
          <TabsTrigger value="all">Vše ({quotes.length})</TabsTrigger>
          <TabsTrigger value="koncept">
            Koncepty ({quotes.filter((q) => q.status === "koncept").length})
          </TabsTrigger>
          <TabsTrigger value="odeslano">
            Odeslané ({quotes.filter((q) => q.status === "odeslano").length})
          </TabsTrigger>
          <TabsTrigger value="schvaleno">
            Schválené ({quotes.filter((q) => q.status === "schvaleno").length})
          </TabsTrigger>
          <TabsTrigger value="zamitnuto">
            Zamítnuté ({quotes.filter((q) => q.status === "zamitnuto").length})
          </TabsTrigger>
        </TabsList>
      </Tabs>

      {loading ? (
        <div className="space-y-3">
          {[1, 2, 3].map((i) => (
            <div key={i} className="h-20 bg-gray-100 rounded-xl animate-pulse" />
          ))}
        </div>
      ) : filtered.length === 0 ? (
        <Card>
          <CardContent className="py-12 text-center text-muted-foreground">
            <FileText className="h-12 w-12 mx-auto mb-3 opacity-30" />
            <p>Žádné nabídky</p>
            <Button asChild className="mt-4">
              <Link href="/nabidky/nova">Vytvořit nabídku</Link>
            </Button>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-3">
          {filtered.map((q) => {
            const total = getTotal(q);
            return (
              <Card key={q.id} className="hover:shadow-md transition-shadow">
                <CardContent className="p-4">
                  <div className="flex items-center justify-between">
                    <Link
                      href={`/nabidky/${q.id}`}
                      className="flex-1 flex items-center gap-4 group"
                    >
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-3 mb-1">
                          <span className="font-mono font-semibold">
                            {q.number}
                          </span>
                          <Badge className={STATUS_COLORS[q.status]}>
                            {STATUS_LABELS[q.status]}
                          </Badge>
                        </div>
                        <p className="text-sm text-muted-foreground">
                          {q.client.name}
                          {q.client.company && ` (${q.client.company})`}
                          {q.description && ` — ${q.description}`}
                        </p>
                      </div>
                      <div className="text-right">
                        <p className="font-semibold text-lg">
                          {formatCZK(total)} Kč
                        </p>
                        <p className="text-xs text-muted-foreground">
                          {formatDate(q.createdAt)}
                        </p>
                      </div>
                      <ArrowRight className="h-5 w-5 text-muted-foreground opacity-0 group-hover:opacity-100 transition-opacity" />
                    </Link>
                    <div className="flex gap-1 ml-3">
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => handleDuplicate(q.id)}
                        title="Duplikovat"
                        aria-label={`Duplikovat nabídku ${q.number}`}
                      >
                        <Copy className="h-4 w-4" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => handleDelete(q.id)}
                        title="Smazat"
                        aria-label={`Smazat nabídku ${q.number}`}
                      >
                        <Trash2 className="h-4 w-4 text-red-500" />
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}
