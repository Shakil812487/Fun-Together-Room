import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { Search, Sparkles, Trash2, Check } from "lucide-react";
import { toast } from "sonner";
import { PageHeader, EmptyState } from "@/components/panel-ui";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { StylishName } from "@/components/stylish-name";
import { NAME_STYLES, useNameStyles, setNameStyle, removeNameStyle } from "@/lib/name-styles";

export const Route = createFileRoute("/_authenticated/owner/stylish-names")({
  head: () => ({
    meta: [
      { title: "Stylish User Name Text — Fun Together Panel" },
      { name: "description", content: "Give users animated fire, rainbow and metallic nickname colors by ID." },
      { property: "og:title", content: "Stylish User Name Text — Fun Together Panel" },
      { property: "og:description", content: "Search a user ID and apply or remove one of 12 animated name colors." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: StylishNamesPage,
});

function StylishNamesPage() {
  const { grants } = useNameStyles();
  const [query, setQuery] = useState("");
  const id = query.trim();
  const current = grants.find((g) => g.id.toLowerCase() === id.toLowerCase());
  const fail = (e: any) => toast.error(e?.message?.includes("row-level") ? "Only the Owner and senior officials can change name colors" : (e?.message ?? "Failed"));

  const apply = async (style: string) => {
    if (!id) return toast.error("Search a user ID first");
    try { await setNameStyle(id, style); toast.success(`Color added for ${id}`); } catch (e) { fail(e); }
  };

  return (
    <div className="p-4 md:p-6">
      <PageHeader title="Stylish User Name Text" subtitle="12 animated name colors. Search a user ID, then tap a color to add it." />

      <Card className="p-4 mb-5">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search user ID code (e.g. 10000000)" className="pl-9" />
        </div>
        {id && (
          <div className="mt-3 flex items-center justify-between gap-3 text-sm">
            <span>ID {id}: {current ? <b>{NAME_STYLES.find((s) => s.id === current.style)?.label}</b> : <span className="text-muted-foreground">no color</span>}</span>
            {current && (
              <Button size="sm" variant="outline" onClick={async () => { try { await removeNameStyle(id); toast.success("Color removed"); } catch (e) { fail(e); } }}>
                <Trash2 className="h-4 w-4 mr-1" /> Remove
              </Button>
            )}
          </div>
        )}
      </Card>

      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3 mb-8">
        {NAME_STYLES.map((s) => {
          const on = current?.style === s.id;
          return (
            <button key={s.id} onClick={() => apply(s.id)}
              className={`relative rounded-2xl bg-sidebar p-4 text-left ring-1 transition hover:-translate-y-0.5 ${on ? "ring-primary ring-2" : "ring-border"}`}>
              {on && <Check className="absolute right-2 top-2 h-4 w-4 text-primary" />}
              <div className="text-xl"><StylishName name={id || "OP. ShakiL"} styleId={s.id} /></div>
              <div className="mt-2 text-xs text-muted-foreground">{s.label}</div>
            </button>
          );
        })}
      </div>

      <h2 className="font-semibold mb-3">Active names</h2>
      {grants.length === 0 ? (
        <EmptyState icon={Sparkles} title="No stylish names yet" hint="Search an ID and tap a color." />
      ) : (
        <div className="grid gap-3 md:grid-cols-2">
          {grants.map((g) => (
            <Card key={g.id} className="p-4 flex items-center gap-3">
              <div className="min-w-0 flex-1">
                <div className="text-lg truncate"><StylishName name={g.id} styleId={g.style} /></div>
                <div className="text-xs text-muted-foreground">{NAME_STYLES.find((s) => s.id === g.style)?.label}</div>
              </div>
              <Button size="icon" variant="ghost" onClick={async () => { try { await removeNameStyle(g.id); toast.success("Removed"); } catch (e) { fail(e); } }}>
                <Trash2 className="h-4 w-4 text-destructive" />
              </Button>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
