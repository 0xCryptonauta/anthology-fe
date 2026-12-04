/**
 * UI translations for Anthology.
 *
 * `en` is the source of truth: its keys define the `TranslationKey` type.
 * `es` is typed as `Record<TranslationKey, string>` so TypeScript fails the
 * build if a Spanish string is missing.
 *
 * Placeholders use `{name}` and are replaced by `t(key, vars)`.
 */

export const en = {
  /* --------------------------------- Common -------------------------------- */
  "common.cancel": "Cancel",
  "common.confirm": "Confirm",
  "common.save": "Save",
  "common.change": "Change",
  "common.add": "Add",
  "common.remove": "Remove",
  "common.back": "← Back",
  "common.loading": "Loading...",
  "common.retry": "Retry",
  "common.enabled": "Enabled",
  "common.disabled": "Disabled",
  "common.untitled": "Untitled",
  "common.other": "Other",
  "common.unknownError": "Unknown error",
  "common.download": "Download",
  "common.delete": "Delete",

  /* ------------------------------ Accessibility ---------------------------- */
  "a11y.skipToMain": "Skip to main content",
  "a11y.sidePanel": "Open menu",
  "a11y.addMemoir": "Add memoir",
  "a11y.skinSelector": "View",
  "a11y.orderSelector": "Order",
  "a11y.searchType": "Search type",
  "a11y.searchMemoirs": "Search memoirs",
  "a11y.playVideo": "Play video",
  "a11y.playSpotify": "Play on Spotify",
  "a11y.qrCode": "Show QR code",
  "a11y.scanQr": "Scan QR code",
  "a11y.syncAnthologies": "Refresh anthologies",
  "a11y.checkAddress": "Check address",
  "a11y.connectorLogo": "Wallet connection option",

  /* ------------------------------ Navigation ------------------------------- */
  "nav.myAnthologies": "Public Memory",
  "nav.discover": "Discover",
  "nav.connect": "Connect",
  "nav.privateMemory": "Private Memory",
  "nav.about": "About",
  "nav.factoryInfo": "Factory Info",
  "nav.settings": "Settings",

  /* --------------------------------- Footer -------------------------------- */
  "footer.tagline": "Recording the collective memory.",
  "footer.privacy": "Privacy",

  /* -------------------------------- NotFound -------------------------------- */
  "notFound.subtitle": "Page not found",
  "notFound.message":
    "This route doesn't exist. Maybe you mistyped the URL, or maybe the link is broken.",
  "notFound.back": "← Go back home",
  "notFound.quote":
    "“Madness is something rare in individuals — but in groups, parties, peoples, ages it is the rule.”",

  /* ---------------------------------- Error --------------------------------- */
  "error.title": "Something went wrong",
  "error.body":
    "The app hit an unexpected error. Your saved memory is safe — reload to continue.",
  "error.reload": "Reload",

  /* ---------------------------------- About --------------------------------- */
  "about.intro":
    "Anthology is a local-first place to keep what you want to remember — notes, links, videos, ideas — organized into collections. Everything works offline, and publishing to the blockchain is optional.",

  "about.whyTitle": "Why memory?",
  "about.whyIntro":
    "Every story has more than one side, and every piece of information passes through someone's lens. Before the internet, media was centralized — radio, TV, newspapers — so even with editorial bias, most people shared a baseline and could contrast sources. Today information is fragmented: you mostly see what you already click on, and if a topic never crosses your feed, an algorithm quietly decides what you believe about it.",
  "about.whyPerson":
    "Someone can be brilliant at one specific thing — a historian who documents sources, a researcher explaining their field — while their opinions on everything else hardly matter. Anthology organizes knowledge by topic and by value, not by idolizing people.",
  "about.whyForget":
    "Human memory is forgetful. Names fade, yesterday's meals disappear, and university lectures turn into vague notions — only the core ideas and feelings stay. And people usually search for information after they need it, not when they stumble upon it.",
  "about.whyFilter":
    "Anthology is a filter for those moments when something new appears during \"productive procrastination\" — history, geopolitics, music, cinema, art, technology — and one of these thoughts shows up:",
  "about.whyFilter1": "Everyone should know this.",
  "about.whyFilter2": "Why isn't this common knowledge?",
  "about.whyFilter3": "This is worth remembering in 5 or 10 years.",
  "about.whyIdeasTitle": "What a curated memory enables",
  "about.whyIdeas1Title": "Someone already said it",
  "about.whyIdeas1":
    "Instead of rebuilding an argument from scratch, point straight to the memoir — a clip, an article, a quote — where someone already said it best.",
  "about.whyIdeas2Title": "Question chains",
  "about.whyIdeas2":
    "People don't know what they don't know, and they distrust strangers. A curated chain of memoirs and questions lets anyone walk a topic step by step and reach their own conclusions.",
  "about.whyIdeas3Title": "Human-curated rabbit holes",
  "about.whyIdeas3":
    "Instead of an opaque corporate algorithm deciding the feed, an anthology is a transparent playlist of videos, posts and notes about a topic — curated by a person with a genuine interest in it.",

  "about.glossaryTitle": "Glossary",
  "about.glossaryMemoir": "Memoir",
  "about.glossaryMemoirDesc":
    "A single piece of information — a title and content (a note, link, video or post) — saved inside an anthology.",
  "about.glossaryAnthology": "Anthology",
  "about.glossaryAnthologyDesc":
    "A collection of memoirs about a topic. It can live privately in your browser or as an independent smart contract on the blockchain.",
  "about.glossaryMemory": "Memory",
  "about.glossaryMemoryDesc": "All of your anthologies together.",

  "about.staticTitle": "100% static — what runs where",
  "about.staticNoBackend":
    "memory.inbytes.xyz is a 100% static web app. There is no backend server, no user database and no first-party tracking or analytics — the app runs entirely in your browser.",
  "about.staticLocal":
    "Private Memory (local): everything you save lives in your browser, on your device. It works offline, never leaves the device, and can be exported as a file whenever you want.",
  "about.staticChain":
    "Public Memory (on-chain): with a wallet connected, the browser talks directly to the Arbitrum blockchain through an RPC endpoint — changeable in Settings. Published anthologies can be shared as links or QR codes: scan one on another device and it opens instantly.",
  "about.staticCleanLinks":
    "Clean links: social platforms attach tracking IDs (?si=..., ?igsh=...) to shared links. Anthology highlights and strips them automatically when you save a memoir.",

  "about.walletTitle": "Wallets & smart contracts",
  "about.walletIdentity":
    "Web3 apps don't use passwords stored on a company server. A wallet holds a private key that only you control, and a public address (0x...) derived with secp256k1 cryptography — the same address identifies you across Ethereum, Arbitrum and every EVM chain. Because no central authority exists, only you are responsible for your keys.",
  "about.walletContracts":
    "A blockchain like Ethereum is a shared public computer (the EVM). Smart contracts are programs deployed onto it: decentralized (no single company runs them), transparent (the code and state are public) and immutable (the rules can't be secretly changed after deployment).",

  "about.contractsTitle": "The two smart contracts behind Anthology",
  "about.factoryTitle": "The Factory contract",
  "about.factoryDesc":
    "The directory contract that deploys new on-chain anthologies. Its administrator can manage the deployer whitelist, pause new deployments and set a deployment fee (ETH or ERC20) — but cannot edit, freeze or delete any anthology already created. Check its current state at /info.",
  "about.anthologyTitle": "Your Anthology contract",
  "about.anthologyDesc":
    "Deploying through the Factory creates a dedicated smart contract owned by your wallet. Only you can change its title or default view, add or delete memoirs, set a contribution price (anti-spam), manage the contributor whitelist, or enable the moderation buffer — where submitted memoirs wait for you to accept or decline them. Check its current state in \"Anthology Info\".",

  "about.showFull": "Read full version",
  "about.showShort": "Read short version",
  "about.onboarding": "Onboarding",
  "about.onboardingIframeTitle": "Anthology Onboarding Guide",
  "about.shortTitle": "What is Anthology?",
  "about.shortIntro":
    "A local-first filter for what's worth remembering: notes, links, videos and ideas — saved the moment something makes you think \"everyone should know this\" or \"worth remembering in 10 years\". You curate by topic and value; no algorithm decides your feed.",
  "about.shortGlossaryMemoirDesc":
    "One saved item — title plus a link, video or note.",
  "about.shortGlossaryAnthologyDesc":
    "A collection of memoirs about a topic.",
  "about.shortGlossaryMemoryDesc": "All of your anthologies together.",
  "about.shortHowTitle": "How it works (100% static)",
  "about.shortHowNoServer":
    "No server, no first-party tracking — everything runs in your browser, and social tracking IDs (?si=, ?igsh=) are stripped automatically.",
  "about.shortHowLocal":
    "Private Memory: lives on your device, works offline, exports anytime.",
  "about.shortHowChain":
    "Public Memory: optional on-chain publishing. Connect a wallet to deploy your own Anthology contract on Arbitrum through the Factory contract — only your wallet controls its title, memoirs, price, whitelist and moderation buffer.",

  /* --------------------------------- Privacy -------------------------------- */
  "about.privacyTitle": "Privacy — what stays local, what leaves",
  "about.privacyLink": "Privacy details",
  "about.privacyExplainerTitle": "How Anthology handles your data",
  "about.privacyIntro":
    "Anthology is local-first by design. We do not run a backend, create user accounts, set first-party analytics or advertising cookies, or include analytics, ads or tracking pixels. The app runs entirely in your browser.",
  "about.privacyStorage":
    "Local data: your anthologies, memoirs, settings, RPC cache and (if you connect one) wallet session are stored in this browser's localStorage. They never reach us. Use Settings to export everything as a file or delete it permanently.",
  "about.privacyWallet":
    "Wallet and RPC: connecting a wallet is optional. For Public Memory, your browser talks directly to the Arbitrum blockchain through the RPC endpoint you choose. Your wallet, the wallet-connector relay and the RPC provider can see your public address and network requests.",
  "about.privacyEmbeds":
    "Social embeds: YouTube, Instagram, X, Reddit, Facebook, Spotify, Vimeo and archive.org content is blocked until you allow that provider in Settings or click Load. Once loaded, the provider may set cookies or collect data under its own privacy policy. We strip tracking parameters from saved links, but cannot control what a provider does after you load an embed.",
  "about.privacyHosting":
    "Hosting: the site is served as static files. Our hosting/CDN may keep standard security and access logs (such as IP address and user agent) and set strictly necessary security cookies (for example, bot protection) for availability and abuse prevention.",
  "about.privacyControl":
    "You stay in control: export or delete all app data in Settings at any time. The service worker only caches the app shell so it can work offline; it does not track you.",
  "about.privacyRpcTitle": "Three connection layers",
  "about.privacyRpcIntro":
    "Different parts of the wallet connection use different infrastructure. Changing the RPC in Settings does not move all three.",
  "about.privacyReadRpc":
    "Read RPC: fully configurable by you. It supplies the blockchain data Anthology reads.",
  "about.privacyRelayRpc":
    "WalletConnect relay: the default WalletConnect/Reown relay, authenticated by the configured WalletConnect project ID. It transports pairing and signing messages; it is not your blockchain RPC.",
  "about.privacyWalletRpc":
    "Wallet signing RPC: controlled by the wallet, not Anthology. Anthology can request Arbitrum through wallet_addEthereumChain, but the wallet may keep its own node.",
  "about.privacyWalletModal":
    "WalletConnect modal: to render wallet choices and verification status, the modal may contact Reown's wallet registry and Verify service, and load remote icons or fonts.",
  "about.privacyRpcBoundary":
    "A user-controlled RPC controls Anthology's reads. It cannot guarantee how a WalletConnect wallet signs or broadcasts transactions.",

  /* -------------------------------- Language -------------------------------- */
  "language.title": "Language",
  "language.auto": "Auto (System)",
  "language.english": "English",
  "language.spanish": "Español",

  /* -------------------------------- Settings -------------------------------- */
  "settings.downloadData": "Download your Data",
  "settings.downloadDataTitle": "Download Your Data",
  "settings.myDiscoveries": "My Discoveries",
  "settings.localAnthologies": "Complete Memory",
  "settings.shareCompleteMemory": "Share Complete Memory",
  "settings.customSelection": "Custom Selection",
  "settings.customFileName": "Custom File Name",
  "settings.enterFileName": "Enter file name",
  "settings.download": "Download",
  "settings.shareViaQr": "Share via QR",
  "settings.shareViaQrCount": "Share {count} via QR",
  "settings.sharePrivateOnly": "QR sharing includes private anthologies only.",
  "settings.selectAnthologies": "Select Anthologies →",
  "settings.fileNameRequired": "File name required",
  "settings.fileNameRequiredDesc":
    "Please enter a file name for the download.",
  "settings.jsonPassphraseHint":
    "Optional. JSON downloads are encrypted with this passphrase; loading them will ask for it.",
  "settings.preparingDownload": "Preparing…",
  "settings.downloadFailed": "Could not prepare the download",
  "settings.downloadFailedDesc":
    "Try again. If it keeps failing, remove the passphrase or free some space.",
  "settings.noOptionsSelected": "No options selected",
  "settings.selectOneDownload":
    "Please select at least one option to download.",
  "settings.selectAnthologiesTitle": "Select Anthologies",
  "settings.selectAll": "Select All",
  "settings.deselectAll": "Deselect All",
  "settings.noAnthologies": "No anthologies available",
  "settings.selectedCount": "{count} selected",
  "settings.downloadCount": "Download ({count})",
  "settings.socialEmbeds": "Social embeds",
  "settings.privacySettings": "Privacy Settings",
  "settings.profile": "Profile",
  "settings.profileDescription": "Your name tag and language.",
  "settings.qrGif": "QR GIF",
  "settings.qrGifDescription":
    "Used by QR streams when GIF art is enabled. Max 5 MB. Stays on this device.",
  "settings.qrGifNone": "No GIF selected",
  "settings.qrGifPreview": "GIF preview",
  "settings.qrGifChoose": "Choose GIF",
  "settings.qrGifReplace": "Replace GIF",
  "settings.qrGifRemove": "Remove GIF",
  "settings.qrGifWrongType": "Choose a GIF file.",
  "settings.qrGifTooLarge": "That GIF is {size}. The limit is 5 MB.",
  "settings.qrGifSaveFailed": "The GIF could not be saved. Try again.",
  "settings.qrGifRemoveFailed": "The GIF could not be removed. Try again.",
  "settings.qrGifSaved": "GIF saved.",
  "settings.qrGifRemoved": "GIF removed.",
  "settings.qrGifStaticSupport":
    "This browser shows a static first frame instead of animation.",
  "settings.qrGifNoSupport": "This browser cannot display GIF art.",
  "settings.qr": "QR",
  "settings.qrDescription":
    "GIF art for shared QR codes and the loading animation shown while scanning.",
  "settings.qrLoadingAnimation": "Scan loading animation",
  "settings.qrLoadingAnimationDescription":
    "Shown over the camera while receiving a QR stream. You can turn it off in the scanner.",
  "settings.qrProgressBar": "Scan progress bar",
  "settings.qrProgressBarDescription":
    "Show the loading bar and block/frame readout while receiving a QR stream.",
  "settings.qrAnimationInkBloom": "Ink bloom",
  "settings.qrAnimationScratch": "Scratch card",
  "settings.qrAnimationRandomScratch": "Random scratch",
  "settings.qrAnimationAsciiBloom": "ASCII bloom",
  "settings.appearance": "Appearance",
  "settings.appearanceDescription": "How the app looks and reads.",
  "settings.data": "Data",
  "settings.dataDescription": "Back up, restore, and manage local data.",
  "settings.app": "App",
  "settings.appDescription": "Install the app and manage privacy.",
  "settings.advanced": "Advanced",
  "settings.advancedDescription": "Network and RPC settings.",
  "settings.danger": "Danger zone",
  "settings.dangerDescription": "Destructive actions cannot be undone.",
  "settings.export": "Export",
  "settings.localData": "Local Data",
  "settings.actionShareExport": "Share/Export",
  "settings.actionLoad": "Load",
  "settings.actionView": "View",
  "settings.actionClear": "Clear",
  "settings.import": "Import",
  "settings.storage": "Storage",
  "settings.cache": "Cache",
  "settings.installApp": "Install app",
  "settings.deleteMemoryDescription":
    "Delete every anthology and connection on this device.",
  "settings.notSet": "Not set",
  "settings.socialEmbedsDesc":
    "Nothing from social platforms loads until you allow it here or choose Load once in an embed. Enabling a provider may let it set cookies or collect data under its own policy. Turning it off stops new embeds but does not delete cookies the provider already set.",
  "settings.socialEmbedsPolicy": "Official privacy policy: {provider}",
  "settings.socialEmbedsReset": "Turn all off",
  "settings.socialEmbedsHint":
    "You can open a policy link and ask an AI assistant to summarize it.",

  /* ----------------------------- Embed consent ----------------------------- */
  "embed.consentTitle": "Load {provider} content?",
  "embed.consentBody":
    "This embed is hosted by {provider}. Loading it may set cookies or collect data under its privacy policy.",
  "embed.loadOnce": "Load once",
  "embed.alwaysAllow": "Always allow {provider}",
  "embed.openOn": "Open on {provider}",
  "embed.officialPolicy": "Official privacy policy",
  "embed.policyHint":
    "You can ask an AI assistant to explain the policy in plain language.",

  /* --------------------------------- Storage -------------------------------- */
  "storage.viewUsage": "View app storage usage",
  "storage.title": "Storage",
  "storage.totalUsed": "Total used by the app (estimate)",
  "storage.memory": "Memory (Anthologies)",
  "storage.appShell": "App shell (offline cache)",
  "storage.otherCachedFiles": "Other cached files",
  "storage.opaqueResponses": "Opaque cached responses",
  "storage.appData": "App data (wallet and others)",
  "storage.appDataWithOpaque": "Other data (includes opaque padding)",
  "storage.opaqueHint":
    "Chrome charges about 7 MB of quota for each opaque cached response, so this total is much larger than the real disk usage. Use \"Clear\" under \"Cache\" to remove them.",
  "storage.browserCacheNote":
    "Third-party images (YouTube, Vimeo, Spotify thumbnails) are cached by the browser's HTTP cache, outside the app's storage quota. They are not included in this total.",
  "storage.nA": "n/a",

  /* ------------------------------- Clear cache ------------------------------ */
  "cache.clearTrigger": "Clear cached files",
  "cache.clearTitle": "Clear cached files?",
  "cache.clearDesc":
    "Removes cached images, thumbnails and cached pages. Your memoirs and settings are not affected.",
  "cache.clearing": "Clearing...",
  "cache.clearFiles": "Clear files",
  "cache.clearedTitle": "Cached files cleared",
  "cache.clearedDesc":
    "Images and cached pages were removed. Your data was not touched.",

  /* ------------------------------ Delete memory ----------------------------- */
  "clean.deleteMemory": "Delete Memory",
  "clean.deleteTitle": "Delete private memory",
  "clean.allAnthologies": "All anthologies",
  "clean.cannotUndo": "This action cannot be undone.",
  "clean.deletedTitle": "Memory deleted",
  "clean.deletedDesc":
    "The memory has been deleted, reloading in 3 seconds...",

  /* --------------------------------- Load JSON ------------------------------ */
  "load.trigger": "Load JSON",
  "load.found": "Found:",
  "load.discoveries": "Discoveries",
  "load.localMemory": "Local Memory",
  "load.mergeExisting": "Merge into {count} existing anthologies",
  "load.alreadyInMemory": "Already in your memory",
  "load.encryptedTitle": "This file is encrypted",
  "load.encryptedBody": "Enter its passphrase to unlock it.",
  "load.wrongPassphrase": "That passphrase doesn't match. Try again.",
  "load.invalidEncrypted": "This encrypted file is invalid or unsupported.",
  "load.invalid": "⚠️ JSON file is not valid.",
  "load.upload": "Upload a .json file",
  "load.button": "Load JSON",
  "load.addToMemory": "Add to my memory",
  "load.anthologyAdded": "Anthology added to your memory",
  "load.sharedByPrefix": "Shared by",
  "load.invalidSharedBy": "This share has an invalid sender name.",
  "load.invalidSharedByDesc":
    "Ask the sender to check their nametag, or import it as a backup at your own risk.",
  "load.fileError": "Could not read the file",
  "load.fileErrorDesc": "Use a valid JSON file under 15 MB.",
  "storage.quotaTitle": "Storage is full",
  "storage.quotaBody":
    "Your latest changes could not be saved locally. Export a backup and free some space.",
  "load.discoverPart": "Discover",
  "load.memoryPart": "Private Memory",
  "load.addedToMemory": "Added to your memory",
  "load.noOptions": "No options selected",
  "load.selectOne": "Please select at least one option to import.",

  /* ----------------------------- Icon path switcher ------------------------- */
  "iconPath.trigger": "Icon Path Switcher",
  "iconPath.title": "Icon Path Switcher",
  "iconPath.local": "Local User Anthologies",
  "iconPath.web3": "Web3 Anthologies",
  "iconPath.changedTitle": "Icon path changed",
  "iconPath.changedLocal": "Now pointing to local anthologies",
  "iconPath.changedWeb3": "Now pointing to on-chain anthologies",

  /* ---------------------------- Network settings ---------------------------- */
  "network.trigger": "Network Settings",
  "network.setRpc": "Set new RPC",
  "network.updateRpc": "Update RPC",
  "network.changed": "RPC changed to:",
  "network.defaultRpc": "default RPC",
  "network.errorTitle": "Error changing RPC",
  "network.errorDesc": "Invalid RPC URL",

  /* --------------------------------- Install -------------------------------- */
  "install.label": "Install App: ",
  "install.button": "Install",
  "install.installed": "Installed",
  "install.unavailable": "Not available",
  "install.promptTitle": "Install Anthology",
  "install.promptBody":
    "Add Anthology to this device to open it like an app, offline and one tap away.",
  "install.promptHint":
    "You can install it any time from Settings. We will not ask again for a week.",
  "install.notNow": "Not now",

  /* ------------------------------ Leaving app ------------------------------ */
  "leave.title": "Leave Anthology?",
  "leave.body": "This link leaves Anthology for {destination}.",
  "leave.stay": "Stay",
  "leave.leave": "Leave",

  /* ------------------------------- Backgrounds ------------------------------ */
  "backgrounds.toggle": "Category Backgrounds",

  /* ---------------------------------- Wallet -------------------------------- */
  "wallet.connect": "Connect wallet",
  "wallet.browser": "Browser wallet",
  "wallet.connecting": "Connecting…",
  "wallet.disconnect": "Disconnect wallet",
  "wallet.disconnectFailed": "Could not disconnect",
  "wallet.disconnectFailedDesc": "Try again in a moment.",
  "wallet.walletConnect": "Connect with WalletConnect",
  "wallet.offlineConnect": "Connection needs the internet",
  "wallet.offlineConnectDesc":
    "The wallet connector downloads on demand. Go online and reload the page, then tap again — if your wallet was connected before, it reconnects on its own.",
  "wallet.connectFailed": "Couldn't connect",
  "wallet.connectFailedDesc":
    "Your wallet didn't respond. Try again in a moment.",

  /* -------------------------------- Directory ------------------------------- */
  "directory.searchAll": "Search all memoirs...",
  "directory.collapseAll": "Collapse all categories",
  "directory.local": "LOCAL",
  "discover.noAnthologies": "You have not discovered any Anthologies",
  "discover.notFound": "Anthologies not found",
  "discover.loadFailed": "Could not load anthologies.",
  "discover.loadFailedDesc": "Check your connection and try again.",
  "discover.notWhitelisted": "Your address is not whitelisted",
  "discover.userDiscoveryUnavailable": "User discovery isn't available",
  "discover.userDiscoveryUnavailableDesc":
    "Scan or paste an anthology contract address instead.",
  "discover.ownUser": "That's your own account",
  "discover.ownUserDesc":
    "Your public anthologies live in Public Memory. Discover is for other people's memories.",
  "discover.ownAnthology": "That anthology is yours",
  "discover.ownAnthologyDesc": "You can open it from Public Memory.",

  /* -------------------------------- Discover -------------------------------- */
  "discover.title": "Discover",
  "discover.addrPlaceholder": "Anthology address",
  "discover.invalidQr": "Invalid QR Code",
  "discover.invalidQrDesc": "Please scan a valid QR Code.",
  "discover.invalidUser": "Invalid User Address",
  "discover.invalidAnthology": "Invalid Anthology Address",
  "discover.scanValid": "Please scan a valid {type} address.",
  "discover.userType": "user",
  "discover.anthologyType": "anthology",
  "discover.enterAddress": "Enter address",
  "discover.enterValid": "Please enter a valid address",
  "discover.userAlready": "User already in directory",
  "discover.userAlreadyDesc": "User: {address} is already in the directory.",
  "discover.userFound": "User found",
  "discover.userFoundDesc": "User {address} has been added successfully.",
  "discover.userNotFound": "User not found",
  "discover.userNotFoundDesc": "No user found with address {address}.",
  "discover.anthologyAlready": "Anthology already in directory",
  "discover.anthologyAlreadyDesc":
    "Anthology: {address} is already in the directory.",
  "discover.anthologyFound": "Anthology found",
  "discover.anthologyFoundDesc":
    "Anthology {address} has been added successfully.",
  "discover.anthologyNotFound": "Anthology not found",
  "discover.anthologyNotFoundDesc":
    "No anthology found with address {address}.",
  "discover.unknownQrType": "Unknown QR Code Type",
  "discover.unknownQrTypeDesc": "The scanned QR Code is not recognized.",

  /* --------------------------------- Deploy --------------------------------- */
  "deploy.newAnthology": "New Anthology",
  "deploy.addPrivate": "Add Private Anthology",
  "deploy.addPublic": "Add Public Anthology",
  "deploy.created": "New Anthology was created",

  /* ---------------------------------- Share --------------------------------- */
  "share.newAnthology": "New anthology",
  "share.createAnthology": "Create anthology",
  "share.anthologyCreated": "Anthology created",
  "share.addingTo": "Adding to",

  /* ------------------------------- Title editor ----------------------------- */
  "title.category": "Category (Optional)",
  "title.subcategory": "Subcategory (Optional)",
  "title.title": "Title",
  "title.categoryPlaceholder": "e.g. Art, Music, Tech...",
  "title.subcategoryPlaceholder": "e.g. Paintings, 80s...",
  "title.enterCategoryFirst": "Enter a category first",
  "title.titlePlaceholder": "My Anthology",
  "title.structure": "Structure",
  "title.noStructure": "No structure to show",

  /* ------------------------------ Anthology info ---------------------------- */
  "anthology.info": "Anthology Info",
  "anthology.show": "Show Anthology",

  /* ----------------------------- Anthology panel --------------------------- */
  "anthologyPanel.title": "Anthology",
  "anthologyPanel.open": "Open anthology info and settings",
  "anthologyPanel.close": "Close",
  "anthologyPanel.info": "Anthology Info",
  "anthologyPanel.settings": "Anthology Settings",
  "anthologyPanel.ownerOnly":
    "Only the anthology owner can change these settings.",

  /* ----------------------------- Anthology state ---------------------------- */
  "anthologyState.address": "Anthology Address",
  "anthologyState.shareQr": "Share QR Code",
  "anthologyState.shareLink": "Share Link",
  "anthologyState.saveToLocal": "Save to Private Memory",
  "anthologyState.owner": "Owner",
  "anthologyState.title": "Title",
  "anthologyState.memoirCount": "Memoirs count",
  "anthologyState.totalCreated": "Total created",
  "anthologyState.maxMemoirs": "Max memoirs",
  "anthologyState.price": "Price per memoir",
  "anthologyState.tokenPayment": "Token payment",
  "anthologyState.tokenAddress": "Token Address",
  "anthologyState.buffer": "Moderation buffer",
  "anthologyState.whitelistOnly": "Whitelist only",
  "anthologyState.defaultSkin": "Default Skin",
  "anthologyState.linkCopied": "Link copied",
  "anthologyState.linkCopiedDesc":
    "Shareable anthology link copied to clipboard.",
  "anthologyState.clonedTitle": "Saved to Private Memory",
  "anthologyState.clonedDesc": "{title} ({count} memoirs) saved offline.",
  "anthologyState.clonedFallback": "Cloned Anthology",

  /* --------------------------- Local anthology state ------------------------ */
  "localState.maxMemoirs": "Max memoirs",
  "localState.download": "Download Anthology",
  "localState.downloadConfirmTitle": "Download this anthology?",
  "localState.downloadConfirmDesc":
    "A JSON copy of “{title}” will be saved to your device.",
  "localState.downloadConfirm": "Download",
  "localState.delete": "Delete Anthology",
  "localState.deleteTitle": "Delete this anthology?",
  "localState.deleteDesc":
    "All its memoirs will be deleted too. This action cannot be undone.",
  "localState.deletedTitle": "Anthology deleted",
  "localState.deletedDesc":
    "The anthology and all its memoirs were deleted.",

  /* ------------------------------ Anthology owner --------------------------- */
  "owner.settingsTitle": "Anthology Settings",
  "owner.changeTitle": "Change title",
  "owner.setNewTitle": "Set New Title",
  "owner.newTitleToast": "New title:",
  "owner.errorTitle": "Error setting new title",
  "owner.deleteAllMemoirs": "Delete all memoirs",
  "owner.deleteAllTitle": "Delete all memoirs in this anthology?",
  "owner.deleteAllDesc":
    "All {count} memoirs in {title} will be deleted. The anthology itself will remain. This action cannot be undone.",
  "owner.memoirsDeleted": "Memoirs deleted",
  "owner.memoirsDeletedDesc":
    "All memoirs in this anthology were deleted.",
  "owner.price": "Price per memoir",
  "owner.priceSet": "New price:",
  "owner.errorPrice": "Error setting new price",
  "owner.maxMemoirs": "Max memoirs allowed",
  "owner.maxPlaceholder": "Max memoirs",
  "owner.maxSet": "New max number of memoirs:",
  "owner.errorMax": "Error setting max memoirs",
  "owner.paymentMethod": "Payment method",
  "owner.switchToEth": "Switch to ETH payment",
  "owner.switchToToken": "Switch to Token (ERC20) payment",
  "owner.paymentChanged": "Payment method changed to:",
  "owner.errorPayment": "Error updating payment method",
  "owner.tokenPlaceholder": "Token contract address (0x...)",
  "owner.setToken": "Set Token",
  "owner.tokenSet": "Token address set to:",
  "owner.errorToken": "Error setting token address",
  "owner.whitelist": "Whitelist",
  "owner.enableWhitelist": "Enable whitelist",
  "owner.disableWhitelist": "Disable whitelist",
  "owner.whitelistChanged": "Whitelist has been:",
  "owner.whitelistActivated": "Activated",
  "owner.whitelistDisabled": "Disabled",
  "owner.errorWhitelist": "Error updating whitelist",
  "owner.addressAllow": "Address to allow (0x...)",
  "owner.addressRemove": "Address to remove (0x...)",
  "owner.addedToWhitelist": "Address added to whitelist",
  "owner.errorAddWL": "Error adding to whitelist",
  "owner.removedFromWhitelist": "Address removed from whitelist",
  "owner.errorRemoveWL": "Error removing from whitelist",
  "owner.buffer": "Moderation buffer",
  "owner.enableBuffer": "Enable moderation buffer",
  "owner.disableBuffer": "Disable moderation buffer",
  "owner.bufferChanged": "Buffer has been:",
  "owner.bufferActivated": "Activated",
  "owner.bufferDisabled": "Disabled",
  "owner.errorBuffer": "Error updating buffer status",
  "owner.dangerZone": "Danger Zone",
  "owner.clearBuffer": "Clear buffer",
  "owner.clearWhitelist": "Clear whitelist",
  "owner.confirmClearBuffer":
    "Clear all pending memoirs in the moderation buffer?",
  "owner.confirmClearWhitelist":
    "Remove all addresses from the whitelist?",
  "owner.confirmDeleteAllBody":
    "This will send a blockchain transaction to delete all memoirs in {title}. This action cannot be undone.",
  "owner.confirmClearBufferBody":
    "This will send a blockchain transaction to clear the moderation buffer in {title}. This action cannot be undone.",
  "owner.confirmClearWhitelistBody":
    "This will send a blockchain transaction to remove all addresses from the whitelist in {title}. This action cannot be undone.",
  "owner.cleaningMemoirs": "Cleaning memoirs",
  "owner.cleaningBuffer": "Cleaning memoir buffer",
  "owner.cleaningWhitelist": "Cleaning whitelist",
  "owner.errorCleaning": "Error cleaning {target}",
  "owner.thisAnthology": "this anthology",

  /* -------------------------------- Skin change ----------------------------- */
  "skin.default": "Default Skin:",
  "skin.changedTitle": "Default skin changed to",
  "skin.errorChanged": "Error setting new default skin",

  /* ------------------------------- Skin selector ---------------------------- */
  "skin.media": "Media",
  "skin.text": "Text",
  "skin.json": "JSON",
  "skin.list": "List",
  "skin.playlist": "Playlist",

  /* ------------------------------ Order selector ---------------------------- */
  "order.newer": "Newer",
  "order.older": "Older",
  "order.random": "Random",
  "order.az": "A → Z",
  "order.za": "Z → A",

  /* ----------------------------- Contract selector -------------------------- */
  "selector.user": "User:",
  "selector.localUser": "Local User",
  "selector.category": "Category:",
  "selector.subcategory": "Subcategory:",
  "selector.noSubcategory": "No subcategory",
  "selector.anthologyAddress": "Anthology Address:",
  "selector.selectCategory": "Select Category",
  "selector.untitled": "Untitled",

  /* ---------------------------------- Memoir -------------------------------- */
  "memoir.title": "Title",
  "memoir.content": "Content",
  "memoir.enterTitle": "Enter title",
  "memoir.addMemoir": "Add Memoir",
  "memoir.added": "Memoir Added",
  "memoir.addedLocalDesc":
    "Memoir added locally, not on blockchain yet",
  "memoir.removeTracking": "Remove Tracking from URL",
  "memoir.editTitle": "Edit Memoir",
  "memoir.saveChanges": "Save Changes",
  "memoir.updated": "Memoir updated",
  "memoir.updatedDesc": "Your changes were saved locally",
  "memoir.autoFill": "Auto-fill title",
  "memoir.fetching": "Fetching...",
  "memoir.titleNotFound": "Title not found",
  "memoir.titleNotFoundDesc":
    "Could not fetch a title for this link.",
  "memoir.duplicateTitleErr":
    "A memoir with this title already exists in this anthology",
  "memoir.duplicateUrlErr": "This URL already exists in this anthology",
  "memoir.urlInOtherWarning": "This URL exists in another anthology",
  "memoir.cannotAdd": "Cannot add memoir",
  "memoir.cannotSave": "Cannot save memoir",
  "memoir.shareTitle": "Share memoir",
  "memoir.deleteTitle": "Delete memoir",
  "memoir.shareOn": "Share on {name}",
  "memoir.copyTitle": "Copy memoir",
  "memoir.copied": "Copied to clipboard",
  "memoir.copiedDesc": "The memoir was copied to your clipboard",
  "memoir.copyFailed": "Copy failed",
  "memoir.copyFailedDesc": "Could not access the clipboard",
  "memoir.defaultShareTitle": "Anthology memoir",

  /* ------------------------------ Move / copy ------------------------------- */
  "move.title": "Copy / Move Memoir",
  "move.copyTo": "Copy to",
  "move.moveTo": "Move to",
  "move.move": "Move Memoir",
  "move.copy": "Copy Memoir",
  "move.saving": "Saving...",
  "move.pickDifferent": "Pick a different anthology",
  "move.pickDifferentDesc": "The destination is the current anthology.",
  "move.connectWallet": "Connect your wallet",
  "move.connectWalletDesc":
    "A blockchain destination needs a connected wallet.",
  "move.notWhitelisted": "Not whitelisted",
  "move.notWhitelistedDesc":
    "You are not whitelisted in the destination anthology.",
  "move.moved": "Memoir moved",
  "move.copied": "Memoir copied",
  "move.savedLocal": "Saved to the selected local anthology",
  "move.savedChain": "Saved to the selected blockchain anthology",
  "move.errorTitle": "Something went wrong",
  "move.errorDesc": "The memoir could not be copied or moved.",
  "move.txNotSent": "The transaction was not sent.",

  /* ------------------------------ Delete memoir ----------------------------- */
  "delete.confirmTitle": "Are you sure you want to delete:",
  "delete.yesDelete": "YES, DELETE",
  "delete.cannotUndo": "This action cannot be undone.",
  "delete.deleted": "Memoir deleted",
  "delete.errorTitle": "Error deleting memoir",

  /* -------------------------------- Memoirs --------------------------------- */
  "memoirs.searchPlaceholder":
    "Search memoirs by title or content...",
  "memoirs.none": "No memoirs available.",
  "memoirs.titleLabel": "Title:",
  "memoirs.contentLabel": "Content:",
  "memoirs.sentBy": "Sent by:",
  "memoirs.whenAdded": "When added:",
  "memoirs.decline": "Decline memoir",
  "memoir.accept": "Accept memoir",
  "memoirs.playlistNotFound": "Youtube videos not found",
  "memoirs.loadMore": "Load more",
  "memoirs.loadingMore": "Loading more memoirs...",
  "memoirs.showingCount": "Showing {loaded} of {total} memoirs",
  "memoirs.allLoaded": "All {total} memoirs loaded",

  /* --------------------------------- Connect -------------------------------- */
  "connect.title": "Connect",
  "connect.subtitle": "Share private anthologies in person, without a server.",
  "connect.scan": "Scan to connect",
  "connect.setNametag": "Set Name Tag",
  "connect.changeNametag": "Change Name Tag",
  "connect.sharingAs": "Share by:",
  "connect.empty":
    "No connections yet. Scan someone's QR to receive their private anthologies.",
  "connect.anthologyCount": "{count} anthologies",
  "connect.anthologyCountOne": "1 anthology",
  "connect.searchPlaceholder": "Search connected anthologies",
  "connect.searchClear": "Clear search",
  "connect.searchNoResults": "No connected anthologies match “{query}”.",
  "connect.memoirCount": "{count} memoirs",
  "connect.memoirCountOne": "1 memoir",
  "connect.lastConnected": "Last connected {date}",
  "connect.readOnlyBannerPrefix": "Shared by",
  "connect.readOnlyBannerSuffix": "— read-only",
  "connect.readOnlyHint":
    "You can read, copy, and share these memoirs, but not edit or add to them.",
  "connect.connectedFrom": "Connected from",
  "connect.receivedOn": "Received",
  "connect.nametagTitle": "Your nametag",
  "connect.nametagLabel": "Name others will see",
  "connect.nametagHelp":
    "Required to share. People you connect with will see this name.",
  "connect.nametagEmpty": "Enter a name before sharing.",
  "connect.nametagTooLong": "Use 13 characters or fewer.",
  "connect.nametagSaved": "Nametag saved.",
  "connect.shareTitle": "Share \"{title}\"",
  "connect.shareQr": "Share by QR",
  "connect.start": "Start stream",
  "connect.stop": "Stop stream",
  "connect.preparing": "Preparing…",
  "connect.readyToStream": "Ready to stream",
  "connect.addPassword": "Add Passphrase",
  "connect.passwordSet": "Passphrase set",
  "connect.passwordLabel": "Passphrase",
  "connect.passwordPlaceholder": "(optional)",
  "connect.passwordApply": "Set",
  "connect.passwordHint":
    "Say it aloud; type it on the other device. Changing it restarts the code.",
  "connect.passwordRequired":
    "This transfer is protected. Enter its passphrase.",
  "connect.unlock": "Unlock",
  "connect.unlocking": "Unlocking…",
  "connect.wrongPassword":
    "That passphrase doesn't match. Try again — no need to rescan.",
  "connect.streamSpeed": "Stream speed",
  "connect.tooLarge":
    "This share is {size} KB. QR streaming is limited to 1 MB. Download it as JSON from Settings.",
  "connect.downloadMemoryGif": "Download memory GIF",
  "connect.gifExporting": "Encoding GIF… {percent}%",
  "connect.gifExportError": "Could not create the GIF. Try again.",
  "connect.cancelGif": "Cancel GIF",
  "connect.gifSettingsLocked":
    "Settings are locked while the GIF is encoding.",
  "connect.gifErrorTooLarge":
    "This GIF would be too large. Try a smaller share, lower stream speed, or disable GIF art.",
  "connect.gifErrorArt":
    "The GIF art could not be used. Try disabling GIF art.",
  "connect.gifErrorUnsupported": "This browser cannot create the GIF.",
  "connect.qrAria": "Animated QR code containing this anthology share",
  "connect.streamHint":
    "Point the other device's camera at this code. Keep this screen open.",
  "connect.unsupported":
    "This browser can't stream QR codes. Download it as JSON from Settings.",
  "connect.enableGif": "Enable GIF",
  "connect.gifSettings": "GIF Settings",
  "connect.loadingAnimation": "Loading animation",
  "connect.gifPreparing": "Preparing GIF art…",
  "connect.gifError": "GIF art could not be loaded. Streaming the plain code.",
  "connect.gifStatic":
    "Static preview — animated GIF art needs a newer browser.",
  "connect.gifTruncated": "Using the first {frames} frames.",
  "connect.gifClamp": "Dark clamp — {percent}%",
  "connect.gifClampHint": "Higher clamp = more color, lower contrast.",
  "connect.gifRisky": "Risky for camera scanning.",
  "connect.gifDuotone": "Duotone light modules",
  "connect.gifKeepPatterns": "Keep finder & timing patterns black",
  "connect.shareGroupTitle": "Share private anthologies",
  "connect.receiveTitle": "Scan to connect",
  "connect.scanningHint": "Point the camera at the other device's code.",
  "connect.cameraPreview": "Camera preview for scanning a connection QR",
  "connect.blocks":
    "{solved} / {total} blocks solved · {received} / {total} collected · {rate} frames/s",
  "connect.scanProgressAria":
    "Scanning — {received} of {total} blocks collected, {percent} percent",
  "connect.cameraSwitch": "Switch camera",
  "connect.switching": "Switching…",
  "connect.cameraError": "Camera unavailable. Check permissions and try again.",
  "connect.decoderError":
    "The QR decoder could not load. Open the app once with internet, then try again.",
  "connect.readerError": "The stream could not be read. Try scanning again.",
  "connect.stale": "A different stream is being received. Scan again to switch.",
  "connect.decode.invalid-json": "This QR isn't valid JSON.",
  "connect.decode.invalid-payload": "This QR isn't an Anthology share.",
  "connect.decode.missing-sender":
    "This share doesn't include a sender name. Ask the sender to update the app.",
  "connect.decode.invalid-sender":
    "This share has an invalid sender name. Ask the sender to check their nametag.",
  "connect.reviewTitle": "Review connection",
  "connect.wantsToConnect": "wants to connect",
  "connect.previewCounts": "{anthologies} anthologies · {memoirs} memoirs",
  "connect.previewTruncated":
    "Showing the first {shown} of {total} anthologies.",
  "connect.addToMemory": "Add to memory",
  "connect.scanAgain": "Scan again",
  "connect.imported": "Connected with {name}",
  "connect.importedDesc":
    "{anthologies} anthologies and {memoirs} memoirs added to your memory.",
  "connect.selfShare":
    "That's your own share — the content is already in your memory.",
  "connect.importFailed":
    "This share could not be imported. Ask the sender to send it again.",
  "connect.snapshotNotice":
    "{count} existing anthologies will be replaced by this scan.",
  "connect.snapshotNoticeOne":
    "This anthology will be replaced by this scan.",
  "connect.ownSkipped":
    "{count} anthologies are yours and will be left untouched.",
  "connect.ownSkippedOne":
    "One anthology is yours and will be left untouched.",
  "connect.upToDate": "Already up to date.",
  "connect.reviewUpdate": "Review update",
  "connect.replaceTitle": "Update this anthology?",
  "connect.replaceOlderTitle": "Restore this older checkpoint?",
  "connect.replaceUnknownTitle": "Replace this anthology?",
  "connect.replaceNewerBody":
    "This QR has a newer copy. Replacing your copy updates its memoirs, title, and skin.",
  "connect.replaceOlderBody":
    "Your copy is newer than this QR. Restoring this checkpoint removes memoirs that were added after it.",
  "connect.replaceUnknownBody":
    "This scan replaces your current copy with the QR snapshot.",
  "connect.replaceManyTitle": "Replace existing anthologies?",
  "connect.replaceManyBody":
    "This scan replaces {count} existing anthologies with its snapshot.",
  "connect.replaceManyOlderBody":
    "{count} of them are older than your copy, so memoirs added after those checkpoints will be removed.",
  "connect.replaceAddsNew": "{count} new anthologies will be added too.",
  "connect.replaceAddsNewOne": "1 new anthology will be added too.",
  "connect.replaceConfirm": "Replace copies",
  "connect.snapshotApplied": "Memory refreshed from {name}",
  "connect.snapshotAppliedDesc": "{added} added · {replaced} replaced",
  "connect.relationNew": "New",
  "connect.relationOwn": "Yours",
  "connect.relationNewer": "Newer",
  "connect.relationOlder": "Older",
  "connect.relationSame": "Up to date",
  "connect.relationUnknown": "Unknown version",
  "connect.deleteCopyTitle": "Remove this connected anthology?",
  "connect.deleteCopyDesc":
    "This removes your copy only. The sender's anthology is unchanged.",
  "connect.deleteConnection": "Delete this connection",
  "connect.deleteConnectionTitle": "Delete this connection?",
  "connect.deleteConnectionDesc":
    "All {count} anthologies from {name} will be removed from this device. The sender's copies are unchanged. This cannot be undone.",
  "connect.deleteConnectionDescOne":
    "The anthology from {name} will be removed from this device. The sender's copy is unchanged. This cannot be undone.",
  "connect.deleteConnectionConfirm": "Delete all",
  "connect.connectionDeleted": "Connection deleted",
  "connect.connectionDeletedDesc":
    "{count} anthologies removed from this device.",
  "connect.connectionDeletedDescOne":
    "1 anthology removed from this device.",
  "connect.downloadConnectedTitleOne": "Download a connected anthology",
  "connect.downloadConnectedDescOne":
    "The downloaded JSON can be edited on another device. Continue?",
  "connect.downloadConnectedConfirm": "Download",
  "connect.shareSkippedConnected":
    "{count} connected anthologies were skipped",
  "connect.shareSkippedConnectedDesc":
    "Only your own anthologies can be shared.",
  "connect.shareOnlyConnected":
    "Only connected anthologies were selected",
  "connect.shareOnlyConnectedDesc":
    "Connected anthologies can't be re-shared. Select one of your own.",
  "connect.copyMemoirTitle": "Copy to my anthology",
  "connect.copyNoDestination":
    "Create a private anthology of your own first.",

  /* --------------------------------- Search --------------------------------- */
  "search.result": "result",
  "search.results": "results",
  "search.noMatch": "No memoirs match \"{term}\".",
  "search.local": "Local",
  "search.blockchain": "Blockchain",
} as const;

export type TranslationKey = keyof typeof en;

export const es: Record<TranslationKey, string> = {
  /* --------------------------------- Common -------------------------------- */
  "common.cancel": "Cancelar",
  "common.confirm": "Confirmar",
  "common.save": "Guardar",
  "common.change": "Cambiar",
  "common.add": "Añadir",
  "common.remove": "Quitar",
  "common.back": "← Atrás",
  "common.loading": "Cargando...",
  "common.retry": "Reintentar",
  "common.enabled": "Activado",
  "common.disabled": "Desactivado",
  "common.untitled": "Sin título",
  "common.other": "Otros",
  "common.unknownError": "Error desconocido",
  "common.download": "Descargar",
  "common.delete": "Eliminar",

  /* ------------------------------ Accessibility ---------------------------- */
  "a11y.skipToMain": "Saltar al contenido principal",
  "a11y.sidePanel": "Abrir menú",
  "a11y.addMemoir": "Añadir memoir",
  "a11y.skinSelector": "Vista",
  "a11y.orderSelector": "Orden",
  "a11y.searchType": "Tipo de búsqueda",
  "a11y.searchMemoirs": "Buscar memoirs",
  "a11y.playVideo": "Reproducir video",
  "a11y.playSpotify": "Reproducir en Spotify",
  "a11y.qrCode": "Mostrar código QR",
  "a11y.scanQr": "Escanear código QR",
  "a11y.syncAnthologies": "Actualizar antologías",
  "a11y.checkAddress": "Verificar dirección",
  "a11y.connectorLogo": "Opción de conexión de billetera",

  /* ------------------------------ Navigation ------------------------------- */
  "nav.myAnthologies": "Memoria pública",
  "nav.discover": "Explorar",
  "nav.connect": "Conectar",
  "nav.privateMemory": "Memoria privada",
  "nav.about": "Acerca de",
  "nav.factoryInfo": "Info de fábrica",
  "nav.settings": "Ajustes",

  /* --------------------------------- Footer -------------------------------- */
  "footer.tagline": "Registrando la memoria colectiva.",
  "footer.privacy": "Privacidad",

  /* -------------------------------- NotFound -------------------------------- */
  "notFound.subtitle": "Página no encontrada",
  "notFound.message":
    "Esta ruta no existe. Quizá escribiste mal la URL, o quizá el enlace está roto.",
  "notFound.back": "← Volver al inicio",
  "notFound.quote":
    "«La locura es algo raro en los individuos, pero en los grupos, partidos, pueblos y épocas es la regla.»",

  /* ---------------------------------- Error --------------------------------- */
  "error.title": "Algo salió mal",
  "error.body":
    "La app encontró un error inesperado. Tu memoria guardada está a salvo; recarga para continuar.",
  "error.reload": "Recargar",

  /* ---------------------------------- About --------------------------------- */
  "about.intro":
    "Anthology es un lugar local-first para guardar lo que quieres recordar — notas, enlaces, videos, ideas — organizado en colecciones. Todo funciona sin conexión y publicar en la blockchain es opcional.",

  "about.whyTitle": "¿Por qué la memoria?",
  "about.whyIntro":
    "Toda historia tiene más de un lado, y cada pieza de información pasa por el lente de alguien. Antes de internet, los medios estaban centralizados — radio, TV, periódicos — así que incluso con sesgo editorial, la mayoría compartía una base común y podía contrastar fuentes. Hoy la información está fragmentada: ves sobre todo lo que ya clickeas, y si un tema nunca cruza tu feed, un algoritmo decide en silencio qué crees sobre él.",
  "about.whyPerson":
    "Alguien puede ser brillante en una cosa concreta — un historiador que documenta fuentes, un investigador que explica su campo — mientras que sus opiniones sobre todo lo demás importan poco. Anthology organiza el conocimiento por tema y por valor, no idolatrando personas.",
  "about.whyForget":
    "La memoria humana olvida. Los nombres se desvanecen, la comida de ayer desaparece y las clases de la universidad se vuelven nociones vagas — solo quedan las ideas y sentimientos centrales. Además, la gente suele buscar información después de necesitarla, no cuando se la topa.",
  "about.whyFilter":
    "Anthology es un filtro para esos momentos en que algo nuevo aparece durante la \"procrastinación productiva\" — historia, geopolítica, música, cine, arte, tecnología — y surge uno de estos pensamientos:",
  "about.whyFilter1": "Esto debería saberlo todo el mundo.",
  "about.whyFilter2": "¿Por qué esto no es conocimiento público?",
  "about.whyFilter3": "Quiero recordar esto en 5 o 10 años.",
  "about.whyIdeasTitle": "Lo que permite una memoria curada",
  "about.whyIdeas1Title": "Alguien ya lo dijo",
  "about.whyIdeas1":
    "En lugar de reconstruir un argumento desde cero, apunta directo al memoir — un clip, un artículo, una cita — donde alguien ya lo dijo mejor.",
  "about.whyIdeas2Title": "Cadenas de preguntas",
  "about.whyIdeas2":
    "La gente no sabe lo que no sabe, y desconfía de los desconocidos. Una cadena curada de memoirs y preguntas permite recorrer un tema paso a paso y llegar a las propias conclusiones.",
  "about.whyIdeas3Title": "Madrigueras curadas por personas",
  "about.whyIdeas3":
    "En vez de que un algoritmo corporativo opaco decida el feed, una antología es una lista transparente de videos, posts y notas sobre un tema — curada por una persona con interés genuino en él.",

  "about.glossaryTitle": "Glosario",
  "about.glossaryMemoir": "Memoir",
  "about.glossaryMemoirDesc":
    "Una pieza de información — título y contenido (una nota, enlace, video o post) — guardada dentro de una antología.",
  "about.glossaryAnthology": "Antología",
  "about.glossaryAnthologyDesc":
    "Una colección de memoirs sobre un tema. Puede vivir en privado en tu navegador o como un contrato inteligente independiente en la blockchain.",
  "about.glossaryMemory": "Memoria",
  "about.glossaryMemoryDesc": "Todas tus antologías juntas.",

  "about.staticTitle": "100% estático — qué corre dónde",
  "about.staticNoBackend":
    "memory.inbytes.xyz es una web app 100% estática. No hay servidor backend, ni base de datos de usuarios, ni rastreo de primera parte ni analítica — la app corre por completo en tu navegador.",
  "about.staticLocal":
    "Memoria privada (local): todo lo que guardas vive en tu navegador, en tu dispositivo. Funciona sin conexión, nunca sale del dispositivo y puedes exportarla como archivo cuando quieras.",
  "about.staticChain":
    "Memoria pública (on-chain): con una billetera conectada, el navegador habla directamente con la blockchain de Arbitrum a través de un endpoint RPC — configurable en Ajustes. Las antologías publicadas se comparten como enlaces o códigos QR: escanea uno en otro dispositivo y se abre al instante.",
  "about.staticCleanLinks":
    "Enlaces limpios: las plataformas sociales adjuntan identificadores de rastreo (?si=..., ?igsh=...) a los enlaces compartidos. Anthology los resalta y los quita automáticamente cuando guardas un memoir.",

  "about.walletTitle": "Billeteras y contratos inteligentes",
  "about.walletIdentity":
    "Las apps Web3 no usan contraseñas guardadas en un servidor. Una billetera guarda una clave privada que solo tú controlas y una dirección pública (0x...) derivada con criptografía secp256k1 — la misma dirección te identifica en Ethereum, Arbitrum y cualquier cadena EVM. Como no existe una autoridad central, solo tú eres responsable de tus claves.",
  "about.walletContracts":
    "Una blockchain como Ethereum es una computadora pública compartida (la EVM). Los contratos inteligentes son programas desplegados en ella: descentralizados (ninguna empresa los ejecuta), transparentes (el código y el estado son públicos) e inmutables (las reglas no pueden cambiarse en secreto tras el despliegue).",

  "about.contractsTitle": "Los dos contratos inteligentes detrás de Anthology",
  "about.factoryTitle": "El contrato Factory",
  "about.factoryDesc":
    "El contrato directorio que despliega nuevas antologías on-chain. Su administrador puede gestionar la lista blanca de creadores, pausar nuevos despliegues y fijar una comisión de despliegue (ETH o ERC20) — pero no puede editar, congelar ni borrar ninguna antología ya creada. Consulta su estado actual en /info.",
  "about.anthologyTitle": "Tu contrato de antología",
  "about.anthologyDesc":
    "Desplegar a través de la Factory crea un contrato inteligente propio, con tu billetera como dueña. Solo tú puedes cambiar su título o vista predeterminada, añadir o borrar memoirs, fijar un precio por contribución (anti-spam), gestionar la lista blanca de colaboradores o activar el búfer de moderación — donde los memoirs enviados esperan a que los aceptes o rechaces. Consulta su estado en \"Info Antología\".",

  "about.showFull": "Leer versión completa",
  "about.showShort": "Leer versión corta",
  "about.onboarding": "Onboarding",
  "about.onboardingIframeTitle": "Guía de onboarding de Anthology",
  "about.shortTitle": "¿Qué es Anthology?",
  "about.shortIntro":
    "Un filtro local-first para lo que vale la pena recordar: notas, enlaces, videos e ideas — guardado en el momento en que algo te hace pensar «esto debería saberlo todo el mundo» o «vale la pena recordarlo en 10 años». Tú curas por tema y valor; ningún algoritmo decide tu feed.",
  "about.shortGlossaryMemoirDesc":
    "Una pieza guardada — título más un enlace, video o nota.",
  "about.shortGlossaryAnthologyDesc":
    "Una colección de memoirs sobre un tema.",
  "about.shortGlossaryMemoryDesc": "Todas tus antologías juntas.",
  "about.shortHowTitle": "Cómo funciona (100% estático)",
  "about.shortHowNoServer":
    "Sin servidor ni rastreo de primera parte — todo corre en tu navegador, y los identificadores de rastreo social (?si=, ?igsh=) se quitan automáticamente.",
  "about.shortHowLocal":
    "Memoria privada: vive en tu dispositivo, funciona sin conexión y se exporta cuando quieras.",
  "about.shortHowChain":
    "Memoria pública: publicación on-chain opcional. Conecta una billetera para desplegar tu propio contrato de Antología en Arbitrum mediante el contrato Factory — solo tu billetera controla su título, memoirs, precio, lista blanca y búfer de moderación.",

  /* --------------------------------- Privacidad ----------------------------- */
  "about.privacyTitle": "Privacidad — qué se queda local y qué sale",
  "about.privacyLink": "Detalles de privacidad",
  "about.privacyExplainerTitle": "Cómo maneja Anthology tus datos",
  "about.privacyIntro":
    "Anthology es local-first por diseño. No tenemos backend, no creamos cuentas, no usamos cookies propias de analítica o publicidad ni incluimos analítica, anuncios o píxeles de rastreo. La app corre por completo en tu navegador.",
  "about.privacyStorage":
    "Datos locales: tus antologías, memoirs, ajustes, caché de RPC y (si conectas una) la sesión de tu billetera se guardan en el localStorage de este navegador. Nunca llegan a nosotros. En Ajustes puedes exportarlo todo como archivo o borrarlo de forma permanente.",
  "about.privacyWallet":
    "Billetera y RPC: conectar una billetera es opcional. Para la Memoria pública, tu navegador habla directamente con la blockchain de Arbitrum a través del endpoint RPC que elijas. Tu billetera, el relay del conector de billetera y el proveedor de RPC pueden ver tu dirección pública y las peticiones de red.",
  "about.privacyEmbeds":
    "Embeds sociales: el contenido de YouTube, Instagram, X, Reddit, Facebook, Spotify, Vimeo y archive.org se bloquea hasta que permitas ese proveedor en Ajustes o pulses Cargar. Una vez cargado, el proveedor puede establecer cookies o recopilar datos según su propia política de privacidad. Quitamos los parámetros de seguimiento de los enlaces guardados, pero no controlamos lo que hace un proveedor después de cargar un embed.",
  "about.privacyHosting":
    "Alojamiento: el sitio se sirve como archivos estáticos. Nuestro hosting/CDN puede conservar registros estándar de seguridad y acceso (como dirección IP y user agent) y establecer cookies de seguridad estrictamente necesarias (por ejemplo, protección contra bots) para disponibilidad y prevención de abuso.",
  "about.privacyControl":
    "Tú tienes el control: exporta o borra todos los datos de la app en Ajustes cuando quieras. El service worker solo cachea la app para que funcione sin conexión; no te rastrea.",
  "about.privacyRpcTitle": "Tres capas de conexión",
  "about.privacyRpcIntro":
    "Distintas partes de la conexión de la billetera usan infraestructura diferente. Cambiar el RPC en Ajustes no traslada las tres.",
  "about.privacyReadRpc":
    "RPC de lectura: totalmente configurable por ti. Proporciona los datos de la blockchain que Anthology lee.",
  "about.privacyRelayRpc":
    "Relé de WalletConnect: el relé predeterminado de WalletConnect/Reown, autenticado por el ID de proyecto configurado. Transporta mensajes de emparejamiento y firma; no es tu RPC de blockchain.",
  "about.privacyWalletRpc":
    "RPC de firma de la billetera: lo controla la billetera, no Anthology. Anthology puede solicitar Arbitrum mediante wallet_addEthereumChain, pero la billetera puede mantener su propio nodo.",
  "about.privacyWalletModal":
    "Modal de WalletConnect: para mostrar las billeteras y el estado de verificación, el modal puede contactar el registro de billeteras y el servicio Verify de Reown, y cargar iconos o fuentes remotas.",
  "about.privacyRpcBoundary":
    "Un RPC controlado por el usuario controla las lecturas de Anthology. No puede garantizar cómo firma o transmite transacciones una billetera WalletConnect.",

  /* -------------------------------- Language -------------------------------- */
  "language.title": "Idioma",
  "language.auto": "Automático (sistema)",
  "language.english": "English",
  "language.spanish": "Español",

  /* -------------------------------- Settings -------------------------------- */
  "settings.downloadData": "Descargar tus datos",
  "settings.downloadDataTitle": "Descargar tus datos",
  "settings.myDiscoveries": "Mis descubrimientos",
  "settings.localAnthologies": "Memoria Completa",
  "settings.shareCompleteMemory": "Compartir memoria completa",
  "settings.customSelection": "Selección personalizada",
  "settings.customFileName": "Nombre de archivo personalizado",
  "settings.enterFileName": "Escribe un nombre de archivo",
  "settings.download": "Descargar",
  "settings.shareViaQr": "Compartir por QR",
  "settings.shareViaQrCount": "Compartir {count} por QR",
  "settings.sharePrivateOnly":
    "Compartir por QR incluye solo antologías privadas.",
  "settings.selectAnthologies": "Seleccionar antologías →",
  "settings.fileNameRequired": "Nombre de archivo requerido",
  "settings.fileNameRequiredDesc":
    "Escribe un nombre para el archivo que vas a descargar.",
  "settings.jsonPassphraseHint":
    "Opcional. Las descargas JSON se cifran con esta contraseña; al cargarlas se pedirá.",
  "settings.preparingDownload": "Preparando…",
  "settings.downloadFailed": "No se pudo preparar la descarga",
  "settings.downloadFailedDesc":
    "Inténtalo de nuevo. Si sigue fallando, quita la contraseña o libera espacio.",
  "settings.noOptionsSelected": "No hay opciones seleccionadas",
  "settings.selectOneDownload":
    "Selecciona al menos una opción para descargar.",
  "settings.selectAnthologiesTitle": "Seleccionar antologías",
  "settings.selectAll": "Seleccionar todo",
  "settings.deselectAll": "Quitar todo",
  "settings.noAnthologies": "No hay antologías disponibles",
  "settings.selectedCount": "{count} seleccionadas",
  "settings.downloadCount": "Descargar ({count})",
  "settings.socialEmbeds": "Embeds sociales",
  "settings.privacySettings": "Ajustes de privacidad",
  "settings.profile": "Perfil",
  "settings.profileDescription": "Tu apodo e idioma.",
  "settings.qrGif": "GIF para QR",
  "settings.qrGifDescription":
    "Se usa en las transmisiones QR cuando el arte GIF está activado. Máximo 5 MB. Se queda en este dispositivo.",
  "settings.qrGifNone": "Ningún GIF seleccionado",
  "settings.qrGifPreview": "Vista previa del GIF",
  "settings.qrGifChoose": "Elegir GIF",
  "settings.qrGifReplace": "Reemplazar GIF",
  "settings.qrGifRemove": "Quitar GIF",
  "settings.qrGifWrongType": "Elige un archivo GIF.",
  "settings.qrGifTooLarge": "Ese GIF ocupa {size}. El límite es 5 MB.",
  "settings.qrGifSaveFailed": "No se pudo guardar el GIF. Inténtalo de nuevo.",
  "settings.qrGifRemoveFailed": "No se pudo quitar el GIF. Inténtalo de nuevo.",
  "settings.qrGifSaved": "GIF guardado.",
  "settings.qrGifRemoved": "GIF quitado.",
  "settings.qrGifStaticSupport":
    "Este navegador muestra el primer fotograma en lugar de la animación.",
  "settings.qrGifNoSupport": "Este navegador no puede mostrar arte GIF.",
  "settings.qr": "QR",
  "settings.qrDescription":
    "Arte GIF para códigos QR compartidos y la animación que se muestra al escanear.",
  "settings.qrLoadingAnimation": "Animación de carga al escanear",
  "settings.qrLoadingAnimationDescription":
    "Se muestra sobre la cámara al recibir una transmisión QR. Puedes desactivarla en el escáner.",
  "settings.qrProgressBar": "Barra de progreso al escanear",
  "settings.qrProgressBarDescription":
    "Muestra la barra de carga y el texto de bloques/fotogramas al recibir una transmisión QR.",
  "settings.qrAnimationInkBloom": "Flor de tinta",
  "settings.qrAnimationScratch": "Tarjeta raspada",
  "settings.qrAnimationRandomScratch": "Raspado aleatorio",
  "settings.qrAnimationAsciiBloom": "Flor ASCII",
  "settings.appearance": "Apariencia",
  "settings.appearanceDescription": "Cómo se ve y se lee la app.",
  "settings.data": "Datos",
  "settings.dataDescription": "Respalda, restaura y gestiona los datos locales.",
  "settings.app": "Aplicación",
  "settings.appDescription": "Instala la app y gestiona la privacidad.",
  "settings.advanced": "Avanzado",
  "settings.advancedDescription": "Ajustes de red y RPC.",
  "settings.danger": "Zona de peligro",
  "settings.dangerDescription":
    "Las acciones destructivas no se pueden deshacer.",
  "settings.export": "Exportar",
  "settings.localData": "Datos locales",
  "settings.actionShareExport": "Compartir/Exportar",
  "settings.actionLoad": "Cargar",
  "settings.actionView": "Ver",
  "settings.actionClear": "Borrar",
  "settings.import": "Importar",
  "settings.storage": "Almacenamiento",
  "settings.cache": "Caché",
  "settings.installApp": "Instalar app",
  "settings.deleteMemoryDescription":
    "Elimina todas las antologías y conexiones de este dispositivo.",
  "settings.notSet": "Sin configurar",
  "settings.socialEmbedsDesc":
    "Nada de las plataformas sociales se carga hasta que lo permitas aquí o elijas Cargar una vez en un embed. Activar un proveedor puede permitirle establecer cookies o recopilar datos según su propia política. Desactivarlo detiene las nuevas cargas, pero no borra las cookies que el proveedor ya estableció.",
  "settings.socialEmbedsPolicy": "Política de privacidad oficial: {provider}",
  "settings.socialEmbedsReset": "Desactivar todos",
  "settings.socialEmbedsHint":
    "Puedes abrir un enlace de política y pedirle a un asistente de IA que lo resuma.",

  /* --------------------------- Consentimiento embed ------------------------ */
  "embed.consentTitle": "¿Cargar contenido de {provider}?",
  "embed.consentBody":
    "Este embed está alojado por {provider}. Cargarlo puede establecer cookies o recopilar datos según su política de privacidad.",
  "embed.loadOnce": "Cargar una vez",
  "embed.alwaysAllow": "Permitir siempre {provider}",
  "embed.openOn": "Abrir en {provider}",
  "embed.officialPolicy": "Política de privacidad oficial",
  "embed.policyHint":
    "Puedes pedirle a un asistente de IA que explique la política en lenguaje sencillo.",

  /* --------------------------------- Storage -------------------------------- */
  "storage.viewUsage": "Ver uso de almacenamiento",
  "storage.title": "Almacenamiento",
  "storage.totalUsed": "Total usado por la app (estimado)",
  "storage.memory": "Memoria (antologías)",
  "storage.appShell": "App base (caché sin conexión)",
  "storage.otherCachedFiles": "Otros archivos en caché",
  "storage.opaqueResponses": "Respuestas opacas en caché",
  "storage.appData": "Datos de la app (billetera y otros)",
  "storage.appDataWithOpaque": "Otros datos (incluye relleno opaco)",
  "storage.opaqueHint":
    "Chrome suma unos 7 MB de cuota por cada respuesta opaca en caché, por lo que el total es mucho mayor que el uso real en disco. Usa «Borrar» en «Caché» para eliminarlas.",
  "storage.browserCacheNote":
    "Las imágenes de terceros (miniaturas de YouTube, Vimeo y Spotify) las guarda la caché HTTP del navegador, fuera de la cuota de almacenamiento de la app. No se incluyen en este total.",
  "storage.nA": "n/d",

  /* ------------------------------- Clear cache ------------------------------ */
  "cache.clearTrigger": "Borrar archivos en caché",
  "cache.clearTitle": "¿Borrar archivos en caché?",
  "cache.clearDesc":
    "Elimina imágenes, miniaturas y páginas en caché. Tus memoirs y ajustes no se ven afectados.",
  "cache.clearing": "Borrando...",
  "cache.clearFiles": "Borrar archivos",
  "cache.clearedTitle": "Archivos en caché borrados",
  "cache.clearedDesc":
    "Se eliminaron imágenes y páginas en caché. Tus datos no se tocaron.",

  /* ------------------------------ Delete memory ----------------------------- */
  "clean.deleteMemory": "Borrar memoria",
  "clean.deleteTitle": "Borrar memoria privada",
  "clean.allAnthologies": "Todas las antologías",
  "clean.cannotUndo": "Esta acción no se puede deshacer.",
  "clean.deletedTitle": "Memoria borrada",
  "clean.deletedDesc":
    "La memoria fue borrada; recargando en 3 segundos...",

  /* --------------------------------- Load JSON ------------------------------ */
  "load.trigger": "Cargar JSON",
  "load.found": "Encontrado:",
  "load.discoveries": "Descubrimientos",
  "load.localMemory": "Memoria local",
  "load.mergeExisting": "Fusionar con {count} antologías existentes",
  "load.alreadyInMemory": "Ya está en tu memoria",
  "load.encryptedTitle": "Este archivo está cifrado",
  "load.encryptedBody": "Introduce su contraseña para desbloquearlo.",
  "load.wrongPassphrase": "Esa contraseña no coincide. Inténtalo de nuevo.",
  "load.invalidEncrypted": "Este archivo cifrado no es válido o no es compatible.",
  "load.invalid": "⚠️ El archivo JSON no es válido.",
  "load.upload": "Sube un archivo .json",
  "load.button": "Cargar JSON",
  "load.addToMemory": "Añadir a mi memoria",
  "load.anthologyAdded": "Antología añadida a tu memoria",
  "load.sharedByPrefix": "Compartido por",
  "load.invalidSharedBy":
    "Esta compartición tiene un nombre de remitente no válido.",
  "load.invalidSharedByDesc":
    "Pide al remitente que revise su apodo o impórtalo como copia de seguridad bajo tu responsabilidad.",
  "load.fileError": "No se pudo leer el archivo",
  "load.fileErrorDesc": "Usa un archivo JSON válido de menos de 15 MB.",
  "storage.quotaTitle": "El almacenamiento está lleno",
  "storage.quotaBody":
    "Los últimos cambios no se pudieron guardar localmente. Exporta una copia y libera espacio.",
  "load.discoverPart": "Explorar",
  "load.memoryPart": "Memoria privada",
  "load.addedToMemory": "Añadido a tu memoria",
  "load.noOptions": "No hay opciones seleccionadas",
  "load.selectOne": "Selecciona al menos una opción para importar.",

  /* ----------------------------- Icon path switcher ------------------------- */
  "iconPath.trigger": "Selector de ruta del ícono",
  "iconPath.title": "Selector de ruta del ícono",
  "iconPath.local": "Antologías locales",
  "iconPath.web3": "Antologías Web3",
  "iconPath.changedTitle": "Ruta del ícono cambiada",
  "iconPath.changedLocal": "Ahora apunta a las antologías locales",
  "iconPath.changedWeb3": "Ahora apunta a las antologías en la blockchain",

  /* ---------------------------- Network settings ---------------------------- */
  "network.trigger": "Ajustes de red",
  "network.setRpc": "Establecer nuevo RPC",
  "network.updateRpc": "Actualizar RPC",
  "network.changed": "RPC cambiado a:",
  "network.defaultRpc": "RPC predeterminado",
  "network.errorTitle": "Error al cambiar el RPC",
  "network.errorDesc": "URL de RPC no válida",

  /* --------------------------------- Install -------------------------------- */
  "install.label": "Instalar app: ",
  "install.button": "Instalar",
  "install.installed": "Instalada",
  "install.unavailable": "No disponible",
  "install.promptTitle": "Instalar Anthology",
  "install.promptBody":
    "Agrega Anthology a este dispositivo para abrirla como una app, sin conexión y a un toque.",
  "install.promptHint":
    "Puedes instalarla cuando quieras desde Ajustes. No volveremos a preguntar por una semana.",
  "install.notNow": "Ahora no",

  /* ------------------------------ Leaving app ------------------------------ */
  "leave.title": "¿Salir de Anthology?",
  "leave.body": "Este enlace sale de Anthology hacia {destination}.",
  "leave.stay": "Quedarme",
  "leave.leave": "Salir",

  /* ------------------------------- Backgrounds ------------------------------ */
  "backgrounds.toggle": "Fondos de categoría",

  /* ---------------------------------- Wallet -------------------------------- */
  "wallet.connect": "Conectar billetera",
  "wallet.browser": "Billetera del navegador",
  "wallet.connecting": "Conectando…",
  "wallet.disconnect": "Desconectar billetera",
  "wallet.disconnectFailed": "No se pudo desconectar",
  "wallet.disconnectFailedDesc": "Inténtalo de nuevo en un momento.",
  "wallet.walletConnect": "Conectar con WalletConnect",
  "wallet.offlineConnect": "Conectar necesita internet",
  "wallet.offlineConnectDesc":
    "El conector de billeteras se descarga al usarlo. Conéctate a internet y recarga la página, luego toca de nuevo — si ya habías conectado una billetera, se reconecta sola.",
  "wallet.connectFailed": "No se pudo conectar",
  "wallet.connectFailedDesc":
    "Tu billetera no respondió. Inténtalo de nuevo en un momento.",

  /* -------------------------------- Directory ------------------------------- */
  "directory.searchAll": "Buscar en todos los memoirs...",
  "directory.collapseAll": "Contraer todas las categorías",
  "directory.local": "LOCAL",
  "discover.noAnthologies": "Aún no has descubierto antologías",
  "discover.notFound": "No se encontraron antologías",
  "discover.loadFailed": "No se pudieron cargar las antologías.",
  "discover.loadFailedDesc": "Revisa tu conexión e inténtalo de nuevo.",
  "discover.notWhitelisted": "Tu dirección no está en la lista blanca",
  "discover.userDiscoveryUnavailable": "Descubrir usuarios no está disponible",
  "discover.userDiscoveryUnavailableDesc":
    "Escanea o pega la dirección de contrato de una antología.",
  "discover.ownUser": "Esa es tu propia cuenta",
  "discover.ownUserDesc":
    "Tus antologías públicas están en Memoria pública. Explorar es para las memorias de otras personas.",
  "discover.ownAnthology": "Esa antología es tuya",
  "discover.ownAnthologyDesc": "Puedes abrirla desde Memoria pública.",

  /* -------------------------------- Discover -------------------------------- */
  "discover.title": "Explorar",
  "discover.addrPlaceholder": "Dirección de antología",
  "discover.invalidQr": "Código QR no válido",
  "discover.invalidQrDesc": "Escanea un código QR válido.",
  "discover.invalidUser": "Dirección de usuario no válida",
  "discover.invalidAnthology": "Dirección de antología no válida",
  "discover.scanValid": "Escanea una dirección de {type} válida.",
  "discover.userType": "usuario",
  "discover.anthologyType": "antología",
  "discover.enterAddress": "Escribe una dirección",
  "discover.enterValid": "Escribe una dirección válida",
  "discover.userAlready": "El usuario ya está en el directorio",
  "discover.userAlreadyDesc":
    "El usuario {address} ya está en el directorio.",
  "discover.userFound": "Usuario encontrado",
  "discover.userFoundDesc": "El usuario {address} se añadió correctamente.",
  "discover.userNotFound": "Usuario no encontrado",
  "discover.userNotFoundDesc":
    "No se encontró ningún usuario con la dirección {address}.",
  "discover.anthologyAlready": "La antología ya está en el directorio",
  "discover.anthologyAlreadyDesc":
    "La antología {address} ya está en el directorio.",
  "discover.anthologyFound": "Antología encontrada",
  "discover.anthologyFoundDesc":
    "La antología {address} se añadió correctamente.",
  "discover.anthologyNotFound": "Antología no encontrada",
  "discover.anthologyNotFoundDesc":
    "No se encontró ninguna antología con la dirección {address}.",
  "discover.unknownQrType": "Tipo de código QR desconocido",
  "discover.unknownQrTypeDesc": "El código QR escaneado no se reconoce.",

  /* --------------------------------- Deploy --------------------------------- */
  "deploy.newAnthology": "Nueva antología",
  "deploy.addPrivate": "Añadir antología privada",
  "deploy.addPublic": "Añadir antología pública",
  "deploy.created": "Se creó una nueva antología",

  /* ---------------------------------- Share --------------------------------- */
  "share.newAnthology": "Nueva antología",
  "share.createAnthology": "Crear antología",
  "share.anthologyCreated": "Antología creada",
  "share.addingTo": "Agregando a",

  /* ------------------------------- Title editor ----------------------------- */
  "title.category": "Categoría (opcional)",
  "title.subcategory": "Subcategoría (opcional)",
  "title.title": "Título",
  "title.categoryPlaceholder": "p. ej. Arte, Música, Tecnología...",
  "title.subcategoryPlaceholder": "p. ej. Pinturas, Años 80...",
  "title.enterCategoryFirst": "Primero escribe una categoría",
  "title.titlePlaceholder": "Mi antología",
  "title.structure": "Estructura",
  "title.noStructure": "Aún no hay estructura que mostrar",

  /* ------------------------------ Anthology info ---------------------------- */
  "anthology.info": "Info Antología",
  "anthology.show": "Ver Antología",

  /* ----------------------------- Anthology panel --------------------------- */
  "anthologyPanel.title": "Antología",
  "anthologyPanel.open": "Abrir información y ajustes de la antología",
  "anthologyPanel.close": "Cerrar",
  "anthologyPanel.info": "Información de la antología",
  "anthologyPanel.settings": "Ajustes de la antología",
  "anthologyPanel.ownerOnly":
    "Solo el propietario de la antología puede cambiar estos ajustes.",

  /* ----------------------------- Anthology state ---------------------------- */
  "anthologyState.address": "Dirección de la antología",
  "anthologyState.shareQr": "Código QR para compartir",
  "anthologyState.shareLink": "Enlace para compartir",
  "anthologyState.saveToLocal": "Guardar en memoria privada",
  "anthologyState.owner": "Propietario",
  "anthologyState.title": "Título",
  "anthologyState.memoirCount": "Cantidad de memoirs",
  "anthologyState.totalCreated": "Total creados",
  "anthologyState.maxMemoirs": "Máximo de memoirs",
  "anthologyState.price": "Precio por memoir",
  "anthologyState.tokenPayment": "Pago con token",
  "anthologyState.tokenAddress": "Dirección del token",
  "anthologyState.buffer": "Búfer de moderación",
  "anthologyState.whitelistOnly": "Solo lista blanca",
  "anthologyState.defaultSkin": "Vista predeterminada",
  "anthologyState.linkCopied": "Enlace copiado",
  "anthologyState.linkCopiedDesc":
    "El enlace para compartir se copió al portapapeles.",
  "anthologyState.clonedTitle": "Guardado en memoria privada",
  "anthologyState.clonedDesc":
    "{title} ({count} memoirs) se guardó sin conexión.",
  "anthologyState.clonedFallback": "Antología clonada",

  /* --------------------------- Local anthology state ------------------------ */
  "localState.maxMemoirs": "Máximo de memoirs",
  "localState.download": "Descargar antología",
  "localState.downloadConfirmTitle": "¿Descargar esta antología?",
  "localState.downloadConfirmDesc":
    "Se guardará una copia JSON de «{title}» en tu dispositivo.",
  "localState.downloadConfirm": "Descargar",
  "localState.delete": "Borrar antología",
  "localState.deleteTitle": "¿Borrar esta antología?",
  "localState.deleteDesc":
    "Todos sus memoirs también se borrarán. Esta acción no se puede deshacer.",
  "localState.deletedTitle": "Antología borrada",
  "localState.deletedDesc":
    "La antología y todos sus memoirs fueron borrados.",

  /* ------------------------------ Anthology owner --------------------------- */
  "owner.settingsTitle": "Ajustes de la antología",
  "owner.changeTitle": "Cambiar título",
  "owner.setNewTitle": "Establecer nuevo título",
  "owner.newTitleToast": "Nuevo título:",
  "owner.errorTitle": "Error al establecer el nuevo título",
  "owner.deleteAllMemoirs": "Borrar todos los memoirs",
  "owner.deleteAllTitle": "¿Borrar todos los memoirs de esta antología?",
  "owner.deleteAllDesc":
    "Se borrarán los {count} memoirs de {title}. La antología se mantendrá. Esta acción no se puede deshacer.",
  "owner.memoirsDeleted": "Memoirs borrados",
  "owner.memoirsDeletedDesc":
    "Todos los memoirs de esta antología fueron borrados.",
  "owner.price": "Precio por memoir",
  "owner.priceSet": "Nuevo precio:",
  "owner.errorPrice": "Error al establecer el nuevo precio",
  "owner.maxMemoirs": "Máximo de memoirs permitidos",
  "owner.maxPlaceholder": "Máximo de memoirs",
  "owner.maxSet": "Nuevo máximo de memoirs:",
  "owner.errorMax": "Error al establecer el máximo de memoirs",
  "owner.paymentMethod": "Método de pago",
  "owner.switchToEth": "Cambiar a pago en ETH",
  "owner.switchToToken": "Cambiar a pago con token (ERC20)",
  "owner.paymentChanged": "Método de pago cambiado a:",
  "owner.errorPayment": "Error al actualizar el método de pago",
  "owner.tokenPlaceholder": "Dirección del contrato del token (0x...)",
  "owner.setToken": "Establecer token",
  "owner.tokenSet": "Dirección del token establecida en:",
  "owner.errorToken": "Error al establecer la dirección del token",
  "owner.whitelist": "Lista blanca",
  "owner.enableWhitelist": "Activar lista blanca",
  "owner.disableWhitelist": "Desactivar lista blanca",
  "owner.whitelistChanged": "La lista blanca ha sido:",
  "owner.whitelistActivated": "activada",
  "owner.whitelistDisabled": "desactivada",
  "owner.errorWhitelist": "Error al actualizar la lista blanca",
  "owner.addressAllow": "Dirección a permitir (0x...)",
  "owner.addressRemove": "Dirección a quitar (0x...)",
  "owner.addedToWhitelist": "Dirección añadida a la lista blanca",
  "owner.errorAddWL": "Error al añadir a la lista blanca",
  "owner.removedFromWhitelist": "Dirección quitada de la lista blanca",
  "owner.errorRemoveWL": "Error al quitar de la lista blanca",
  "owner.buffer": "Búfer de moderación",
  "owner.enableBuffer": "Activar búfer de moderación",
  "owner.disableBuffer": "Desactivar búfer de moderación",
  "owner.bufferChanged": "El búfer ha sido:",
  "owner.bufferActivated": "activado",
  "owner.bufferDisabled": "desactivado",
  "owner.errorBuffer": "Error al actualizar el estado del búfer",
  "owner.dangerZone": "Zona peligrosa",
  "owner.clearBuffer": "Vaciar búfer",
  "owner.clearWhitelist": "Vaciar lista blanca",
  "owner.confirmClearBuffer":
    "¿Vaciar todos los memoirs pendientes en el búfer de moderación?",
  "owner.confirmClearWhitelist":
    "¿Quitar todas las direcciones de la lista blanca?",
  "owner.confirmDeleteAllBody":
    "Esto enviará una transacción a la blockchain para borrar todos los memoirs en {title}. Esta acción no se puede deshacer.",
  "owner.confirmClearBufferBody":
    "Esto enviará una transacción a la blockchain para vaciar el búfer de moderación en {title}. Esta acción no se puede deshacer.",
  "owner.confirmClearWhitelistBody":
    "Esto enviará una transacción a la blockchain para quitar todas las direcciones de la lista blanca en {title}. Esta acción no se puede deshacer.",
  "owner.cleaningMemoirs": "Borrando memoirs",
  "owner.cleaningBuffer": "Vaciando el búfer de memoirs",
  "owner.cleaningWhitelist": "Vaciando la lista blanca",
  "owner.errorCleaning": "Error al vaciar {target}",
  "owner.thisAnthology": "esta antología",

  /* -------------------------------- Skin change ----------------------------- */
  "skin.default": "Vista predeterminada:",
  "skin.changedTitle": "Vista predeterminada cambiada a",
  "skin.errorChanged": "Error al establecer la nueva vista predeterminada",

  /* ------------------------------- Skin selector ---------------------------- */
  "skin.media": "Multimedia",
  "skin.text": "Texto",
  "skin.json": "JSON",
  "skin.list": "Lista",
  "skin.playlist": "Reproducción",

  /* ------------------------------ Order selector ---------------------------- */
  "order.newer": "Recientes",
  "order.older": "Antiguos",
  "order.random": "Aleatorio",
  "order.az": "A → Z",
  "order.za": "Z → A",

  /* ----------------------------- Contract selector -------------------------- */
  "selector.user": "Usuario:",
  "selector.localUser": "Usuario local",
  "selector.category": "Categoría:",
  "selector.subcategory": "Subcategoría:",
  "selector.noSubcategory": "Sin subcategoría",
  "selector.anthologyAddress": "Dirección de la antología:",
  "selector.selectCategory": "Selecciona una categoría",
  "selector.untitled": "Sin título",

  /* ---------------------------------- Memoir -------------------------------- */
  "memoir.title": "Título",
  "memoir.content": "Contenido",
  "memoir.enterTitle": "Escribe un título",
  "memoir.addMemoir": "Añadir memoir",
  "memoir.added": "Memoir añadido",
  "memoir.addedLocalDesc":
    "Memoir añadido localmente, aún no en la blockchain",
  "memoir.removeTracking": "Quitar seguimiento de la URL",
  "memoir.editTitle": "Editar memoir",
  "memoir.saveChanges": "Guardar cambios",
  "memoir.updated": "Memoir actualizado",
  "memoir.updatedDesc": "Tus cambios se guardaron localmente",
  "memoir.autoFill": "Autocompletar título",
  "memoir.fetching": "Obteniendo...",
  "memoir.titleNotFound": "Título no encontrado",
  "memoir.titleNotFoundDesc":
    "No se pudo obtener un título para este enlace.",
  "memoir.duplicateTitleErr":
    "Ya existe un memoir con este título en esta antología",
  "memoir.duplicateUrlErr": "Esta URL ya existe en esta antología",
  "memoir.urlInOtherWarning": "Esta URL existe en otra antología",
  "memoir.cannotAdd": "No se puede añadir el memoir",
  "memoir.cannotSave": "No se puede guardar el memoir",
  "memoir.shareTitle": "Compartir memoir",
  "memoir.deleteTitle": "Borrar memoir",
  "memoir.shareOn": "Compartir en {name}",
  "memoir.copyTitle": "Copiar memoir",
  "memoir.copied": "Copiado al portapapeles",
  "memoir.copiedDesc": "El memoir se copió al portapapeles",
  "memoir.copyFailed": "Error al copiar",
  "memoir.copyFailedDesc": "No se pudo acceder al portapapeles",
  "memoir.defaultShareTitle": "Memoir de Anthology",

  /* ------------------------------ Move / copy ------------------------------- */
  "move.title": "Copiar / Mover memoir",
  "move.copyTo": "Copiar a",
  "move.moveTo": "Mover a",
  "move.move": "Mover memoir",
  "move.copy": "Copiar memoir",
  "move.saving": "Guardando...",
  "move.pickDifferent": "Elige otra antología",
  "move.pickDifferentDesc": "El destino es la antología actual.",
  "move.connectWallet": "Conecta tu billetera",
  "move.connectWalletDesc":
    "Un destino en la blockchain necesita una billetera conectada.",
  "move.notWhitelisted": "No estás en la lista blanca",
  "move.notWhitelistedDesc":
    "No estás en la lista blanca de la antología de destino.",
  "move.moved": "Memoir movido",
  "move.copied": "Memoir copiado",
  "move.savedLocal": "Guardado en la antología local seleccionada",
  "move.savedChain":
    "Guardado en la antología de la blockchain seleccionada",
  "move.errorTitle": "Algo salió mal",
  "move.errorDesc": "No se pudo copiar ni mover el memoir.",
  "move.txNotSent": "La transacción no fue enviada.",

  /* ------------------------------ Delete memoir ----------------------------- */
  "delete.confirmTitle": "¿Seguro que quieres borrar:",
  "delete.yesDelete": "SÍ, BORRAR",
  "delete.cannotUndo": "Esta acción no se puede deshacer.",
  "delete.deleted": "Memoir borrado",
  "delete.errorTitle": "Error al borrar el memoir",

  /* -------------------------------- Memoirs --------------------------------- */
  "memoirs.searchPlaceholder":
    "Buscar memoirs por título o contenido...",
  "memoirs.none": "No hay memoirs disponibles.",
  "memoirs.titleLabel": "Título:",
  "memoirs.contentLabel": "Contenido:",
  "memoirs.sentBy": "Enviado por:",
  "memoirs.whenAdded": "Añadido:",
  "memoirs.decline": "Rechazar memoir",
  "memoir.accept": "Aceptar memoir",
  "memoirs.playlistNotFound": "No se encontraron videos de YouTube",
  "memoirs.loadMore": "Cargar más",
  "memoirs.loadingMore": "Cargando más memoirs...",
  "memoirs.showingCount": "Mostrando {loaded} de {total} memoirs",
  "memoirs.allLoaded": "Se cargaron los {total} memoirs",

  /* --------------------------------- Connect -------------------------------- */
  "connect.title": "Conectar",
  "connect.subtitle":
    "Comparte antologías privadas en persona, sin servidor.",
  "connect.scan": "Escanear para conectar",
  "connect.setNametag": "Configurar apodo",
  "connect.changeNametag": "Cambiar apodo",
  "connect.sharingAs": "Compartido por:",
  "connect.empty":
    "Aún no hay conexiones. Escanea el QR de alguien para recibir sus antologías privadas.",
  "connect.anthologyCount": "{count} antologías",
  "connect.anthologyCountOne": "1 antología",
  "connect.searchPlaceholder": "Buscar antologías conectadas",
  "connect.searchClear": "Borrar búsqueda",
  "connect.searchNoResults": "Ninguna antología conectada coincide con “{query}”.",
  "connect.memoirCount": "{count} memoirs",
  "connect.memoirCountOne": "1 memoir",
  "connect.lastConnected": "Última conexión: {date}",
  "connect.readOnlyBannerPrefix": "Compartido por",
  "connect.readOnlyBannerSuffix": "— solo lectura",
  "connect.readOnlyHint":
    "Puedes leer, copiar y compartir estos memoirs, pero no editarlos ni añadirlos.",
  "connect.connectedFrom": "Conectado desde",
  "connect.receivedOn": "Recibido",
  "connect.nametagTitle": "Tu apodo",
  "connect.nametagLabel": "Nombre que verán los demás",
  "connect.nametagHelp":
    "Obligatorio para compartir. Las personas con las que conectes verán este nombre.",
  "connect.nametagEmpty": "Escribe un nombre antes de compartir.",
  "connect.nametagTooLong": "Usa 13 caracteres o menos.",
  "connect.nametagSaved": "Apodo guardado.",
  "connect.shareTitle": "Compartir \"{title}\"",
  "connect.shareQr": "Compartir por QR",
  "connect.start": "Iniciar transmisión",
  "connect.stop": "Detener transmisión",
  "connect.preparing": "Preparando…",
  "connect.readyToStream": "Listo para transmitir",
  "connect.addPassword": "Añadir contraseña",
  "connect.passwordSet": "Contraseña establecida",
  "connect.passwordLabel": "Contraseña",
  "connect.passwordPlaceholder": "(opcional)",
  "connect.passwordApply": "Establecer",
  "connect.passwordHint":
    "Dila en voz alta; escríbela en el otro dispositivo. Cambiarla reinicia el código.",
  "connect.passwordRequired":
    "Esta transferencia está protegida. Introduce su contraseña.",
  "connect.unlock": "Desbloquear",
  "connect.unlocking": "Desbloqueando…",
  "connect.wrongPassword":
    "Esa contraseña no coincide. Inténtalo de nuevo; no hace falta volver a escanear.",
  "connect.streamSpeed": "Velocidad de transmisión",
  "connect.tooLarge":
    "Esta compartición ocupa {size} KB. La transmisión QR está limitada a 1 MB. Descárgala como JSON desde Ajustes.",
  "connect.downloadMemoryGif": "Descargar memoria en GIF",
  "connect.gifExporting": "Codificando GIF… {percent}%",
  "connect.gifExportError": "No se pudo crear el GIF. Inténtalo de nuevo.",
  "connect.cancelGif": "Cancelar GIF",
  "connect.gifSettingsLocked":
    "Los ajustes están bloqueados mientras se codifica el GIF.",
  "connect.gifErrorTooLarge":
    "Este GIF sería demasiado grande. Prueba con una compartición más pequeña, baja la velocidad o desactiva el arte GIF.",
  "connect.gifErrorArt":
    "No se pudo usar el arte GIF. Prueba a desactivarlo.",
  "connect.gifErrorUnsupported": "Este navegador no puede crear el GIF.",
  "connect.qrAria": "Código QR animado que contiene esta antología compartida",
  "connect.streamHint":
    "Apunta la cámara del otro dispositivo a este código. Mantén esta pantalla abierta.",
  "connect.unsupported":
    "Este navegador no puede transmitir códigos QR. Descárgala como JSON desde Ajustes.",
  "connect.enableGif": "Activar GIF",
  "connect.gifSettings": "Ajustes de GIF",
  "connect.loadingAnimation": "Animación de carga",
  "connect.gifPreparing": "Preparando arte GIF…",
  "connect.gifError":
    "No se pudo cargar el arte GIF. Se transmite el código normal.",
  "connect.gifStatic":
    "Vista estática: el arte GIF animado necesita un navegador más reciente.",
  "connect.gifTruncated": "Se usan los primeros {frames} fotogramas.",
  "connect.gifClamp": "Límite de oscuridad — {percent}%",
  "connect.gifClampHint": "Más porcentaje = más color y menos contraste.",
  "connect.gifRisky": "Riesgoso para escanear con cámara.",
  "connect.gifDuotone": "Módulos claros en dúo",
  "connect.gifKeepPatterns":
    "Mantener negros los patrones de localización y temporización",
  "connect.shareGroupTitle": "Compartir antologías privadas",
  "connect.receiveTitle": "Escanear para conectar",
  "connect.scanningHint": "Apunta la cámara al código del otro dispositivo.",
  "connect.cameraPreview": "Vista de la cámara para escanear un QR de conexión",
  "connect.blocks":
    "{solved} / {total} bloques resueltos · {received} / {total} recopilados · {rate} fotogramas/s",
  "connect.scanProgressAria":
    "Escaneando: {received} de {total} bloques recopilados, {percent} por ciento",
  "connect.cameraSwitch": "Cambiar cámara",
  "connect.switching": "Cambiando…",
  "connect.cameraError":
    "Cámara no disponible. Revisa los permisos e inténtalo de nuevo.",
  "connect.decoderError":
    "No se pudo cargar el decodificador QR. Abre la app una vez con internet e inténtalo de nuevo.",
  "connect.readerError":
    "No se pudo leer la transmisión. Intenta escanear de nuevo.",
  "connect.stale":
    "Se está recibiendo otra transmisión. Escanea de nuevo para cambiar.",
  "connect.decode.invalid-json": "Este QR no es JSON válido.",
  "connect.decode.invalid-payload": "Este QR no es una antología compartida.",
  "connect.decode.missing-sender":
    "Esta compartición no incluye un nombre de remitente. Pide al remitente que actualice la app.",
  "connect.decode.invalid-sender":
    "Esta compartición tiene un nombre de remitente no válido. Pide al remitente que revise su apodo.",
  "connect.reviewTitle": "Revisar conexión",
  "connect.wantsToConnect": "quiere conectar",
  "connect.previewCounts": "{anthologies} antologías · {memoirs} memoirs",
  "connect.previewTruncated":
    "Mostrando las primeras {shown} de {total} antologías.",
  "connect.addToMemory": "Añadir a la memoria",
  "connect.scanAgain": "Escanear de nuevo",
  "connect.imported": "Conectado con {name}",
  "connect.importedDesc":
    "{anthologies} antologías y {memoirs} memoirs añadidos a tu memoria.",
  "connect.selfShare":
    "Es tu propia compartición: el contenido ya está en tu memoria.",
  "connect.importFailed":
    "No se pudo importar esta compartición. Pide al remitente que la envíe de nuevo.",
  "connect.snapshotNotice":
    "Esta exploración reemplazará {count} antologías existentes.",
  "connect.snapshotNoticeOne":
    "Esta exploración reemplazará esta antología.",
  "connect.ownSkipped":
    "{count} antologías son tuyas y no se modificarán.",
  "connect.ownSkippedOne":
    "Una antología es tuya y no se modificará.",
  "connect.upToDate": "Ya está actualizado.",
  "connect.reviewUpdate": "Revisar actualización",
  "connect.replaceTitle": "¿Actualizar esta antología?",
  "connect.replaceOlderTitle":
    "¿Restaurar este punto de control anterior?",
  "connect.replaceUnknownTitle": "¿Reemplazar esta antología?",
  "connect.replaceNewerBody":
    "Este QR tiene una copia más reciente. Reemplazar tu copia actualiza sus memoirs, título y vista.",
  "connect.replaceOlderBody":
    "Tu copia es más reciente que este QR. Restaurar este punto de control elimina los memoirs añadidos después.",
  "connect.replaceUnknownBody":
    "Esta exploración reemplaza tu copia actual con la instantánea del QR.",
  "connect.replaceManyTitle": "¿Reemplazar las antologías existentes?",
  "connect.replaceManyBody":
    "Esta exploración reemplaza {count} antologías existentes con su instantánea.",
  "connect.replaceManyOlderBody":
    "{count} de ellas son anteriores a tu copia, así que se eliminarán los memoirs añadidos después de esos puntos de control.",
  "connect.replaceAddsNew":
    "También se añadirán {count} antologías nuevas.",
  "connect.replaceAddsNewOne": "También se añadirá 1 antología nueva.",
  "connect.replaceConfirm": "Reemplazar copias",
  "connect.snapshotApplied": "Memoria actualizada desde {name}",
  "connect.snapshotAppliedDesc":
    "{added} añadidas · {replaced} reemplazadas",
  "connect.relationNew": "Nueva",
  "connect.relationOwn": "Tuya",
  "connect.relationNewer": "Más reciente",
  "connect.relationOlder": "Anterior",
  "connect.relationSame": "Actualizada",
  "connect.relationUnknown": "Versión desconocida",
  "connect.deleteCopyTitle": "¿Eliminar esta antología conectada?",
  "connect.deleteCopyDesc":
    "Esto elimina solo tu copia. La antología del remitente no cambia.",
  "connect.deleteConnection": "Eliminar esta conexión",
  "connect.deleteConnectionTitle": "¿Eliminar esta conexión?",
  "connect.deleteConnectionDesc":
    "Se eliminarán las {count} antologías de {name} de este dispositivo. Las copias del remitente no cambian. Esta acción no se puede deshacer.",
  "connect.deleteConnectionDescOne":
    "La antología de {name} se eliminará de este dispositivo. La copia del remitente no cambia. Esta acción no se puede deshacer.",
  "connect.deleteConnectionConfirm": "Eliminar todo",
  "connect.connectionDeleted": "Conexión eliminada",
  "connect.connectionDeletedDesc":
    "{count} antologías eliminadas de este dispositivo.",
  "connect.connectionDeletedDescOne":
    "1 antología eliminada de este dispositivo.",
  "connect.downloadConnectedTitleOne":
    "Descargar una antología conectada",
  "connect.downloadConnectedDescOne":
    "El JSON descargado se puede editar en otro dispositivo. ¿Continuar?",
  "connect.downloadConnectedConfirm": "Descargar",
  "connect.shareSkippedConnected":
    "Se omitieron {count} antologías conectadas",
  "connect.shareSkippedConnectedDesc":
    "Solo se pueden compartir tus propias antologías.",
  "connect.shareOnlyConnected":
    "Solo se seleccionaron antologías conectadas",
  "connect.shareOnlyConnectedDesc":
    "Las antologías conectadas no se pueden volver a compartir. Elige una de las tuyas.",
  "connect.copyMemoirTitle": "Copiar a mi antología",
  "connect.copyNoDestination":
    "Crea primero una antología privada tuya.",

  /* --------------------------------- Search --------------------------------- */
  "search.result": "resultado",
  "search.results": "resultados",
  "search.noMatch": "Ningún memoir coincide con «{term}».",
  "search.local": "Local",
  "search.blockchain": "Blockchain",
};

export const dictionaries = { en, es } as const;
