import { createFileRoute, Link } from "@tanstack/react-router";
import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { toast } from "sonner";
import { Toaster } from "@/components/ui/sonner";
import { ArrowLeft, Users, LogOut } from "lucide-react";
import { BADGE_THEMES, FamilyBadge, useMyFamily, type FamilyBadgeData } from "@/components/family-badge";

export const Route = createFileRoute("/family")({
  head: () => ({
    meta: [
      { title: "Family — Fun Together Voice Rooms" },
      { name: "description", content: "Create or join a family and show your family badge inside every voice room." },
      { property: "og:title", content: "Family — Fun Together Voice Rooms" },
      { property: "og:description", content: "Create or join a family and wear your family badge in every voice room." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: FamilyPage,
});

function FamilyPage() {
  const qc = useQueryClient();
  const { data: myFamily, isLoading } = useMyFamily();

  const [name, setName] = useState("");
  const [tag, setTag] = useState("");
  const [avatar, setAvatar] = useState("");
  const [color, setColor] = useState("crimson");

  /** ফোনের স্টোরেজ থেকে ছবি নিয়ে ছোট করে (256px) সেভ করে */
  const onPickAvatar = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      toast.error("শুধু ছবি ফাইল দিন");
      return;
    }
    try {
      const bitmap = await createImageBitmap(file);
      const size = 256;
      const canvas = document.createElement("canvas");
      canvas.width = size;
      canvas.height = size;
      const ctx = canvas.getContext("2d");
      if (!ctx) throw new Error("canvas unavailable");
      const side = Math.min(bitmap.width, bitmap.height);
      ctx.drawImage(bitmap, (bitmap.width - side) / 2, (bitmap.height - side) / 2, side, side, 0, 0, size, size);
      setAvatar(canvas.toDataURL("image/jpeg", 0.85));
    } catch {
      toast.error("ছবিটি লোড করা যায়নি");
    }
  };


  const { data: families } = useQuery({
    queryKey: ["families"],
    queryFn: async () => {
      const { data } = await (supabase as any)
        .from("families")
        .select("id,name,tag,avatar_url,badge_color")
        .order("created_at", { ascending: false })
        .limit(30);
      return (data ?? []) as FamilyBadgeData[];
    },
  });

  const createFamily = useMutation({
    mutationFn: async () => {
      const { error } = await (supabase as any).rpc("create_family", {
        _name: name.trim(),
        _tag: tag.trim() || null,
        _avatar_url: avatar.trim() || null,
        _badge_color: color,
      });
      if (error) throw error;
    },
    onSuccess: () => {
      toast.success("ফ্যামিলি তৈরি হয়েছে!");
      qc.invalidateQueries({ queryKey: ["my-family"] });
      qc.invalidateQueries({ queryKey: ["families"] });
      setName(""); setTag(""); setAvatar("");
    },
    onError: (e: any) => toast.error(e.message ?? "ফ্যামিলি তৈরি করা যায়নি"),
  });

  const joinFamily = useMutation({
    mutationFn: async (familyId: string) => {
      const { data: auth } = await supabase.auth.getUser();
      if (!auth.user) throw new Error("আগে লগইন করুন");
      const { error } = await (supabase as any)
        .from("family_members")
        .upsert({ family_id: familyId, user_id: auth.user.id, role: "member" }, { onConflict: "user_id" });
      if (error) throw error;
    },
    onSuccess: () => {
      toast.success("ফ্যামিলিতে যোগ দিয়েছেন");
      qc.invalidateQueries({ queryKey: ["my-family"] });
    },
    onError: (e: any) => toast.error(e.message ?? "যোগ দেওয়া যায়নি"),
  });

  const leaveFamily = useMutation({
    mutationFn: async () => {
      const { data: auth } = await supabase.auth.getUser();
      if (!auth.user) throw new Error("আগে লগইন করুন");
      const { error } = await (supabase as any).from("family_members").delete().eq("user_id", auth.user.id);
      if (error) throw error;
    },
    onSuccess: () => {
      toast.success("ফ্যামিলি ছেড়েছেন");
      qc.invalidateQueries({ queryKey: ["my-family"] });
    },
  });

  const preview: FamilyBadgeData = {
    id: "preview",
    name: name || "FT FAMILY",
    tag: tag || null,
    avatar_url: avatar || null,
    badge_color: color,
  };

  return (
    <div className="min-h-screen bg-background">
      <div className="mx-auto max-w-md px-4 py-5 space-y-5">
        <header className="grid grid-cols-[auto_minmax(0,1fr)] items-center gap-3">
          <Link to="/" className="grid h-9 w-9 shrink-0 place-items-center rounded-full border bg-card">
            <ArrowLeft className="h-4 w-4" />
          </Link>
          <h1 className="truncate text-xl font-bold">Family</h1>
        </header>

        <Card className="p-4 space-y-3">
          <div className="text-sm font-semibold">আপনার ব্যাজ প্রিভিউ</div>
          <div className="rounded-xl bg-notice p-3">
            <FamilyBadge family={myFamily ?? preview} size="md" asLink={false} />
          </div>
          {myFamily && (
            <Button variant="secondary" size="sm" onClick={() => leaveFamily.mutate()}>
              <LogOut className="mr-1.5 h-4 w-4" /> ফ্যামিলি ছাড়ুন
            </Button>
          )}
        </Card>

        {!myFamily && !isLoading && (
          <Card className="p-4 space-y-3">
            <div className="text-sm font-semibold">নতুন ফ্যামিলি তৈরি করুন</div>
            <div className="space-y-1.5">
              <Label htmlFor="fname">ফ্যামিলির নাম</Label>
              <Input id="fname" value={name} onChange={(e) => setName(e.target.value)} placeholder="Gossip Zone" />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="ftag">ব্যাজে দেখানো ছোট নাম (optional)</Label>
              <Input id="ftag" value={tag} onChange={(e) => setTag(e.target.value)} placeholder="GOSSIP ZONE" />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="favatar">ফ্যামিলি DP (ফোনের স্টোরেজ থেকে)</Label>
              <div className="flex items-center gap-3">
                <span className="grid h-14 w-14 shrink-0 place-items-center overflow-hidden rounded-full border bg-muted text-[10px] text-muted-foreground">
                  {avatar ? <img src={avatar} alt="ফ্যামিলি DP প্রিভিউ" className="h-full w-full object-cover" /> : "No DP"}
                </span>
                <div className="space-y-1.5">
                  <Input id="favatar" type="file" accept="image/*" onChange={onPickAvatar} className="text-xs" />
                  {avatar && (
                    <Button type="button" size="sm" variant="secondary" onClick={() => setAvatar("")}>
                      ছবি সরান
                    </Button>
                  )}
                </div>
              </div>
            </div>

            <div className="space-y-1.5">
              <Label>ব্যাজ কালার</Label>
              <div className="flex flex-wrap gap-2">
                {Object.entries(BADGE_THEMES).map(([key, t]) => (
                  <button
                    key={key}
                    type="button"
                    onClick={() => setColor(key)}
                    aria-label={key}
                    className={`h-8 w-8 rounded-full border-2 transition-transform ${color === key ? "scale-110 border-foreground" : "border-transparent"}`}
                    style={{ background: `linear-gradient(100deg, ${t.from}, ${t.to})` }}
                  />
                ))}
              </div>
            </div>
            <Button
              className="w-full"
              disabled={!name.trim() || createFamily.isPending}
              onClick={() => createFamily.mutate()}
            >
              ফ্যামিলি তৈরি করুন
            </Button>
          </Card>
        )}

        <Card className="p-4 space-y-3">
          <div className="flex items-center gap-2 text-sm font-semibold">
            <Users className="h-4 w-4" /> সব ফ্যামিলি
          </div>
          <div className="space-y-2">
            {(families ?? []).map((f) => (
              <div key={f.id} className="flex items-center justify-between gap-2 rounded-lg border p-2">
                <FamilyBadge family={f} size="md" asLink={false} />
                {myFamily?.id !== f.id && (
                  <Button size="sm" variant="secondary" onClick={() => joinFamily.mutate(f.id)}>
                    Join
                  </Button>
                )}
              </div>
            ))}
            {(families ?? []).length === 0 && (
              <p className="text-xs text-muted-foreground">এখনো কোনো ফ্যামিলি নেই।</p>
            )}
          </div>
        </Card>
      </div>
      <Toaster richColors position="top-right" />
    </div>
  );
}
