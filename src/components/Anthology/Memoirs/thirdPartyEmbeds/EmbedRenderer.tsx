import { useState } from "react";
import type { EmbedMatch } from "@src/utils/embeds";
import { getEmbedSourceUrl } from "@src/utils/socialEmbedProviders";
import { useAppDispatch, useAppSelector } from "@src/store/utils/hooks";
import { setSocialEmbedAllowed } from "@src/store/slices/dappSlice";
import { SocialEmbedConsent } from "./SocialEmbedConsent";
import { TwitterEmbed } from "./TwitterEmbed";
import { YoutubeEmbed } from "./YoutubeEmbed";
import { VimeoEmbed } from "./VimeoEmbed";
import { ArchiveOrgEmbed } from "./ArchiveOrgEmbed";
import RedditEmbed from "./RedditEmbed";
import FacebookEmbed from "./facebookEmbed";
import InstagramEmbed from "./InstagramEmbed";
import { SpotifyEmbed } from "./SpotifyEmbed";

const NO_ALLOWED_PROVIDERS: string[] = [];

/**
 * Renders the embed for a detected social / media URL.
 *
 * Third-party content is gated: nothing is requested from the provider until
 * the user loads it once or permanently allows that provider in Settings.
 * Detection lives in `@src/utils/embeds` — this component only handles consent
 * and maps a match to its embed component.
 */
export const EmbedRenderer = ({ embed }: { embed: EmbedMatch }) => {
  const dispatch = useAppDispatch();
  const allowedProviders = useAppSelector(
    (state) => state.dapp.allowedSocialEmbeds ?? NO_ALLOWED_PROVIDERS
  );
  const [sessionAllowed, setSessionAllowed] = useState(false);

  const isAllowed =
    sessionAllowed || allowedProviders.includes(embed.provider);

  if (!isAllowed) {
    return (
      <SocialEmbedConsent
        providerId={embed.provider}
        sourceUrl={getEmbedSourceUrl(embed)}
        onLoadOnce={() => setSessionAllowed(true)}
        onAlwaysAllow={() => {
          dispatch(
            setSocialEmbedAllowed({
              provider: embed.provider,
              allowed: true,
            })
          );
          setSessionAllowed(true);
        }}
      />
    );
  }

  switch (embed.provider) {
    case "youtube":
      return <YoutubeEmbed videoId={embed.videoId} vertical={embed.vertical} />;
    case "vimeo":
      return <VimeoEmbed videoId={embed.videoId} hash={embed.hash} />;
    case "archiveorg":
      return <ArchiveOrgEmbed itemId={embed.itemId} />;
    case "twitter":
      return <TwitterEmbed username={embed.username} postId={embed.postId} />;
    case "reddit":
      return <RedditEmbed postUrl={embed.postUrl} />;
    case "facebook":
      return <FacebookEmbed postUrl={embed.postUrl} />;
    case "instagram":
      return <InstagramEmbed postUrl={embed.postUrl} />;
    case "spotify":
      return (
        <SpotifyEmbed
          contentType={embed.contentType}
          contentId={embed.contentId}
        />
      );
    default:
      return null;
  }
};
