import { useState } from "react";
import { Modal } from "./Modal";
import { settingsActionButtonStyle } from "./settingsStyles";
import { loadJsonAsObj } from "@src/utils/loadJsonAsObj";
import {
  LoadedJson,
  validateJsonContentType,
} from "@src/utils/validateJsonContentType";
import { useAppDispatch, useAppSelector } from "@src/store/utils/hooks";
import { LOCAL_USER_ADDR, LOCAL_USER_PATH } from "@src/utils/constants";
import { Address, CurrentPaths } from "@src/types/common";
import type { SharedBy } from "@src/types/connect";
import { useNavigate } from "react-router-dom";
import { updateCurrentPath } from "@src/store/slices/userSlice";
import { markAnthologiesReceived } from "@src/store/slices/localAnthologySlice";
import {
  addDiscoveriesToMemory,
  addMemoryToMemory,
  addOneAnthologyToLocal,
  planImport,
} from "@src/utils/applyLoadedJson";
import { classifySharedBy } from "@src/utils/shareEnvelope";
import { useToast } from "./Toast";
import { useTranslation } from "@src/i18n/useTranslation";

export const LoadReduxStore = () => {
  const { t } = useTranslation();
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const localAnthology = useAppSelector((state) => state.localAnthology);
  const importContext = {
    existingOwn: localAnthology.userContracts?.[LOCAL_USER_ADDR] || [],
    receivedFrom: localAnthology.receivedFrom ?? {},
    existingLocal: Object.keys(localAnthology.anthologies) as Address[],
  };

  const { addToast } = useToast();

  const [show, setShow] = useState(false);
  const handleClose = () => setShow(false);

  const [isValidJson, setIsValidJson] = useState<boolean | undefined>(
    undefined
  );
  const [hasDiscovery, setHasDiscovery] = useState(false);
  const [hasLocal, setHasLocal] = useState(false);
  const [isOneAnthology, setIsOneAnthology] = useState(false);

  const [loadDiscoveries, setLoadDiscoveries] = useState(false);
  const [loadLocalMemory, setLoadLocalMemory] = useState(false);
  const [mergeExisting, setMergeExisting] = useState(false);

  const [loadedJsonState, setLoadedJsonState] = useState<LoadedJson>({});
  const [sharedBy, setSharedBy] = useState<SharedBy | null>(null);
  const [invalidSharedBy, setInvalidSharedBy] = useState(false);

  const importPlan = planImport(loadedJsonState, importContext);

  const handleJsonLoad = async () => {
    setIsValidJson(undefined);
    setHasDiscovery(false);
    setHasLocal(false);
    setIsOneAnthology(false);
    setLoadedJsonState({});
    setSharedBy(null);
    setInvalidSharedBy(false);
    setMergeExisting(false);

    let loadedState: LoadedJson;
    try {
      loadedState = await loadJsonAsObj<LoadedJson>();
    } catch (error) {
      if (error instanceof Error && error.message === "No file selected") {
        return;
      }
      addToast({
        title: t("load.fileError"),
        content: t("load.fileErrorDesc"),
        variant: "danger",
        delay: 5000,
      });
      return;
    }

    const {
      hasDiscovery: hasDiscoveryJson,
      hasLocal: hasLocalJson,
      isOneAnthology: isOneAnthologyJson,
    } = validateJsonContentType(loadedState);

    setHasDiscovery(hasDiscoveryJson);
    setHasLocal(hasLocalJson);
    setIsOneAnthology(isOneAnthologyJson);
    setLoadDiscoveries(hasDiscoveryJson);
    setLoadLocalMemory(hasLocalJson);

    if (hasDiscoveryJson || hasLocalJson || isOneAnthologyJson) {
      const sender = classifySharedBy(loadedState);

      setIsValidJson(true);
      setLoadedJsonState(loadedState);
      setSharedBy(sender.kind === "valid" ? sender.sharedBy : null);
      setInvalidSharedBy(sender.kind === "invalid");
    } else {
      setIsValidJson(false);
    }
  };

  return (
    <Modal
      show={show}
      onHide={handleClose}
      trigger={
        <button
          type="button"
          style={settingsActionButtonStyle}
          onClick={() => setShow(true)}
        >
          {t("settings.actionLoad")}
        </button>
      }
    >
      <div
        style={{
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          padding: "24px",
          fontFamily: "'Segoe UI', Tahoma, Geneva, Verdana, sans-serif",
          fontSize: "14px",
          color: "var(--modal-text)",
          width: "100%",
        }}
      >
        {isValidJson !== undefined && (
          <>
            {isValidJson ? (
              <div>
                <div
                  style={{
                    fontSize: "16px",
                    fontWeight: 600,
                    marginBottom: "16px",
                  }}
                >
                  {t("load.found")}
                </div>

                {hasDiscovery &&
                  (hasLocal ? (
                    <label
                      style={{
                        display: "flex",
                        alignItems: "center",
                        gap: "8px",
                        marginBottom: "8px",
                      }}
                    >
                      <input
                        type="checkbox"
                        name="discoveries"
                        checked={loadDiscoveries}
                        onChange={() => setLoadDiscoveries(!loadDiscoveries)}
                        style={{ transform: "scale(1.2)" }}
                      />
                      <span>{t("load.discoveries")}</span>
                    </label>
                  ) : (
                    <span style={{ fontSize: "16px" }}>- {t("load.discoveries")}</span>
                  ))}

                {hasLocal && hasDiscovery && <br />}

                {hasLocal &&
                  (hasDiscovery ? (
                    <label
                      style={{
                        display: "flex",
                        alignItems: "center",
                        gap: "8px",
                        marginBottom: "8px",
                      }}
                    >
                      <input
                        type="checkbox"
                        name="localMemory"
                        checked={loadLocalMemory}
                        onChange={() => setLoadLocalMemory(!loadLocalMemory)}
                        style={{ transform: "scale(1.2)" }}
                      />
                      <span>{t("load.localMemory")}</span>
                    </label>
                  ) : (
                    <span style={{ fontSize: "16px" }}>- {t("load.localMemory")}</span>
                  ))}

                {isOneAnthology && (
                  <div
                    style={{
                      color: "var(--modal-text-muted)",
                      fontSize: "16px",
                      marginTop: "8px",
                    }}
                  >
                    <span>{loadedJsonState.anthology?.title}</span>
                  </div>
                )}

                {importPlan.existingAddresses.length > 0 && (
                  <label
                    style={{
                      display: "flex",
                      alignItems: "center",
                      gap: "8px",
                      marginTop: "8px",
                      marginBottom: "8px",
                      fontSize: "14px",
                    }}
                  >
                    <input
                      type="checkbox"
                      name="mergeExisting"
                      checked={mergeExisting}
                      onChange={() => setMergeExisting(!mergeExisting)}
                      style={{ transform: "scale(1.2)" }}
                    />
                    <span>
                      {t("load.mergeExisting", {
                        count: importPlan.existingAddresses.length,
                      })}
                    </span>
                  </label>
                )}

                {sharedBy && (
                  <div
                    style={{
                      color: "var(--modal-text-muted)",
                      fontSize: "14px",
                      marginTop: "8px",
                    }}
                  >
                    {t("load.sharedByPrefix")}{" "}
                    <span translate="no">{sharedBy.nametag}</span>
                  </div>
                )}

                {invalidSharedBy && (
                  <div
                    role="alert"
                    style={{
                      color: "var(--modal-danger)",
                      fontSize: "14px",
                      marginTop: "8px",
                    }}
                  >
                    {t("load.invalidSharedBy")}
                  </div>
                )}
              </div>
            ) : (
              <button
                type="button"
                style={{
                  color: "var(--modal-danger)",
                  fontWeight: "500",
                  marginBottom: "16px",
                  cursor: "pointer",
                  background: "none",
                  border: "none",
                  padding: 0,
                }}
                onClick={() => setIsValidJson(undefined)}
              >
                {t("load.invalid")}
              </button>
            )}
          </>
        )}

        {isValidJson === undefined && (
          <div style={{ textAlign: "center" }}>
            <button
              style={{
                padding: "10px 20px",
                backgroundColor: "var(--modal-accent)",
                color: "var(--modal-accent-ink)",
                border: "none",
                borderRadius: "8px",
                cursor: "pointer",
                fontWeight: "500",
              }}
              onClick={handleJsonLoad}
            >
              {t("load.button")}
            </button>
            <div
              style={{
                color: "var(--modal-text-muted)",
                fontSize: "12px",
                marginTop: "8px",
              }}
            >
              {t("load.upload")}
            </div>
          </div>
        )}

        {isValidJson && (
          <div
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              marginTop: "24px",
              width: "100%",
            }}
          >
            <button
              type="button"
              style={{
                fontSize: "20px",
                cursor: "pointer",
                marginRight: "16px",
                background: "none",
                border: "none",
                padding: 0,
              }}
              onClick={() => setIsValidJson(undefined)}
              title={t("common.back")}
              aria-label={t("common.back")}
            >
              🔙
            </button>
            <button
              style={{
                padding: "10px 20px",
                backgroundColor: "var(--modal-accent)",
                color: "var(--modal-accent-ink)",
                border: "none",
                borderRadius: "8px",
                cursor: "pointer",
                fontWeight: "500",
              }}
              onClick={() => {
                if (invalidSharedBy) {
                  addToast({
                    title: t("load.invalidSharedBy"),
                    content: t("load.invalidSharedByDesc"),
                    variant: "danger",
                    delay: 5000,
                  });
                  return;
                }

                let importedAddresses: Address[] = [];
                const confirmed = mergeExisting
                  ? new Set(importPlan.existingAddresses)
                  : undefined;
                const context = { ...importContext, confirmed };

                if (isOneAnthology) {
                  if (
                    importPlan.existingAddresses.length > 0 &&
                    !mergeExisting
                  ) {
                    addToast({
                      title: t("load.alreadyInMemory"),
                      content: "",
                      variant: "info",
                      delay: 3000,
                    });
                    return;
                  }

                  importedAddresses = addOneAnthologyToLocal(
                    dispatch,
                    loadedJsonState,
                    context
                  );

                  if (sharedBy && importedAddresses.length > 0) {
                    dispatch(
                      markAnthologiesReceived({
                        addresses: importedAddresses,
                        deviceId: sharedBy.deviceId,
                        nametag: sharedBy.nametag,
                        receivedAt: Date.now(),
                      })
                    );
                  }

                  const newPath =
                    "contract/" + loadedJsonState.anthology?.contractAddr;
                  navigate("/");
                  dispatch(updateCurrentPath(newPath as CurrentPaths));
                  addToast({
                    title: t("load.anthologyAdded"),
                    content: loadedJsonState.anthology?.title as string,
                    variant: "success",
                    delay: 3000,
                  });
                  return;
                }

                const shouldLoadDiscovery =
                  hasDiscovery && (!hasLocal || loadDiscoveries);
                const shouldLoadLocal =
                  hasLocal && (!hasDiscovery || loadLocalMemory);
                const willImportLocal =
                  shouldLoadLocal &&
                  (importPlan.newAddresses.length > 0 || mergeExisting);

                if (!shouldLoadDiscovery && !shouldLoadLocal) {
                  addToast({
                    title: t("load.noOptions"),
                    content: t("load.selectOne"),
                    variant: "info",
                    delay: 3000,
                  });
                  return;
                }

                if (!shouldLoadDiscovery && !willImportLocal) {
                  addToast({
                    title: t("load.alreadyInMemory"),
                    content: "",
                    variant: "info",
                    delay: 3000,
                  });
                  return;
                }

                let newPath = "";

                if (shouldLoadDiscovery) {
                  addDiscoveriesToMemory(dispatch, loadedJsonState);
                  newPath = "discover";
                }

                if (willImportLocal) {
                  importedAddresses = addMemoryToMemory(
                    dispatch,
                    loadedJsonState,
                    context
                  );
                  newPath = LOCAL_USER_PATH;
                }

                if (sharedBy && importedAddresses.length > 0) {
                  dispatch(
                    markAnthologiesReceived({
                      addresses: importedAddresses,
                      deviceId: sharedBy.deviceId,
                      nametag: sharedBy.nametag,
                      receivedAt: Date.now(),
                    })
                  );
                }

                addToast({
                  title:
                    (shouldLoadDiscovery ? t("load.discoverPart") : "") +
                    (shouldLoadDiscovery && willImportLocal ? " & " : "") +
                    (willImportLocal ? t("load.memoryPart") : ""),
                  content: t("load.addedToMemory"),
                  variant: "success",
                  delay: 3000,
                });

                dispatch(updateCurrentPath(newPath as CurrentPaths));
                navigate("/");
              }}
            >
              {t("load.addToMemory")}
            </button>
          </div>
        )}
      </div>
    </Modal>
  );
};
