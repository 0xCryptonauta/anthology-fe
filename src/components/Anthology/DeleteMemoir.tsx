import { useState } from "react";
import "./style.css";
import { Modal } from "@src/components/Layout/Modal";
import { Address } from "@src/types/common";
import { MemoirInterface } from "@src/store/slices/anthologySlice";
import { useToast } from "../Layout/Toast";
import { isLocalAnthology } from "@src/utils/isLocalAnthology";
import { deleteMemoirAtIndexFromUserLocalAnthology } from "@src/store/slices/localAnthologySlice";
import { useAppDispatch } from "@src/store/utils/hooks";
import { writeAnthology } from "@src/contract-functions/anthologyFunctions";
import { removeOneFromMemoirs } from "@src/store/slices/anthologySlice";
import { useTranslation } from "@src/i18n/useTranslation";

interface DeleteMemoirProps {
  anthologyAddr: Address;
  index: number;
  memoir: MemoirInterface;
}

export const DeleteMemoir = ({
  anthologyAddr,
  index,
  memoir,
}: DeleteMemoirProps) => {
  const { t } = useTranslation();
  const [show, setShow] = useState(false);
  const handleClose = () => setShow(false);

  const { addToast } = useToast();
  const dispatch = useAppDispatch();

  const handleDelete = async ({
    anthologyAddr,
    index,
  }: {
    anthologyAddr: Address;
    index: number;
  }) => {
    if (isLocalAnthology(anthologyAddr)) {
      try {
        dispatch(
          deleteMemoirAtIndexFromUserLocalAnthology({
            contract: anthologyAddr,
            index,
          })
        );
        addToast({
          title: t("delete.deleted"),
          content: memoir.title,
          variant: "success",
        });
      } catch (error) {
        console.log("Error deleting memoir from local anthology:", error);
        addToast({
          title: t("delete.errorTitle"),
          content: t("delete.errorTitle"),
          variant: "danger",
        });
      }
    } else {
      try {
        const txHash = await writeAnthology(anthologyAddr, "deleteMemoir", [
          index,
        ]);
        console.log("Deleting TxHash:", txHash);
        dispatch(
          removeOneFromMemoirs({
            contract: anthologyAddr,
            memoirIndex: index,
          })
        );
        if (txHash) {
          addToast({
            title: t("delete.deleted"),
            content: "TxHash: " + txHash,
            variant: "danger",
          });
        }
      } catch (error) {
        console.error("Error deleting memoir:", error);
        addToast({
          title: t("delete.errorTitle"),
          content: t("delete.errorTitle"),
          variant: "danger",
        });
      }
    }
  };

  return (
    <Modal
      placement="bottom"
      show={show}
      onHide={handleClose}
      trigger={
        <button
          type="button"
          className="icon-button"
          title={t("memoir.deleteTitle")}
          aria-label={t("memoir.deleteTitle")}
          style={{ fontSize: "1rem" }}
          onClick={() => setShow(true)}
        >
          <img
            src="/icons/delete-icon.svg"
            alt=""
            style={{ width: "18px", height: "18px", display: "block" }}
          />
        </button>
      }
    >
      {show && (
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            marginTop: "10px",
          }}
        >
          <span style={{ fontSize: "16px", fontWeight: "bold" }}>
            {t("delete.confirmTitle")}
          </span>
          <br />
          <div
            style={{
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              minWidth: "250px",
              border: "1px solid var(--modal-border)",
              borderRadius: "7px",
              padding: "5px",
              margin: "10px 0px",
            }}
          >
            <span style={{ fontWeight: "bold", textAlign: "center" }}>
              {memoir.title}
            </span>

            <span
              style={{
                whiteSpace: "normal",
                wordBreak: "break-all",
                overflowWrap: "break-word",
                margin: "15px",
              }}
            >
              {memoir.content}
            </span>
          </div>

          <br />

          <button
            style={{
              backgroundColor: "var(--modal-danger-fill)",
              color: "#fff",
              border: "none",
            }}
            onClick={() => {
              handleDelete({ anthologyAddr, index });
              handleClose();
            }}
          >
            {t("delete.yesDelete")}
          </button>
          <span style={{ fontSize: "12px", color: "var(--modal-danger)" }}>
            {t("delete.cannotUndo")}
          </span>
        </div>
      )}
    </Modal>
  );
};
