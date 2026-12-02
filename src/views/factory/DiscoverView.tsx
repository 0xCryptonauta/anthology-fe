import { useEffect, useMemo } from "react";
import { DiscoverContractsDirectory } from "@src/components/Factory/DiscoverContractsDirectory";
import { AddToDiscover } from "@src/components/Layout/AddToDiscover";
import { useSyncDiscoveredContracts } from "@src/hooks/useSyncDiscoveredContracts";
import { useAppDispatch, useAppSelector } from "@store/utils/hooks";
import { removeDiscoveredUser } from "@store/slices/factorySlice";
import { sameAddress } from "@src/utils/discover";
import { useConnection } from "wagmi";
import { useTranslation } from "@src/i18n/useTranslation";

export const DiscoverView = () => {
  const { t } = useTranslation();
  const dispatch = useAppDispatch();
  const { address: connectedAddress } = useConnection();
  const discoverCurated = useAppSelector(
    (state) => state.factory.discoverCurated ?? false
  );
  const users = useAppSelector((state) => state.factory.users);
  const curatedUsers = useMemo(
    () => (discoverCurated ? users : []),
    [discoverCurated, users]
  );
  const { status: contractsStatus, reload: reloadContracts } =
    useSyncDiscoveredContracts(curatedUsers);

  useEffect(() => {
    if (
      connectedAddress &&
      curatedUsers.some((user) => sameAddress(user, connectedAddress))
    ) {
      dispatch(removeDiscoveredUser(connectedAddress));
    }
  }, [connectedAddress, curatedUsers, dispatch]);

  const loading =
    curatedUsers.length > 0 &&
    (contractsStatus === "idle" || contractsStatus === "loading");
  const failed = contractsStatus === "error";
  const hasCachedUsers = curatedUsers.length > 0;
  const showDirectory = hasCachedUsers || (!loading && !failed);

  const retry = () => {
    reloadContracts();
  };

  if (!discoverCurated) {
    return (
      <div style={{ padding: "20px", color: "white" }}>
        <span role="status">{t("common.loading")}</span>
      </div>
    );
  }

  return (
    <div
      style={{
        display: "flex",
        flexDirection: "column",
        justifyContent: "space-evenly",
        alignItems: "center",
        padding: "20px",
        maxWidth: "600px",
        margin: "0 auto",
      }}
    >
      <AddToDiscover />

      {loading && !failed && (
        <span role="status">{t("common.loading")}</span>
      )}

      {failed && (
        <div
          role="alert"
          style={{
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            gap: "8px",
            color: "#fecaca",
            textAlign: "center",
          }}
        >
          <span>{t("discover.loadFailed")}</span>
          <span>{t("discover.loadFailedDesc")}</span>
          <button
            type="button"
            onClick={retry}
            style={{
              minHeight: "44px",
              padding: "8px 16px",
              borderRadius: "8px",
              border: "1px solid #fecaca",
              background: "transparent",
              color: "white",
              cursor: "pointer",
            }}
          >
            {t("common.retry")}
          </button>
        </div>
      )}

      {showDirectory && <DiscoverContractsDirectory />}
    </div>
  );
};
