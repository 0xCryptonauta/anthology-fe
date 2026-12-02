import { useEffect, useMemo, useRef, useState, useId } from "react";
import { writeAnthology } from "@src/contract-functions/anthologyFunctions";
import "./style.css";
import { useToast } from "@components/Layout/Toast";
import { useAppDispatch, useAppSelector } from "@store/utils/hooks";
import { Address } from "@src/types/common";
import { addMemoirToUserLocalAnthology } from "@src/store/slices/localAnthologySlice";
import { LOCAL_USER_ADDR } from "@src/utils/constants";
import { isLocalAnthology } from "@src/utils/isLocalAnthology";
import { updateCurrentPath } from "@src/store/slices/userSlice";
import { useNavigate } from "react-router-dom";
import { removeSocialTracking } from "@src/utils/removeSocialTracking";
import {
  memoirHasUrl,
  normalizeUrlForComparison,
} from "@src/utils/memoirDuplicates";
import { extractFirstUrl } from "@src/utils/embeds";
import { fetchUrlTitle } from "@src/utils/fetchUrlTitle";
import { MemoirInterface } from "@src/store/slices/anthologySlice";
import { MemoirContentField } from "./MemoirContentField";
import { Modal } from "../Layout/Modal";
import { useTranslation } from "@src/i18n/useTranslation";
import { useIsReadOnlyAnthology } from "@src/hooks/useIsReadOnlyAnthology";

// Imports remain the same

export const AddMemoir = ({
  contractAddr,
  title = "",
  content = "",
  initialOpen = false,
  onAutoOpened,
}: {
  contractAddr: Address;
  title?: string;
  content?: string;
  /** Opens the sheet on mount (used after creating an anthology in /share). */
  initialOpen?: boolean;
  onAutoOpened?: () => void;
}) => {
  const { t } = useTranslation();
  const isReadOnly = useIsReadOnlyAnthology(contractAddr);
  const [anthologyTitle, setAnthologyTitle] = useState(title);
  const [anthologyContent, setAnthologyContent] = useState(content);
  const [shouldFilterTracking, setShouldFilterTracking] = useState(true);
  const [show, setShow] = useState(initialOpen);
  const autoOpenedRef = useRef(false);
  const [titleError, setTitleError] = useState("");
  const [urlError, setUrlError] = useState("");
  const [urlWarning, setUrlWarning] = useState("");
  const [isFetchingTitle, setIsFetchingTitle] = useState(false);
  const handleClose = () => setShow(false);

  useEffect(() => {
    if (!initialOpen || autoOpenedRef.current) return;
    autoOpenedRef.current = true;
    onAutoOpened?.();
  }, [initialOpen, onAutoOpened]);

  // WCAG 3.3.2 / 4.1.2 — explicit label/form connections.
  const titleInputId = useId();
  const contentInputId = useId();
  const titleErrorId = useId();
  const urlErrorId = useId();
  const urlWarningId = useId();

  const { userAddr, currentPath } = useAppSelector((state) => state.user);
  const { whitelistEnabled, owner } = useAppSelector(
    (state) => state.anthology[contractAddr]?.anthologyState || ""
  );
  const whitelist = useAppSelector(
    (state) => state.anthology[contractAddr]?.whitelist
  );
  const localAnthologies = useAppSelector((s) => s.localAnthology.anthologies);
  const onchainAnthologies = useAppSelector((s) => s.anthology);

  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const { addToast } = useToast();

  const filteredContent = useMemo(() => {
    return shouldFilterTracking
      ? removeSocialTracking(anthologyContent)
      : anthologyContent;
  }, [shouldFilterTracking, anthologyContent]);

  useEffect(() => {
    const currentMemoirs = isLocalAnthology(contractAddr)
      ? localAnthologies[contractAddr] || []
      : onchainAnthologies[contractAddr]?.memoirs || [];

    const trimmedTitle = anthologyTitle.trim();
    const duplicateTitle =
      trimmedTitle.length > 0 &&
      currentMemoirs.some(
        (m) => m.title.trim().toLowerCase() === trimmedTitle.toLowerCase()
      );
    setTitleError(
      duplicateTitle ? t("memoir.duplicateTitleErr") : ""
    );

    const url = extractFirstUrl(filteredContent);
    const normalizedUrl = url ? normalizeUrlForComparison(url) : null;

    if (!normalizedUrl) {
      setUrlError("");
      setUrlWarning("");
      return;
    }

    const inCurrent = currentMemoirs.some((m) =>
      memoirHasUrl(m, normalizedUrl)
    );
    setUrlError(inCurrent ? t("memoir.duplicateUrlErr") : "");

    if (inCurrent) {
      setUrlWarning("");
      return;
    }

    const otherLists: MemoirInterface[][] = [];
    Object.entries(localAnthologies).forEach(([addr, memoirs]) => {
      if (addr !== contractAddr) otherLists.push(memoirs);
    });
    Object.entries(onchainAnthologies).forEach(([addr, data]) => {
      if (addr !== contractAddr) otherLists.push(data.memoirs || []);
    });

    const inOther = otherLists.some((memoirs) =>
      memoirs.some((m) => memoirHasUrl(m, normalizedUrl))
    );
    setUrlWarning(inOther ? t("memoir.urlInOtherWarning") : "");
  }, [
    anthologyTitle,
    filteredContent,
    localAnthologies,
    onchainAnthologies,
    contractAddr,
    t,
  ]);

  const handleAddMemoir = async () => {
    if (isReadOnly) return;

    if (titleError || urlError) {
      addToast({
        title: t("memoir.cannotAdd"),
        content: titleError || urlError,
        variant: "info",
      });
      return;
    }

    if (isLocalAnthology(contractAddr)) {
      dispatch(
        addMemoirToUserLocalAnthology({
          contract: contractAddr,
          memoir: {
            sender: LOCAL_USER_ADDR,
            title: anthologyTitle,
            content: filteredContent,
            timestamp: String(Math.floor(Date.now() / 1000)),
          },
        })
      );
      setAnthologyTitle("");
      setAnthologyContent("");
      addToast({
        title: t("memoir.added"),
        content: t("memoir.addedLocalDesc"),
        variant: "success",
        delay: 5000,
      });
    } else {
      const txHash = await writeAnthology(contractAddr, "createMemoir", [
        anthologyTitle,
        filteredContent,
      ]);
      if (txHash) {
        setAnthologyTitle("");
        setAnthologyContent("");
        addToast({
          title: t("memoir.added"),
          content: "TxHash: " + txHash,
          variant: "success",
          delay: 5000,
        });
      }
    }

    if (currentPath !== `contract/${contractAddr}`) {
      dispatch(updateCurrentPath(`contract/${contractAddr}`));
    }
    navigate("/");
    handleClose();
  };

  return (
    !isReadOnly &&
    (!whitelistEnabled ||
      whitelist.includes(userAddr) ||
      userAddr === owner) && (
      <Modal
        placement="bottom"
        show={show}
        onHide={handleClose}
        trigger={
          <button
            type="button"
            className="addMemoirButton"
            aria-label={t("a11y.addMemoir")}
            style={{
              fontSize: "2.5rem",
              cursor: "pointer",
              padding: "0.25rem 0.75rem",
              background: "none",
              border: "none",
            }}
            onClick={() => setShow(true)}
          >
            📝
          </button>
        }
      >
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            gap: "1rem",
            width: "100%",
            maxWidth: "260px",
            boxSizing: "border-box",
          }}
        >
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
            }}
          >
            <label
              htmlFor={titleInputId}
              style={{ fontWeight: 500, fontSize: "1.2rem" }}
            >
              {t("memoir.title")}
            </label>
            {extractFirstUrl(filteredContent) && (
              <button
                type="button"
                disabled={isFetchingTitle}
                onClick={async () => {
                  setIsFetchingTitle(true);
                  const fetched = await fetchUrlTitle(filteredContent);
                  setIsFetchingTitle(false);
                  if (fetched) {
                    setAnthologyTitle(fetched);
                  } else {
                    addToast({
                      title: t("memoir.titleNotFound"),
                      content: t("memoir.titleNotFoundDesc"),
                      variant: "info",
                    });
                  }
                }}
                style={{
                  background: "none",
                  border: "1px solid var(--modal-control-border)",
                  borderRadius: "6px",
                  padding: "2px 8px",
                  fontSize: "0.75rem",
                  color: "var(--modal-accent)",
                  fontWeight: 500,
                  cursor: isFetchingTitle ? "wait" : "pointer",
                }}
              >
                {isFetchingTitle ? t("memoir.fetching") : t("memoir.autoFill")}
              </button>
            )}
          </div>
          <input
            id={titleInputId}
            value={anthologyTitle}
            maxLength={50}
            placeholder={t("memoir.enterTitle")}
            aria-invalid={!!titleError}
            aria-describedby={titleError ? titleErrorId : undefined}
            onChange={(e) => setAnthologyTitle(e.target.value)}
            style={{
              width: "100%",
              maxWidth: "100%",
              boxSizing: "border-box",
              padding: "0.75rem 1rem",
              borderRadius: "0.75rem",
              border: titleError
                ? "1px solid var(--modal-danger-fill)"
                : "1px solid var(--modal-control-border)",
              fontSize: "0.95rem",
              color: "var(--modal-text)",
              backgroundColor: "var(--modal-control)",
              outline: "none",
            }}
          />
          {titleError && (
            <span
              id={titleErrorId}
              role="alert"
              style={{
                color: "var(--modal-danger)",
                fontSize: "0.8rem",
                display: "block",
                wordBreak: "break-word",
              }}
            >
              {titleError}
            </span>
          )}

          <label
            htmlFor={contentInputId}
            style={{ fontWeight: 500, fontSize: "1.2rem" }}
          >
            {t("memoir.content")}
          </label>
          <MemoirContentField
            id={contentInputId}
            value={anthologyContent}
            filteredValue={filteredContent}
            onChange={setAnthologyContent}
            invalid={!!urlError}
            describedBy={
              urlError ? urlErrorId : urlWarning ? urlWarningId : undefined
            }
          />
          {urlError && (
            <span
              id={urlErrorId}
              role="alert"
              style={{
                color: "var(--modal-danger)",
                fontSize: "0.8rem",
                display: "block",
                wordBreak: "break-word",
              }}
            >
              {urlError}
            </span>
          )}
          {!urlError && urlWarning && (
            <span
              id={urlWarningId}
              role="status"
              style={{
                color: "var(--modal-warning)",
                fontSize: "0.8rem",
                display: "block",
                wordBreak: "break-word",
              }}
            >
              {urlWarning}
            </span>
          )}

          <label
            style={{
              display: "flex",
              alignItems: "center",
              gap: "0.5rem",
              cursor: "pointer",
            }}
          >
            <input
              type="checkbox"
              checked={shouldFilterTracking}
              onChange={() => setShouldFilterTracking(!shouldFilterTracking)}
            />
            <span style={{ userSelect: "none" }}>
              {t("memoir.removeTracking")}
            </span>
          </label>

          <button
            onClick={handleAddMemoir}
            style={{
              marginTop: "0.5rem",
              padding: "0.75rem 1.25rem",
              borderRadius: "0.75rem",
              fontWeight: 600,
              fontSize: "0.95rem",
              backgroundColor: "var(--modal-accent)",
              color: "var(--modal-accent-ink)",
              border: "none",
              boxShadow: "0 2px 8px rgba(0,0,0,0.1)",
              cursor: "pointer",
              transition: "background-color 0.2s ease",
            }}
          >
            {t("memoir.addMemoir")}
          </button>
        </div>
      </Modal>
    )
  );
};
