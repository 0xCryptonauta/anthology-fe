import { useMemo } from "react";
import { useAppSelector } from "@store/utils/hooks";
import { useConnection } from "wagmi";
import { groupDiscoveredMemories } from "@src/utils/discoveredMemories";
import { useTranslation } from "@src/i18n/useTranslation";
import { DiscoveredOwnerSection } from "./DiscoveredOwnerSection";

export const DiscoveredMemoriesDirectory = () => {
  const { t } = useTranslation();
  const memories = useAppSelector(
    (state) => state.discoveredMemories.memories
  );
  const { address } = useConnection();

  const groups = useMemo(
    () => groupDiscoveredMemories(memories, address),
    [address, memories]
  );

  if (groups.length === 0) {
    return <span role="status">{t("discover.noAnthologies")}</span>;
  }

  return (
    <div className="flex w-full flex-col gap-3">
      {groups.map((group) => (
        <DiscoveredOwnerSection key={group.owner} group={group} />
      ))}
    </div>
  );
};
