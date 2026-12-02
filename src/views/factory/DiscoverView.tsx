import { DiscoveredMemoriesDirectory } from "@src/components/Factory/DiscoveredMemoriesDirectory";
import { AddToDiscover } from "@src/components/Layout/AddToDiscover";
import { ContractsSyncMessage } from "@src/components/Factory/ContractsSyncMessage";
import { useSyncDiscoveredMemories } from "@src/hooks/useSyncDiscoveredMemories";
import { useAppSelector } from "@store/utils/hooks";

export const DiscoverView = () => {
  const memories = useAppSelector(
    (state) => state.discoveredMemories.memories
  );
  const { status, reload } = useSyncDiscoveredMemories(memories);

  return (
    <div
      style={{
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        padding: "20px",
        maxWidth: "600px",
        margin: "0 auto",
        gap: "14px",
        width: "100%",
        boxSizing: "border-box",
      }}
    >
      <AddToDiscover />
      <ContractsSyncMessage status={status} empty={false} reload={reload} />
      <DiscoveredMemoriesDirectory />
    </div>
  );
};
