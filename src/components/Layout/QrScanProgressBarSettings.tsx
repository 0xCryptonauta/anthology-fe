import { Form } from "react-bootstrap";
import { useAppDispatch, useAppSelector } from "@src/store/utils/hooks";
import { setQrScanProgressBarEnabled } from "@src/store/slices/connectSlice";
import { useTranslation } from "@src/i18n/useTranslation";

export const QrScanProgressBarSettings = () => {
  const { t } = useTranslation();
  const dispatch = useAppDispatch();
  const enabled = useAppSelector(
    (state) => state.connect.qrScanProgressBarEnabled !== false
  );

  return (
    <Form.Check
      type="switch"
      reverse
      aria-label={t("settings.qrProgressBar")}
      checked={enabled}
      onChange={(event) =>
        dispatch(setQrScanProgressBarEnabled(event.target.checked))
      }
      className="text-white"
    />
  );
};
