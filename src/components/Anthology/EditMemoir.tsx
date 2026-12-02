import { useEffect, useMemo, useState, useId } from "react";
import { Address } from "@src/types/common";
import { MemoirInterface } from "@src/store/slices/anthologySlice";
import { updateMemoirInUserLocalAnthology } from "@src/store/slices/localAnthologySlice";
import { useAppDispatch, useAppSelector } from "@src/store/utils/hooks";
import { removeSocialTracking } from "@src/utils/removeSocialTracking";
import {
  memoirHasUrl,
  normalizeUrlForComparison,
} from "@src/utils/memoirDuplicates";
import { extractFirstUrl } from "@src/utils/embeds";
import { fetchUrlTitle } from "@src/utils/fetchUrlTitle";
import { MemoirContentField } from "./MemoirContentField";
import { useToast } from "../Layout/Toast";
import { Modal } from "../Layout/Modal";
import { useTranslation } from "@src/i18n/useTranslation";

interface EditMemoirProps {
  anthologyAddr: Address;
  index: number;
  memoir: MemoirInterface;
}

/**
 * Lightweight trigger. The form (and its Redux/Wagmi work) only mounts while
 * the modal is open, so 300-card anthologies don't pay for closed editors.
 */
export const EditMemoir = ({
  anthologyAddr,
  index,
  memoir,
}: EditMemoirProps) => {
  const { t } = useTranslation();
  const [show, setShow] = useState(false);

  return (
    <Modal
      placement="bottom"
      show={show}
      onHide={() => setShow(false)}
      trigger={
        <button
          type="button"
          className="icon-button"
          title={t("memoir.editTitle")}
          aria-label={t("memoir.editTitle")}
          onClick={() => setShow(true)}
        >
          <img
            src="/icons/edit-icon.svg"
            alt=""
            style={{ width: "18px", height: "18px", display: "block" }}
          />
        </button>
      }
    >
      {show && (
        <EditMemoirForm
          anthologyAddr={anthologyAddr}
          index={index}
          memoir={memoir}
          onClose={() => setShow(false)}
        />
      )}
    </Modal>
  );
};

const EditMemoirForm = ({
  anthologyAddr,
  index,
  memoir,
  onClose,
}: EditMemoirProps & { onClose: () => void }) => {
  const { t } = useTranslation();
  const [title, setTitle] = useState(memoir.title);
  const [content, setContent] = useState(memoir.content);
  const [shouldFilterTracking, setShouldFilterTracking] = useState(true);
  const [titleError, setTitleError] = useState("");
  const [urlError, setUrlError] = useState("");
  const [urlWarning, setUrlWarning] = useState("");
  const [isFetchingTitle, setIsFetchingTitle] = useState(false);

  // WCAG 3.3.2 / 4.1.2 — explicit label/form connections.
  const titleInputId = useId();
  const contentInputId = useId();
  const titleErrorId = useId();
  const urlErrorId = useId();
  const urlWarningId = useId();

  const localAnthologies = useAppSelector((s) => s.localAnthology.anthologies);
  const onchainAnthologies = useAppSelector((s) => s.anthology);

  const dispatch = useAppDispatch();
  const { addToast } = useToast();

  const filteredContent = useMemo(() => {
    return shouldFilterTracking ? removeSocialTracking(content) : content;
  }, [shouldFilterTracking, content]);

  useEffect(() => {
    const currentMemoirs = localAnthologies[anthologyAddr] || [];

    const trimmedTitle = title.trim();
    const duplicateTitle =
      trimmedTitle.length > 0 &&
      currentMemoirs.some(
        (m, i) =>
          i !== index &&
          m.title.trim().toLowerCase() === trimmedTitle.toLowerCase()
      );
    setTitleError(duplicateTitle ? t("memoir.duplicateTitleErr") : "");

    const url = extractFirstUrl(filteredContent);
    const normalizedUrl = url ? normalizeUrlForComparison(url) : null;

    if (!normalizedUrl) {
      setUrlError("");
      setUrlWarning("");
      return;
    }

    const inCurrent = currentMemoirs.some(
      (m, i) => i !== index && memoirHasUrl(m, normalizedUrl)
    );
    setUrlError(inCurrent ? t("memoir.duplicateUrlErr") : "");

    if (inCurrent) {
      setUrlWarning("");
      return;
    }

    const otherLists: MemoirInterface[][] = [];
    Object.entries(localAnthologies).forEach(([addr, memoirs]) => {
      if (addr !== anthologyAddr) otherLists.push(memoirs);
    });
    Object.entries(onchainAnthologies).forEach(([addr, data]) => {
      if (addr !== anthologyAddr) otherLists.push(data.memoirs || []);
    });

    const inOther = otherLists.some((memoirs) =>
      memoirs.some((m) => memoirHasUrl(m, normalizedUrl))
    );
    setUrlWarning(inOther ? t("memoir.urlInOtherWarning") : "");
  }, [
    title,
    filteredContent,
    localAnthologies,
    onchainAnthologies,
    anthologyAddr,
    index,
    t,
  ]);

  const handleSave = () => {
    if (titleError || urlError) {
      addToast({
        title: t("memoir.cannotSave"),
        content: titleError || urlError,
        variant: "info",
      });
      return;
    }

    dispatch(
      updateMemoirInUserLocalAnthology({
        contract: anthologyAddr,
        index,
        title,
        content: filteredContent,
      })
    );
    addToast({
      title: t("memoir.updated"),
      content: t("memoir.updatedDesc"),
      variant: "success",
      delay: 5000,
    });
    onClose();
  };

  return (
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
      <h4 style={{ textAlign: "center", margin: 0 }}>{t("memoir.editTitle")}</h4>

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
                setTitle(fetched);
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
        value={title}
        maxLength={50}
        placeholder={t("memoir.enterTitle")}
        aria-invalid={!!titleError}
        aria-describedby={titleError ? titleErrorId : undefined}
        onChange={(e) => setTitle(e.target.value)}
        style={{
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
        value={content}
        filteredValue={filteredContent}
        onChange={setContent}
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
        onClick={handleSave}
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
        }}
      >
        {t("memoir.saveChanges")}
      </button>
    </div>
  );
};
