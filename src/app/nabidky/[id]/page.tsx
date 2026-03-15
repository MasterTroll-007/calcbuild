"use client";

import { useEffect, useState, useCallback, use } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  Plus,
  Trash2,
  Save,
  FileDown,
  Copy,
  Search,
  X,
  Pencil,
  AlertTriangle,
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
  DialogDescription,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
  TableFooter,
} from "@/components/ui/table";
import {
  formatCZK,
  formatDate,
  calculateLineTotal,
  STATUS_LABELS,
  STATUS_COLORS,
  CATEGORY_LABELS,
} from "@/lib/utils";

interface QuoteItem {
  id: string;
  name: string;
  unit: string;
  quantity: number;
  unitPrice: number;
  discount: number;
  sortOrder: number;
}

interface Client {
  id: string;
  name: string;
  company: string;
  email: string;
  phone: string;
  address: string;
}

interface Quote {
  id: string;
  number: string;
  client: Client;
  clientId: string;
  buildAddress: string;
  description: string;
  status: string;
  validDays: number;
  notes: string;
  vatEnabled: boolean;
  vatRate: number;
  items: QuoteItem[];
  createdAt: string;
}

interface CatalogItem {
  id: string;
  name: string;
  unit: string;
  unitPrice: number;
  category: string;
}

const STATUS_OPTIONS = ["koncept", "odeslano", "schvaleno", "zamitnuto"];

export default function QuoteDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);
  const [quote, setQuote] = useState<Quote | null>(null);
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [catalogOpen, setCatalogOpen] = useState(false);
  const [catalog, setCatalog] = useState<CatalogItem[]>([]);
  const [catalogSearch, setCatalogSearch] = useState("");
  const [customItemOpen, setCustomItemOpen] = useState(false);
  const [customItem, setCustomItem] = useState({
    name: "",
    unit: "ks",
    quantity: "1",
    unitPrice: "0",
  });
  const [editingDetails, setEditingDetails] = useState(false);
  const [detailsForm, setDetailsForm] = useState({
    buildAddress: "",
    description: "",
    validDays: "30",
    notes: "",
  });

  function showError(message: string) {
    setError(message);
    setTimeout(() => setError(null), 5000);
  }

  const fetchQuote = useCallback(() => {
    fetch(`/api/quotes/${id}`)
      .then((r) => {
        if (r.status === 404) {
          setNotFound(true);
          setLoading(false);
          return null;
        }
        if (!r.ok) {
          throw new Error("Chyba při načítání nabídky");
        }
        return r.json();
      })
      .then((data) => {
        if (data) {
          setQuote(data);
          setLoading(false);
        }
      })
      .catch((err) => {
        showError(err.message || "Nepodařilo se načíst nabídku");
        setLoading(false);
      });
  }, [id]);

  useEffect(() => {
    fetchQuote();
  }, [fetchQuote]);

  useEffect(() => {
    if (catalogOpen && catalog.length === 0) {
      fetch("/api/catalog")
        .then((r) => {
          if (!r.ok) throw new Error("Chyba při načítání ceníku");
          return r.json();
        })
        .then(setCatalog)
        .catch((err) => showError(err.message));
    }
  }, [catalogOpen, catalog.length]);

  // UX-3: Handle 404
  if (notFound) {
    return (
      <div className="p-6 md:p-8 max-w-7xl">
        <div className="text-center py-16">
          <AlertTriangle className="h-16 w-16 mx-auto mb-4 text-amber-500" />
          <h1 className="text-2xl font-bold mb-2">Nabídka nenalezena</h1>
          <p className="text-muted-foreground mb-6">
            Nabídka, kterou hledáte, neexistuje nebo byla smazána.
          </p>
          <Button asChild>
            <Link href="/nabidky">
              <ArrowLeft className="h-4 w-4 mr-2" />
              Zpět na seznam nabídek
            </Link>
          </Button>
        </div>
      </div>
    );
  }

  if (loading || !quote) {
    return (
      <div className="p-6 md:p-8">
        <div className="animate-pulse space-y-4">
          <div className="h-8 bg-gray-200 rounded w-64" />
          <div className="h-64 bg-gray-200 rounded-xl" />
        </div>
      </div>
    );
  }

  const subtotal = quote.items.reduce(
    (sum, item) => sum + calculateLineTotal(item.quantity, item.unitPrice, item.discount),
    0
  );
  const vatAmount = quote.vatEnabled ? subtotal * (quote.vatRate / 100) : 0;
  const grandTotal = subtotal + vatAmount;

  async function updateStatus(status: string) {
    try {
      const res = await fetch(`/api/quotes/${id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status }),
      });
      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.error || "Chyba při změně stavu");
      }
      fetchQuote();
    } catch (err) {
      showError(err instanceof Error ? err.message : "Chyba při změně stavu");
    }
  }

  async function addFromCatalog(item: CatalogItem) {
    try {
      const res = await fetch(`/api/quotes/${id}/items`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: item.name,
          unit: item.unit,
          quantity: 1,
          unitPrice: item.unitPrice,
          discount: 0,
        }),
      });
      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.error || "Chyba při přidávání položky");
      }
      fetchQuote();
    } catch (err) {
      showError(err instanceof Error ? err.message : "Chyba při přidávání položky");
    }
  }

  async function addCustomItem() {
    if (!customItem.name) return;
    try {
      const res = await fetch(`/api/quotes/${id}/items`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(customItem),
      });
      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.error || "Chyba při přidávání položky");
      }
      setCustomItem({ name: "", unit: "ks", quantity: "1", unitPrice: "0" });
      setCustomItemOpen(false);
      fetchQuote();
    } catch (err) {
      showError(err instanceof Error ? err.message : "Chyba při přidávání položky");
    }
  }

  async function updateItem(itemId: string, data: Partial<QuoteItem>) {
    try {
      const res = await fetch(`/api/quotes/${id}/items/${itemId}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
      if (!res.ok) {
        const resData = await res.json();
        throw new Error(resData.error || "Chyba při aktualizaci položky");
      }
      fetchQuote();
    } catch (err) {
      showError(err instanceof Error ? err.message : "Chyba při aktualizaci položky");
    }
  }

  // UX-2: Delete confirmation for quote items
  async function deleteItem(itemId: string) {
    if (!window.confirm("Opravdu chcete smazat tuto položku?")) return;
    try {
      const res = await fetch(`/api/quotes/${id}/items/${itemId}`, { method: "DELETE" });
      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.error || "Chyba při mazání položky");
      }
      fetchQuote();
    } catch (err) {
      showError(err instanceof Error ? err.message : "Chyba při mazání položky");
    }
  }

  async function handleDuplicate() {
    try {
      const res = await fetch(`/api/quotes/${id}/duplicate`, { method: "POST" });
      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.error || "Chyba při duplikování");
      }
      const dup = await res.json();
      window.location.href = `/nabidky/${dup.id}`;
    } catch (err) {
      showError(err instanceof Error ? err.message : "Chyba při duplikování nabídky");
    }
  }

  function openPdf() {
    window.open(`/api/quotes/${id}/pdf`, "_blank");
  }

  function openEditDetails() {
    if (!quote) return;
    setDetailsForm({
      buildAddress: quote.buildAddress,
      description: quote.description,
      validDays: String(quote.validDays),
      notes: quote.notes,
    });
    setEditingDetails(true);
  }

  async function saveDetails() {
    try {
      const res = await fetch(`/api/quotes/${id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(detailsForm),
      });
      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.error || "Chyba při ukládání detailů");
      }
      setEditingDetails(false);
      fetchQuote();
    } catch (err) {
      showError(err instanceof Error ? err.message : "Chyba při ukládání detailů");
    }
  }

  async function toggleVat() {
    if (!quote) return;
    try {
      const res = await fetch(`/api/quotes/${id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ vatEnabled: !quote.vatEnabled }),
      });
      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.error || "Chyba při změně DPH");
      }
      fetchQuote();
    } catch (err) {
      showError(err instanceof Error ? err.message : "Chyba při změně DPH");
    }
  }

  const filteredCatalog = catalog.filter(
    (item) =>
      !catalogSearch ||
      item.name.toLowerCase().includes(catalogSearch.toLowerCase())
  );

  const catalogGrouped = filteredCatalog.reduce<Record<string, CatalogItem[]>>(
    (acc, item) => {
      if (!acc[item.category]) acc[item.category] = [];
      acc[item.category].push(item);
      return acc;
    },
    {}
  );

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

      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
        <div className="flex items-center gap-3">
          <Button asChild variant="ghost" size="icon" aria-label="Zpět na seznam nabídek">
            <Link href="/nabidky">
              <ArrowLeft className="h-5 w-5" />
            </Link>
          </Button>
          <div>
            <div className="flex items-center gap-3">
              <h1 className="text-2xl font-bold font-mono">{quote.number}</h1>
              <Badge className={STATUS_COLORS[quote.status]}>
                {STATUS_LABELS[quote.status]}
              </Badge>
            </div>
            <p className="text-muted-foreground">
              {quote.client.name} | {formatDate(quote.createdAt)}
            </p>
          </div>
        </div>
        <div className="flex flex-wrap gap-2">
          <Select value={quote.status} onValueChange={updateStatus}>
            <SelectTrigger className="w-[160px]">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {STATUS_OPTIONS.map((s) => (
                <SelectItem key={s} value={s}>
                  {STATUS_LABELS[s]}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <Button variant="outline" onClick={handleDuplicate}>
            <Copy className="h-4 w-4" />
            Duplikovat
          </Button>
          <Button variant="outline" onClick={openPdf}>
            <FileDown className="h-4 w-4" />
            PDF
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Main content - items */}
        <div className="lg:col-span-2 space-y-4">
          {/* Quote items table */}
          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-3">
              <CardTitle>Položky nabídky</CardTitle>
              <div className="flex gap-2">
                <Button size="sm" onClick={() => setCatalogOpen(true)}>
                  <Plus className="h-4 w-4" />
                  Z ceníku
                </Button>
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => setCustomItemOpen(true)}
                >
                  <Plus className="h-4 w-4" />
                  Vlastní
                </Button>
              </div>
            </CardHeader>
            <CardContent className="p-0">
              {quote.items.length === 0 ? (
                <div className="p-8 text-center text-muted-foreground">
                  <p className="mb-3">Zatím žádné položky</p>
                  <Button onClick={() => setCatalogOpen(true)}>
                    <Plus className="h-4 w-4 mr-1" />
                    Přidat z ceníku
                  </Button>
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead className="w-[40px]">#</TableHead>
                        <TableHead>Položka</TableHead>
                        <TableHead className="w-[60px]">MJ</TableHead>
                        <TableHead className="w-[90px]">Množství</TableHead>
                        <TableHead className="w-[110px]">Cena/MJ</TableHead>
                        <TableHead className="w-[80px]">Sleva %</TableHead>
                        <TableHead className="w-[120px] text-right">
                          Celkem
                        </TableHead>
                        <TableHead className="w-[50px]" />
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {quote.items.map((item, i) => (
                        <QuoteItemRow
                          key={item.id}
                          item={item}
                          index={i}
                          onUpdate={(data) => updateItem(item.id, data)}
                          onDelete={() => deleteItem(item.id)}
                        />
                      ))}
                    </TableBody>
                    <TableFooter>
                      <TableRow>
                        <TableCell colSpan={6} className="text-right font-medium">
                          Mezisoučet:
                        </TableCell>
                        <TableCell className="text-right font-semibold">
                          {formatCZK(subtotal)} Kč
                        </TableCell>
                        <TableCell />
                      </TableRow>
                      {quote.vatEnabled && (
                        <TableRow>
                          <TableCell colSpan={6} className="text-right font-medium">
                            DPH {quote.vatRate} %:
                          </TableCell>
                          <TableCell className="text-right font-semibold">
                            {formatCZK(vatAmount)} Kč
                          </TableCell>
                          <TableCell />
                        </TableRow>
                      )}
                      <TableRow>
                        <TableCell colSpan={6} className="text-right text-lg font-bold">
                          Celkem{quote.vatEnabled ? " s DPH" : ""}:
                        </TableCell>
                        <TableCell className="text-right text-lg font-bold text-amber-600">
                          {formatCZK(grandTotal)} Kč
                        </TableCell>
                        <TableCell />
                      </TableRow>
                    </TableFooter>
                  </Table>
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Sidebar - details */}
        <div className="space-y-4">
          {/* Client info */}
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-base">Klient</CardTitle>
            </CardHeader>
            <CardContent className="space-y-1 text-sm">
              <p className="font-semibold">{quote.client.name}</p>
              {quote.client.company && (
                <p className="text-muted-foreground">{quote.client.company}</p>
              )}
              {quote.client.phone && <p>{quote.client.phone}</p>}
              {quote.client.email && <p>{quote.client.email}</p>}
              {quote.client.address && <p>{quote.client.address}</p>}
            </CardContent>
          </Card>

          {/* Quote details */}
          <Card>
            <CardHeader className="pb-3 flex flex-row items-center justify-between">
              <CardTitle className="text-base">Detaily nabídky</CardTitle>
              <Button variant="ghost" size="icon" onClick={openEditDetails} aria-label="Upravit detaily nabídky">
                <Pencil className="h-4 w-4" />
              </Button>
            </CardHeader>
            <CardContent className="space-y-3 text-sm">
              {quote.buildAddress && (
                <div>
                  <p className="text-muted-foreground text-xs uppercase tracking-wide">
                    Místo realizace
                  </p>
                  <p>{quote.buildAddress}</p>
                </div>
              )}
              {quote.description && (
                <div>
                  <p className="text-muted-foreground text-xs uppercase tracking-wide">
                    Popis
                  </p>
                  <p>{quote.description}</p>
                </div>
              )}
              <div>
                <p className="text-muted-foreground text-xs uppercase tracking-wide">
                  Platnost
                </p>
                <p>{quote.validDays} dní</p>
              </div>
              <Separator />
              <div className="flex items-center justify-between">
                <span className="text-muted-foreground">DPH</span>
                <Button variant="ghost" size="sm" onClick={toggleVat}>
                  {quote.vatEnabled
                    ? `Ano (${quote.vatRate} %)`
                    : "Ne (neplátce)"}
                </Button>
              </div>
            </CardContent>
          </Card>

          {/* Totals card */}
          <Card className="bg-amber-50 border-amber-200">
            <CardContent className="p-5 space-y-2">
              <div className="flex justify-between text-sm">
                <span>Mezisoučet</span>
                <span className="font-medium">{formatCZK(subtotal)} Kč</span>
              </div>
              {quote.vatEnabled && (
                <div className="flex justify-between text-sm">
                  <span>DPH {quote.vatRate} %</span>
                  <span className="font-medium">{formatCZK(vatAmount)} Kč</span>
                </div>
              )}
              <Separator className="bg-amber-200" />
              <div className="flex justify-between text-xl font-bold">
                <span>Celkem</span>
                <span className="text-amber-700">{formatCZK(grandTotal)} Kč</span>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Catalog picker dialog */}
      <Dialog open={catalogOpen} onOpenChange={setCatalogOpen}>
        <DialogContent className="max-w-2xl max-h-[80vh] overflow-hidden flex flex-col">
          <DialogHeader>
            <DialogTitle>Přidat z ceníku</DialogTitle>
            <DialogDescription>
              Kliknutím přidáte položku do nabídky
            </DialogDescription>
          </DialogHeader>
          <div className="relative">
            <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Hledat v ceníku..."
              value={catalogSearch}
              onChange={(e) => setCatalogSearch(e.target.value)}
              className="pl-10"
            />
          </div>
          <div className="overflow-y-auto flex-1 -mx-6 px-6">
            {Object.entries(catalogGrouped).map(([category, items]) => (
              <div key={category} className="mb-4">
                <h3 className="text-sm font-semibold text-muted-foreground uppercase tracking-wide mb-2">
                  {CATEGORY_LABELS[category] || category}
                </h3>
                <div className="space-y-1">
                  {items.map((item) => (
                    <button
                      key={item.id}
                      onClick={() => addFromCatalog(item)}
                      className="w-full flex items-center justify-between p-3 rounded-lg hover:bg-amber-50 transition-colors text-left cursor-pointer"
                      aria-label={`Přidat ${item.name}`}
                    >
                      <div>
                        <p className="font-medium text-sm">{item.name}</p>
                        <p className="text-xs text-muted-foreground">
                          {item.unit}
                        </p>
                      </div>
                      <div className="flex items-center gap-3">
                        <span className="font-semibold text-sm">
                          {formatCZK(item.unitPrice)} Kč/{item.unit}
                        </span>
                        <Plus className="h-4 w-4 text-amber-500" />
                      </div>
                    </button>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </DialogContent>
      </Dialog>

      {/* Custom item dialog */}
      <Dialog open={customItemOpen} onOpenChange={setCustomItemOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Vlastní položka</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div>
              <Label>Název</Label>
              <Input
                value={customItem.name}
                onChange={(e) =>
                  setCustomItem({ ...customItem, name: e.target.value })
                }
                placeholder="Název práce/materiálu"
              />
            </div>
            <div className="grid grid-cols-3 gap-4">
              <div>
                <Label>MJ</Label>
                <Select
                  value={customItem.unit}
                  onValueChange={(v) =>
                    setCustomItem({ ...customItem, unit: v })
                  }
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="m2">m2</SelectItem>
                    <SelectItem value="m">m</SelectItem>
                    <SelectItem value="ks">ks</SelectItem>
                    <SelectItem value="hod">hod</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label>Množství</Label>
                <Input
                  type="number"
                  value={customItem.quantity}
                  onChange={(e) =>
                    setCustomItem({ ...customItem, quantity: e.target.value })
                  }
                  min="0"
                  step="0.1"
                />
              </div>
              <div>
                <Label>Cena/MJ (Kč)</Label>
                <Input
                  type="number"
                  value={customItem.unitPrice}
                  onChange={(e) =>
                    setCustomItem({ ...customItem, unitPrice: e.target.value })
                  }
                  min="0"
                />
              </div>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setCustomItemOpen(false)}>
              Zrušit
            </Button>
            <Button onClick={addCustomItem} disabled={!customItem.name}>
              <Plus className="h-4 w-4 mr-1" />
              Přidat
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Edit details dialog */}
      <Dialog open={editingDetails} onOpenChange={setEditingDetails}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Upravit detaily nabídky</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div>
              <Label>Adresa stavby</Label>
              <Input
                value={detailsForm.buildAddress}
                onChange={(e) =>
                  setDetailsForm({ ...detailsForm, buildAddress: e.target.value })
                }
              />
            </div>
            <div>
              <Label>Popis</Label>
              <Textarea
                value={detailsForm.description}
                onChange={(e) =>
                  setDetailsForm({ ...detailsForm, description: e.target.value })
                }
                rows={2}
              />
            </div>
            <div>
              <Label>Platnost (dní)</Label>
              <Input
                type="number"
                value={detailsForm.validDays}
                onChange={(e) =>
                  setDetailsForm({ ...detailsForm, validDays: e.target.value })
                }
                min="1"
              />
            </div>
            <div>
              <Label>Poznámky / Podmínky</Label>
              <Textarea
                value={detailsForm.notes}
                onChange={(e) =>
                  setDetailsForm({ ...detailsForm, notes: e.target.value })
                }
                rows={4}
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setEditingDetails(false)}>
              Zrušit
            </Button>
            <Button onClick={saveDetails}>
              <Save className="h-4 w-4 mr-1" />
              Uložit
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}

// Inline-editable quote item row
function QuoteItemRow({
  item,
  index,
  onUpdate,
  onDelete,
}: {
  item: QuoteItem;
  index: number;
  onUpdate: (data: Partial<QuoteItem>) => void;
  onDelete: () => void;
}) {
  const [editing, setEditing] = useState(false);
  const [qty, setQty] = useState(String(item.quantity));
  const [price, setPrice] = useState(String(item.unitPrice));
  const [discount, setDiscount] = useState(String(item.discount));

  const lineTotal = calculateLineTotal(item.quantity, item.unitPrice, item.discount);

  function saveEdit() {
    // UX-7: Clamp discount 0-100 on submit
    let discountVal = parseFloat(discount) || 0;
    if (discountVal < 0) discountVal = 0;
    if (discountVal > 100) discountVal = 100;

    onUpdate({
      quantity: parseFloat(qty) || 0,
      unitPrice: parseFloat(price) || 0,
      discount: discountVal,
    });
    setEditing(false);
  }

  // UX-7: Clamp discount on blur
  function handleDiscountBlur() {
    let val = parseFloat(discount) || 0;
    if (val < 0) val = 0;
    if (val > 100) val = 100;
    setDiscount(String(val));
  }

  if (editing) {
    return (
      <TableRow className="bg-amber-50/50">
        <TableCell>{index + 1}</TableCell>
        <TableCell className="font-medium">{item.name}</TableCell>
        <TableCell>{item.unit}</TableCell>
        <TableCell>
          <Input
            type="number"
            value={qty}
            onChange={(e) => setQty(e.target.value)}
            className="h-8 w-20"
            min="0"
            step="0.1"
          />
        </TableCell>
        <TableCell>
          <Input
            type="number"
            value={price}
            onChange={(e) => setPrice(e.target.value)}
            className="h-8 w-24"
            min="0"
          />
        </TableCell>
        <TableCell>
          {/* UX-7: Clamp discount 0-100 */}
          <Input
            type="number"
            value={discount}
            onChange={(e) => setDiscount(e.target.value)}
            onBlur={handleDiscountBlur}
            className="h-8 w-16"
            min="0"
            max="100"
          />
        </TableCell>
        <TableCell className="text-right">
          <Button size="sm" onClick={saveEdit} aria-label="Uložit změny">
            <Save className="h-3 w-3" />
          </Button>
        </TableCell>
        <TableCell>
          <Button size="sm" variant="ghost" onClick={() => setEditing(false)} aria-label="Zrušit úpravy">
            <X className="h-3 w-3" />
          </Button>
        </TableCell>
      </TableRow>
    );
  }

  return (
    <TableRow
      className="cursor-pointer hover:bg-muted/50"
      onClick={() => setEditing(true)}
    >
      <TableCell className="text-muted-foreground">{index + 1}</TableCell>
      <TableCell className="font-medium">{item.name}</TableCell>
      <TableCell>{item.unit}</TableCell>
      <TableCell>{item.quantity}</TableCell>
      <TableCell>{formatCZK(item.unitPrice)} Kč</TableCell>
      <TableCell>
        {item.discount > 0 ? `${item.discount} %` : "-"}
      </TableCell>
      <TableCell className="text-right font-semibold">
        {formatCZK(lineTotal)} Kč
      </TableCell>
      <TableCell>
        <Button
          variant="ghost"
          size="icon"
          className="h-7 w-7"
          aria-label="Smazat položku"
          onClick={(e) => {
            e.stopPropagation();
            onDelete();
          }}
        >
          <Trash2 className="h-3.5 w-3.5 text-red-500" />
        </Button>
      </TableCell>
    </TableRow>
  );
}
