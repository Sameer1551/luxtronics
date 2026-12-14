import React from "react";

/*
 * Feather-style icon set used across the Luxtronics UI.
 * Drop-in replacement for the icons previously imported from "@subframe/core":
 * each icon renders an inline <svg> (1em x 1em, currentColor stroke) wrapped in a
 * <span className="icon-wrapper ..."> so font-size / text-color utility classes
 * size and colour it exactly as before.
 */

type IconProps = React.HTMLAttributes<HTMLSpanElement>;

const IconWrapper = React.forwardRef<HTMLSpanElement, IconProps>(function IconWrapper(
  { className, ...otherProps },
  ref
) {
  return (
    <span
      ref={ref}
      className={className ? `${className} icon-wrapper` : "icon-wrapper"}
      {...otherProps}
    />
  );
});

const svgProps = {
  xmlns: "http://www.w3.org/2000/svg",
  width: "1em",
  height: "1em",
  viewBox: "0 0 24 24",
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 2,
  strokeLinecap: "round",
  strokeLinejoin: "round",
} as const;

function createIcon(displayName: string, children: React.ReactNode) {
  const Icon = React.forwardRef<HTMLSpanElement, IconProps>(function Icon(props, ref) {
    return (
      <IconWrapper ref={ref} {...props}>
        <svg {...svgProps}>{children}</svg>
      </IconWrapper>
    );
  });
  Icon.displayName = displayName;
  return Icon;
}

export const FeatherApple = createIcon(
  "FeatherApple",
  <><path d="M12 20.94c1.5 0 2.75 1.06 4 1.06 3 0 6-8 6-12.22A4.91 4.91 0 0 0 17 5c-2.22 0-4 1.44-5 2-1-.56-2.78-2-5-2a4.9 4.9 0 0 0-5 4.78C2 14 5 22 8 22c1.25 0 2.5-1.06 4-1.06Z" /><path d="M10 2c1 .5 2 2 2 5" /></>
);

export const FeatherArrowUpDown = createIcon(
  "FeatherArrowUpDown",
  <><path d="m21 16-4 4-4-4" /><path d="M17 20V4" /><path d="m3 8 4-4 4 4" /><path d="M7 4v16" /></>
);

export const FeatherBadgeCheck = createIcon(
  "FeatherBadgeCheck",
  <><path d="M3.85 8.62a4 4 0 0 1 4.78-4.77 4 4 0 0 1 6.74 0 4 4 0 0 1 4.78 4.78 4 4 0 0 1 0 6.74 4 4 0 0 1-4.77 4.78 4 4 0 0 1-6.75 0 4 4 0 0 1-4.78-4.77 4 4 0 0 1 0-6.76Z" /><path d="m9 12 2 2 4-4" /></>
);

export const FeatherBanknote = createIcon(
  "FeatherBanknote",
  <><rect width="20" height="12" x="2" y="6" rx="2" /><circle cx="12" cy="12" r="2" /><path d="M6 12h.01M18 12h.01" /></>
);

export const FeatherBattery = createIcon(
  "FeatherBattery",
  <><rect width="16" height="10" x="2" y="7" rx="2" ry="2" /><line x1="22" x2="22" y1="11" y2="13" /></>
);

export const FeatherBatteryCharging = createIcon(
  "FeatherBatteryCharging",
  <><path d="M15 7h1a2 2 0 0 1 2 2v6a2 2 0 0 1-2 2h-2" /><path d="M6 7H4a2 2 0 0 0-2 2v6a2 2 0 0 0 2 2h1" /><path d="m11 7-3 5h4l-3 5" /><line x1="22" x2="22" y1="11" y2="13" /></>
);

export const FeatherBell = createIcon(
  "FeatherBell",
  <><path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9" /><path d="M10.3 21a1.94 1.94 0 0 0 3.4 0" /></>
);

export const FeatherBike = createIcon(
  "FeatherBike",
  <><circle cx="18.5" cy="17.5" r="3.5" /><circle cx="5.5" cy="17.5" r="3.5" /><circle cx="15" cy="5" r="1" /><path d="M12 17.5V14l-3-3 4-3 2 3h2" /></>
);

export const FeatherBluetooth = createIcon(
  "FeatherBluetooth",
  <><path d="m7 7 10 10-5 5V2l5 5L7 17" /></>
);

export const FeatherCable = createIcon(
  "FeatherCable",
  <><path d="M4 9a2 2 0 0 1-2-2V5h6v2a2 2 0 0 1-2 2Z" /><path d="M3 5V3" /><path d="M7 5V3" /><path d="M19 15V6.5a3.5 3.5 0 0 0-7 0v11a3.5 3.5 0 0 1-7 0V9" /><path d="M17 21v-2" /><path d="M21 21v-2" /><path d="M22 19h-6v-2a2 2 0 0 1 2-2h2a2 2 0 0 1 2 2Z" /></>
);

export const FeatherCamera = createIcon(
  "FeatherCamera",
  <><path d="M14.5 4h-5L7 7H4a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V9a2 2 0 0 0-2-2h-3l-2.5-3z" /><circle cx="12" cy="13" r="3" /></>
);

export const FeatherCheck = createIcon(
  "FeatherCheck",
  <><polyline points="20 6 9 17 4 12" /></>
);

export const FeatherChevronDown = createIcon(
  "FeatherChevronDown",
  <><path d="m6 9 6 6 6-6" /></>
);

export const FeatherChevronLeft = createIcon(
  "FeatherChevronLeft",
  <><path d="m15 18-6-6 6-6" /></>
);

export const FeatherChevronRight = createIcon(
  "FeatherChevronRight",
  <><path d="m9 18 6-6-6-6" /></>
);

export const FeatherCopy = createIcon(
  "FeatherCopy",
  <><rect width="14" height="14" x="8" y="8" rx="2" ry="2" /><path d="M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2" /></>
);

export const FeatherCpu = createIcon(
  "FeatherCpu",
  <><rect x="4" y="4" width="16" height="16" rx="2" /><rect x="9" y="9" width="6" height="6" /><path d="M15 2v2" /><path d="M15 20v2" /><path d="M2 15h2" /><path d="M2 9h2" /><path d="M20 15h2" /><path d="M20 9h2" /><path d="M9 2v2" /><path d="M9 20v2" /></>
);

export const FeatherCreditCard = createIcon(
  "FeatherCreditCard",
  <><rect width="20" height="14" x="2" y="5" rx="2" /><line x1="2" x2="22" y1="10" y2="10" /></>
);

export const FeatherEdit3 = createIcon(
  "FeatherEdit3",
  <><path d="M12 20h9" /><path d="M16.5 3.5a2.121 2.121 0 0 1 3 3L7 19l-4 1 1-4L16.5 3.5z" /></>
);

export const FeatherFilm = createIcon(
  "FeatherFilm",
  <><rect width="18" height="18" x="3" y="3" rx="2" /><path d="M7 3v18" /><path d="M3 7.5h4" /><path d="M3 12h18" /><path d="M3 16.5h4" /><path d="M17 3v18" /><path d="M17 7.5h4" /><path d="M17 16.5h4" /></>
);

export const FeatherHammer = createIcon(
  "FeatherHammer",
  <><path d="m15 12-8.5 8.5c-.83.83-2.17.83-3 0 0 0 0 0 0 0a2.12 2.12 0 0 1 0-3L12 9" /><path d="M17.64 15 22 10.64" /><path d="m20.91 11.7-1.25-1.25c-.6-.6-.93-1.4-.93-2.25v-.86L16.01 4.6a5.56 5.56 0 0 0-3.94-1.64H9l.92.82A6.18 6.18 0 0 1 12 8.4v1.56l2 2h2.47l2.26 1.91" /></>
);

export const FeatherHeadphones = createIcon(
  "FeatherHeadphones",
  <><path d="M3 14h3a2 2 0 0 1 2 2v3a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-7a9 9 0 0 1 18 0v7a2 2 0 0 1-2 2h-1a2 2 0 0 1-2-2v-3a2 2 0 0 1 2-2h3" /></>
);

export const FeatherHeadset = createIcon(
  "FeatherHeadset",
  <><path d="M3 11h3a2 2 0 0 1 2 2v3a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-5Zm0 0a9 9 0 1 1 18 0m0 0v5a2 2 0 0 1-2 2h-1a2 2 0 0 1-2-2v-3a2 2 0 0 1 2-2h3Z" /><path d="M21 16v2a4 4 0 0 1-4 4h-5" /></>
);

export const FeatherHeart = createIcon(
  "FeatherHeart",
  <><path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z" /></>
);

export const FeatherHome = createIcon(
  "FeatherHome",
  <><path d="m3 9 9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" /><polyline points="9 22 9 12 15 12 15 22" /></>
);

export const FeatherLandmark = createIcon(
  "FeatherLandmark",
  <><line x1="3" x2="21" y1="22" y2="22" /><line x1="6" x2="6" y1="18" y2="11" /><line x1="10" x2="10" y1="18" y2="11" /><line x1="14" x2="14" y1="18" y2="11" /><line x1="18" x2="18" y1="18" y2="11" /><polygon points="12 2 20 7 4 7" /></>
);

export const FeatherLock = createIcon(
  "FeatherLock",
  <><rect width="18" height="11" x="3" y="11" rx="2" ry="2" /><path d="M7 11V7a5 5 0 0 1 10 0v4" /></>
);

export const FeatherMail = createIcon(
  "FeatherMail",
  <><rect width="20" height="16" x="2" y="4" rx="2" /><path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7" /></>
);

export const FeatherMapPin = createIcon(
  "FeatherMapPin",
  <><path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z" /><circle cx="12" cy="10" r="3" /></>
);

export const FeatherMenu = createIcon(
  "FeatherMenu",
  <><line x1="4" x2="20" y1="12" y2="12" /><line x1="4" x2="20" y1="6" y2="6" /><line x1="4" x2="20" y1="18" y2="18" /></>
);

export const FeatherMessageCircle = createIcon(
  "FeatherMessageCircle",
  <><path d="m3 21 1.9-5.7a8.5 8.5 0 1 1 3.8 3.8z" /></>
);

export const FeatherMic = createIcon(
  "FeatherMic",
  <><path d="M12 2a3 3 0 0 0-3 3v7a3 3 0 0 0 6 0V5a3 3 0 0 0-3-3Z" /><path d="M19 10v2a7 7 0 0 1-14 0v-2" /><line x1="12" x2="12" y1="19" y2="22" /></>
);

export const FeatherMinus = createIcon(
  "FeatherMinus",
  <><path d="M5 12h14" /></>
);

export const FeatherPackage = createIcon(
  "FeatherPackage",
  <><path d="m7.5 4.27 9 5.15" /><path d="M21 8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16Z" /><path d="m3.3 7 8.7 5 8.7-5" /><path d="M12 22V12" /></>
);

export const FeatherPercent = createIcon(
  "FeatherPercent",
  <><line x1="19" x2="5" y1="5" y2="19" /><circle cx="6.5" cy="6.5" r="2.5" /><circle cx="17.5" cy="17.5" r="2.5" /></>
);

export const FeatherPhone = createIcon(
  "FeatherPhone",
  <><path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z" /></>
);

export const FeatherPlay = createIcon(
  "FeatherPlay",
  <><polygon points="5 3 19 12 5 21 5 3" /></>
);

export const FeatherPlus = createIcon(
  "FeatherPlus",
  <><path d="M5 12h14" /><path d="M12 5v14" /></>
);

export const FeatherProjector = createIcon(
  "FeatherProjector",
  <><path d="M5 7 3 5" /><path d="M9 6V3" /><path d="m13 7 2-2" /><circle cx="9" cy="13" r="3" /><path d="M11.83 12H20a2 2 0 0 1 2 2v4a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2v-4a2 2 0 0 1 2-2h2.17" /><path d="M16 16h2" /></>
);

export const FeatherPuzzle = createIcon(
  "FeatherPuzzle",
  <><path d="M19.439 7.85c-.049.322.059.648.289.878l1.568 1.568c.47.47.706 1.087.706 1.704s-.235 1.233-.706 1.704l-1.611 1.611a.98.98 0 0 1-.837.276c-.47-.07-.802-.48-.968-.925a2.501 2.501 0 1 0-3.214 3.214c.446.166.855.497.925.968a.979.979 0 0 1-.276.837l-1.61 1.61a2.404 2.404 0 0 1-1.705.707 2.402 2.402 0 0 1-1.704-.706l-1.568-1.568a1.026 1.026 0 0 0-.877-.29c-.493.074-.84.504-1.02.968a2.5 2.5 0 1 1-3.237-3.237c.464-.18.894-.527.967-1.02a1.026 1.026 0 0 0-.289-.877l-1.568-1.568A2.402 2.402 0 0 1 1.998 12c0-.617.236-1.234.706-1.704L4.23 8.77c.24-.24.581-.353.917-.303.515.077.877.528 1.073 1.01a2.5 2.5 0 1 0 3.259-3.259c-.482-.196-.933-.558-1.01-1.073-.05-.336.062-.676.303-.917l1.525-1.525A2.402 2.402 0 0 1 12 1.998c.617 0 1.234.236 1.704.706l1.568 1.568c.23.23.556.338.877.29.493-.074.84-.504 1.02-.968a2.5 2.5 0 1 1 3.237 3.237c-.464.18-.894.527-.967 1.02Z" /></>
);

export const FeatherQrCode = createIcon(
  "FeatherQrCode",
  <><rect width="5" height="5" x="3" y="3" rx="1" /><rect width="5" height="5" x="16" y="3" rx="1" /><rect width="5" height="5" x="3" y="16" rx="1" /><path d="M21 16h-3a2 2 0 0 0-2 2v3" /><path d="M21 21v.01" /><path d="M12 7v3a2 2 0 0 1-2 2H7" /><path d="M3 12h.01" /><path d="M12 3h.01" /><path d="M12 16v.01" /><path d="M16 12h1" /><path d="M21 12v.01" /><path d="M12 21v-1" /></>
);

export const FeatherReceipt = createIcon(
  "FeatherReceipt",
  <><path d="M4 2v20l2-1 2 1 2-1 2 1 2-1 2 1 2-1 2 1V2l-2 1-2-1-2 1-2-1-2 1-2-1-2 1-2-1Z" /><path d="M16 8h-6a2 2 0 1 0 0 4h4a2 2 0 1 1 0 4H8" /><path d="M12 17V7" /></>
);

export const FeatherReceiptText = createIcon(
  "FeatherReceiptText",
  <><path d="M4 2v20l2-1 2 1 2-1 2 1 2-1 2 1 2-1 2 1V2l-2 1-2-1-2 1-2-1-2 1-2-1-2 1Z" /><path d="M14 8H8" /><path d="M16 12H8" /><path d="M13 16H8" /></>
);

export const FeatherRefreshCw = createIcon(
  "FeatherRefreshCw",
  <><path d="M3 12a9 9 0 0 1 9-9 9.75 9.75 0 0 1 6.74 2.74L21 8" /><path d="M21 3v5h-5" /><path d="M21 12a9 9 0 0 1-9 9 9.75 9.75 0 0 1-6.74-2.74L3 16" /><path d="M8 16H3v5" /></>
);

export const FeatherSearch = createIcon(
  "FeatherSearch",
  <><circle cx="11" cy="11" r="8" /><path d="m21 21-4.3-4.3" /></>
);

export const FeatherShare2 = createIcon(
  "FeatherShare2",
  <><circle cx="18" cy="5" r="3" /><circle cx="6" cy="12" r="3" /><circle cx="18" cy="19" r="3" /><line x1="8.59" x2="15.42" y1="13.51" y2="17.49" /><line x1="15.41" x2="8.59" y1="6.51" y2="10.49" /></>
);

export const FeatherShoppingBag = createIcon(
  "FeatherShoppingBag",
  <><path d="M6 2 3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4Z" /><path d="M3 6h18" /><path d="M16 10a4 4 0 0 1-8 0" /></>
);

export const FeatherSlidersHorizontal = createIcon(
  "FeatherSlidersHorizontal",
  <><line x1="21" x2="14" y1="4" y2="4" /><line x1="10" x2="3" y1="4" y2="4" /><line x1="21" x2="12" y1="12" y2="12" /><line x1="8" x2="3" y1="12" y2="12" /><line x1="21" x2="16" y1="20" y2="20" /><line x1="12" x2="3" y1="20" y2="20" /><line x1="14" x2="14" y1="2" y2="6" /><line x1="8" x2="8" y1="10" y2="14" /><line x1="16" x2="16" y1="18" y2="22" /></>
);

export const FeatherSmartphone = createIcon(
  "FeatherSmartphone",
  <><rect width="14" height="20" x="5" y="2" rx="2" ry="2" /><path d="M12 18h.01" /></>
);

export const FeatherSpeaker = createIcon(
  "FeatherSpeaker",
  <><rect width="16" height="20" x="4" y="2" rx="2" ry="2" /><circle cx="12" cy="14" r="4" /><line x1="12" x2="12.01" y1="6" y2="6" /></>
);

export const FeatherStar = createIcon(
  "FeatherStar",
  <><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" /></>
);

export const FeatherTag = createIcon(
  "FeatherTag",
  <><path d="M12 2H2v10l9.29 9.29c.94.94 2.48.94 3.42 0l6.58-6.58c.94-.94.94-2.48 0-3.42L12 2Z" /><path d="M7 7h.01" /></>
);

export const FeatherTrash2 = createIcon(
  "FeatherTrash2",
  <><path d="M3 6h18" /><path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6" /><path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2" /><line x1="10" x2="10" y1="11" y2="17" /><line x1="14" x2="14" y1="11" y2="17" /></>
);

export const FeatherTruck = createIcon(
  "FeatherTruck",
  <><path d="M5 18H3c-.6 0-1-.4-1-1V7c0-.6.4-1 1-1h10c.6 0 1 .4 1 1v11" /><path d="M14 9h4l4 4v4c0 .6-.4 1-1 1h-2" /><circle cx="7" cy="18" r="2" /><path d="M15 18H9" /><circle cx="17" cy="18" r="2" /></>
);

export const FeatherUser = createIcon(
  "FeatherUser",
  <><path d="M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2" /><circle cx="12" cy="7" r="4" /></>
);

export const FeatherWallet = createIcon(
  "FeatherWallet",
  <><path d="M21 12V7H5a2 2 0 0 1 0-4h14v4" /><path d="M3 5v14a2 2 0 0 0 2 2h16v-5" /><path d="M18 12a2 2 0 0 0 0 4h4v-4Z" /></>
);

export const FeatherWatch = createIcon(
  "FeatherWatch",
  <><circle cx="12" cy="12" r="6" /><polyline points="12 10 12 12 13 13" /><path d="m16.13 7.66-.81-4.05a2 2 0 0 0-2-1.61h-2.68a2 2 0 0 0-2 1.61l-.78 4.05" /><path d="m7.88 16.36.8 4a2 2 0 0 0 2 1.61h2.72a2 2 0 0 0 2-1.61l.81-4.05" /></>
);

export const FeatherX = createIcon(
  "FeatherX",
  <><path d="M18 6 6 18" /><path d="m6 6 12 12" /></>
);

export const FeatherZap = createIcon(
  "FeatherZap",
  <><polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2" /></>
);

export const FeatherZoomIn = createIcon(
  "FeatherZoomIn",
  <><circle cx="11" cy="11" r="8" /><line x1="21" x2="16.65" y1="21" y2="16.65" /><line x1="11" x2="11" y1="8" y2="14" /><line x1="8" x2="14" y1="11" y2="11" /></>
);
