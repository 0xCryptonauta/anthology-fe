import { useEffect } from "react";
import {
  updateFactoryBasicInfo,
  updateWhitelistedUsers,
} from "@store/slices/factorySlice";
import { readFactory } from "@src/contract-functions/factoryFunctions";
import { fetchFactoryInfo } from "@src/contract-functions/fetchContractInfo";
import { useAppDispatch, useAppSelector } from "@src/store/utils/hooks";
import type { Address } from "@src/types/common";

export const useGetFactoryInfo = () => {
  const dispatch = useAppDispatch();
  const usersCP = useAppSelector((state) => state.factory.usersCP);

  useEffect(() => {
    let cancelled = false;

    const setupFactory = async () => {
      const contractInfo = await fetchFactoryInfo();
      if (!contractInfo || cancelled) return;

      dispatch(updateFactoryBasicInfo(contractInfo));

      if (contractInfo.whitelistEnabled) {
        const whitelistedUsers = await readFactory<Address[]>(
          "getWhitelistedUsers"
        );
        if (!cancelled && Array.isArray(whitelistedUsers)) {
          dispatch(updateWhitelistedUsers(whitelistedUsers));
        }
      }
    };

    setupFactory().catch(() => {
      // Offline or RPC failure: keep the persisted factory info.
    });

    return () => {
      cancelled = true;
    };
  }, [dispatch, usersCP]);
};
