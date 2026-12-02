import { useEffect } from "react";
import { useConnection } from "wagmi";
import { useAppDispatch, useAppSelector } from "@store/utils/hooks";
import { removeDiscoveredUser } from "@store/slices/factorySlice";
import { findOwnDiscoverEntry } from "@src/utils/discover";

/**
 * A connected wallet must never remain in the curated Discover list. The
 * entry can arrive from a pre-change import or from an address typed while
 * disconnected, so prune it at the root rather than only on the Discover
 * route. Public Memory's contract cache is deliberately left untouched.
 */
export const usePruneOwnDiscoverEntry = () => {
  const dispatch = useAppDispatch();
  const { address } = useConnection();
  const discoverCurated = useAppSelector(
    (state) => state.factory.discoverCurated ?? false
  );
  const users = useAppSelector((state) => state.factory.users);

  useEffect(() => {
    if (!discoverCurated) return;
    const ownEntry = findOwnDiscoverEntry(users, address);
    if (ownEntry) dispatch(removeDiscoveredUser(ownEntry));
  }, [address, discoverCurated, dispatch, users]);
};
