import { useRef, useState } from "react";
import { ChevronLeft, Plus, Trash2, Lock, Unlock, Image as ImageIcon } from "lucide-react";
import { toast } from "sonner";
import { Sheet } from "@/components/room-dock";
import { ROOM_THEMES, useRoomConfig, type RoomTheme } from "@/lib/room-config";
import { SEAT_MODES, SVIP_SEAT_MODE, useSeatGrants } from "@/lib/seat-access";
import { DEFAULT_ROOM_ID } from "@/lib/seat-skins";

const TITLES: Record<string, string> = {
  profile: "Room Profile",
  name: "Room Name",
  announcement: "Room Announcement",
  seats: "Number Of Seat",
  pin: "Room Pin",
  theme: "Room Theme",
  admin: "Room Admin",
  "super-admin": "Room Super Admin",
  "kick-history": "Kick History",
  blocked: "Blocked List",
};

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <label className="block space-y-1.5">
      <span className="text-[11px] font-semibold uppercase tracking-wide text-white/50">{label}</span>
      {children}
    </label>
  );
}

const inputCls =
  "w-full rounded-xl border border-white/10 bg-white/[0.06] px-3 py-2.5 text-[13px] text-white outline-none placeholder:text-white/35 focus:border-white/25";

function PrimaryButton({ onClick, children }: { onClick: () => void; children: React.ReactNode }) {
  return (
    <button
      onClick={onClick}
      className="w-full rounded-xl bg-primary px-4 py-2.5 text-[13px] font-semibold text-primary-foreground transition active:scale-[0.98]"
    >
      {children}
    </button>
  );
}

/* ---------- Editable member list (admins / super admins / blocked) ---------- */
function MemberList({
  items, onChange, placeholder, emptyText,
}: { items: string[]; onChange: (next: string[]) => void; placeholder: string; emptyText: string }) {
  const [value, setValue] = useState("");
  const add = () => {
    const v = value.trim();
    if (!v) return;
    if (items.some((i) => i.toLowerCase() === v.toLowerCase())) {
      toast.error("Already in the list");
      return;
    }
    onChange([...items, v]);
    setValue("");
  };
  return (
    <div className="space-y-3">
      <div className="flex gap-2">
        <input
          value={value}
          onChange={(e) => setValue(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && add()}
          placeholder={placeholder}
          className={inputCls}
        />
        <button onClick={add} className="grid h-[42px] w-[42px] shrink-0 place-items-center rounded-xl bg-primary">
          <Plus className="h-4 w-4" />
        </button>
      </div>
      {items.length === 0 ? (
        <p className="py-6 text-center text-[12px] text-white/40">{emptyText}</p>
      ) : (
        <ul className="space-y-2">
          {items.map((m) => (
            <li key={m} className="flex items-center gap-2 rounded-xl bg-white/5 px-3 py-2.5">
              <span className="grid h-8 w-8 place-items-center rounded-full bg-white/10 text-[12px] font-bold">
                {m.slice(0, 1).toUpperCase()}
              </span>
              <span className="flex-1 truncate text-[13px]">{m}</span>
              <button
                onClick={() => onChange(items.filter((i) => i !== m))}
                className="grid h-8 w-8 place-items-center rounded-full bg-white/10 text-rose-300"
              >
                <Trash2 className="h-3.5 w-3.5" />
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

export function RoomSettingDetailSheet({
  id, onBack, onClose,
}: { id: string; onBack: () => void; onClose: () => void }) {
  const { config, update } = useRoomConfig();
  const { unlocked: unlocked23 } = useSeatGrants(DEFAULT_ROOM_ID);
  const [name, setName] = useState(config.name);
  const [announcement, setAnnouncement] = useState(config.announcement);
  const [pin, setPin] = useState(config.pin ?? "");
  const fileRef = useRef<HTMLInputElement>(null);

  const pickPhoto = (f?: File | null) => {
    if (!f) return;
    const reader = new FileReader();
    reader.onload = () => {
      update({ photo: String(reader.result) });
      toast.success("Room photo updated");
    };
    reader.readAsDataURL(f);
  };

  return (
    <Sheet
      title={TITLES[id] ?? "Room Settings"}
      onClose={onClose}
      left={
        <button onClick={onBack} className="grid h-8 w-8 place-items-center rounded-full bg-white/10">
          <ChevronLeft className="h-4 w-4" />
        </button>
      }
    >
      <div className="space-y-4 pb-2">
        {id === "profile" && (
          <>
            <div className="flex items-center gap-3">
              <span className="grid h-20 w-20 shrink-0 place-items-center overflow-hidden rounded-2xl bg-white/10">
                {config.photo ? (
                  <img src={config.photo} alt="Room" className="h-full w-full object-cover" />
                ) : (
                  <ImageIcon className="h-6 w-6 text-white/40" />
                )}
              </span>
              <div className="flex-1 space-y-2">
                <PrimaryButton onClick={() => fileRef.current?.click()}>Upload photo</PrimaryButton>
                {config.photo && (
                  <button
                    onClick={() => { update({ photo: null }); toast.success("Photo removed"); }}
                    className="w-full rounded-xl bg-white/8 px-4 py-2 text-[12px] text-white/70"
                  >
                    Remove
                  </button>
                )}
              </div>
            </div>
            <input
              ref={fileRef}
              type="file"
              accept="image/*"
              className="hidden"
              onChange={(e) => pickPhoto(e.target.files?.[0])}
            />
          </>
        )}

        {id === "name" && (
          <>
            <Field label="Room name">
              <input value={name} onChange={(e) => setName(e.target.value)} maxLength={32} className={inputCls} />
            </Field>
            <PrimaryButton
              onClick={() => {
                if (!name.trim()) return toast.error("Name can't be empty");
                update({ name: name.trim() });
                toast.success("Room name saved");
                onBack();
              }}
            >
              Save name
            </PrimaryButton>
          </>
        )}

        {id === "announcement" && (
          <>
            <Field label="Announcement">
              <textarea
                value={announcement}
                onChange={(e) => setAnnouncement(e.target.value)}
                rows={5}
                maxLength={300}
                className={inputCls}
              />
            </Field>
            <PrimaryButton
              onClick={() => {
                update({ announcement: announcement.trim() });
                toast.success("Announcement updated");
                onBack();
              }}
            >
              Publish announcement
            </PrimaryButton>
          </>
        )}

        {id === "seats" && (
          <div className="grid grid-cols-2 gap-3">
            {[...SEAT_MODES, SVIP_SEAT_MODE].map((n) => {
              const premium = n === SVIP_SEAT_MODE;
              const locked = premium && !unlocked23;
              const active = config.seatCount === n;
              return (
                <button
                  key={n}
                  onClick={() => {
                    if (locked) return toast.error("23 seats is only for SVIP, Prime & Officials");
                    update({ seatCount: n });
                    toast.success(`${n} Mic mode active`);
                  }}
                  className={`relative overflow-hidden rounded-2xl border p-3 text-left transition active:scale-95 ${
                    active
                      ? "border-amber-300/70 bg-gradient-to-br from-amber-400/25 to-fuchsia-500/20 shadow-[0_0_18px_-4px_rgba(251,191,36,0.6)]"
                      : "border-white/10 bg-white/[0.05]"
                  } ${locked ? "opacity-60" : ""}`}
                >
                  <div className="mb-2 grid grid-cols-5 gap-1">
                    {Array.from({ length: Math.min(n, 25) }).map((_, i) => (
                      <span key={i} className={`h-2.5 w-2.5 rounded-full ${active ? "bg-amber-300" : "bg-white/30"}`} />
                    ))}
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-[13px] font-bold text-white">{n} Mic</span>
                    {premium && (
                      <span className="flex items-center gap-1 rounded-full bg-amber-400/20 px-1.5 py-0.5 text-[9px] font-bold text-amber-200">
                        {locked ? <Lock className="h-2.5 w-2.5" /> : null}SVIP
                      </span>
                    )}
                  </div>
                </button>
              );
            })}
          </div>
        )}

        {id === "pin" && (
          <>
            <div className="flex items-center gap-2 rounded-xl bg-white/5 px-3 py-3 text-[13px]">
              {config.locked ? <Lock className="h-4 w-4 text-rose-300" /> : <Unlock className="h-4 w-4 text-emerald-300" />}
              <span>{config.locked ? "Room is locked" : "Room is open"}</span>
            </div>
            <Field label="4-digit pin">
              <input
                value={pin}
                onChange={(e) => setPin(e.target.value.replace(/\D/g, "").slice(0, 4))}
                inputMode="numeric"
                placeholder="0000"
                className={inputCls}
              />
            </Field>
            {config.locked ? (
              <PrimaryButton
                onClick={() => {
                  if (pin !== (config.pin ?? "")) return toast.error("Wrong pin");
                  update({ locked: false, pin: null });
                  setPin("");
                  toast.success("Room unlocked");
                }}
              >
                Unlock room
              </PrimaryButton>
            ) : (
              <PrimaryButton
                onClick={() => {
                  if (pin.length !== 4) return toast.error("Enter a 4-digit pin");
                  update({ locked: true, pin });
                  toast.success("Room locked");
                }}
              >
                Lock room with pin
              </PrimaryButton>
            )}
          </>
        )}

        {id === "theme" && (
          <div className="grid grid-cols-2 gap-3">
            {ROOM_THEMES.map((t) => (
              <button
                key={t.id}
                onClick={() => { update({ theme: t.id as RoomTheme }); toast.success(`${t.name} theme applied`); }}
                className={`overflow-hidden rounded-2xl border text-left transition ${
                  config.theme === t.id ? "border-primary" : "border-white/10"
                }`}
              >
                <span className="block h-16 w-full" style={{ backgroundImage: t.css, backgroundColor: "#120a22" }} />
                <span className="block px-3 py-2 text-[12px] font-semibold">{t.name}</span>
              </button>
            ))}
          </div>
        )}

        {id === "admin" && (
          <MemberList
            items={config.admins}
            onChange={(admins) => update({ admins })}
            placeholder="Add admin by name or ID"
            emptyText="No admins yet"
          />
        )}

        {id === "super-admin" && (
          <MemberList
            items={config.superAdmins}
            onChange={(superAdmins) => update({ superAdmins })}
            placeholder="Add super admin by name or ID"
            emptyText="No super admins yet"
          />
        )}

        {id === "kick-history" && (
          <>
            {config.kickHistory.length === 0 ? (
              <p className="py-8 text-center text-[12px] text-white/40">No one has been kicked yet</p>
            ) : (
              <ul className="space-y-2">
                {config.kickHistory.map((k, i) => (
                  <li key={i} className="flex items-center gap-2 rounded-xl bg-white/5 px-3 py-2.5">
                    <span className="flex-1 truncate text-[13px]">{k.name}</span>
                    <span className="text-[11px] text-white/45">{new Date(k.at).toLocaleString()}</span>
                  </li>
                ))}
              </ul>
            )}
            {config.kickHistory.length > 0 && (
              <button
                onClick={() => { update({ kickHistory: [] }); toast.success("History cleared"); }}
                className="w-full rounded-xl bg-white/8 px-4 py-2.5 text-[12px] text-white/70"
              >
                Clear history
              </button>
            )}
          </>
        )}

        {id === "blocked" && (
          <MemberList
            items={config.blocked}
            onChange={(blocked) => update({ blocked })}
            placeholder="Block a user by name or ID"
            emptyText="No blocked users"
          />
        )}
      </div>
    </Sheet>
  );
}
