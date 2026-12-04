import { useAppDispatch, useAppSelector } from "@store/utils/hooks";
import { shortenAddress } from "@src/utils/shortenAddress";
import { useConnection, useDisconnect } from "wagmi";
import { useEffect } from "react";
import { resetUserStore, updateUserAddr } from "@src/store/slices/userSlice";
import { WalletOptions } from "./WalletOptions";
import { useToast } from "@src/components/Layout/Toast";
import { useTranslation } from "@src/i18n/useTranslation";

export const WalletConnector = () => {
  const { t } = useTranslation();
  const { userAddr } = useAppSelector((state) => state.user);
  const dispatch = useAppDispatch();
  const { addToast } = useToast();
  const disconnectMutation = useDisconnect({
    mutation: {
      onSuccess: () => {
        console.log("Disconnected successfully");
        dispatch(resetUserStore());
      },
      onError: () => {
        addToast({
          title: t("wallet.disconnectFailed"),
          content: t("wallet.disconnectFailedDesc"),
          variant: "danger",
          delay: 3000,
        });
      },
    },
  });

  const { address, isConnected, connector } = useConnection();

  const handleDisconnect = () => {
    disconnectMutation.mutate();
  };

  useEffect(() => {
    if (isConnected && address && address !== userAddr) {
      dispatch(updateUserAddr(address));
      console.log("User address updated:", address);
    }
  }, [userAddr, address, isConnected, dispatch]);

  return isConnected ? (
    <div
      style={{
        display: "flex",
        alignItems: "center",
        //border: "1px solid white",
        width: "fit-content",
        padding: "3px",
        borderRadius: "7px",
        margin: "5px",
        color: "white",
      }}
    >
      <span style={{ margin: "0px 10px" }}>{shortenAddress(userAddr)}</span>
      <img
        //src={"./icons/WalletConnectIcon.svg"}
        src={
          connector?.icon ? connector?.icon : "/icons/WalletConnectIcon.svg"
        }
        alt={connector?.name + " icon"}
        width={25}
        height={25}
        style={{ margin: "0px 5px", width: "25px", height: "25px" }}
      ></img>
      <button
        type="button"
        className="icon-button"
        title={t("wallet.disconnect")}
        aria-label={t("wallet.disconnect")}
        style={{ marginLeft: "5px", margin: "0px 5px" }}
        onClick={() => handleDisconnect()}
      >
        <svg
          width="18"
          height="18"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
          <polyline points="16 17 21 12 16 7" />
          <line x1="21" y1="12" x2="9" y2="12" />
        </svg>
      </button>
    </div>
  ) : (
    <div
      style={{
        display: "flex",
        //border: "1px solid white",
        width: "fit-content",

        padding: "3px",
        borderRadius: "7px",
        //margin: "5px",
      }}
    >
      <div style={{ display: "flex", alignItems: "center" }}>
        <WalletOptions />
      </div>
    </div>
  );
};
