import { useCallback, useEffect, useRef, useState } from "react";
import { useAppDispatch } from "@store/utils/hooks";
import type {
  DiscoveredMemory,
  DiscoveredMemoryInfo,
} from "@store/slices/discoveredMemoriesSlice";
import { updateDiscoveredMemoryInfo } from "@store/slices/discoveredMemoriesSlice";
import { readAnthology } from "@src/contract-functions/anthologyFunctions";
import { fetchAnthologyInfo } from "@src/contract-functions/fetchContractInfo";
import { shouldRefreshAnthology } from "@src/utils/discoveredMemories";
import type { ContractsSyncStatus } from "./useSyncUserContracts";

const toDiscoveredMemoryInfo = (
  info: NonNullable<Awaited<ReturnType<typeof fetchAnthologyInfo>>>
): DiscoveredMemoryInfo => ({
  memoirCount: info.currentMemoirCount,
  memoirsCP: info.memoirsCP,
  whitelistCP: info.whitelistCP,
  memoirBufferCP: info.memoirBufferCP,
});

/**
 * First visit: fetch getAnthologyInfo once per discovered contract.
 * Later visits: read only memoirsCP; fetch the full info again only when the
 * checkpoint changed. Memoir counts come from the cached info on the
 * discovery entry, never from a duplicated field in the factory slice.
 */
export const useSyncDiscoveredMemories = (memories: DiscoveredMemory[]) => {
  const dispatch = useAppDispatch();
  const memoriesRef = useRef(memories);
  memoriesRef.current = memories;

  const [status, setStatus] = useState<ContractsSyncStatus>("idle");
  const [attempt, setAttempt] = useState(0);
  const requestSequence = useRef(0);
  const syncedSignature = useRef<string | null>(null);

  const signature = memories
    .map((memory) => memory.address.toLowerCase())
    .sort()
    .join("|");

  const reload = useCallback(() => {
    syncedSignature.current = null;
    setAttempt((current) => current + 1);
  }, []);

  useEffect(() => {
    const currentMemories = memoriesRef.current;

    if (currentMemories.length === 0) {
      setStatus("success");
      return;
    }

    if (syncedSignature.current === signature) {
      setStatus("success");
      return;
    }

    const requestId = ++requestSequence.current;
    syncedSignature.current = signature;
    setStatus("loading");

    const sync = async () => {
      let failed = false;

      for (const memory of currentMemories) {
        if (!memory.info) {
          const info = await fetchAnthologyInfo(memory.address);
          if (!info) {
            failed = true;
            continue;
          }
          dispatch(
            updateDiscoveredMemoryInfo({
              address: memory.address,
              title: info.title,
              info: toDiscoveredMemoryInfo(info),
            })
          );
          continue;
        }

        const memoirsCP = await readAnthology<bigint>(
          memory.address,
          "memoirsCP"
        );
        if (!shouldRefreshAnthology(memory.info, memoirsCP)) continue;

        const info = await fetchAnthologyInfo(memory.address, {
          noCache: true,
        });
        if (!info) {
          failed = true;
          continue;
        }
        dispatch(
          updateDiscoveredMemoryInfo({
            address: memory.address,
            title: info.title,
            info: toDiscoveredMemoryInfo(info),
          })
        );
      }

      if (requestSequence.current !== requestId) return;
      setStatus(failed ? "error" : "success");
    };

    sync().catch(() => {
      if (requestSequence.current === requestId) {
        syncedSignature.current = null;
        setStatus("error");
      }
    });

    return () => {
      requestSequence.current += 1;
    };
  }, [attempt, dispatch, signature]);

  return { status, reload };
};
