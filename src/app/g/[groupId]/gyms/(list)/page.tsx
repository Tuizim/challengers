import { GymCard } from "@/components/gym-card";
import { NextChallengeTimer } from "@/components/next-challenge-timer";
import { Empty, PageHeader } from "@/components/ui";
import { gymStateFor, loadGroup } from "@/lib/group-data";

export const metadata = { title: "Ginásios" };

export default async function GymsPage({ params }: PageProps<"/g/[groupId]/gyms">) {
  const { groupId } = await params;
  const d = await loadGroup(groupId);
  const order = { available: 0, pending: 1, idle: 2, earned: 3, mine: 4 } as const;
  const gyms = [...d.gyms].sort((a, b) => order[gymStateFor(d, a.id)] - order[gymStateFor(d, b.id)]);
  const waiting = d.group.status === "active" && d.daily?.used_today && d.daily.next_reset;

  return (
    <>
      <PageHeader
        title="Ginásios"
        subtitle={d.group.status === "setup" ? "Abrem quando a competição começar." : `${d.myBadges.length} de ${d.otherGyms.length} insígnias conquistadas`}
      />
      {waiting ? (
        <div className="mb-5">
          <NextChallengeTimer target={d.daily!.next_reset!} serverNow={d.now} timezone={d.group.timezone} />
        </div>
      ) : null}
      {gyms.length ? (
        <div className="space-y-2">{gyms.map((g) => <GymCard key={g.id} d={d} gymId={g.id} />)}</div>
      ) : (
        <Empty title="Nenhum ginásio fundado ainda" />
      )}
    </>
  );
}
