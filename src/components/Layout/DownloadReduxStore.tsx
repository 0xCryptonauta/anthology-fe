import { useAppDispatch, useAppSelector } from "@src/store/utils/hooks";
import { useToast } from "./Toast";
import {
  cloneElement,
  useState,
  useMemo,
  type MouseEvent as ReactMouseEvent,
  type ReactElement,
} from "react";
import { downloadObjAsJson } from "@src/utils/downloadObjAsJson";
import { buildDiscoveriesPayload } from "@src/utils/discover";
import { useConnection } from "wagmi";
import { Modal } from "./Modal";
import { SelectAnthologiesForDownload } from "@components/Factory/SelectAnthologiesForDownload";
import { Address, MemoirContent } from "@src/types/common";
import { LOCAL_USER_ADDR, DEFAULT_SKIN } from "@src/utils/constants";
import { localAnthologyState } from "@src/store/slices/localAnthologySlice";
import { useTranslation } from "@src/i18n/useTranslation";
import {
  filterShareableAddresses,
  getOwnLocalAddresses,
} from "@src/utils/localMemoryPayload";
import type {
  LoadedJson,
  LocalMemoryPayload,
} from "@src/utils/validateJsonContentType";
import { QrStreamSharePanel } from "@components/Connect/QrStreamSharePanel";
import { PassphraseControl } from "./PassphraseControl";
import { settingsActionButtonStyle } from "./settingsStyles";
import { setJsonPassphrase } from "@src/store/slices/connectSlice";

const filterLocalByAddresses = (
  local: localAnthologyState,
  selected: Set<string>
): LocalMemoryPayload => {
  const localContracts = local.userContracts?.[LOCAL_USER_ADDR] || [];
  const filteredContracts = localContracts.filter((addr: Address) => selected.has(addr));

  const result: LocalMemoryPayload = {
    users: filteredContracts.length > 0 ? [LOCAL_USER_ADDR] : [],
    userContracts: { [LOCAL_USER_ADDR]: filteredContracts },
    contractsTitles: {},
    anthologies: {},
    defaultSkin: {},
  };

  for (const addr of filteredContracts) {
    result.contractsTitles[addr] = local.contractsTitles[addr] || "";
    result.anthologies[addr] = local.anthologies[addr] || [];
    result.defaultSkin[addr] = local.defaultSkin[addr] || DEFAULT_SKIN;
  }

  return result;
};

interface DownloadReduxStoreProps {
  mode?: "download" | "share";
  trigger?: ReactElement;
}

export const DownloadReduxStore = ({
  mode = "download",
  trigger,
}: DownloadReduxStoreProps = {}) => {
  const { t } = useTranslation();
  const dispatch = useAppDispatch();
  const memories = useAppSelector(
    (state) => state.discoveredMemories.memories
  );
  const localAnthology = useAppSelector((state) => state.localAnthology);
  const jsonPassphrase = useAppSelector(
    (state) => state.connect.jsonPassphrase ?? ""
  );
  const { addToast } = useToast();
  const { address, isConnected } = useConnection();
  const discoveries = useMemo(
    () => buildDiscoveriesPayload(memories, address),
    [address, memories]
  );

  const [addDiscovery, setAddDiscovery] = useState(false);
  // Share via QR starts with no scope selected: the user must choose
  // Complete Memory or Custom Selection before the action is enabled.
  const [addLocal, setAddLocal] = useState(false);
  const [addCustomSelection, setAddCustomSelection] = useState(false);
  const [addNewFileName, setAddNewFileName] = useState(false);
  const [newFileName, setNewFileName] = useState("");
  const [downloading, setDownloading] = useState(false);

  const [show, setShow] = useState(false);
  const [selectionScreen, setSelectionScreen] = useState(false);
  const [sharePayload, setSharePayload] = useState<{
    payload: LoadedJson;
    filename: string;
  } | null>(null);

  const receivedFrom = localAnthology.receivedFrom ?? {};
  const ownAddresses = useMemo(
    () => getOwnLocalAddresses(localAnthology),
    [localAnthology]
  );

  const handleClose = () => {
    if (downloading) return;
    setShow(false);
    setSharePayload(null);
    setSelectionScreen(false);
    setAddDiscovery(false);
    setAddLocal(false);
    setAddCustomSelection(false);
    setAddNewFileName(false);
    setNewFileName("");
  };

  const localUserTitles: MemoirContent[] = useMemo(
    () =>
      ownAddresses.map((addr, i) => ({
        address: addr,
        title: localAnthology.contractsTitles[addr] || "",
        originalIndex: i,
      })),
    [ownAddresses, localAnthology.contractsTitles]
  );

  const openShare = (selected?: Set<string>) => {
    if (addNewFileName && newFileName.trim() === "") {
      addToast({
        title: t("settings.fileNameRequired"),
        content: t("settings.fileNameRequiredDesc"),
        variant: "info",
      });
      return;
    }

    const filename =
      (addNewFileName ? newFileName : "local_anthology") + "_share.json";

    if (!selected && !addLocal) return;

    const selectedAddresses = (selected
      ? [...selected]
      : ownAddresses) as Address[];
    const { shareable, skipped } = filterShareableAddresses(
      selectedAddresses,
      receivedFrom
    );

    if (skipped > 0) {
      addToast({
        title: t("connect.shareSkippedConnected", { count: skipped }),
        content: t("connect.shareSkippedConnectedDesc"),
        variant: "info",
        delay: 5000,
      });
    }

    if (shareable.length === 0) {
      addToast({
        title: t("connect.shareOnlyConnected"),
        content: t("connect.shareOnlyConnectedDesc"),
        variant: "info",
        delay: 5000,
      });
      return;
    }

    setSharePayload({
      payload: {
        localMemory: filterLocalByAddresses(
          localAnthology,
          new Set(shareable)
        ),
      },
      filename,
    });
    setSelectionScreen(false);
  };

  const handleShareClick = () => {
    if (addCustomSelection) {
      setSelectionScreen(true);
      return;
    }
    openShare();
  };

  const downloadUserSelection = async () => {
    if (downloading) return;

    if (addNewFileName && newFileName.trim() === "") {
      addToast({
        title: t("settings.fileNameRequired"),
        content: t("settings.fileNameRequiredDesc"),
        variant: "info",
      });
      return;
    }
    if (!addDiscovery && !addLocal && !addCustomSelection) {
      addToast({
        title: t("settings.noOptionsSelected"),
        content: t("settings.selectOneDownload"),
        variant: "info",
      });
      return;
    }

    if (addCustomSelection) {
      setSelectionScreen(true);
      return;
    }

    let dataToDownload = {};

    if (addDiscovery) {
      dataToDownload = {
        ...dataToDownload,
        discoveries,
      };
    }
    if (addLocal) {
      dataToDownload = {
        ...dataToDownload,
        localMemory: filterLocalByAddresses(
          localAnthology,
          new Set(ownAddresses)
        ),
      };
    }

    let fileName = "";
    fileName += addDiscovery ? "discovery" : "";
    fileName += addLocal && addDiscovery ? "_&_" : "";
    fileName += addLocal ? "local_anthology" : "";

    setDownloading(true);
    try {
      await downloadObjAsJson(
        dataToDownload,
        addNewFileName ? newFileName : fileName,
        jsonPassphrase.trim() || undefined
      );
    } catch (error) {
      console.error("JSON download failed:", error);
      addToast({
        title: t("settings.downloadFailed"),
        content: t("settings.downloadFailedDesc"),
        variant: "danger",
        delay: 5000,
      });
    } finally {
      setDownloading(false);
    }
  };

  const handleCustomDownload = async (selected: Set<string>) => {
    if (downloading) return;

    let dataToDownload = {};

    if (addDiscovery) {
      dataToDownload = {
        ...dataToDownload,
        discoveries,
      };
    }

    const filteredLocal = filterLocalByAddresses(localAnthology, selected);
    dataToDownload = {
      ...dataToDownload,
      localMemory: filteredLocal,
    };

    let fileName = "";
    fileName += addDiscovery ? "discovery" : "";
    fileName += addDiscovery && selected.size > 0 ? "_&_" : "";
    fileName += selected.size > 0 ? "local_anthology" : "";

    setDownloading(true);
    try {
      await downloadObjAsJson(
        dataToDownload,
        addNewFileName ? newFileName : fileName,
        jsonPassphrase.trim() || undefined
      );
      setSelectionScreen(false);
    } catch (error) {
      console.error("JSON download failed:", error);
      addToast({
        title: t("settings.downloadFailed"),
        content: t("settings.downloadFailedDesc"),
        variant: "danger",
        delay: 5000,
      });
    } finally {
      setDownloading(false);
    }
  };

  const defaultTrigger = (
    <button
      type="button"
      style={settingsActionButtonStyle}
      onClick={() => setShow(true)}
    >
      {t("settings.download")}
    </button>
  );

  const triggerElement = trigger
    ? cloneElement(trigger, {
        onClick: (event: ReactMouseEvent) => {
          trigger.props.onClick?.(event);
          setShow(true);
        },
      })
    : defaultTrigger;

  return (
    <Modal
      placement="bottom"
      show={show}
      onHide={handleClose}
      height={sharePayload ? "min(800px, calc(100dvh - 52px))" : "90dvh"}
      scrollable
      trigger={triggerElement}
    >
      <div
        style={{
          width: "100%",
          maxWidth: "340px",
          //margin: "10px auto",
          //padding: "25px 30px",
          borderRadius: "16px",
          backgroundColor: "transparent",
          fontFamily: `"Inter", -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", sans-serif`,
          color: "var(--modal-text)",
        }}
      >
        {sharePayload ? (
          <div
            style={{
              padding: "20px 16px",
              display: "flex",
              justifyContent: "center",
            }}
          >
            <QrStreamSharePanel
              payload={sharePayload.payload}
              filename={sharePayload.filename}
              title={t("connect.shareGroupTitle")}
              onBack={() => setSharePayload(null)}
            />
          </div>
        ) : selectionScreen ? (
          mode === "share" ? (
            <SelectAnthologiesForDownload
              inline
              onHide={() => setSelectionScreen(false)}
              userTitles={localUserTitles}
              onShare={(selected) => openShare(selected)}
              transparentList
            />
          ) : (
            <SelectAnthologiesForDownload
              inline
              onHide={() => setSelectionScreen(false)}
              userTitles={localUserTitles}
              onDownload={handleCustomDownload}
            />
          )
        ) : (
          <>
            <h3 style={{ textAlign: "center", marginBottom: "20px" }}>
              {mode === "share"
                ? t("settings.shareCompleteMemory")
                : t("settings.localData")}
            </h3>

            <div style={{ display: "flex", flexDirection: "column", gap: "16px" }}>
              {isConnected && mode === "download" && (
                <label style={checkboxLabelStyle}>
                  <input
                    type="checkbox"
                    checked={addDiscovery}
                    onChange={() => setAddDiscovery(!addDiscovery)}
                    style={checkboxInputStyle}
                  />
                  <span>{t("settings.myDiscoveries")}</span>
                </label>
              )}

              <label
                style={{
                  ...checkboxLabelStyle,
                  paddingLeft: mode === "share" ? "10px" : 0,
                  opacity: addCustomSelection ? 0.5 : 1,
                  pointerEvents: addCustomSelection ? "none" : "auto",
                }}
              >
                <input
                  type="checkbox"
                  checked={addLocal}
                  onChange={() => {
                    setAddLocal(!addLocal);
                    if (!addLocal) setAddCustomSelection(false);
                  }}
                  style={checkboxInputStyle}
                />
                <span>{t("settings.localAnthologies")}</span>
              </label>

              <label
                style={{
                  ...checkboxLabelStyle,
                  paddingLeft: mode === "share" ? "10px" : 0,
                  opacity: addLocal ? 0.5 : 1,
                  pointerEvents: addLocal ? "none" : "auto",
                }}
              >
                <input
                  type="checkbox"
                  checked={addCustomSelection}
                  onChange={() => {
                    setAddCustomSelection(!addCustomSelection);
                    if (!addCustomSelection) setAddLocal(false);
                  }}
                  style={checkboxInputStyle}
                />
                <span>{t("settings.customSelection")}</span>
              </label>

              {mode === "download" && (
                <>
                  <label style={checkboxLabelStyle}>
                    <input
                      type="checkbox"
                      checked={addNewFileName}
                      onChange={() => setAddNewFileName(!addNewFileName)}
                      style={checkboxInputStyle}
                    />
                    <span>{t("settings.customFileName")}</span>
                  </label>

                  {addNewFileName && (
                    <input
                      type="text"
                      placeholder={t("settings.enterFileName")}
                      value={newFileName}
                      onChange={(e) => setNewFileName(e.target.value)}
                      style={{
                        padding: "10px 5px",
                        borderRadius: "8px",
                        border: "1px solid var(--modal-control-border)",
                        backgroundColor: "var(--modal-control)",
                        color: "var(--modal-text)",
                        fontSize: "14px",
                        outline: "none",
                        transition: "border-color 0.2s",
                      }}
                    />
                  )}
                </>
              )}

              {mode === "download" && (
                <>
                  <PassphraseControl
                    passphrase={jsonPassphrase}
                    onPassphraseChange={(value) =>
                      dispatch(setJsonPassphrase(value))
                    }
                    hint={t("settings.jsonPassphraseHint")}
                    disabled={downloading}
                  />
                  <button
                    type="button"
                    onClick={downloadUserSelection}
                    disabled={downloading}
                    style={{
                      marginTop: "20px",
                      backgroundColor: "var(--modal-accent)",
                      color: "var(--modal-accent-ink)",
                      fontWeight: "500",
                      fontSize: "15px",
                      padding: "12px",
                      borderRadius: "8px",
                      border: "none",
                      cursor: downloading ? "wait" : "pointer",
                      opacity: downloading ? 0.6 : 1,
                      transition: "background-color 0.2s",
                    }}
                    onMouseOver={(e) =>
                      (e.currentTarget.style.backgroundColor = "#06b6d4")
                    }
                    onMouseOut={(e) =>
                      (e.currentTarget.style.backgroundColor =
                        "var(--modal-accent)")
                    }
                    onFocus={(e) =>
                      (e.currentTarget.style.backgroundColor = "#06b6d4")
                    }
                    onBlur={(e) =>
                      (e.currentTarget.style.backgroundColor =
                        "var(--modal-accent)")
                    }
                  >
                    {downloading
                      ? t("settings.preparingDownload")
                      : addCustomSelection
                      ? t("settings.selectAnthologies")
                      : t("settings.download")}
                  </button>
                </>
              )}

              {mode === "share" && (
                <button
                  type="button"
                  onClick={handleShareClick}
                  disabled={!addLocal && !addCustomSelection}
                  style={{
                    marginTop: "20px",
                    backgroundColor: "var(--modal-accent)",
                    color: "var(--modal-accent-ink)",
                    fontWeight: "500",
                    fontSize: "15px",
                    padding: "12px",
                    borderRadius: "8px",
                    border: "none",
                    cursor:
                      !addLocal && !addCustomSelection
                        ? "not-allowed"
                        : "pointer",
                    opacity: !addLocal && !addCustomSelection ? 0.5 : 1,
                  }}
                >
                  {addCustomSelection
                    ? t("settings.selectAnthologies")
                    : t("settings.shareViaQr")}
                </button>
              )}
            </div>
          </>
        )}
      </div>
    </Modal>
  );
};

const checkboxLabelStyle: React.CSSProperties = {
  display: "flex",
  alignItems: "center",
  gap: "10px",
  fontSize: "15px",
  cursor: "pointer",
};

const checkboxInputStyle: React.CSSProperties = {
  width: "18px",
  height: "18px",
  accentColor: "var(--modal-accent)",
  cursor: "pointer",
};
