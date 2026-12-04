import { useId, useState } from "react";
import { useAppSelector } from "@store/utils/hooks";
import type { DiscoveredOwnerGroup } from "@src/utils/discoveredMemories";
import { shortenMemoryAddress } from "@src/utils/shortenAddress";
import { UserConnectedMemory } from "@src/components/Connect/UserConnectedMemory";
import { useTranslation } from "@src/i18n/useTranslation";

export const DiscoveredOwnerSection = ({
  group,
}: {
  group: DiscoveredOwnerGroup;
}) => {
  const { t } = useTranslation();
  const categoryBackgroundsEnabled = useAppSelector(
    (state) => state.dapp.categoryBackgroundsEnabled
  );
  const [expanded, setExpanded] = useState(false);
  const contentId = useId();

  const anthologyCount =
    group.anthologies.length === 1
      ? t("connect.anthologyCountOne")
      : t("connect.anthologyCount", { count: group.anthologies.length });

  return (
    <section
      className={`w-full rounded-xl border border-sky-500/40 p-4 text-zinc-100 shadow-[0_0_15px_rgba(14,165,233,0.15)] ${
        categoryBackgroundsEnabled
          ? "bg-overlay bg-nested-triangles text-shadow-dark"
          : "bg-[#161b22]"
      }`}
    >
      <h2 className="m-0 text-xl font-semibold">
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
          <span translate="no" title={group.owner}>
            {shortenMemoryAddress(group.owner)}
          </span>{" "}
          <span aria-hidden="true" className="text-sm text-zinc-400">
            {expanded ? "▾" : "▸"}
          </span>
        </button>
      </h2>

      <p className="mt-1 text-sm text-zinc-400">{anthologyCount}</p>

      <div id={contentId} hidden={!expanded}>
        <UserConnectedMemory anthologies={group.anthologies} />
      </div>
    </section>
  );
};
