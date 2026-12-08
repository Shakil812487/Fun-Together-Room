import { useState } from "react";
import {
  BadgeCheck,
  Ban,
  Copy,
  MessageCircle,
  Mic,
  MicOff,
  Radio,
  ShieldAlert,
  UserRound,
} from "lucide-react";
import { Sheet } from "@/components/room-dock";
import type { RoomMember } from "@/lib/room-session";

export function RoomMembersSheet({
  members,
  onSelect,
  onClose,
}: {
  members: RoomMember[];
  onSelect: (memberId: string) => void;
  onClose: () => void;
}) {
  return (
    <Sheet title={`Members · ${members.length}`} onClose={onClose}>
      {members.length === 0 ? (
        <p className="py-8 text-center text-[12px] text-white/45">No members in the room</p>
      ) : (
        <div className="space-y-2 pb-2">
          {members.map((member) => (
            <button
              key={member.id}
              type="button"
              onClick={() => onSelect(member.id)}
              className="flex w-full items-center gap-3 rounded-xl border border-white/10 bg-white/[0.04] p-3 text-left transition active:scale-[0.99]"
            >
              <MemberAvatar member={member} size="md" />
              <span className="min-w-0 flex-1">
                <span className="flex items-center gap-1.5">
                  <span className="truncate text-[13px] font-semibold text-white">{member.displayName}</span>
                  {member.badge && <BadgePill badge={member.badge} />}
                </span>
                <span className="mt-0.5 block truncate text-[10px] text-white/45">
                  {member.publicId} · Lv. {member.level}
                </span>
              </span>
              <span className="flex shrink-0 items-center gap-1.5 text-[10px] text-white/60">
                {member.speaking ? (
                  <Radio className="h-4 w-4 animate-pulse text-emerald-300" aria-label="Speaking" />
                ) : member.seat !== null ? (
                  member.micMuted ? <MicOff className="h-3.5 w-3.5" /> : <Mic className="h-3.5 w-3.5 text-emerald-300" />
                ) : null}
                {member.seat !== null ? `Seat ${member.seat}` : "Listening"}
              </span>
            </button>
          ))}
        </div>
      )}
    </Sheet>
  );
}

export function RoomMemberProfileSheet({
  member,
  isMe,
  isBlocked,
  canMessage,
  onClose,
  onCopyId,
  onToggleBlock,
  onReport,
  onSendMessage,
  onLeaveSeat,
  isFollowing,
  onToggleFollow,
  canModerate,
  onModerate,
}: {
  member: RoomMember;
  isMe: boolean;
  isBlocked: boolean;
  canMessage: boolean;
  onClose: () => void;
  onCopyId: () => void;
  onToggleBlock: () => void;
  onReport: (reason: string) => boolean;
  onSendMessage: (text: string) => boolean;
  onLeaveSeat: () => void;
  isFollowing: boolean;
  onToggleFollow: () => void;
  canModerate: boolean;
  onModerate: () => void;
}) {
  const [message, setMessage] = useState("");
  const [reportReason, setReportReason] = useState("");

  const send = () => {
    if (onSendMessage(message)) setMessage("");
  };

  const report = () => {
    if (onReport(reportReason)) setReportReason("");
  };

  return (
    <Sheet title="User profile" onClose={onClose}>
      <div className="space-y-4 pb-2">
        <div className="flex items-center gap-3 rounded-xl border border-white/10 bg-white/[0.04] p-3">
          <MemberAvatar member={member} size="lg" />
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="max-w-full truncate text-[16px] font-bold text-white">{member.displayName}</span>
              {member.badge && <BadgePill badge={member.badge} />}
            </div>
            <p className="mt-1 break-all text-[11px] text-white/55">ID: {member.publicId}</p>
            <p className="mt-0.5 text-[11px] text-cyan-100/80">Level {member.level}{member.role !== "member" ? ` · ${member.role}` : ""}</p>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-2">
          <StatusTile
            icon={member.seat === null ? UserRound : member.micMuted ? MicOff : Mic}
            label={member.seat === null ? "Not on a seat" : member.micMuted ? `Seat ${member.seat} · Muted` : `Seat ${member.seat} · Mic on`}
          />
          <StatusTile
            icon={Radio}
            label={member.speaking ? "Speaking" : "Not speaking"}
            active={member.speaking}
          />
        </div>

        <button
          type="button"
          onClick={onCopyId}
          className="flex w-full items-center gap-2 rounded-lg border border-white/10 bg-white/[0.04] px-3 py-2.5 text-left text-[12px] font-semibold text-white/85"
        >
          <Copy className="h-4 w-4 text-cyan-200" /> Copy user ID
        </button>

        {!isMe && (
          <>
            <button
              type="button"
              onClick={onToggleFollow}
              className={`flex w-full items-center justify-center gap-2 rounded-lg border px-3 py-2.5 text-[12px] font-semibold ${isFollowing ? "border-emerald-300/25 bg-emerald-400/10 text-emerald-100" : "border-cyan-300/20 bg-cyan-400/10 text-cyan-100"}`}
            >
              {isFollowing ? <BadgeCheck className="h-4 w-4" /> : <UserRound className="h-4 w-4" />}
              {isFollowing ? "Following" : "Follow user"}
            </button>

            {canModerate && member.seat !== null && (
              <button
                type="button"
                onClick={onModerate}
                className="flex w-full items-center justify-center gap-2 rounded-lg border border-amber-300/20 bg-amber-400/10 px-3 py-2.5 text-[12px] font-semibold text-amber-100"
              >
                <MicOff className="h-4 w-4" /> Remove from mic
              </button>
            )}

            <section className="space-y-2 rounded-xl border border-white/10 bg-white/[0.03] p-3">
              <div className="flex items-center justify-between gap-2">
                <h4 className="flex items-center gap-2 text-[12px] font-semibold text-white">
                  <MessageCircle className="h-4 w-4 text-cyan-200" /> Private message
                </h4>
                <span className="text-[9px] text-white/45">
                  {member.directMessagePermission === "everyone" ? "Everyone" : member.directMessagePermission === "followers" ? "Followers" : "Closed"}
                </span>
              </div>
              {canMessage ? (
                <>
                  <textarea
                    value={message}
                    onChange={(event) => setMessage(event.target.value)}
                    maxLength={500}
                    rows={2}
                    placeholder="Write a private message"
                    className="w-full resize-none rounded-lg border border-white/10 bg-black/20 px-3 py-2 text-[12px] text-white outline-none placeholder:text-white/35"
                  />
                  <button
                    type="button"
                    disabled={!message.trim()}
                    onClick={send}
                    className="w-full rounded-lg bg-primary px-3 py-2 text-[12px] font-semibold text-primary-foreground disabled:cursor-not-allowed disabled:opacity-40"
                  >
                    Send message
                  </button>
                </>
              ) : (
                <p className="text-[11px] leading-relaxed text-white/50">This user's privacy settings do not allow a message from you.</p>
              )}
            </section>

            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={onToggleBlock}
                className="flex items-center justify-center gap-2 rounded-lg border border-white/10 bg-white/[0.04] px-2 py-2.5 text-[11px] font-semibold text-white/80"
              >
                <Ban className="h-4 w-4 text-amber-200" /> {isBlocked ? "Unblock user" : "Block user"}
              </button>
              <button
                type="button"
                disabled={reportReason.trim().length < 3}
                onClick={report}
                className="flex items-center justify-center gap-2 rounded-lg border border-rose-300/15 bg-rose-500/10 px-2 py-2.5 text-[11px] font-semibold text-rose-100 disabled:cursor-not-allowed disabled:opacity-40"
              >
                <ShieldAlert className="h-4 w-4" /> Report user
              </button>
            </div>
            <input
              value={reportReason}
              onChange={(event) => setReportReason(event.target.value)}
              maxLength={160}
              placeholder="Report reason"
              className="w-full rounded-lg border border-white/10 bg-black/20 px-3 py-2 text-[11px] text-white outline-none placeholder:text-white/35"
            />
          </>
        )}

        {isMe && member.seat !== null && (
          <button
            type="button"
            onClick={onLeaveSeat}
            className="w-full rounded-lg border border-amber-300/20 bg-amber-400/10 px-3 py-2.5 text-[12px] font-semibold text-amber-100"
          >
            Leave seat
          </button>
        )}
      </div>
    </Sheet>
  );
}

function MemberAvatar({ member, size }: { member: RoomMember; size: "md" | "lg" }) {
  const dimensions = size === "lg" ? "h-14 w-14 text-[18px]" : "h-10 w-10 text-[14px]";
  return (
    <span className={`grid shrink-0 place-items-center overflow-hidden rounded-full border border-cyan-200/20 bg-gradient-to-br from-cyan-500/50 to-blue-900/80 font-bold text-white ${dimensions}`}>
      {member.avatarUrl ? (
        <img src={member.avatarUrl} alt="" className="h-full w-full object-cover" />
      ) : (
        member.displayName.trim().slice(0, 1).toUpperCase() || "?"
      )}
    </span>
  );
}

function BadgePill({ badge }: { badge: "VIP" | "SVIP" }) {
  return (
    <span className={`rounded-full px-1.5 py-0.5 text-[8px] font-black ${badge === "SVIP" ? "bg-amber-300/20 text-amber-100" : "bg-cyan-300/20 text-cyan-100"}`}>
      {badge}
    </span>
  );
}

function StatusTile({
  icon: Icon,
  label,
  active = false,
}: {
  icon: React.ComponentType<{ className?: string }>;
  label: string;
  active?: boolean;
}) {
  return (
    <div className="flex min-w-0 items-center gap-2 rounded-lg border border-white/10 bg-white/[0.03] px-2.5 py-2">
      <Icon className={`h-4 w-4 shrink-0 ${active ? "text-emerald-300" : "text-white/55"}`} />
      <span className="min-w-0 break-words text-[10px] text-white/75">{label}</span>
    </div>
  );
}