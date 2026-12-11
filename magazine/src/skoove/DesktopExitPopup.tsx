"use client";

import CampaignPopup, { type PopupContent } from "./CampaignPopup";

export default function DesktopExitPopup(props: { content: PopupContent; preview?: boolean }) {
  return <CampaignPopup {...props} kind="desktop" />;
}
