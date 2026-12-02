import { updateFactoryRpc } from "@src/store/slices/dappSlice";
import { useAppDispatch, useAppSelector } from "@src/store/utils/hooks";
import { isValidRpc } from "@src/utils/isValidRpc";
import { useState } from "react";
import { useToast } from "./Toast";
import { useConnection } from "wagmi";
import { Modal } from "./Modal";
import { useTranslation } from "@src/i18n/useTranslation";

export const NetworkSettings = () => {
  const { t } = useTranslation();
  const { factoryRpc } = useAppSelector((state) => state.dapp);

  const { isConnected } = useConnection();

  const { addToast } = useToast();

  const dispatch = useAppDispatch();

  const [newFactoryRpc, setNewFactoryRpc] = useState(factoryRpc);

  const [show, setShow] = useState(false);
  const handleClose = () => setShow(false);

  const handleRpcChange = async () => {
    const isValid = await isValidRpc(newFactoryRpc);

    if (isValid && factoryRpc !== newFactoryRpc) {
      dispatch(updateFactoryRpc(newFactoryRpc));
      console.log("New RPC Added");

      if (newFactoryRpc === "") {
        addToast({
          title: t("network.changed"),
          content: t("network.defaultRpc"),
          variant: "success",
          delay: 5000,
        });
      } else {
        addToast({
          title: t("network.changed"),
          content: `${newFactoryRpc}`,
          variant: "success",
          delay: 5000,
        });
      }
      handleClose();
    } else {
      addToast({
        title: t("network.errorTitle"),
        content: t("network.errorDesc"),
        variant: "danger",
        delay: 5000,
      });
    }
  };

  return (
    <Modal
      placement="bottom"
      show={show}
      onHide={handleClose}
      trigger={
        isConnected ? (
          <button
            type="button"
            style={{
              cursor: "pointer",
              border: "1px solid #ccc",
              padding: "10px 16px",
              borderRadius: "8px",
              display: "inline-block",
              fontSize: "14px",
              fontWeight: "bold",
              backgroundColor: "#f7fafc",
              color: "#2b6cb0",
            }}
            onClick={() => setShow(true)}
          >
            {t("network.trigger")}
          </button>
        ) : (
          <></>
        )
      }
    >
      <div
        style={{
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "space-around",
          //border: "1px solid white",
          color: "var(--modal-text)",
          width: "fit-content",
          padding: "7px",
          borderRadius: "7px",
          margin: "5px",
          height: "100%",
        }}
      >
        <div
          style={{
            display: "flex",
            alignItems: "center",
            flexDirection: "column",
          }}
        >
          <span style={{ marginBottom: "10px", color: "var(--modal-text)" }}>
            {t("network.setRpc")}
          </span>
          <textarea
            value={newFactoryRpc}
            placeholder="https://..."
            style={{
              height: "120px",
              minHeight: "120px",
              maxHeight: "150px",
              backgroundColor: "var(--modal-control)",
              color: "var(--modal-text)",
              border: "1px solid var(--modal-control-border)",
              borderRadius: "5px",
              width: "220px",
              padding: "8px",
              textAlign: "center",
              alignContent: "center",
            }}
            maxLength={255}
            onChange={(event) => {
              setNewFactoryRpc(event.target.value);
            }}
          ></textarea>
        </div>
        <button
          style={{
            margin: "10px 0px",
            cursor: "pointer",
            backgroundColor: "var(--modal-control)",
            border: "1px solid var(--modal-control-border)",
            color: "var(--modal-text)",
            borderRadius: "8px",
            padding: "8px 14px",
          }}
          onClick={async () => {
            handleRpcChange();
          }}
        >
          {t("network.updateRpc")} 🔄
        </button>
      </div>
    </Modal>
  );
};
