import { useState } from "react";
import { MemoirInterface } from "@src/store/slices/anthologySlice";
import { extractEmbed } from "@src/utils/embeds";
import { ListMemoirSkin } from "./ListMemoirSkin";
import { useOrderedMemoirs } from "@src/hooks/useOrderedMemoirs";
import { OrderType } from "@src/components/Layout/OrderSelector";
import { Address } from "@src/types/common";
import { useTranslation } from "@src/i18n/useTranslation";
import { useAppDispatch, useAppSelector } from "@src/store/utils/hooks";
import { setSocialEmbedAllowed } from "@src/store/slices/dappSlice";
import { SocialEmbedConsent } from "../thirdPartyEmbeds/SocialEmbedConsent";

const NO_ALLOWED_PROVIDERS: string[] = [];

export const PlaylistMemoirSkin = ({
  anthologyAddr,
  order,
  search,
}: {
  anthologyAddr: Address;
  order: OrderType;
  search?: string;
}) => {
  const { t } = useTranslation();
  const dispatch = useAppDispatch();
  const allowedProviders = useAppSelector(
    (state) => state.dapp.allowedSocialEmbeds ?? NO_ALLOWED_PROVIDERS
  );
  const [sessionAllowed, setSessionAllowed] = useState(false);
  const { memoirs, orderedMemoirsIndexes } = useOrderedMemoirs(
    anthologyAddr,
    order,
    search
  );

  const extractYoutubeIds = (videoLinks: MemoirInterface[]) => {
    return videoLinks.map((vlink) => {
      const extracted = extractEmbed(vlink.content);
      return extracted?.embed.provider === "youtube"
        ? extracted.embed.videoId
        : "";
    });
  };

  const orderedMemoirs = orderedMemoirsIndexes.map((i) => memoirs[i]);

  const youtubeIds = extractYoutubeIds(orderedMemoirs);
  const nonEmptyYoutubeIds = youtubeIds.filter((str) => str !== "");

  if (nonEmptyYoutubeIds.length === 0) {
    return (
      <div style={{ marginTop: "30px" }}>
        <div style={{ display: "flex", justifyContent: "center", color: "red" }}>
          {t("memoirs.playlistNotFound")}
        </div>
        <ListMemoirSkin anthologyAddr={anthologyAddr} order={order} search={search} />
      </div>
    );
  }

  const isAllowed =
    sessionAllowed || allowedProviders.includes("youtube");

  if (!isAllowed) {
    return (
      <div style={{ width: "90vw", maxWidth: "600px", margin: "10px auto" }}>
        <SocialEmbedConsent
          providerId="youtube"
          sourceUrl={`https://www.youtube.com/watch?v=${nonEmptyYoutubeIds[0]}`}
          onLoadOnce={() => setSessionAllowed(true)}
          onAlwaysAllow={() => {
            dispatch(
              setSocialEmbedAllowed({ provider: "youtube", allowed: true })
            );
            setSessionAllowed(true);
          }}
        />
      </div>
    );
  }

  const playlistUrl = `https://www.youtube.com/embed/?playlist=${nonEmptyYoutubeIds.join(
    ","
  )}`;

  return (
    <div
      style={{
        width: "90vw",
        aspectRatio: "16/9",
        maxHeight: "75vh",
        margin: "10px",
      }}
    >
      <iframe
        width="100%"
        height="100%"
        src={playlistUrl}
        title="YouTube video player"
        frameBorder="0"
        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
        allowFullScreen
      />
    </div>
  );
};
