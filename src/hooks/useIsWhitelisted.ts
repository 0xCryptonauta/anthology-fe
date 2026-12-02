import { useEffect, useState } from "react";
import { isAddress } from "viem";
import { useAppSelector } from "@store/utils/hooks";
import { readFactory } from "@src/contract-functions/factoryFunctions";
import { sameAddress } from "@src/utils/discover";
import type { Address } from "@src/types/common";

export const useIsWhitelisted = (userAddr: Address): boolean | null => {
  const { owner, whitelistEnabled } = useAppSelector(
    (state) => state.factory
  );
  const [isWhitelisted, setIsWhitelisted] = useState<boolean | null>(null);

  useEffect(() => {
    setIsWhitelisted(null);

    if (!isAddress(userAddr)) return;
    if (!whitelistEnabled || sameAddress(owner, userAddr)) {
      setIsWhitelisted(true);
      return;
    }

    let cancelled = false;

    readFactory<boolean>("isWhitelisted", [userAddr])
      .then((result) => {
        if (cancelled) return;
        setIsWhitelisted(result === undefined ? null : result);
      })
      .catch(() => {
        if (!cancelled) setIsWhitelisted(null);
      });

    return () => {
      cancelled = true;
    };
  }, [owner, userAddr, whitelistEnabled]);

  return isWhitelisted;
};
