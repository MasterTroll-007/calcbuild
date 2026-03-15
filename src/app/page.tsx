"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  FileText,
  Users,
  TrendingUp,
  PiggyBank,
  Plus,
  ArrowRight,
  AlertTriangle,
  X,
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { formatCZK, formatDate, STATUS_LABELS, STATUS_COLORS } from "@/lib/utils";

interface DashboardData {
  totalQuotes: number;
  totalClients: number;
  acceptedRate: number;
  pipeline: number;
  acceptedRevenue: number;
  recentQuotes: {
    id: string;
    number: string;
    clientName: string;
    status: string;
    total: number;
    createdAt: string;
  }[];
  statusCounts: {
    koncept: number;
    odeslano: number;
    schvaleno: number;
    zamitnuto: number;
  };
}

export default function DashboardPage() {
  const [data, setData] = useState<DashboardData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetch("/api/dashboard")
      .then((r) => {
        if (!r.ok) throw new Error("Chyba při načítání přehledu");
        return r.json();
      })
      .then(setData)
      .catch((err) => {
        setError(err.message);
        setTimeout(() => setError(null), 5000);
      })
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div className="p-6 md:p-8">
        <div className="animate-pulse space-y-6">
          <div className="h-8 bg-gray-200 rounded w-48" />
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            {[1, 2, 3, 4].map((i) => (
              <div key={i} className="h-32 bg-gray-200 rounded-xl" />
            ))}
          </div>
        </div>
      </div>
    );
  }

  if (!data) {
    return (
      <div className="p-6 md:p-8">
        {error && (
          <div className="bg-red-100 border border-red-300 text-red-800 px-4 py-3 rounded-lg flex items-center gap-2 max-w-md">
            <AlertTriangle className="h-4 w-4 flex-shrink-0" />
            <span className="text-sm">{error}</span>
          </div>
        )}
      </div>
    );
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

      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-2xl font-bold">Přehled</h1>
          <p className="text-muted-foreground">Vítejte v CalcBuild</p>
        </div>
        <div className="flex gap-3">
          <Button asChild size="lg">
            <Link href="/nabidky/nova">
              <Plus className="h-5 w-5" />
              Nová nabídka
            </Link>
          </Button>
          <Button asChild variant="outline" size="lg">
            <Link href="/klienti">
              <Users className="h-5 w-5" />
              Klienti
            </Link>
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Celkem nabídek
            </CardTitle>
            <FileText className="h-5 w-5 text-amber-500" />
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold">{data.totalQuotes}</div>
            <div className="flex gap-2 mt-2 text-xs">
              <span className="text-blue-600">{data.statusCounts.odeslano} odesláno</span>
              <span className="text-green-600">{data.statusCounts.schvaleno} schváleno</span>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Úspěšnost
            </CardTitle>
            <TrendingUp className="h-5 w-5 text-green-500" />
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold">{data.acceptedRate} %</div>
            <p className="text-xs text-muted-foreground mt-2">
              schválených nabídek
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Pipeline
            </CardTitle>
            <PiggyBank className="h-5 w-5 text-amber-500" />
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold">{formatCZK(data.pipeline)}</div>
            <p className="text-xs text-muted-foreground mt-2">
              aktivní nabídky
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Klienti
            </CardTitle>
            <Users className="h-5 w-5 text-blue-500" />
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold">{data.totalClients}</div>
            <p className="text-xs text-muted-foreground mt-2">
              v databázi
            </p>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle>Poslední nabídky</CardTitle>
          <Button asChild variant="ghost" size="sm">
            <Link href="/nabidky">
              Zobrazit vše <ArrowRight className="h-4 w-4 ml-1" />
            </Link>
          </Button>
        </CardHeader>
        <CardContent>
          {data.recentQuotes.length === 0 ? (
            <div className="text-center py-8 text-muted-foreground">
              <FileText className="h-12 w-12 mx-auto mb-3 opacity-30" />
              <p>Zatím žádné nabídky</p>
              <Button asChild className="mt-4">
                <Link href="/nabidky/nova">Vytvořit první nabídku</Link>
              </Button>
            </div>
          ) : (
            <div className="space-y-2">
              {data.recentQuotes.map((q) => (
                <Link
                  key={q.id}
                  href={`/nabidky/${q.id}`}
                  className="flex items-center justify-between p-3 rounded-lg hover:bg-muted/50 transition-colors group"
                >
                  <div className="flex items-center gap-4">
                    <div>
                      <span className="font-mono text-sm font-medium">
                        {q.number}
                      </span>
                      <p className="text-sm text-muted-foreground">
                        {q.clientName}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-4">
                    <Badge className={STATUS_COLORS[q.status]}>
                      {STATUS_LABELS[q.status]}
                    </Badge>
                    <span className="font-semibold min-w-[100px] text-right">
                      {formatCZK(q.total)} Kč
                    </span>
                    <span className="text-xs text-muted-foreground min-w-[80px] text-right">
                      {formatDate(q.createdAt)}
                    </span>
                    <ArrowRight className="h-4 w-4 text-muted-foreground opacity-0 group-hover:opacity-100 transition-opacity" />
                  </div>
                </Link>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
