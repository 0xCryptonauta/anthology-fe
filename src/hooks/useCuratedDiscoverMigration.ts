import { useEffect } from "react";
import { useAppDispatch, useAppSelector } from "@store/utils/hooks";
import { migrateToCuratedDiscover } from "@store/slices/factorySlice";

/**
 * Old persisted stores used `factory.users` as the full factory directory.
 * `autoMergeLevel1` replaces the slice wholesale, so `discoverCurated` is
 * undefined there. Clear that cache once; new installs start at `true`.
 */
export const useCuratedDiscoverMigration = () => {
  const dispatch = useAppDispatch();
  const discoverCurated = useAppSelector(
    (state) => state.factory.discoverCurated ?? false
  );

  useEffect(() => {
    if (!discoverCurated) dispatch(migrateToCuratedDiscover());
  }, [discoverCurated, dispatch]);
};
