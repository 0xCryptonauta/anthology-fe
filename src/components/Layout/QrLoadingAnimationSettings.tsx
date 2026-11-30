import { useAppDispatch, useAppSelector } from "@src/store/utils/hooks";
import { setQrLoadingAnimation } from "@src/store/slices/connectSlice";
import {
  QR_LOADING_ANIMATIONS,
  isQrLoadingAnimation,
  resolveQrLoadingAnimation,
} from "@src/utils/qrLoadingAnimations";
import { useTranslation } from "@src/i18n/useTranslation";

export const QrLoadingAnimationSettings = () => {
  const { t } = useTranslation();
  const dispatch = useAppDispatch();
  const animation = useAppSelector((state) =>
    resolveQrLoadingAnimation(state.connect.qrLoadingAnimation)
  );

  return (
    <select
      value={animation}
      onChange={(event) => {
        if (isQrLoadingAnimation(event.target.value)) {
          dispatch(setQrLoadingAnimation(event.target.value));
        }
      }}
      aria-label={t("settings.qrLoadingAnimation")}
      style={{
        minHeight: "40px",
        minWidth: "160px",
        maxWidth: "220px",
        padding: "8px 10px",
        borderRadius: "8px",
        border: "1px solid #30363d",
        backgroundColor: "#0d1117",
        color: "white",
        fontSize: "14px",
        cursor: "pointer",
      }}
    >
      {QR_LOADING_ANIMATIONS.map((option) => (
        <option key={option.id} value={option.id}>
          {t(option.labelKey)}
        </option>
      ))}
    </select>
  );
};
