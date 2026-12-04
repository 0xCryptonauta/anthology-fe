import { useId, useState } from "react";
import { useAppDispatch, useAppSelector } from "@src/store/utils/hooks";
import { deleteConnectionGroup } from "@src/store/slices/localAnthologySlice";
import type { ConnectionGroup } from "@src/utils/groupConnections";
import { formatContactName } from "@src/utils/connectDisplay";
import { UserConnectedMemory } from "./UserConnectedMemory";
import { useTranslation } from "@src/i18n/useTranslation";
import { useToast } from "../Layout/Toast";
import { Modal } from "../Layout/Modal";

export const ConnectContactSection = ({
  group,
  hasDuplicateNametag,
}: {
  group: ConnectionGroup;
  hasDuplicateNametag: boolean;
}) => {
  const { t } = useTranslation();
  const dispatch = useAppDispatch();
  const { addToast } = useToast();
  const categoryBackgroundsEnabled = useAppSelector(
    (state) => state.dapp.categoryBackgroundsEnabled
  );
  const [expanded, setExpanded] = useState(false);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const contentId = useId();

  const displayName = formatContactName(
    group.nametag,
    group.deviceId,
    hasDuplicateNametag
  );
  const date = new Date(group.lastConnectedAt).toLocaleDateString();
  const anthologyCount =
    group.anthologies.length === 1
      ? t("connect.anthologyCountOne")
      : t("connect.anthologyCount", { count: group.anthologies.length });

  const deleteDescription =
    group.anthologies.length === 1
      ? t("connect.deleteConnectionDescOne", { name: displayName })
      : t("connect.deleteConnectionDesc", {
          count: group.anthologies.length,
          name: displayName,
        });
  const deletedDescription =
    group.anthologies.length === 1
      ? t("connect.connectionDeletedDescOne")
      : t("connect.connectionDeletedDesc", {
          count: group.anthologies.length,
        });

  const handleDeleteConnection = () => {
    setConfirmOpen(false);
    dispatch(deleteConnectionGroup({ deviceId: group.deviceId }));
    addToast({
      title: t("connect.connectionDeleted"),
      content: deletedDescription,
      variant: "success",
      delay: 5000,
    });
  };

  return (
    <section
      className={`w-full rounded-xl border border-sky-500/40 p-4 text-zinc-100 shadow-[0_0_15px_rgba(14,165,233,0.15)] ${
        categoryBackgroundsEnabled
          ? "bg-overlay bg-nested-triangles text-shadow-dark"
          : "bg-[#161b22]"
      }`}
    >
      <div className="flex items-start justify-between gap-2">
        <h2 className="m-0 min-w-0 text-xl font-semibold">
          <button
            type="button"
            className="text-hover"
            aria-expanded={expanded}
            aria-controls={contentId}
            onClick={() => setExpanded((value) => !value)}
            style={{
              background: "none",
              border: "none",
              padding: 0,
              cursor: "pointer",
              font: "inherit",
              textAlign: "left",
            }}
          >
            <span translate="no">{displayName}</span>{" "}
            <span aria-hidden="true" className="text-sm text-zinc-400">
              {expanded ? "▾" : "▸"}
            </span>
          </button>
        </h2>

        <button
          type="button"
          className="icon-button"
          title={t("connect.deleteConnection")}
          aria-label={t("connect.deleteConnection")}
          onClick={() => setConfirmOpen(true)}
          style={{ color: "#f87171", flexShrink: 0 }}
        >
          <svg
            width="20"
            height="20"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <polyline points="3 6 5 6 21 6" />
            <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" />
            <line x1="10" y1="11" x2="10" y2="17" />
            <line x1="14" y1="11" x2="14" y2="17" />
          </svg>
        </button>
      </div>

      <p className="mt-1 text-sm text-zinc-400">
        {anthologyCount} · {t("connect.lastConnected", { date })}
      </p>

      <div id={contentId} hidden={!expanded}>
        <UserConnectedMemory anthologies={group.anthologies} />
      </div>

      <Modal
        show={confirmOpen}
        onHide={() => setConfirmOpen(false)}
        dialogLabel={t("connect.deleteConnectionTitle")}
        maxWidth="340px"
        contentPadding="18px"
      >
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            gap: "10px",
            textAlign: "center",
          }}
        >
          <h2 style={{ margin: 0, fontSize: "20px", fontWeight: 700 }}>
            {t("connect.deleteConnectionTitle")}
          </h2>
          <p style={{ margin: 0, lineHeight: 1.5 }}>{deleteDescription}</p>
          <div
            style={{
              display: "flex",
              gap: "10px",
              justifyContent: "center",
              marginTop: "4px",
            }}
          >
            <button
              type="button"
              onClick={() => setConfirmOpen(false)}
              style={{
                flex: 1,
                minHeight: "40px",
                padding: "8px 14px",
                borderRadius: "8px",
                border: "1px solid var(--modal-control-border)",
                backgroundColor: "var(--modal-control)",
                color: "var(--modal-text)",
                fontSize: "14px",
                fontWeight: 600,
                cursor: "pointer",
              }}
            >
              {t("common.cancel")}
            </button>
            <button
              type="button"
              onClick={handleDeleteConnection}
              style={{
                flex: 1,
                minHeight: "40px",
                padding: "8px 14px",
                borderRadius: "8px",
                border: "none",
                backgroundColor: "var(--modal-danger-fill)",
                color: "white",
                fontSize: "14px",
                fontWeight: 600,
                cursor: "pointer",
              }}
            >
              {t("connect.deleteConnectionConfirm")}
            </button>
          </div>
        </div>
      </Modal>
    </section>
  );
};
