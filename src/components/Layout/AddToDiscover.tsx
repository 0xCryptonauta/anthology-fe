import { useState } from "react";
import { useToast } from "@components/Layout/Toast";
import { useAppDispatch, useAppSelector } from "@store/utils/hooks";
import { isAddress } from "viem";
import { useConnection } from "wagmi";
import { addDiscoveredMemory } from "@src/store/slices/discoveredMemoriesSlice";
import { Address } from "@src/types/common";
import { fetchAnthologyInfo } from "@src/contract-functions/fetchContractInfo";
import { sameAddress } from "@src/utils/discover";
import QRScanner from "./QRScanner";
import { parseQrReturn } from "@src/utils/isQrReturnValid";
import { Modal } from "./Modal";
import { useTranslation } from "@src/i18n/useTranslation";

export const AddToDiscover = () => {
  const { t } = useTranslation();
  const [show, setShow] = useState(false);

  const dispatch = useAppDispatch();
  const memories = useAppSelector(
    (state) => state.discoveredMemories.memories
  );
  const { address: connectedAddress } = useConnection();

  const [addressToAdd, setAddressToAdd] = useState("");

  const handleClose = () => setShow(false);

  const { addToast } = useToast();
  const showToast = (
    title: string,
    content: string,
    variant?: "success" | "info"
  ) => addToast({ title, content, variant: variant ?? "info", delay: 3000 });

  const onScan = (qrReturn: string) => {
    const parsed = parseQrReturn(qrReturn);
    const trimmed = qrReturn.trim();
    const address = parsed?.address ?? (isAddress(trimmed) ? trimmed : null);
    const type = parsed?.type ?? (address ? "anthology" : null);

    if (!address || !type || !isAddress(address)) {
      return showToast(t("discover.invalidQr"), t("discover.invalidQrDesc"));
    }

    if (type === "user") {
      return showToast(
        t("discover.userDiscoveryUnavailable"),
        t("discover.userDiscoveryUnavailableDesc"),
        "info"
      );
    }

    setAddressToAdd(address);
  };

  const addDiscovery = async () => {
    if (!isAddress(addressToAdd)) {
      return addToast({
        title: t("discover.enterAddress"),
        content: t("discover.enterValid"),
        variant: "info",
        delay: 3000,
      });
    }

    const address = addressToAdd as Address;

    if (memories.some((memory) => sameAddress(memory.address, address))) {
      return showToast(
        t("discover.anthologyAlready"),
        t("discover.anthologyAlreadyDesc", { address }),
        "info"
      );
    }

    const info = await fetchAnthologyInfo(address);

    if (!info) {
      return showToast(
        t("discover.anthologyNotFound"),
        t("discover.anthologyNotFoundDesc", { address }),
        "info"
      );
    }

    if (connectedAddress && sameAddress(info.owner, connectedAddress)) {
      return showToast(
        t("discover.ownAnthology"),
        t("discover.ownAnthologyDesc"),
        "info"
      );
    }

    dispatch(
      addDiscoveredMemory({
        address,
        owner: info.owner,
        title: info.title,
        info: {
          memoirCount: info.currentMemoirCount,
          memoirsCP: info.memoirsCP,
          whitelistCP: info.whitelistCP,
          memoirBufferCP: info.memoirBufferCP,
        },
      })
    );

    showToast(
      t("discover.anthologyFound"),
      t("discover.anthologyFoundDesc", { address }),
      "success"
    );
    setAddressToAdd("");
    handleClose();
  };

  return (
    <>
      <Modal
        show={show}
        onHide={handleClose}
        trigger={
          <button
            type="button"
            className="addMemoirButton"
            aria-label={t("discover.title")}
            style={{ cursor: "pointer", background: "none", border: "none" }}
            onClick={() => setShow(true)}
          >
            🕵🏻‍♂️
          </button>
        }
      >
        <div
          style={{
            display: "flex",
            justifyContent: "center",
            alignItems: "center",
            position: "relative",
            width: "100%",
          }}
        >
          <div style={{ position: "absolute", right: 0, top: 1 }}>
            <QRScanner onScan={onScan} />
          </div>
          <span
            style={{
              fontSize: "20px",
              fontWeight: "600",
              marginBottom: "12px",
              display: "inline-block",
            }}
          >
            {t("discover.title")}
          </span>
        </div>

        <div style={{ marginBottom: "16px" }}>
          <div style={{ display: "flex", flexDirection: "column" }}>
            <input
              type="text"
              placeholder={t("discover.addrPlaceholder")}
              aria-label={t("discover.addrPlaceholder")}
              value={addressToAdd}
              onChange={(event) => setAddressToAdd(event.target.value)}
              autoComplete="new-password"
              style={{
                width: "100%",
                maxWidth: "300px",
                padding: "10px 14px",
                fontSize: "16px",
                border: "1px solid var(--modal-control-border)",
                borderRadius: "10px",
                outline: "none",
                backgroundColor: "var(--modal-control)",
                color: "var(--modal-text)",
                transition: "border-color 0.2s ease",
                boxShadow: "0 1px 2px rgba(0, 0, 0, 0.05)",
              }}
              onFocus={(e) =>
                (e.currentTarget.style.borderColor = "var(--modal-accent)")
              }
              onBlur={(e) =>
                (e.currentTarget.style.borderColor =
                  "var(--modal-control-border)")
              }
            />
          </div>
        </div>
        <div>
          <button
            type="button"
            style={{
              padding: "10px 20px",
              backgroundColor: "var(--modal-accent)",
              color: "var(--modal-accent-ink)",
              border: "none",
              borderRadius: "10px",
              fontSize: "16px",
              fontWeight: 600,
              cursor: "pointer",
              boxShadow: "0 2px 5px rgba(0,0,0,0.1)",
              transition: "background-color 0.2s ease, transform 0.1s ease",
            }}
            onClick={addDiscovery}
          >
            {t("common.add")}
          </button>
        </div>
      </Modal>
    </>
  );
};
